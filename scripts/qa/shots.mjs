/**
 * Visual QA: öppnar en lucka i lokal TEST i en riktig webbläsare, tar skärmbilder och mäter layouten. Fungerar för alla
 * luckor. Används av agenten visual-qa (.claude/agents/visual-qa.md). Läser och klickar bara.
 *
 *   npm run qa:shots -- --door N                                    alla steg, mobil och desktop
 *   npm run qa:shots -- --door N --steps 1,4 --viewports all        valda steg i fyra storlekar
 *   npm run qa:shots -- --door N --steps 1 --play 1,6,12,18         spelar steget och tar en bild vid varje sekund
 *   … --reduced        prefers-reduced-motion        --out <mapp>   standard: data/local/qa/lucka<N>
 *   … --click "text"   klickar på knappen med texten innan bilden tas (popup, quizsvar), --wait S väntar S sekunder efter klicket
 *
 * Kör först: npm run qa:user -- --door N --state complete (alla sidor) eller --state fresh (första besöket, för --play).
 */
import fs from 'node:fs';
import path from 'node:path';
import { parseArgs } from 'node:util';
import { blocked, deadline, guard, launch, openDoor, print, SIZES, selectStep, STEP_MS, stepList } from './browser.mjs';

const { values: o } = parseArgs({
  options: {
    door: { type: 'string' }, steps: { type: 'string', default: 'all' }, viewports: { type: 'string', default: 'mobil,desktop' },
    play: { type: 'string' }, click: { type: 'string' }, wait: { type: 'string', default: '1.4' }, reduced: { type: 'boolean', default: false }, out: { type: 'string' },
    url: { type: 'string' }, max: { type: 'string' },
  },
});
if (!o.door) blocked('--door saknas');
const viewports = o.viewports === 'all' ? Object.keys(SIZES) : o.viewports.split(',');
for (const v of viewports) if (!SIZES[v]) blocked(`okänd viewport ${v} (${Object.keys(SIZES).join(', ')})`);
const out = path.resolve(o.out ?? `data/local/qa/lucka${o.door}`);
fs.mkdirSync(out, { recursive: true });
const until = deadline(o.max);
let late = false;
const browser = await launch();

/** Körs i sidan: mått och vanliga layoutfel. */
function measure() {
  const px = (n) => Math.round(n * 10) / 10;
  const sheet = document.querySelector('.sheet') ?? document.documentElement;
  const box = (sel) => {
    const el = document.querySelector(sel);
    if (!el) return undefined;
    const r = el.getBoundingClientRect();
    const c = getComputedStyle(el);
    const same = (l) => (new Set(l).size === 1 ? l[0] : l.join('/'));
    const sides = ['Top', 'Right', 'Bottom', 'Left'];
    const border = same(sides.map((s) => `${c[`border${s}Width`]} ${c[`border${s}Color`]}`));
    const radius = same(['TopLeft', 'TopRight', 'BottomRight', 'BottomLeft'].map((s) => c[`border${s}Radius`]));
    return `x ${px(r.left)} y ${px(r.top)} ${px(r.width)}×${px(r.height)}, ram ${border}, hörn ${radius}, padding ${c.padding}`;
  };
  const visible = (el) => {
    const r = el.getBoundingClientRect();
    return r.width > 0 && r.height > 0 && getComputedStyle(el).visibility !== 'hidden';
  };
  const name = (el) => (el.getAttribute('aria-label') || el.textContent || el.className || el.tagName).trim().slice(0, 40);
  const controls = [...document.querySelectorAll('.sheet button, .sheet a[href]')].filter((el) => visible(el) && !/^(Autofyll|Slutför|Nollställ)/.test(el.textContent.trim()));
  const issues = [];
  if (sheet.scrollWidth > sheet.clientWidth + 1) issues.push(`horisontell scroll: ${sheet.scrollWidth} > ${sheet.clientWidth}`);
  for (const el of controls) {
    const r = el.getBoundingClientRect();
    if (r.left < -1 || r.right > innerWidth + 1) issues.push(`utanför skärmen: ${name(el)}`);
    if (innerWidth < 768 && Math.min(r.width, r.height) < 34) issues.push(`liten klickyta ${px(r.width)}×${px(r.height)}: ${name(el)}`);
  }
  for (const el of document.querySelectorAll('.adventure__step :is(h3, p, button, .ds-line)'))
    if (visible(el) && el.scrollWidth > el.clientWidth + 2 && getComputedStyle(el).display !== 'inline') issues.push(`text bredare än sin ruta: ${name(el)}`);
  // Namn bryts aldrig över flera rader.
  for (const el of document.querySelectorAll('.ds-dialog__speaker, .ds-conversation__cast figcaption'))
    if (visible(el) && !/\s/.test(el.textContent.trim()) && el.getBoundingClientRect().height > parseFloat(getComputedStyle(el).fontSize) * 2) issues.push(`brutet namn: ${name(el)}`);
  // Knappar och text mot ramen de ligger i (steget, vouchern, popupen): minst 16 px på alla sidor.
  for (const ram of document.querySelectorAll('.adventure__step, .voucher, [role="dialog"].pv-popup')) {
    const f = ram.getBoundingClientRect();
    if (!visible(ram) || (getComputedStyle(ram).borderTopWidth === '0px' && getComputedStyle(ram).borderBottomWidth === '0px' && getComputedStyle(ram).backgroundImage === 'none')) continue;
    for (const el of ram.querySelectorAll('button, a.btn, h2, h3, p, li')) {
      if (!visible(el) || !el.textContent.trim() || getComputedStyle(el).position === 'absolute' || el.closest('[aria-hidden="true"]')) continue;
      // Text mäts utan elementets egen padding (rubriker kan fylla hela bredden), knappar med sin kant.
      const k = el.getBoundingClientRect();
      const c = getComputedStyle(el);
      const p = (s) => (el.matches('button, a.btn') ? 0 : parseFloat(c[`padding${s}`]));
      const e = { left: k.left + p('Left'), right: k.right - p('Right'), top: k.top + p('Top'), bottom: k.bottom - p('Bottom') };
      const sida = { vänster: e.left - f.left, höger: f.right - e.right, överkant: e.top - f.top, nederkant: f.bottom - e.bottom };
      const kort = Object.entries(sida).filter(([, v]) => v < 16);
      if (kort.length) issues.push(`${Object.values(sida).some((v) => v < 2) ? 'ligger på ramen' : 'för liten padding'}: ${name(el)} (${kort.map(([k, v]) => `${k} ${px(v)} px`).join(', ')})`);
    }
  }
  // Bild och kort är ett kort (design-system.css): samma kanter, ram och hörn, ingen glipa.
  const bild = document.querySelector('.live-stage--banner, .adv-banner');
  const kort = document.querySelector('.adventure__step.has-banner');
  if (bild && kort) {
    const [b, k] = [bild.getBoundingClientRect(), kort.getBoundingClientRect()];
    const [cb, ck] = [getComputedStyle(bild), getComputedStyle(kort)];
    if (Math.abs(b.left - k.left) > 1 || Math.abs(b.right - k.right) > 1) issues.push(`bild och kort linjerar inte: ${px(b.left)}–${px(b.right)} mot ${px(k.left)}–${px(k.right)}`);
    // Bilden kan stå kvar (sticky) medan kortet rullar under den, så bara en glipa är ett fel.
    if (k.top - b.bottom > 1) issues.push(`glipa mellan bild och kort: ${px(k.top - b.bottom)} px`);
    if (cb.borderLeft !== ck.borderLeft || cb.borderRight !== ck.borderRight) issues.push(`bild och kort har olika ram: ${cb.borderLeft} mot ${ck.borderLeft}`);
    if (cb.borderTopLeftRadius !== ck.borderBottomLeftRadius || cb.borderTopRightRadius !== ck.borderBottomRightRadius) issues.push(`bild och kort har olika hörn: ${cb.borderTopLeftRadius} mot ${ck.borderBottomLeftRadius}`);
  }
  return { scroll: `${Math.round(sheet.scrollHeight)}/${sheet.clientHeight}`, bild: box('.live-stage--banner, .adv-banner'), panel: box('.adventure__step'), issues: [...new Set(issues)] };
}

