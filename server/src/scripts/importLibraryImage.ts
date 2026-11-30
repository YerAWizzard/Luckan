/**
 * Importerar en licenskontrollerad bild till installationens gemensamma bildbibliotek.
 * Bilden kopieras till datakatalogen (lagras lokalt, inget beroende av externa bildservrar).
 *
 *   npm run library:import -- --file C:\bilder\vinterby.jpg --category vinterlandskap \
 *     --title "Vinterby i skymning" --source Pexels --author "Fotografens namn" \
 *     --license "Pexels License" --source-url https://www.pexels.com/photo/... [--attribution "..."]
 *
 * Kontrollera ALLTID licensen för varje bild innan import (se docs/REQUIREMENTS.md, Bildbibliotek).
 */
import fs from 'node:fs';
import path from 'node:path';
import { parseArgs } from 'node:util';
import { loadConfig } from '../config.js';
import { openDb } from '../db/index.js';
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
const buffer = fs.readFileSync(values.file!);
const row = storeMedia({ db, config, now: () => new Date() }, null, buffer, path.basename(values.file!), {
  category: values.category,
  title: values.title,
  source: values.source,
  author: values.author ?? null,
  license: values.license,
  sourceUrl: values['source-url'],
  attribution: values.attribution ?? null,
});
console.log(`Importerad: ${row.title} (${row.width}×${row.height}) id=${row.id}`);
db.close();
