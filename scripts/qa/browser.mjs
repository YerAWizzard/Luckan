/**
 * Gemensam webbläsardel för qa:shots och qa:audio: startar Chrome/Edge (playwright-core), loggar in testanvändaren i lokal
 * TEST, öppnar en lucka och loggar ljud. Avslutar med kod 2 (BLOCKED) om TEST eller webbläsaren inte går att använda.
 */
import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright-core';

export const SIZES = { mobil: [390, 844], liten: [320, 640], tablet: [768, 1024], desktop: [1440, 900], granska: [1700, 1440] };
export const blocked = (why) => {
  console.error(`BLOCKED: ${why}`);
  process.exit(2);
};

export async function launch() {
  const args = ['--autoplay-policy=no-user-gesture-required', '--mute-audio'];
  return chromium
    .launch({ channel: 'chrome', args })
    .catch(() => chromium.launch({ channel: 'msedge', args }))
    .catch((e) => blocked(`webbläsaren startar inte: ${e.message.split('\n')[0]}`));
}

/** Ljudlogg i sidan: ljudelement (start, paus, slut, fel) och repliker genom Web Audio. window.__playing() = det som hörs nu. */
function audioLog() {
  const t0 = performance.now();
  const s = () => Math.round((performance.now() - t0) / 100) / 10;
  const el = new Map();
  window.__audio = [];
  const name = (a) => decodeURIComponent((a.currentSrc || a.src || el.get(a) || '').split('/').pop());
  const play = HTMLMediaElement.prototype.play;
  HTMLMediaElement.prototype.play = function () {
    if (!el.has(this)) {
      el.set(this, this.currentSrc || this.src);
      for (const ev of ['playing', 'pause', 'ended', 'error']) this.addEventListener(ev, () => window.__audio.push({ t: s(), ev, fil: name(this), url: el.get(this), vol: Math.round(this.volume * 1000) / 1000, loop: this.loop }));
    }
    return play.call(this);
  };
  const start = AudioBufferSourceNode.prototype.start;
  AudioBufferSourceNode.prototype.start = function (...a) {
    window.__audio.push({ t: s(), ev: 'replik', fil: `webaudio ${(this.buffer?.duration ?? 0).toFixed(1)} s` });
    return start.apply(this, a);
  };
  // Ljud som går genom Web Audio (lucka 2 och 3, iOS) styrs av en GainNode, inte av elementet: mät signalen som når högtalaren.
  const routed = new WeakSet();
  const source = AudioContext.prototype.createMediaElementSource;
  AudioContext.prototype.createMediaElementSource = function (a) {
    routed.add(a);
    return source.call(this, a);
  };
  const meters = new Map();
  const contexts = new Set();
  const connect = AudioNode.prototype.connect;
  AudioNode.prototype.connect = function (to, ...rest) {
    if (this.context instanceof AudioContext) contexts.add(this.context);
    if (to instanceof AudioDestinationNode && this.context instanceof AudioContext) {
      if (!meters.has(this.context)) meters.set(this.context, this.context.createAnalyser());
      connect.call(this, meters.get(this.context));
    }
    return connect.call(this, to, ...rest);
  };
  /** Toppnivå just nu (0–1) för allt ljud genom Web Audio. */
  window.__level = () => Math.max(0, ...[...meters.values()].map((m) => {
    const b = new Float32Array(m.fftSize);
    m.getFloatTimeDomainData(b);
    return b.reduce((x, v) => Math.max(x, Math.abs(v)), 0);
  }));
  window.__contexts = () => [...contexts];
  window.__now = s;
  window.__playing = () => [...el.keys()].filter((a) => !a.paused && !a.ended).map((a) => ({ fil: name(a), url: el.get(a), vol: Math.round(a.volume * 1000) / 1000, loop: a.loop, webaudio: routed.has(a) || undefined }));
}

