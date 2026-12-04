/**
 * Lägger in innehållet i en lucka från en JSON-fil med { "blocks": [...] }. Filen hör hemma i datakatalogen
 * och checkas aldrig in: den innehåller facit och belöning.
 *
 *   npm run door:import -- --file data/lucka.json --year 2026 --door 2 [--replace]
 *
 * Utan --replace prövas filen och det som skulle ersättas visas, men inget sparas.
 */
import fs from 'node:fs';
import { parseArgs } from 'node:util';
import { z } from 'zod';
import { loadConfig } from '../config.js';
import { all, openDb } from '../db/index.js';
import { blockInputSchema, blockMediaIds, parseBlock } from '../services/blocks.js';
import { replaceBlocks } from '../services/calendars.js';
import type { AdventureData } from '../services/adventure.js';

const { values } = parseArgs({
  options: { file: { type: 'string' }, year: { type: 'string' }, door: { type: 'string' }, replace: { type: 'boolean' } },
});
const stop = (message: string): never => {
  console.error(message);
  process.exit(1);
};
if (!values.file || !values.year || !values.door) stop('--file, --year och --door krävs');

const config = loadConfig();
const db = openDb(config.dbPath);
const input = z.object({ blocks: z.array(blockInputSchema).min(1) }).parse(JSON.parse(fs.readFileSync(values.file!, 'utf8')));
const blocks = input.blocks.map(parseBlock);

for (const b of blocks) {
  if (b.type !== 'adventure') continue;
  const empty = (b.data as unknown as AdventureData).steps.some((s) => s.kind === 'reward' && !s.text && !s.value && !s.code && !s.giftMediaId);
  if (empty && config.env === 'prod') stop('Belöningen är tom. Fyll i den innan luckan läggs in i PROD.');
  if (empty) console.warn('OBS: belöningen är tom.');
}

const doors = all<{ id: string; calendar_id: string; name: string; label: string; opened: number; owner_id: string }>(
  db,
  `SELECT d.id, d.calendar_id, c.name, c.owner_id, d.label, (SELECT COUNT(*) FROM door_openings o WHERE o.door_id = d.id) AS opened
   FROM doors d JOIN calendars c ON c.id = d.calendar_id WHERE c.year = ? AND d.label = ?`,
  Number(values.year),
  values.door!,
);
if (doors.length !== 1) stop(`Hittade ${doors.length} luckor med etikett ${values.door} år ${values.year}; det måste vara exakt en.`);
const door = doors[0];

for (const id of blocks.flatMap((b) => blockMediaIds(b.type, b.data))) {
  if (!all(db, 'SELECT 1 FROM media WHERE id = ? AND (owner_id = ? OR owner_id IS NULL)', id, door.owner_id).length) stop(`Filen ${id} finns inte i mediabiblioteket.`);
}
const before = all<{ type: string }>(db, 'SELECT type FROM content_blocks WHERE door_id = ?', door.id);
console.log(`[${config.env.toUpperCase()}] ${door.name}, lucka ${door.label}. Öppnad av ${door.opened}. Ersätter: ${before.map((b) => b.type).join(', ') || 'inget'}.`);
if (!values.replace) console.log('Inget sparades. Kör igen med --replace för att ersätta innehållet.');
else {
  // Filen saknar block-id. Behåll befintliga id (samma plats och typ), annars raderas blocket och med det
  // spelarnas framsteg, och öppna sidor får "Innehållet hittades inte".
  const existing = all<{ id: string; type: string }>(db, 'SELECT id, type FROM content_blocks WHERE door_id = ? ORDER BY position', door.id);
  blocks.forEach((b, i) => {
    if (!b.id && existing[i]?.type === b.type) b.id = existing[i].id;
  });
  replaceBlocks(db, door.id, blocks);
  console.log('Innehållet är sparat.');
}
db.close();
