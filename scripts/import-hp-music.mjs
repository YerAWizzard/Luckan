// Lägger in egna, köpta Harry Potter-spår i lucka 5 i skyddad lagring (protected/hp/, nås bara inloggad via
// /api/protected/hp/). Lägg aldrig skyddad musik i web/public. Letar rekursivt i angivna mappar
// (standard: Hämtade filer och Musik) efter MP3-filer vars namn innehåller spårets titel, och kopierar dem med rätt
// filnamn. Volymen per spår sätts i web/src/calendar/sound.ts. Användning: npm run music:hp -- [mapp ...]
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';

const TRACKS = {
  hedwig: "hedwig's theme",
  sorting: 'entry into the great hall',
  potions: "fluffy's harp",
  wondrous: "harry's wondrous world",
  christmas: 'christmas at hogwarts',
};
const dest = path.resolve('protected/hp');
fs.mkdirSync(dest, { recursive: true });
const roots = process.argv.slice(2).length ? process.argv.slice(2) : [path.join(os.homedir(), 'Downloads'), path.join(os.homedir(), 'Music')];
const norm = (s) => s.toLowerCase().replace(/[’`]/g, "'").replace(/[_]/g, ' ');

const files = [];
const walk = (dir, depth = 0) => {
  if (depth > 5) return;
  let entries = [];
  try { entries = fs.readdirSync(dir, { withFileTypes: true }); } catch { return; }
  for (const e of entries) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p, depth + 1);
    else if (/\.(mp3|flac|m4a|wav)$/i.test(e.name)) files.push(p);
  }
};
roots.forEach((r) => walk(r));

let missing = 0;
for (const [name, title] of Object.entries(TRACKS)) {
  const hits = files.filter((f) => norm(path.basename(f)).includes(title));
  const mp3 = hits.find((f) => /\.mp3$/i.test(f));
  if (mp3) {
    fs.copyFileSync(mp3, path.join(dest, `${name}.mp3`));
    console.log(`✓ ${name}.mp3  ←  ${mp3}`);
  } else {
    missing++;
    console.log(hits.length ? `✗ ${name}.mp3: hittade bara ${path.extname(hits[0])} (${hits[0]}). Ladda ner albumet som MP3 320.` : `✗ ${name}.mp3: hittade inget spår med "${title}" i namnet.`);
  }
}
console.log(missing ? `\n${missing} spår saknas. Sökte i: ${roots.join(', ')}` : '\nAlla fem spåren ligger på plats i protected/hp/ (skyddad lagring).');
