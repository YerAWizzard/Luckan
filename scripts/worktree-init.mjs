// Förbereder en isolerad utvecklingsmiljö i en worktree (en lucka per worktree), se docs/PARALLELL-UTVECKLING.md.
// Kör i worktreens rot:
//   node scripts/worktree-init.mjs --lucka 7 --vite 5307 --api 4307 [--from C:/Codex/Luckan/Adventskalendern]
// Gör:
//   1. skriver .env (egen port, egen datakatalog data/luckaN, egen cookie, FAKE_NOW = luckans dag);
//   2. tar en ögonblicksbild av källans databas med VACUUM INTO (källan öppnas skrivskyddad) och kopierar
//      uploads/, secrets.json och LOCAL-CREDENTIALS.txt – en kopia, ingenting delas skrivbart;
//   3. kopierar gitignorerat skyddat material (protected/**) som saknas i worktreen.
// Skriptet vägrar om .env eller datakatalogen redan finns, och om källa och mål är samma katalog.
import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';

const args = Object.fromEntries(
  process.argv.slice(2).reduce((acc, a, i, all) => (a.startsWith('--') ? [...acc, [a.slice(2), all[i + 1]]] : acc), []),
);
const stop = (msg) => {
  console.error(msg);
  process.exit(1);
};

const lucka = Number(args.lucka);
const vitePort = Number(args.vite);
const apiPort = Number(args.api);
if (!lucka || !vitePort || !apiPort) stop('Ange --lucka <nr> --vite <port> --api <port> [--from <huvudkatalog>].');
if ([5274, 4274, 4275].includes(vitePort) || [5274, 4274, 4275].includes(apiPort)) stop('Portarna 5274/4274/4275 tillhör TEST/PROD.');

const root = path.resolve(import.meta.dirname, '..');
const fromRoot = path.resolve(args.from ?? path.join(root, '..', 'Adventskalendern'));
const fromData = path.join(fromRoot, 'data', 'local');
const name = `lucka${lucka}`;
const dataDir = path.join(root, 'data', name);
const envFile = path.join(root, '.env');

if (path.resolve(fromRoot) === root) stop('Källan får inte vara den här worktreen.');
if (fs.existsSync(envFile)) stop(`${envFile} finns redan – ingenting ändrat.`);
if (fs.existsSync(dataDir)) stop(`${dataDir} finns redan – ingenting ändrat.`);
const fromDb = path.join(fromData, 'adventskalendern.sqlite');
if (!fs.existsSync(fromDb)) stop(`Hittar ingen databas i ${fromData}`);

// 1. .env
const day = String(lucka).padStart(2, '0');
const sourceEnv = fs.existsSync(path.join(fromRoot, '.env')) ? fs.readFileSync(path.join(fromRoot, '.env'), 'utf8') : '';
const elevenKey = sourceEnv.match(/^ELEVENLABS_API_KEY=(.+)$/m)?.[1]?.trim();
fs.writeFileSync(
  envFile,
  [
    `# Worktree för lucka ${lucka} (skapad av scripts/worktree-init.mjs). Egen port, datakatalog och cookie,`,
    '# så att den kan köras parallellt med TEST (5274/4274) och de andra luckornas worktrees.',
    'APP_ENV=local',
    `PORT=${apiPort}`,
    `VITE_PORT=${vitePort}`,
    `VITE_PREVIEW_PORT=${vitePort + 1000}`,
    `DATA_DIR=./data/${name}`,
    `COOKIE_NAME=adventskalendern_${name}_sid`,
    '# Låtsasdatum så att luckan kan öppnas (ignoreras i PROD).',
    `FAKE_NOW=2026-12-${day}T09:00:00+01:00`,
    elevenKey ? `ELEVENLABS_API_KEY=${elevenKey}` : '# ELEVENLABS_API_KEY=',
    '',
  ].join('\n'),
);

// 2. Ögonblicksbild av databasen och nödvändiga filer
fs.mkdirSync(dataDir, { recursive: true });
const source = new DatabaseSync(fromDb, { readOnly: true });
source.exec(`VACUUM INTO '${path.join(dataDir, 'adventskalendern.sqlite').replace(/'/g, "''")}'`);
source.close();
for (const f of ['secrets.json', 'LOCAL-CREDENTIALS.txt']) {
  if (fs.existsSync(path.join(fromData, f))) fs.copyFileSync(path.join(fromData, f), path.join(dataDir, f));
}
if (fs.existsSync(path.join(fromData, 'uploads'))) fs.cpSync(path.join(fromData, 'uploads'), path.join(dataDir, 'uploads'), { recursive: true });
// Luckornas JSON-filer (data/ är gitignorerad) som referens för npm run door:import. Befintliga filer skrivs inte över.
for (const f of fs.readdirSync(path.join(fromRoot, 'data'))) {
  const target = path.join(root, 'data', f);
  if (/^lucka.*\.json$/.test(f) && !fs.existsSync(target)) fs.copyFileSync(path.join(fromRoot, 'data', f), target);
}

// 3. Gitignorerat skyddat material (filmmusik m.m.) som inte följer med git
let copied = 0;
const copyMissing = (from, to) => {
  if (!fs.existsSync(from)) return;
  for (const entry of fs.readdirSync(from, { withFileTypes: true })) {
    const s = path.join(from, entry.name);
    const t = path.join(to, entry.name);
    if (entry.isDirectory()) copyMissing(s, t);
    else if (!fs.existsSync(t)) {
      fs.mkdirSync(to, { recursive: true });
      fs.copyFileSync(s, t);
      copied++;
    }
  }
};
copyMissing(path.join(fromRoot, 'protected'), path.join(root, 'protected'));

fs.writeFileSync(
  path.join(dataDir, 'WORKTREE-INFO.txt'),
  `Lucka ${lucka}\nÖgonblicksbild av: ${fromData}\nSkapad: ${new Date().toISOString()}\n`,
);
console.log(`Klar: lucka ${lucka} – Vite http://localhost:${vitePort}, API ${apiPort}, data ${dataDir} (${copied} skyddade filer kopierade).`);
