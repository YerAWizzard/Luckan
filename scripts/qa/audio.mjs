/**
 * Audio QA: öppnar en lucka i lokal TEST, spelar varje steg, loggar vilka ljud som startar, kontrollerar överlapp och
 * ljudknappen och mäter nivån (LUFS, topp, tystnad) på varje ljudfil som spelades. Fungerar för alla luckor. Används av
 * agenten audio-qa. Läser och klickar bara.
 *
 *   node scripts/qa/audio.mjs --door N [--steps 1,4|all] [--play 12|auto] [--replay]   (--play auto --replay: spelar om dialogen så att [ljud:]-effekterna loggas)
 *   --flow: provar ljudstarten: spärrar AudioContext (som iOS), kontrollerar att ljudknappen blir "Tryck för ljud" och att ett klick var som helst återupptar ljudet (och att uppspelningen fortsätter), samt att ljudet tystnar och kommer tillbaka med ljudknappen och vid byte av steg.
 *   --play auto: spelar varje steg tills dialogen är slut (knappen Spela om visas), högst 120 s, så att replikernas [ljud: …]-effekter
 *   (som startar när raden nås) också loggas och mäts. Standard 12 s.
 *
 * Kör först: npm run qa:user -- --who audio-qa --door N --state complete
 */
import fs from 'node:fs';
import path from 'node:path';
import { parseArgs } from 'node:util';
import { blocked, deadline, guard, launch, openDoor, print, selectStep, STEP_MS, stepList } from './browser.mjs';
import { QA, readJson, writeJson } from './files.mjs';