let failed = false;
try {
  for (const v of viewports) {
    const { ctx, page, errors, dots, open, adventure } = await openDoor(browser, { door: o.door, who: 'visual-qa', size: v, url: o.url, reduced: o.reduced });
    const shoot = async (label, extra = {}) => {
      const file = path.join(out, `${label}-${v}${o.reduced ? '-reducerad' : ''}.png`);
      await page.screenshot({ path: file });
      const m = await page.evaluate(measure);
      const [total, seen] = m.scroll.split('/').map(Number);
      const files = [file];
      if (total > seen + 8 && !extra.sekund) {
        await page.evaluate(() => (document.querySelector('.sheet') ?? document.scrollingElement).scrollTo({ top: 1e6, behavior: 'instant' }));
        await page.waitForTimeout(150);
        files.push(file.replace('.png', '-nederst.png'));
        await page.screenshot({ path: files[1] });
      }
      print({ sida: label, viewport: `${v} ${SIZES[v].join('×')}`, ...extra, ...m, spelar: (await page.evaluate(() => window.__playing())).map((a) => a.fil), fel: errors.splice(0), bilder: files.map((f) => path.relative(process.cwd(), f).replaceAll('\\', '/')) });
    };
    if (!adventure) {
      await page.waitForTimeout(2500);
      await shoot('lucka');
    }
    const todo = adventure ? stepList(o.steps, open) : [];
    for (const [i, n] of todo.entries()) {
      if (late || Date.now() > until) {
        late = true;
        print({ sida: `steg${n}`, viewport: v, fel: [`EJ GRANSKAD: tidsgränsen (--max) nåddes (${todo.slice(i).join(',')} återstår)`] });
        break;
      }
      if (n > open) {
        print({ sida: `steg${n}`, viewport: v, fel: ['EJ GRANSKAD: steget är låst, kör qa:user --state complete'] });
        continue;
      }
      const play = o.play ? o.play.split(',').map(Number) : [];
      const r = await guard(async () => {
        const bad = await selectStep(dots, n);
        if (bad) errors.push(bad);
        const started = Date.now();
        if (o.play) {
          for (const s of play) {
            await page.waitForTimeout(Math.max(0, s * 1000 - (Date.now() - started)));
            await shoot(`steg${n}-${s}s`, { sekund: s });
          }
          return;
        }
        await page.waitForTimeout(1600);
        if (o.click) {
          await page.getByRole('button', { name: o.click }).first().click({ timeout: 5000 });
          await page.waitForTimeout(Math.min(20, Number(o.wait)) * 1000);
        }
        await page.evaluate(() => document.querySelector('.sheet')?.scrollTo({ top: 0, behavior: 'instant' }));
        await page.waitForTimeout(150);
        await shoot(`steg${n}${o.click ? '-klick' : ''}`);
      }, STEP_MS + Math.max(0, ...play) * 1000);
      if (r.fel) print({ sida: `steg${n}`, viewport: v, fel: [`EJ GRANSKAD: ${r.fel}`] });
    }
    await ctx.close();
  }
} catch (e) {
  failed = true;
  console.error(`BLOCKED: ${e.message.split('\n').slice(0, 3).join(' ')}`);
} finally {
  await browser.close();
}
process.exit(failed || late ? 2 : 0);
