/**
 * Visual QA: öppnar en lucka i lokal TEST i en riktig webbläsare, tar skärmbilder och mäter layouten. Fungerar för alla
 * luckor. Används av agenten visual-qa (.claude/agents/visual-qa.md). Läser och klickar bara.
 *
 *   npm run qa:shots -- --door N                                    alla steg, mobil och desktop
 *   npm run qa:shots -- --door N --steps 1,4 --viewports all        valda steg i fyra storlekar
 *   npm run qa:shots -- --door N --steps 1 --play 1,6,12,18         spelar steget och tar en bild vid varje sekund
 *   … --reduced        prefers-reduced-motion        --out <mapp>   standard: data/local/qa/lucka<N>
 *   … --grow S         följer stegets text och höjd i S sekunder och mäter om när dialogen växer (layoutkontrollerna: scripts/qa/layout.mjs)
 *   … --replay         klickar Spela om och mäter layouten medan dialogen växer tills den är slut (längst --grow S, standard 90 s); ljudet går --fast gånger snabbare (standard 3), bara för layouten
 *   … --act            provar utmaningen med testverktygen (Nollställ, Autofyll, Slutför) och ett riktigt klick på quizsvar; loggar steg, resultat och layout efteråt. Kör qa:user --state complete efteråt (Nollställ rör testanvändarens framsteg).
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
    url: { type: 'string' }, max: { type: 'string' }, grow: { type: 'string', default: '0' }, replay: { type: 'boolean', default: false }, act: { type: 'boolean', default: false }, who: { type: 'string', default: 'visual-qa' }, fast: { type: 'string', default: '3' },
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
    const { ctx, page, errors, dots, open, adventure } = await openDoor(browser, { door: o.door, who: o.who, size: v, url: o.url, reduced: o.reduced });
    const shoot = async (label, extra = {}) => {
      const file = path.join(out, `${label}-${v}${o.reduced ? '-reducerad' : ''}.png`);
      await page.screenshot({ path: file });
      // Vilande steg: vänta in animationer och text som växer (--grow S följer stegets text i S sekunder). Under --play mäts direkt.
      const m = extra.sekund ? await page.evaluate(measureLayout) : await measureSettled(page, { grow: o.replay ? Number(o.grow) || 90 : Number(o.grow), stopAt: o.replay ? '.ds-conversation__replay' : '' });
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
        if (o.act) {
          const info = await page.evaluate(() => ({
            kind: [...(document.querySelector('.adventure__step')?.classList ?? [])].find((c) => c.startsWith('adventure__step--'))?.slice(17),
            verktyg: !![...document.querySelectorAll('button')].find((b) => /^Autofyll/.test(b.textContent.trim())),
          }));
          const akt = [];
          const press = async (name) => {
            const b = page.getByRole('button', { name }).first();
            if (!(await b.count())) return akt.push(name + ': saknas'), false;
            await b.click({ timeout: 4000 }).then(() => akt.push(name), (e) => akt.push(name + ': ' + e.message.split('\n')[0].slice(0, 60)));
            await page.waitForTimeout(1500);
            return true;
          };
          const CHALLENGE = ['logic', 'rebus', 'puzzle', 'chest', 'sorting', 'potion', 'spells', 'map', 'memory', 'sequence', 'guess', 'find', 'wheel', 'explore', 'choice'];
          if (info.kind === 'quiz') {
            await press('Nollställ');
            const choice = page.locator('.ds-choice').first();
            if (await choice.count()) {
              await choice.click({ timeout: 4000 }).then(() => akt.push('klick på svar'), () => akt.push('svar: går inte att klicka'));
              await page.waitForTimeout(2500);
            } else akt.push('inga svarsalternativ (quizet redan klart?)');
            if (info.verktyg) await press('Slutför fråga');
          } else if (CHALLENGE.includes(info.kind) && info.verktyg) {
            await press('Nollställ');
            await press('Autofyll');
            akt.push('markerade efter Autofyll: ' + (await page.locator('.is-test-answer').count()));
            (await page.getByRole('button', { name: 'Slutför alla' }).count()) ? await press('Slutför alla') : await press('Slutför');
            await page.waitForTimeout(3500);
          } else akt.push(info.verktyg ? 'ingen utmaning att provköra' : 'testverktyg saknas');
          const res = await page.evaluate(() => ({
            meddelande: [...document.querySelectorAll('[class*="ds-message--"]')].map((m) => m.textContent.trim().slice(0, 50)).slice(0, 2),
            vidare: [...document.querySelectorAll('.adventure__step .btn')].filter((b) => /Fortsätt|Nästa|Vidare|Till |Läs|Öppna|Se /.test(b.textContent) && !b.disabled).map((b) => b.textContent.trim().slice(0, 30)).slice(0, 2),
          }));
          await page.waitForTimeout(500);
          await shoot('steg' + n + '-akt', { kind: info.kind, akt, ...res });
          return;
        }
        if (o.click) {
          await page.getByRole('button', { name: o.click }).first().click({ timeout: 5000 });
          await page.waitForTimeout(Math.min(20, Number(o.wait)) * 1000);
        }
        await page.evaluate(() => document.querySelector('.sheet')?.scrollTo({ top: 0, behavior: 'instant' }));
        await page.waitForTimeout(150);
        await shoot(`steg${n}${o.click ? '-klick' : ''}`);
      }, o.replay ? 130000 : STEP_MS + Math.max(0, ...play) * 1000);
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
if (!failed && !late && (o.replay || o.act || o.play)) {
  // Vilka särskilda kontroller som körts (status.mjs påminner om dem vid PASS).
  const k = path.join(path.resolve('data/local/qa'), `lucka${o.door}`, 'kontroller.json');
  let old = {};
  try {
    old = JSON.parse(fs.readFileSync(k, 'utf8'));
  } catch {}
  fs.mkdirSync(path.dirname(k), { recursive: true });
  const now = Date.now();
  fs.writeFileSync(k, JSON.stringify({ ...old, ...(o.replay ? { replay: now } : {}), ...(o.act ? { act: now } : {}), ...(o.play ? { play: now } : {}) }));
}
process.exit(failed || late ? 2 : 0);
