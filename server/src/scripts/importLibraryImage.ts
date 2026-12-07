/**
 * Importerar en licenskontrollerad bild till installationens gemensamma bildbibliotek.
 * Bilden kopieras till datakatalogen (lagras lokalt, inget beroende av externa bildservrar).
 *
 *   npm run library:import -- --file C:\bilder\vinterby.jpg --category vinterlandskap \
 *     --title "Vinterby i skymning" --source Pexels --author "Fotografens namn" \
 *     --license "Pexels License" --source-url https://www.pexels.com/photo/... [--attribution "..."] [--id fast-id]
 *
 * --id ger bilden ett fast id (A–Z, a–z, 0–9, _ och -), så att en luckas JSON kan referera till samma bild i flera
 * miljöer (t.ex. en worktree och TEST). Finns id:t redan görs ingenting.
 *
 * Kontrollera ALLTID licensen för varje bild innan import (se docs/REQUIREMENTS.md, Bildbibliotek).
 */
import fs from 'node:fs';
import path from 'node:path';
import { parseArgs } from 'node:util';
import { loadConfig } from '../config.js';
import { one, openDb } from '../db/index.js';
import { storeMedia } from '../services/media.js';

const { values } = parseArgs({
  options: {
    file: { type: 'string' },
    category: { type: 'string' },
    title: { type: 'string' },
    source: { type: 'string' },
    author: { type: 'string' },
    license: { type: 'string' },
    'source-url': { type: 'string' },
    attribution: { type: 'string' },
    id: { type: 'string' },
  },
});

for (const key of ['file', 'source', 'license', 'source-url'] as const) {
  if (!values[key]) {
    console.error(`--${key} krävs (licens och källa måste alltid anges för biblioteksbilder)`);
    process.exit(1);
  }
}

const config = loadConfig();
const db = openDb(config.dbPath);
if (values.id && !/^[A-Za-z0-9_-]{1,64}$/.test(values.id)) {
  console.error('--id får bara innehålla A–Z, a–z, 0–9, _ och -');
  process.exit(1);
}
if (values.id && one(db, 'SELECT 1 FROM media WHERE id = ?', values.id)) {
  console.log(`Finns redan: ${values.id}`);
  process.exit(0);
}
const buffer = fs.readFileSync(values.file!);
const row = storeMedia({ db, config, now: () => new Date() }, null, buffer, path.basename(values.file!), {
  category: values.category,
  title: values.title,
  source: values.source,
  author: values.author ?? null,
  license: values.license,
  sourceUrl: values['source-url'],
  attribution: values.attribution ?? null,
  id: values.id,
});
console.log(`Importerad: ${row.title} (${row.width}×${row.height}) id=${row.id}`);
db.close();
