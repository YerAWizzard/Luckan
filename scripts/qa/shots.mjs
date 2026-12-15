/**
 * Visual QA: öppnar en lucka i lokal TEST i en riktig webbläsare, tar skärmbilder och mäter layouten. Fungerar för alla
 * luckor. Används av agenten visual-qa (.claude/agents/visual-qa.md). Läser och klickar bara.
 *
 *   npm run qa:shots -- --door N                                    alla steg, mobil och desktop
 *   npm run qa:shots -- --door N --steps 1,4 --viewports all        valda steg i fyra storlekar
 *   npm run qa:shots -- --door N --steps 1 --play 1,6,12,18         spelar steget och tar en bild vid varje sekund
 *   … --reduced        prefers-reduced-motion        --out <mapp>   standard: data/local/qa/lucka<N>
 *   … --grow S         följer stegets text och höjd i S sekunder och mäter om när dialogen växer (layoutkontrollerna: scripts/qa/layout.mjs)
 *   … --click "text"   klickar på knappen med texten innan bilden tas (popup, quizsvar), --wait S väntar S sekunder efter klicket
 *
 * Kör först: npm run qa:user -- --door N --state complete (alla sidor) eller --state fresh (första besöket, för --play).
 */
import fs from 'node:fs';
import path from 'node:path';
import { parseArgs } from 'node:util';
import { measureLayout, measureSettled } from './layout.mjs';
import { blocked, deadline, guard, launch, openDoor, print, SIZES, selectStep, STEP_MS, stepList } from './browser.mjs';

const { values: o } = parseArgs({
  options: {
    door: { type: 'string' }, steps: { type: 'string', default: 'all' }, viewports: { type: 'string', default: 'mobil,desktop' },
    play: { type: 'string' }, click: { type: 'string' }, wait: { type: 'string', default: '1.4' }, reduced: { type: 'boolean', default: false }, out: { type: 'string' },
    url: { type: 'string' }, max: { type: 'string' }, grow: { type: 'string', default: '0' },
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

let failed = false;
try {
  for (const v of viewports) {
    const { ctx, page, errors, dots, open, adventure } = await openDoor(browser, { door: o.door, who: 'visual-qa', size: v, url: o.url, reduced: o.reduced });
    const shoot = async (label, extra = {}) => {
      const file = path.join(out, `${label}-${v}${o.reduced ? '-reducerad' : ''}.png`);
      await page.screenshot({ path: file });
      // Vilande steg: vänta in animationer och text som växer (--grow S följer stegets text i S sekunder). Under --play mäts direkt.
      const m = extra.sekund ? await page.evaluate(measureLayout) : await measureSettled(page, { grow: Number(o.grow) });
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
