/**
 * Skapar en administratör (och vid behov en kalenderägare).
 *   npm run admin:create -- --username anna --name "Anna" [--password ...] [--owner "Familjen"] [--write-file]
 * Utan --password genereras ett slumpat lösenord som visas EN gång.
 * --write-file sparar uppgifterna i <datakatalog>/LOCAL-CREDENTIALS.txt (ignoreras av Git).
 */
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { parseArgs } from 'node:util';
import { loadConfig } from '../config.js';
import { one, openDb, run } from '../db/index.js';
import { hashPassword, newId } from '../lib/crypto.js';

const { values } = parseArgs({
  options: {
    username: { type: 'string' },
    name: { type: 'string' },
    password: { type: 'string' },
    owner: { type: 'string' },
    'write-file': { type: 'boolean', default: false },
  },
});

if (!values.username) {
  console.error('Ange --username');
  process.exit(1);
}

const config = loadConfig();
const db = openDb(config.dbPath);
const now = new Date().toISOString();

if (one(db, 'SELECT 1 FROM users WHERE username = ?', values.username)) {
  console.error(`Användarnamnet "${values.username}" finns redan.`);
  process.exit(1);
}

let owner = values.owner
  ? one<{ id: string; name: string }>(db, 'SELECT id, name FROM owners WHERE name = ?', values.owner)
  : one<{ id: string; name: string }>(db, 'SELECT id, name FROM owners ORDER BY created_at LIMIT 1');
if (!owner) {
  owner = { id: newId(), name: values.owner ?? 'Min familj' };
  run(db, 'INSERT INTO owners (id, name, created_at) VALUES (?, ?, ?)', owner.id, owner.name, now);
  console.log(`Skapade kalenderägare "${owner.name}".`);
}

const password = values.password ?? crypto.randomBytes(12).toString('base64url');
if (password.length < 10) {
  console.error('Lösenordet måste vara minst 10 tecken.');
  process.exit(1);
}
run(
  db,
  "INSERT INTO users (id, owner_id, username, display_name, password_hash, role, active, created_at, updated_at) VALUES (?, ?, ?, ?, ?, 'admin', 1, ?, ?)",
  newId(), owner.id, values.username, values.name ?? values.username, await hashPassword(password), now, now,
);

console.log(`Administratör "${values.username}" skapad för "${owner.name}" [${config.env.toUpperCase()}].`);
if (values['write-file']) {
  const file = path.join(config.dataDir, 'LOCAL-CREDENTIALS.txt');
  fs.appendFileSync(file, `[${now}] ${config.env.toUpperCase()} administratör\n  användarnamn: ${values.username}\n  lösenord: ${password}\n\n`, { mode: 0o600 });
  console.log(`Inloggningsuppgifterna sparades i ${file}`);
} else if (!values.password) {
  console.log(`Lösenord (visas endast nu): ${password}`);
}
db.close();