/** Öppnar luckan inloggad som who. Ger sidan, stegprickarna, antal nåbara steg och en fellista som töms av anroparen. */
export async function openDoor(browser, { door, who, size, url = 'http://localhost:5274', reduced = false }) {
  if (!/^http:\/\/(localhost|127\.0\.0\.1):\d+$/.test(url)) blocked('bara lokal TEST (localhost) får granskas');
  let login;
  try {
    login = JSON.parse(fs.readFileSync(`data/local/qa-user-${who}.json`, 'utf8'));
  } catch {
    blocked(`testanvändaren ${who} saknas, kör npm run qa:user -- --who ${who}`);
  }
  const [width, height] = SIZES[size];
  const session = path.resolve(`data/local/qa-session-${who}.json`);
  const ctx = await browser.newContext({ viewport: { width, height }, isMobile: width < 768, hasTouch: width < 768, reducedMotion: reduced ? 'reduce' : 'no-preference', storageState: fs.existsSync(session) ? session : undefined });
  const page = await ctx.newPage();
  page.setDefaultTimeout(8000);
  page.setDefaultNavigationTimeout(15000);
  const errors = [];
  page.on('console', (m) => ['error', 'warning'].includes(m.type()) && errors.push(`${m.type()}: ${m.text().replace(/\s+/g, ' ').slice(0, 320)}`));
  page.on('pageerror', (e) => errors.push(`undantag: ${e.message.slice(0, 200)}`));
  page.on('response', (r) => r.status() >= 400 && !r.url().includes('/auth/') && errors.push(`HTTP ${r.status()} ${new URL(r.url()).pathname}`));
  await page.addInitScript(audioLog);
  const calendar = `${url}/kalender/${login.calendarId}`;
  await page.goto(calendar, { waitUntil: 'networkidle' }).catch((e) => blocked(`TEST svarar inte på ${url}: ${e.message.split('\n')[0]}`));
  // Etiketten kan vara annat än ett tal ("24½", "Nyårsafton"). 0 = kalendersidan, där lucka 1 visar att inloggningen gäller.
  const button = page.locator(`button[aria-label^=${JSON.stringify(`Lucka ${String(door) === '0' ? 1 : door},`)}]`);
  if (!(await button.count())) {
    // Vanlig inloggning på sidan, precis som en användare.
    await page.goto(url, { waitUntil: 'networkidle' });
    await page.getByRole('tab', { name: 'Användarnamn' }).click();
    const fields = page.locator('form input');
    await fields.nth(0).fill(login.username);
    await fields.nth(1).fill(login.password);
    await page.getByRole('button', { name: 'Logga in' }).click();
    await page.waitForURL(/kalend/, { timeout: 10000 }).catch(() => blocked(`inloggningen misslyckades, kör npm run qa:user -- --who ${who}`));
    await ctx.storageState({ path: session });
    errors.length = 0;
    await page.goto(calendar, { waitUntil: 'networkidle' });
  }
  // Lucka 0 = kalendersidan, utan att någon lucka öppnas.
  if (String(door) === '0') return { ctx, page, errors, dots: null, open: 0, adventure: false };
  await button.first().click({ timeout: 10000 }).catch(() => blocked(`lucka ${door} går inte att öppna i kalendern`));
  await page.locator('.sheet').waitFor({ timeout: 20000 }).catch(() => blocked(`lucka ${door} öppnades inte`));
  // Luckor utan äventyr (bild, text, film) har inga steg: då granskas hela luckan som en sida.
  const adventure = await page.locator('.adventure__nav').waitFor({ timeout: 8000 }).then(() => true, () => false);
  const dots = page.locator('.adventure__nav button');
  const open = adventure ? await dots.evaluateAll((l) => l.filter((b) => !b.disabled).length) : 0;
  return { ctx, page, errors, dots, open, adventure };
}
export const stepList = (steps, open) => (steps === 'all' ? Array.from({ length: open }, (_, i) => i + 1) : steps.split(',').map(Number));
export const print = (r) => console.log(JSON.stringify(Object.fromEntries(Object.entries(r).filter(([, x]) => x !== undefined && !(Array.isArray(x) && !x.length)))));

/**
 * Byter steg. Ligger pricken utanför vyn (många steg, nav utan radbrytning) eller är täckt faller klicket tillbaka på
 * dispatchEvent, så att granskningen fortsätter. Ger felet som text, annars undefined.
 */
export async function selectStep(dots, n) {
  const dot = dots.nth(n - 1);
  try {
    await dot.click({ timeout: 4000 });
    return undefined;
  } catch {
    await dot.dispatchEvent('click').catch(() => {});
    return `stegpricken ${n} går inte att klicka (utanför skärmen eller täckt)`;
  }
}
/** Kör fn men ger upp efter ms. Ger { fel } vid timeout eller undantag, annars { ok: true }. */
export async function guard(fn, ms) {
  let timer;
  const stop = new Promise((res) => (timer = setTimeout(() => res({ fel: `tidsgräns ${Math.round(ms / 1000)} s` }), ms)));
  try {
    return await Promise.race([fn().then(() => ({ ok: true })), stop]);
  } catch (e) {
    return { fel: e.message.split('\n')[0].slice(0, 160) };
  } finally {
    clearTimeout(timer);
  }
}
/** --max: total tid i ms för körningen (standard 240 s). */
export const deadline = (max) => Date.now() + (Number(max) > 0 ? Number(max) : 240) * 1000;
export const STEP_MS = 25000;
