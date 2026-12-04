import { loadConfig } from './config.js';
import { openDb, run } from './db/index.js';
import { createApp } from './app.js';
import { migrateProtectedAssets } from './services/protectedAssets.js';

const config = loadConfig();
migrateProtectedAssets(config);
const db = openDb(config.dbPath);
const fakeNow = config.fakeNow ? new Date(config.fakeNow) : null;
if (fakeNow && Number.isNaN(fakeNow.getTime())) throw new Error('FAKE_NOW är inte ett giltigt datum');

const app = createApp({ db, config, now: () => fakeNow ?? new Date() });

// Rensa utgångna sessioner regelbundet.
const cleanup = () => run(db, 'DELETE FROM sessions WHERE expires_at < ?', new Date().toISOString());
cleanup();
setInterval(cleanup, 6 * 3_600_000).unref();

const server = app.listen(config.port, config.host, () => {
  console.log(`Adventskalendern ${config.version} [${config.env.toUpperCase()}] lyssnar på http://${config.host}:${config.port}`);
  console.log(`Data: ${config.dataDir}`);
  if (fakeNow) console.log(`OBS: låtsasdatum aktivt (FAKE_NOW=${config.fakeNow})`);
  if (!config.webDist) console.log('Ingen byggd frontend hittades – använd Vite (npm run dev) i LOCAL.');
});

function shutdown() {
  server.close(() => {
    db.close();
    process.exit(0);
  });
}
process.on('SIGTERM', shutdown);
process.on('SIGINT', shutdown);
