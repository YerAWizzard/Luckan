/**
 * Testanvändarna för Visual QA och Audio QA (--who, en var så att de kan arbeta samtidigt; bara lokal TEST, aldrig PROD): egen inloggning, egna framsteg, alla luckor upplåsta och
 * testverktygen påslagna. Riktiga användares framsteg rörs aldrig.
 *
 *   npm run qa:user                               skapar användaren (en gång) och låser upp alla luckor
 *   npm run qa:user -- --door N --state fresh    nollställer testanvändarens framsteg i luckan (som ett första besök)
 *   npm run qa:user -- --door N --state complete slutför luckan för testanvändaren, så att alla sidor går att öppna
 *
 * Lösenordet slumpas och sparas i <datakatalog>/qa-user-<namn>.json (ignoreras av Git). Det läses av scripts/qa/shots.mjs.
 */
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { parseArgs } from 'node:util';
import { loadConfig } from '../config.js';
import { all, one, openDb, run } from '../db/index.js';
import { hashPassword, newId } from '../lib/crypto.js';
import { completeAdventure, readAdventure } from '../services/adventure.js';
import { completeDoorAdventures, loadProgress, saveProgress } from '../services/calendars.js';
import { parseJson } from '../services/rows.js';

const { values } = parseArgs({ options: { door: { type: 'string' }, state: { type: 'string' }, who: { type: 'string', default: 'visual-qa' } } });
const USERNAME = values.who;
const NAMES: Record<string, string> = { 'visual-qa': 'Visual QA (test)', 'audio-qa': 'Audio QA (test)' };
const stop = (message: string): never => {
  console.error(message);
  process.exit(1);
};
if (!NAMES[USERNAME]) stop('--who är visual-qa eller audio-qa');
const config = loadConfig();
if (config.env === 'prod') stop('QA-användaren får inte skapas i PROD.');
if (values.state && !['fresh', 'complete'].includes(values.state)) stop('--state är fresh eller complete');

const db = openDb(config.dbPath);
const now = new Date().toISOString();
const calendar = one<{ id: string; owner_id: string }>(db, "SELECT id, owner_id FROM calendars WHERE status = 'published' ORDER BY year DESC LIMIT 1");
if (!calendar) throw new Error('Ingen publicerad kalender finns i TEST.');

const file = path.join(config.dataDir, `qa-user-${USERNAME}.json`);
let user = one<{ id: string }>(db, 'SELECT id FROM users WHERE username = ?', USERNAME);
if (!user || !fs.existsSync(file)) {
  const password = crypto.randomBytes(18).toString('base64url');
  const hash = await hashPassword(password);
  if (user) run(db, 'UPDATE users SET password_hash = ?, updated_at = ? WHERE id = ?', hash, now, user.id);
  else {
    user = { id: newId() };
    run(
      db,
      "INSERT INTO users (id, owner_id, username, display_name, password_hash, role, active, created_at, updated_at) VALUES (?, ?, ?, ?, ?, 'member', 1, ?, ?)",
      user.id, calendar.owner_id, USERNAME, NAMES[USERNAME], hash, now, now,
    );
  }
  fs.writeFileSync(file, JSON.stringify({ username: USERNAME, password, calendarId: calendar.id }, null, 2), { mode: 0o600 });
  console.log(`Testanvändaren ${USERNAME} är klar. Uppgifterna ligger i datakatalogens qa-user-<namn>.json.`);
}
const userId = user.id;
run(db, 'INSERT OR IGNORE INTO calendar_assignments (id, calendar_id, user_id, created_at) VALUES (?, ?, ?, ?)', newId(), calendar.id, userId, now);
run(db, 'INSERT OR IGNORE INTO calendar_test_users (calendar_id, user_id, created_at) VALUES (?, ?, ?)', calendar.id, userId, now);
const doors = all<{ id: string; label: string }>(db, 'SELECT id, label FROM doors WHERE calendar_id = ?', calendar.id);
for (const d of doors) run(db, 'INSERT OR IGNORE INTO door_unlocks (user_id, door_id, calendar_id, created_at) VALUES (?, ?, ?, ?)', userId, d.id, calendar.id, now);

if (values.door) {
  const door = doors.find((d) => d.label === values.door) ?? stop(`Lucka ${values.door} finns inte.`);
  // Båda lägena börjar från noll, så att testet ger samma resultat varje gång.
  run(db, 'DELETE FROM adventure_progress WHERE user_id = ? AND block_id IN (SELECT id FROM content_blocks WHERE door_id = ?)', userId, door.id);
  if (values.state === 'complete') {
    completeDoorAdventures(db, calendar.id, userId, door.id);
    // Slutför går bara till luckans första belöning. Har luckan steg efter den (t.ex. lucka 14: biljettval och voucher efter
    // julkortet) låses de upp också, så att QA kan nå alla steg: tidigare belöningar behandlas som vanliga berättelsesteg.
    for (const b of all<{ id: string; data: string }>(db, "SELECT id, data FROM content_blocks WHERE door_id = ? AND type = 'adventure'", door.id)) {
      const adventure = readAdventure(parseJson(b.data, {}));
      const last = adventure.steps.length - 1;
      if (adventure.steps.findIndex((s) => s.kind === 'reward') >= last) continue;
      const open = { ...adventure, steps: adventure.steps.map((s, i) => (s.kind === 'reward' && i < last ? ({ ...s, kind: 'story' } as unknown as typeof s) : s)) };
      saveProgress(db, userId, b.id, completeAdventure(open, loadProgress(db, userId, b.id)));
    }
  }
  console.log(`Lucka ${values.door}: ${values.state === 'complete' ? 'slutförd' : 'nollställd'} för testanvändaren.`);
}
db.close();
