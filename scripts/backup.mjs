// Säkerhetskopiering av databas, uppladdade filer och nödvändiga inställningar (secrets.json).
// Kör lokalt:            npm run backup
// Kör i container:       docker exec adventskalendern-prod node scripts/backup.mjs
// Resultat: <DATA_DIR>/backups/backup-<tidsstämpel>/ med adventskalendern.sqlite, uploads/ och secrets.json.
// Databasen kopieras konsekvent med "VACUUM INTO" medan appen kör.
import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';

const env = process.env.APP_ENV ?? 'local';
const dataDir = path.resolve(process.env.DATA_DIR ?? path.join(import.meta.dirname, '..', 'data', env));
const backupRoot = path.resolve(process.env.BACKUP_DIR ?? path.join(dataDir, 'backups'));
const stamp = new Date().toISOString().replace(/[:.]/g, '-');
const target = path.join(backupRoot, `backup-${stamp}`);

const dbFile = path.join(dataDir, 'adventskalendern.sqlite');
if (!fs.existsSync(dbFile)) {
  console.error(`Hittar ingen databas i ${dataDir}`);
  process.exit(1);
}
fs.mkdirSync(target, { recursive: true });

const db = new DatabaseSync(dbFile);
db.exec(`VACUUM INTO '${path.join(target, 'adventskalendern.sqlite').replace(/'/g, "''")}'`);
db.close();

const uploads = path.join(dataDir, 'uploads');
if (fs.existsSync(uploads)) fs.cpSync(uploads, path.join(target, 'uploads'), { recursive: true });
const secrets = path.join(dataDir, 'secrets.json');
if (fs.existsSync(secrets)) fs.copyFileSync(secrets, path.join(target, 'secrets.json'));

fs.writeFileSync(path.join(target, 'BACKUP-INFO.txt'), `Adventskalendern backup\nMiljö: ${env}\nSkapad: ${new Date().toISOString()}\nKälla: ${dataDir}\n`);
console.log(`Backup klar: ${target}`);
