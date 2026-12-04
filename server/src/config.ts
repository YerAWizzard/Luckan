import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

export type AppEnv = 'local' | 'test' | 'prod';

export interface Config {
  env: AppEnv;
  version: string;
  host: string;
  port: number;
  dataDir: string;
  dbPath: string;
  uploadDir: string;
  cookieName: string;
  cookieSecure: boolean;
  codePepper: string;
  trustProxy: boolean;
  /** Endast LOCAL/TEST: låtsasdatum (ISO) för att testa luckor. Ignoreras i PROD. */
  fakeNow: string | null;
  webDist: string | null;
  /** Upphovsrättsskyddat material (filmmusik, filmens vapen), bara via inloggning: först dataDir/protected, sedan projektets protected/. */
  protectedDirs: string[];
  /** Projektroten (för engångsflytt av gamla publika kopior ur web/public). */
  root: string;
}

const ROOT = path.resolve(import.meta.dirname, '..', '..');

function readVersion(): string {
  try {
    const pkg = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8'));
    return String(pkg.version);
  } catch {
    return '0.0.0';
  }
}

/** Hemlig "pepper" för personliga koder. Läses från miljön eller skapas en gång i datakatalogen. */
function resolvePepper(dataDir: string): string {
  if (process.env.CODE_PEPPER && process.env.CODE_PEPPER.length >= 32) return process.env.CODE_PEPPER;
  const file = path.join(dataDir, 'secrets.json');
  if (fs.existsSync(file)) {
    const parsed = JSON.parse(fs.readFileSync(file, 'utf8'));
    if (typeof parsed.codePepper === 'string') return parsed.codePepper;
  }
  const codePepper = crypto.randomBytes(32).toString('base64url');
  fs.mkdirSync(dataDir, { recursive: true });
  fs.writeFileSync(file, JSON.stringify({ codePepper }, null, 2), { mode: 0o600 });
  return codePepper;
}

export function loadConfig(): Config {
  const env = (process.env.APP_ENV ?? 'local') as AppEnv;
  if (!['local', 'test', 'prod'].includes(env)) throw new Error(`Okänd APP_ENV: ${env}`);

  const dataDir = path.resolve(process.env.DATA_DIR ?? path.join(ROOT, 'data', env));
  const webDistCandidate = path.resolve(process.env.WEB_DIST ?? path.join(ROOT, 'web', 'dist'));

  return {
    env,
    version: readVersion(),
    host: process.env.HOST ?? (env === 'local' ? '127.0.0.1' : '0.0.0.0'),
    port: Number(process.env.PORT ?? 4274),
    dataDir,
    dbPath: path.join(dataDir, 'adventskalendern.sqlite'),
    uploadDir: path.join(dataDir, 'uploads'),
    cookieName: process.env.COOKIE_NAME ?? `adventskalendern_${env}_sid`,
    cookieSecure: (process.env.COOKIE_SECURE ?? (env === 'local' ? 'false' : 'true')) === 'true',
    codePepper: resolvePepper(dataDir),
    trustProxy: (process.env.TRUST_PROXY ?? (env === 'local' ? 'false' : 'true')) === 'true',
    fakeNow: env !== 'prod' && process.env.FAKE_NOW ? process.env.FAKE_NOW : null,
    webDist: fs.existsSync(path.join(webDistCandidate, 'index.html')) ? webDistCandidate : null,
    protectedDirs: [path.join(dataDir, 'protected'), path.join(ROOT, 'protected')],
    root: ROOT,
  };
}
