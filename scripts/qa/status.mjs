/**
 * QA-kvittot, per område och lucka: npm run qa:status -- visual|audio PASS|FAIL|BLOCKED --doors 14,13 --note "kort"
 * Före användarens manuella godkännande: npm run qa:status -- visual SNABB --doors 19 (kräver färska skärmbilder av de ändrade
 * stegen, ingen regression; gäller både bild och ljud för hooken men inte inför publicering).
 * Gäller exakt de ändringar som finns just nu. PASS vägras om varje utpekat steg inte har ett färskt underlag: skärmbilder
 * (visual) eller en ljudkörning (audio) som är nyare än senaste ändringen. Läses av hookarna (gate.mjs).
 */
import fs from 'node:fs';
import path from 'node:path';
import { parseArgs } from 'node:util';
import { DOMAINS, pending, QA, readJson, ROOT, saveStatus } from './files.mjs';

const { values: o, positionals: [domain, verdict] } = parseArgs({ allowPositionals: true, options: { doors: { type: 'string' }, note: { type: 'string', default: '' } } });
const stop = (m) => {
  console.error(m);
  process.exit(1);
};
if (!DOMAINS.includes(domain) || !['PASS', 'FAIL', 'BLOCKED', 'SNABB'].includes(verdict) || (verdict === 'SNABB' && domain !== 'visual') || !/^\d+(,\d+)*$/.test(o.doors ?? '')) stop('Ange visual eller audio, PASS, FAIL eller BLOCKED och --doors N,M');
const list = o.doors.split(',');

if (verdict === 'PASS' || verdict === 'SNABB') {
  const { todo, list: known } = pending();
  for (const door of list) {
    const t = todo[domain][door];
    if (!t) continue;
    const newest = Math.max(0, ...t.files.map((f) => path.join(ROOT, f)).filter((f) => fs.existsSync(f)).map((f) => fs.statSync(f).mtimeMs));
    const dir = path.join(QA, `lucka${door}`);
    const adventure = known.some((d) => String(d.door) === door && d.steps.length);
    const steps = adventure ? (verdict === 'SNABB' ? t.changed : [...t.changed, ...t.regression]) : [0];
    let seen;
    if (domain === 'visual') {
      const fresh = fs.existsSync(dir) ? fs.readdirSync(dir).filter((f) => f.endsWith('.png') && fs.statSync(path.join(dir, f)).mtimeMs > newest) : [];
      seen = (s) => fresh.some((f) => (s ? f.startsWith(`steg${s}-`) : f.startsWith('lucka-')));
    } else {
      const log = readJson(path.join(dir, 'ljud.json'), {});
      seen = (s) => (log[s || 'lucka'] ?? 0) > newest;
    }
    const missing = steps.filter((s) => !seen(s));
    if (adventure && verdict === 'PASS') {
      // Särskilda kontroller (påminnelse, stoppar inte): växande dialog, animationsstart, utmaningar via testverktyg, ljudstart.
      const done = readJson(path.join(dir, 'kontroller.json'), {});
      const want = domain === 'visual' ? [['replay', '--replay (växande dialog)'], ['play', '--play (animationsstart, steg 1 fresh)'], ['act', '--act (utmaningar via testverktygen)']] : [['flow', '--flow (spärrat ljud, ljudstart, stegbyte)']];
      const none = want.filter(([k]) => !((done[k] ?? 0) > newest)).map(([, t]) => t);
      if (none.length) console.error(`OBS lucka ${door}: inte körda sedan senaste ändringen: ${none.join('; ')}. Redovisa dem som ej granskade i noten om de inte är relevanta.`);
    }
    if (missing.length) stop(`PASS vägras: lucka ${door} saknar färskt underlag för ${adventure ? `steg ${missing.join(',')}` : 'sidan'}. Kör ${domain === 'visual' ? 'qa:shots och granska bilderna' : 'qa:audio'}.`);
  }
}
saveStatus(domain, verdict, list, o.note);
if (verdict === 'SNABB') saveStatus('audio', verdict, list, o.note);
console.log(`Kvitto: ${domain} ${verdict} för lucka ${list.join(', ')}.`);