const { values: o } = parseArgs({
  options: { door: { type: 'string' }, steps: { type: 'string', default: 'all' }, play: { type: 'string', default: '12' }, replay: { type: 'boolean', default: false }, flow: { type: 'boolean', default: false }, url: { type: 'string' }, max: { type: 'string' } },
});
if (!o.door) blocked('--door saknas');
const auto = o.play === 'auto';
const playMs = auto ? 120_000 : Number(o.play) * 1000;
const POLL = 250;
const db = (x) => Math.round(x * 10) / 10;
// Atmosfärerna: nycklarna i AMBIENCES (filnamnet är nyckeln).
const ambiences = new Set([...fs.readFileSync('web/src/calendar/sound.ts', 'utf8').match(/export const AMBIENCES = \{[\s\S]*?\n\} as const/)[0].matchAll(/^\s*(?:'([\w-]+)'|(\w+)):\s*\{/gm)].map((m) => m[1] ?? m[2]));
const isAmb = (fil) => ambiences.has(fil.replace(/\.\w+$/, ''));
const until = deadline(o.max);
let late = false;
const browser = await launch();

/** Körs i sidan: hämtar och avkodar filen, räknar LUFS (BS.1770), topp, längd och tystnad i början. */
async function analyse({ url, maxSec }) {
  const res = await fetch(url, { credentials: 'include' });
  if (!res.ok) return { fel: `HTTP ${res.status}` };
  let buf;
  try {
    buf = await new OfflineAudioContext(1, 1, 48000).decodeAudioData(await res.arrayBuffer());
  } catch (e) {
    return { fel: `avkodning misslyckades: ${e.message}` };
  }
  const sr = buf.sampleRate;
  const n = Math.min(buf.length, Math.round(maxSec * sr));
  const chans = Array.from({ length: buf.numberOfChannels }, (_, c) => buf.getChannelData(c).subarray(0, n));
  let peak = 0, lead = n;
  for (const ch of chans) {
    for (let i = 0; i < n; i++) if (Math.abs(ch[i]) > peak) peak = Math.abs(ch[i]);
    for (let i = 0; i < lead; i++) if (Math.abs(ch[i]) > 0.00316) { lead = i; break; }
  }
  // K-viktning (BS.1770, 48 kHz): högfrekvenshylla följd av högpassfilter, samma filter på varje kanal.
  const biquad = (x, b, a) => {
    const y = new Float64Array(x.length);
    let x1 = 0, x2 = 0, y1 = 0, y2 = 0;
    for (let i = 0; i < x.length; i++) {
      const v = b[0] * x[i] + b[1] * x1 + b[2] * x2 - a[1] * y1 - a[2] * y2;
      x2 = x1; x1 = x[i]; y2 = y1; y1 = v; y[i] = v;
    }
    return y;
  };
  const k = chans.map((c) => biquad(biquad(c, [1.53512485958697, -2.69169618940638, 1.19839281085285], [1, -1.69065929318241, 0.73248077421585]), [1, -2, 1], [1, -1.99004745483398, 0.99007225036621]));
  const win = Math.round(0.4 * sr), hop = Math.round(0.1 * sr);
  const z = [];
  for (let s = 0; s + win <= n; s += hop) {
    let sum = 0;
    for (const ch of k) {
      let q = 0;
      for (let i = s; i < s + win; i++) q += ch[i] * ch[i];
      sum += q / win;
    }
    z.push(sum);
  }
  const lufs = (l) => -0.691 + 10 * Math.log10(l.reduce((a, b) => a + b, 0) / l.length);
  const gated = z.filter((v) => -0.691 + 10 * Math.log10(v) > -70);
  const rel = gated.length ? lufs(gated) - 10 : -Infinity;
  const fin = gated.filter((v) => -0.691 + 10 * Math.log10(v) > rel);
  let level = fin.length ? { lufs: lufs(fin) } : null;
  if (buf.duration < 0.4 || !level) {
    let q = 0;
    for (const ch of chans) for (let i = 0; i < n; i++) q += ch[i] * ch[i];
    level = { rms: 10 * Math.log10(q / (n * chans.length) || 1e-12) };
  }
  return { ...level, topp: 20 * Math.log10(peak || 1e-12), langd: buf.duration, tystnad: lead / sr };
}

const lines = [];
const files = new Map(); // url -> { fil, loop, vol, effekt }
const seen = (p) => {
  const f = files.get(p.url) ?? { fil: p.fil, loop: p.loop, vol: 0 };
  f.webaudio ||= p.webaudio;
  f.vol = Math.max(f.vol, p.vol);
  files.set(p.url, f);
};
let failed = false;
try {
  const { ctx, page, errors, dots, open, adventure } = await openDoor(browser, { door: o.door, who: 'audio-qa', size: 'mobil', url: o.url });
  await page.waitForTimeout(5000); // öppningsljuden klingar ut
  const list = adventure ? stepList(o.steps, open) : ['lucka'];
  const stepFiles = [];
  for (const [i, n] of list.entries()) {
    if (late || Date.now() > until) {
      late = true;
      lines.push({ steg: n, fel: [`EJ GRANSKAD: tidsgränsen (--max) nåddes (${list.slice(i).join(',')} återstår)`] });
      break;
    }
    if (adventure && n > open) {
      lines.push({ steg: n, fel: ['EJ GRANSKAD: steget är låst, kör qa:user --state complete'] });
      continue;
    }
    let done;
    const r = await guard(async () => {
      const fel = [];
      if (adventure) {
        const bad = await selectStep(dots, n);
        if (bad) fel.push(bad);
      }
      const t0 = await page.evaluate(() => window.__now());
      if (o.replay) {
        await page.waitForTimeout(600);
        const replay = page.locator('.ds-conversation__replay');
        if (await replay.count()) await replay.first().click().catch(() => fel.push('spela om-knappen gick inte att klicka'));
      }
      const dupes = new Set(), stale = new Set();
      let multi = 0, multiMax = 0, last = [];
      for (let at = 0; at < playMs; at += POLL) {
        await page.waitForTimeout(POLL);
        // auto: dialogen är slut när Spela om-knappen visas (efter minst 1 s); ge sista raden 1,5 s att ljuda klart.
        if (auto && at > 1000 && (await page.locator('.ds-conversation__replay').count())) {
          await page.waitForTimeout(1500);
          break;
        }
        if (auto && at >= 12_000 && !(await page.locator('.ds-conversation').count())) break; // inget samtal: 12 s räcker
        const [now, playing, log] = await page.evaluate(() => [window.__now(), window.__playing(), window.__audio]);
        last = playing;
        for (const p of playing) {
          seen(p);
          if (playing.filter((q) => q.url === p.url).length > 1) dupes.add(p.fil);
          const start = log.findLast((e) => e.ev === 'playing' && e.url === p.url)?.t ?? t0;
          if (!p.loop && !p.webaudio && start < t0 - 0.05 && now - t0 > 1) stale.add(p.fil);
        }
        multi = playing.filter((p) => p.loop && !isAmb(p.fil)).length > 1 || playing.filter((p) => p.loop && isAmb(p.fil)).length > 1 ? multi + POLL : 0;
        multiMax = Math.max(multiMax, multi);
      }
      const log = (await page.evaluate(() => window.__audio)).filter((e) => e.t >= t0 - 0.05);
      const startade = log.filter((e) => e.ev === 'playing').map((e) => ({ t: db(e.t - t0), fil: e.fil, vol: e.vol, loop: e.loop || undefined }));
      for (const e of log.filter((e) => e.ev === 'playing')) seen(e);
      for (const e of log.filter((e) => e.ev === 'error')) fel.push(`ljudfel: ${e.fil}`);
      if (dupes.size) fel.push(`överlapp: samma fil två gånger samtidigt: ${[...dupes].join(', ')}`);
      if (multiMax > 2000) fel.push(`överlapp: flera loopande spår samtidigt i ${db(multiMax / 1000)} s`);
      if (stale.size) fel.push(`effekt från förra steget hörs mer än 1 s efter stegbytet: ${[...stale].join(', ')}`);
      fel.push(...errors.splice(0));
      const rec = { steg: n, startade, repliker: log.filter((e) => e.ev === 'replik').length || undefined, hörs: last.map((p) => `${p.fil}@${p.vol}${p.loop ? ' loop' : ''}`), fel };
      done = { rec, urls: [...new Set(log.filter((e) => e.ev === 'playing').map((e) => e.url))] };
    }, STEP_MS + playMs + (o.replay ? 1000 : 0));
    if (r.fel) lines.push({ steg: n, fel: [`EJ GRANSKAD: ${r.fel}`] });
    else {
      stepFiles.push(done);
      lines.push(done.rec);
    }
  }


  // Ljudknappen: tystar, och återupptar samma loopande ljud.
  const button = page.locator('.sound-button--sheet');
  const btn = { ljudknapp: true, fel: [] };
  if (await button.count()) {
    const before = (await page.evaluate(() => window.__playing())).filter((p) => p.loop).map((p) => p.fil).sort();
    await button.first().click();
    await page.waitForTimeout(600);
    // Element som styrs av en GainNode får fortsätta, om inget hörs.
    const level = await page.evaluate(() => window.__level());
    const during = (await page.evaluate(() => window.__playing())).filter((p) => (p.webaudio ? level > 0.001 : p.vol > 0)).map((p) => p.fil);
    await button.first().click();
    await page.waitForTimeout(1500);
    const after = (await page.evaluate(() => window.__playing())).filter((p) => p.loop).map((p) => p.fil).sort();
    Object.assign(btn, { före: before, tystad: during, efter: after });
    if (during.length) btn.fel.push(`ljudknappen tystar inte: ${during.join(', ')}`);
    if (before.join() !== after.join()) btn.fel.push(`ljudknappen återupptar inte samma loopar (före ${before.join(', ') || '-'}, efter ${after.join(', ') || '-'})`);
  } else btn.fel.push('.sound-button--sheet saknas');
  btn.fel.push(...errors.splice(0));
  lines.push(btn);

  if (o.flow && adventure) {
    const fl = { flöde: 'ljudstart', fel: [] };
    const loops = async () => (await page.evaluate(() => window.__playing())).filter((p) => p.loop).map((p) => p.fil).sort().join(',');
    // Ett steg med samtal (repliker), annars steg 1.
    let step = 1, dialog = false;
    for (let n = 1; n <= Math.min(open, 8); n++) {
      await selectStep(dots, n);
      await page.waitForTimeout(700);
      if (await page.locator('.ds-conversation__replay').count()) { step = n; dialog = true; break; }
    }
    await selectStep(dots, step);
    await page.waitForTimeout(2500);
    fl.steg = step;
    fl.före = await loops();
    const states = () => page.evaluate(() => window.__contexts().map((c) => c.state));
    fl.contexts = (await states()).join(',') || 'inga';
    // 1. Spärra som iOS: spela om dialogen och spärra AudioContext direkt efter klicket, så att replikerna startar i ett spärrat läge.
    const sb = page.locator('.sound-button--sheet');
    // iOS låter inte resume() lyckas utan nytt klick: resume görs verkningslös tills vi "klickar" igen.
    await page.evaluate(async () => {
      window.__resume = AudioContext.prototype.resume;
      AudioContext.prototype.resume = () => Promise.resolve();
      await Promise.all(window.__contexts().map((c) => c.suspend()));
    });
    fl.dialog = dialog;
    if (dialog) await page.locator('.ds-conversation__replay').first().click().catch(() => fl.fel.push('spela om-knappen gick inte att klicka'));
    // Första repliken kan komma efter en stunds scenanvisningar: vänta upp till 25 s på att knappen blir "Tryck för ljud".
    let blockedAt = null;
    for (let i = 0; i < (dialog ? 50 : 2) && blockedAt === null; i++) {
      await page.waitForTimeout(500);
      if (await page.locator('.sound-button--sheet.is-blocked').count()) blockedAt = (i + 1) * 0.5;
      else if (await page.locator('.ds-conversation__replay').count()) break;
    }
    fl.spärrad = (await states()).join(',');
    fl.knappenSpärradEfterSek = blockedAt ?? undefined;
    if (blockedAt === null && dialog) fl.fel.push('ljudknappen visar inte "Tryck för ljud" när repliker startar med spärrat ljud (dialogen kan sakna repliker)');
    // Dialogen går vidare i replikens takt utan ljud: händelser fortsätter komma, eller så är den klar.
    const text = () => page.evaluate(() => document.querySelector('.adventure__step')?.textContent.length ?? 0);
    const e1 = await text();
    let klar = (await page.locator('.ds-conversation__replay').count()) > 0;
    for (let i = 0; i < 40 && !klar && (await text()) === e1; i++) {
      await page.waitForTimeout(500);
      klar = (await page.locator('.ds-conversation__replay').count()) > 0;
    }
    if (dialog && !klar && (await text()) === e1) fl.fel.push('dialogen står still med spärrat ljud');
    fl.dialogKlar = klar;
    // 2. Ett klick var som helst på sidan återupptar ljudet.
    await page.evaluate(() => { AudioContext.prototype.resume = window.__resume; });
    await page.mouse.click(5, 5);
    await page.waitForTimeout(1200);
    fl.efter = (await states()).join(',');
    const cls2 = (await sb.count()) ? await sb.first().getAttribute('class') : '';
    if (/is-blocked/.test(cls2 ?? '')) fl.fel.push('ljudet återupptas inte av ett klick');
    // Egna AudioContext i äldre moduler (slott, Albert, släde) återupptas bara när modulen vill spela: inget fel om de ligger kvar spärrade.
    if ((await loops()) !== fl.före) fl.fel.push('loopande ljud skiljer sig efter återupptagning (före ' + (fl.före || '-') + ', efter ' + ((await loops()) || '-') + ')');
    // 3. Stegbyte medan ljudet är på: gamla stegets musik tonas ut, inga fördubblade loopar.
    const next = step < open ? step + 1 : Math.max(1, step - 1);
    await selectStep(dots, next);
    let max = 0;
    for (let i = 0; i < 12; i++) {
      await page.waitForTimeout(500);
      const l = (await page.evaluate(() => window.__playing())).filter((p) => p.loop);
      max = Math.max(max, l.length);
    }
    fl.efterByte = await loops();
    fl.maxLoopar = max;
    if (max > 3) fl.fel.push('fler än 3 loopande spår samtidigt vid stegbyte');
    await selectStep(dots, step);
    await page.waitForTimeout(4500);
    fl.fel.push(...errors.splice(0));
    lines.push(fl);
  }


  // Nivåanalys av varje unik fil som spelades.
  const levels = new Map();
  for (const [url, f] of [...files].slice(0, 25)) {
    if (Date.now() > until + 30000) {
      lines.push({ fil: f.fil, fel: ['EJ GRANSKAD: nivåanalysen avbröts av tidsgränsen (--max)'] });
      late = true;
      continue;
    }
    let r = { fel: 'nivåanalysen tog för lång tid (EJ GRANSKAD)' };
    await guard(async () => (r = await page.evaluate(analyse, { url, maxSec: 60 })), 15000);
    const fel = r.fel ? [r.fel] : [];
    // Volymen för ljud genom Web Audio sitter i en GainNode och syns inte här.
    const perceived = r.lufs !== undefined && !f.webaudio ? r.lufs + 20 * Math.log10(f.vol || 1) : undefined;
    // Toppen gäller den hörda nivån (filens topp med spårets volym), inte råfilen; GainNode-ljud saknar känd volym.
    const effTopp = r.topp + (f.webaudio ? 0 : 20 * Math.log10(f.vol || 1));
    if (effTopp > -0.05) fel.push(`topp ${db(effTopp)} dBFS${effTopp !== r.topp ? ` (fil ${db(r.topp)} dBFS vid volym ${f.vol})` : ''}`);
    if (!f.loop && r.tystnad > 1.5) fel.push(`tystnad i början ${db(r.tystnad)} s`);
    levels.set(url, perceived);
    const mäta = (x) => (x === undefined ? undefined : db(x));
    lines.push({ fil: f.fil, loop: f.loop || undefined, vol: f.webaudio ? 'GainNode' : f.vol, lufs: mäta(r.lufs), rms: mäta(r.rms), uppleddB: mäta(perceived), topp: mäta(r.topp), längd: mäta(r.langd), tystnad: mäta(r.tystnad), fel, _url: url });
  }
  // Effekter mer än 15 dB starkare än stegets musik (upplevd nivå).
  for (const { rec, urls } of stepFiles) {
    const music = Math.max(...urls.filter((u) => files.get(u)?.loop).map((u) => levels.get(u) ?? -Infinity));
    for (const u of urls.filter((u) => !files.get(u)?.loop)) {
      const l = levels.get(u);
      if (l !== undefined && Number.isFinite(music) && l > music + 15) rec.fel.push(`effekt ${files.get(u).fil} ${db(l - music)} dB starkare än musiken (${db(l)} mot ${db(music)})`);
    }
  }
  await ctx.close();
} catch (e) {
  failed = true;
  console.error(`BLOCKED: ${e.message.split('\n').slice(0, 3).join(' ')}`);
} finally {
  await browser.close();
}
for (const l of lines) {
  const { _url, ...rest } = l;
  print(rest);
}
if (!failed) {
  // Underlag för kvittot (status.mjs): när varje steg senast spelades.
  const proof = path.join(QA, `lucka${o.door}`, 'ljud.json');
  const played = lines.filter((l) => l.steg && l.startade).map((l) => [l.steg, Date.now()]);
  writeJson(proof, { ...readJson(proof, {}), ...Object.fromEntries(played) });
  // Vilka särskilda kontroller som körts (status.mjs påminner om dem vid PASS).
  if (o.flow) { // flow körs bara på äventyr (rad 184)
    const k = path.join(QA, `lucka${o.door}`, 'kontroller.json');
    writeJson(k, { ...readJson(k, {}), flow: Date.now() });
  }
}
process.exit(failed || late ? 2 : 0);
