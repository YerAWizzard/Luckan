import fs from 'node:fs';
import path from 'node:path';
import type { Config } from '../config.js';

/**
 * Upphovsrättsskyddat material (köpt filmmusik, filmens vapen) används bara privat och får aldrig ligga publikt i
 * web/public eller web/dist. Det lämnas ut via /api/protected/<sökväg> till inloggade användare.
 * Lagring: dataDir/protected (servern) och projektets protected/ (följer med imagen); den första som har filen vinner.
 */
export const PROTECTED_URL = '/api/protected/';

const MIME: Record<string, string> = {
  '.mp3': 'audio/mpeg',
  '.m4a': 'audio/mp4',
  '.mp4': 'video/mp4',
  '.webm': 'video/webm',
  '.mov': 'video/quicktime',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
};

/** Gamla publika platser (relativt web/public och web/dist) → plats i skyddad lagring. */
const LEGACY = [
  { from: 'julljud/hp', to: 'hp', match: /^[a-z0-9-]+\.mp3$/i },
  { from: 'hogwarts', to: 'hogwarts', match: /^vapen-(film|2000)\.png$/i },
];

/** Gammal publik adress (/julljud/hp/x.mp3, /hogwarts/vapen-film.png) → skyddad adress, annars null. */
export function legacyProtectedUrl(urlPath: string): string | null {
  for (const l of LEGACY) {
    const prefix = `/${l.from}/`;
    if (!urlPath.startsWith(prefix)) continue;
    const name = urlPath.slice(prefix.length);
    if (l.match.test(name)) return `${PROTECTED_URL}${l.to}/${name}`;
  }
  return null;
}

/** Fullständig sökväg och MIME för en skyddad fil, eller null (okänd typ, ogiltig sökväg eller saknas). */
export function resolveProtected(config: Config, rel: string): { file: string; mime: string } | null {
  if (!/^[a-z0-9_-]+(\/[a-z0-9_-]+)*\/[a-z0-9_.-]+$/i.test(rel) || rel.includes('..')) return null;
  const mime = MIME[path.extname(rel).toLowerCase()];
  if (!mime) return null;
  for (const dir of config.protectedDirs) {
    const base = path.resolve(dir);
    const file = path.resolve(base, rel);
    if (file.startsWith(base + path.sep) && fs.existsSync(file) && fs.statSync(file).isFile()) return { file, mime };
  }
  return null;
}

/**
 * Engångsflytt vid start: skyddat material som ligger kvar på de gamla publika platserna flyttas till skyddad lagring
 * och tas bort därifrån. Ur web/public → projektets protected/ (följer med till servern), ur web/dist → dataDir/protected.
 * Filen kopieras bara om den inte redan finns i skyddad lagring, och tas bort ur publik plats först när kopian finns.
 */
export function migrateProtectedAssets(config: Config, log: (msg: string) => void = console.log): void {
  const exists = (rel: string) => config.protectedDirs.some((d) => fs.existsSync(path.join(d, rel)));
  const sources: Array<[string, string]> = [[path.join(config.root, 'web', 'public'), path.join(config.root, 'protected')]];
  if (config.webDist) sources.push([config.webDist, config.protectedDirs[0]]);
  for (const [src, dest] of sources) {
    for (const l of LEGACY) {
      const dir = path.join(src, l.from);
      let names: string[] = [];
      try { names = fs.readdirSync(dir).filter((n) => l.match.test(n)); } catch { continue; }
      for (const name of names) {
        const rel = `${l.to}/${name}`;
        const from = path.join(dir, name);
        try {
          if (!exists(rel)) {
            fs.mkdirSync(path.join(dest, l.to), { recursive: true });
            fs.copyFileSync(from, path.join(dest, rel));
          }
          fs.rmSync(from);
          log(`Skyddat material flyttat: ${from} → ${PROTECTED_URL}${rel}`);
        } catch (e) {
          log(`Kunde inte flytta ${from}: ${(e as Error).message}`);
        }
      }
    }
  }
}
