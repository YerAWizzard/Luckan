/**
 * Skapar demodata i LOCAL/TEST: två mottagare, en grupp och en publicerad julkalender med bonusluckor.
 *   npm run seed:demo
 * Kräver att en administratör finns (npm run admin:create). Uppgifterna skrivs till LOCAL-CREDENTIALS.txt.
 */
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { loadConfig } from '../config.js';
import { one, openDb, run } from '../db/index.js';
import { generatePersonalCode, hashCode, hashPassword, newId } from '../lib/crypto.js';
import { createCalendar, insertPosition, replaceBlocks } from '../services/calendars.js';
import { parseBlock } from '../services/blocks.js';
import { all } from '../db/index.js';

const config = loadConfig();
if (config.env === 'prod') {
  console.error('Demodata får inte skapas i PROD.');
  process.exit(1);
}
const db = openDb(config.dbPath);
const owner = one<{ id: string }>(db, 'SELECT id FROM owners ORDER BY created_at LIMIT 1');
if (!owner) {
  console.error('Skapa först en administratör: npm run admin:create -- --username <namn> --write-file');
  process.exit(1);
}
const now = new Date().toISOString();
const lines: string[] = [];

async function user(username: string, displayName: string, withPassword: boolean) {
  let u = one<{ id: string }>(db, 'SELECT id FROM users WHERE username = ?', username);
  if (!u) {
    u = { id: newId() };
    const password = withPassword ? crypto.randomBytes(9).toString('base64url') : null;
    run(
      db,
      "INSERT INTO users (id, owner_id, username, display_name, password_hash, role, active, created_at, updated_at) VALUES (?, ?, ?, ?, ?, 'member', 1, ?, ?)",
      u.id, owner!.id, username, displayName, password ? await hashPassword(password) : null, now, now,
    );
    if (password) lines.push(`  ${displayName}: användarnamn ${username}, lösenord ${password}`);
  }
  const code = generatePersonalCode();
  run(db, 'INSERT INTO personal_codes (id, user_id, code_hash, hint, label, created_at) VALUES (?, ?, ?, ?, ?, ?)', newId(), u.id, hashCode(code, config.codePepper), code.slice(-2), 'Demo', now);
  lines.push(`  ${displayName}: personlig kod ${code}`);
  return u.id;
}

const frida = await user('frida', 'Frida', false);
const olle = await user('olle', 'Olle', true);

const groupId = newId();
run(db, 'INSERT INTO user_groups (id, owner_id, name, created_at) VALUES (?, ?, ?, ?)', groupId, owner.id, 'Familjen (demo)', now);
run(db, 'INSERT INTO group_members (group_id, user_id) VALUES (?, ?), (?, ?)', groupId, frida, groupId, olle);

const year = new Date().getFullYear();
const calId = createCalendar(db, owner.id, {
  name: `Julkalender ${year} (demo)`,
  description: 'En demokalender med hälsningar, rebusar och presentkort.',
  year,
  startDate: `${year}-12-01`,
  endDate: `${year}-12-25`,
  timezone: 'Europe/Stockholm',
});
run(db, 'UPDATE calendars SET theme = ? WHERE id = ?', JSON.stringify({ backdrop: 'night', doorStyle: { shape: 'rounded' } }), calId);

const bonus = [
  { label: 'Första advent', date: `${year}-11-29`, pos: { x: 0.3, y: 0.85, w: 0.09, h: 0.13 }, mobile: { x: 0.3, y: 0.885, w: 0.2, h: 0.09 } },
  { label: 'Nyårsafton', date: `${year}-12-31`, pos: { x: 0.86, y: 0.85, w: 0.1, h: 0.13 }, mobile: { x: 0.72, y: 0.885, w: 0.24, h: 0.09 } },
];
for (const b of bonus) {
  const id = newId();
  run(
    db,
    "INSERT INTO doors (id, calendar_id, seq, label, open_date, is_bonus, style, created_at, updated_at) VALUES (?, ?, 0, ?, ?, 1, ?, ?, ?)",
    id, calId, b.label, b.date, JSON.stringify({ shape: 'arch', color: '#c9a227', labelColor: '#3b1d0f' }), now, now,
  );
  insertPosition(db, id, 'desktop', b.pos);
  insertPosition(db, id, 'mobile', b.mobile);
}
const ordered = all<{ id: string }>(db, 'SELECT id FROM doors WHERE calendar_id = ? ORDER BY open_date', calId);
ordered.forEach((d, i) => run(db, 'UPDATE doors SET seq = ? WHERE id = ?', i + 1, d.id));

const doors = all<{ id: string; label: string }>(db, 'SELECT id, label FROM doors WHERE calendar_id = ? ORDER BY seq', calId);
const content: Record<string, { type: string; data: unknown }[]> = {
  'Första advent': [{ type: 'greeting', data: { title: 'Snart börjar det!', text: 'Välkommen till din adventskalender.\n\nVarje dag i december öppnas en ny lucka – men bara i rätt ordning.' } }],
  '1': [
    { type: 'greeting', data: { title: 'God morgon, 1 december!', text: 'Här börjar adventsresan. Kom tillbaka i morgon för nästa lucka.' } },
    { type: 'rebus', data: { title: 'Dagens rebus', puzzle: '🎄 + 🌟 = ?', hint: 'Det sitter i toppen', answer: 'julgransstjärna' } },
  ],
  '2': [{ type: 'youtube', data: { title: 'Julmusik', url: 'https://www.youtube.com/watch?v=aAkMkVFwAoo' } }],
  '3': [
    { type: 'quiz', data: { title: 'Julquiz', questions: [{ question: 'Vilket datum firas lucia?', options: ['10 december', '13 december', '24 december'], correctIndex: 1, feedback: 'Lucia firas den 13 december.' }] } },
  ],
  '4': [{ type: 'coupon', data: { title: 'Kupong: frukost på sängen', description: 'Gäller en valfri helgmorgon.', validUntil: `${year + 1}-01-31` } }],
  '5': [{ type: 'giftcard', data: { title: 'Presentkort', description: 'Till en bokhandel.', value: '200 kr', code: 'DEMO-1234-5678', validUntil: `${year + 1}-12-31` } }],
  '24': [{ type: 'greeting', data: { title: 'God jul!', text: 'Hoppas du har haft en fin december.' } }],
};
for (const d of doors) {
  const blocks = content[d.label];
  if (blocks) replaceBlocks(db, d.id, blocks.map((b, i) => parseBlock(b as never, i)));
}

run(db, 'INSERT INTO calendar_assignments (id, calendar_id, group_id, created_at) VALUES (?, ?, ?, ?)', newId(), calId, groupId, now);
run(db, "UPDATE calendars SET status = 'published', published_at = ? WHERE id = ?", now, calId);

const file = path.join(config.dataDir, 'LOCAL-CREDENTIALS.txt');
fs.appendFileSync(file, `[${now}] ${config.env.toUpperCase()} demodata\n${lines.join('\n')}\n\n`, { mode: 0o600 });
console.log(`Demodata skapad: kalender "Julkalender ${year} (demo)", gruppen "Familjen (demo)" med Frida och Olle.`);
console.log(`Inloggningsuppgifter sparade i ${file}`);
db.close();
