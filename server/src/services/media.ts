import fs from 'node:fs';
import path from 'node:path';
import type { Ctx } from '../context.js';
import type { DB } from '../db/index.js';
import { all, run } from '../db/index.js';
import { newId } from '../lib/crypto.js';
import { badRequest } from '../lib/http.js';
import { sniffFile, sniffVideo } from '../lib/fileSniff.js';
import { PROTECTED_URL } from './protectedAssets.js';
import type { MediaRow } from './rows.js';

export const MAX_IMAGE_BYTES = 15 * 1024 * 1024;
export const MAX_AUDIO_BYTES = 25 * 1024 * 1024;

export const MAX_VIDEO_BYTES = 100 * 1024 * 1024;

/**
 * Sparar ett videoklipp (årsåterblicken) i skyddad lagring och ger adressen under /api/protected/.
 * Ingen rad i media-tabellen: rutan lagrar bara adressen. Filtypen avgörs av innehållet, inte namnet.
 */
export function storeVideo(ctx: Ctx, buffer: Buffer): string {
  const ext = sniffVideo(buffer);
  if (!ext) throw badRequest('Filtypen stöds inte. Tillåtna videoformat: MP4, WebM, MOV.');
  const name = `${newId()}.${ext}`;
  const dir = path.join(ctx.config.protectedDirs[0], 'recap');
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, name), buffer);
  return `${PROTECTED_URL}recap/${name}`;
}

export interface MediaMeta {
  category?: string;
  title?: string;
  source?: string | null;
  author?: string | null;
  sourceUrl?: string | null;
  license?: string | null;
  attribution?: string | null;
  /** Fast id (bara skript för biblioteket), så att samma bild får samma id i flera miljöer. Tomt = nytt id. */
  id?: string;
}

export function mediaPath(ctx: Ctx, m: Pick<MediaRow, 'storage_name'>): string {
  const full = path.resolve(ctx.config.uploadDir, m.storage_name);
  if (!full.startsWith(path.resolve(ctx.config.uploadDir) + path.sep)) throw new Error('Ogiltig filsökväg');
  return full;
}

/** Sparar en uppladdad fil. ownerId = null betyder installationens gemensamma bildbibliotek. */
export function storeMedia(ctx: Ctx, ownerId: string | null, buffer: Buffer, originalName: string | null, meta: MediaMeta): MediaRow {
  const info = sniffFile(buffer);
  if (!info) throw badRequest('Filtypen stöds inte. Tillåtna: JPG, PNG, WebP, GIF, MP3, M4A, OGG, WAV.');
  if (info.kind === 'image' && buffer.length > MAX_IMAGE_BYTES) throw badRequest('Bilden är för stor (max 15 MB)');
  if (info.kind === 'audio' && buffer.length > MAX_AUDIO_BYTES) throw badRequest('Ljudfilen är för stor (max 25 MB)');

  const id = meta.id || newId();
  const storageName = `${ownerId ?? 'library'}/${id}.${info.ext}`;
  const row: MediaRow = {
    id,
    owner_id: ownerId,
    kind: info.kind,
    category: meta.category?.trim() || (info.kind === 'audio' ? 'ljud' : 'övrigt'),
    title: meta.title?.trim() || (originalName ?? '').replace(/\.[^.]+$/, '').slice(0, 200),
    storage_name: storageName,
    original_name: originalName ? originalName.slice(0, 200) : null,
    mime: info.mime,
    size: buffer.length,
    width: info.width ?? null,
    height: info.height ?? null,
    source: meta.source ?? (ownerId ? 'Egen uppladdning' : null),
    author: meta.author ?? null,
    source_url: meta.sourceUrl ?? null,
    license: meta.license ?? null,
    attribution: meta.attribution ?? null,
    created_at: new Date().toISOString(),
  };
  const file = mediaPath(ctx, row);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, buffer);
  run(
    ctx.db,
    `INSERT INTO media (id, owner_id, kind, category, title, storage_name, original_name, mime, size, width, height,
       source, author, source_url, license, attribution, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    row.id, row.owner_id, row.kind, row.category, row.title, row.storage_name, row.original_name, row.mime, row.size, row.width, row.height,
    row.source, row.author, row.source_url, row.license, row.attribution, row.created_at,
  );
  return row;
}

export interface MediaUsage {
  calendarId: string;
  calendarName: string;
  where: string;
}

/** Var används filen? Endast inom den egna ägarens kalendrar. */
export function mediaUsage(db: DB, ownerId: string, mediaId: string): MediaUsage[] {
  return all<MediaUsage>(
    db,
    `SELECT c.id AS calendarId, c.name AS calendarName, 'Kalenderbild (desktop)' AS "where" FROM calendars c WHERE c.owner_id = ? AND c.bg_desktop_media_id = ?
     UNION ALL SELECT c.id, c.name, 'Kalenderbild (mobil)' FROM calendars c WHERE c.owner_id = ? AND c.bg_mobile_media_id = ?
     UNION ALL SELECT c.id, c.name, 'Standardframsida' FROM calendars c WHERE c.owner_id = ? AND c.default_front_media_id = ?
     UNION ALL SELECT c.id, c.name, 'Standardbild bakom lucka' FROM calendars c WHERE c.owner_id = ? AND c.default_back_media_id = ?
     UNION ALL SELECT c.id, c.name, 'Framsida på lucka ' || d.label FROM doors d JOIN calendars c ON c.id = d.calendar_id WHERE c.owner_id = ? AND d.front_media_id = ?
     UNION ALL SELECT c.id, c.name, 'Bild bakom lucka ' || d.label FROM doors d JOIN calendars c ON c.id = d.calendar_id WHERE c.owner_id = ? AND d.back_media_id = ?
     UNION ALL SELECT c.id, c.name, 'Innehåll i lucka ' || d.label FROM block_media bm JOIN content_blocks b ON b.id = bm.block_id
       JOIN doors d ON d.id = b.door_id JOIN calendars c ON c.id = d.calendar_id WHERE c.owner_id = ? AND bm.media_id = ?
     UNION ALL SELECT c.id, c.name, 'Hemlig lucka ' || d.label FROM doors d JOIN calendars c ON c.id = d.calendar_id
       WHERE c.owner_id = ? AND json_extract(d.style, '$.secret') IS NOT NULL AND instr(d.style, '"' || ? || '"') > 0`,
    ownerId, mediaId, ownerId, mediaId, ownerId, mediaId, ownerId, mediaId, ownerId, mediaId, ownerId, mediaId, ownerId, mediaId, ownerId, mediaId,
  );
}

export function serializeMedia(m: MediaRow) {
  return {
    id: m.id,
    url: `/api/media/${m.id}/file`,
    kind: m.kind,
    category: m.category,
    title: m.title,
    originalName: m.original_name,
    mime: m.mime,
    size: m.size,
    width: m.width,
    height: m.height,
    source: m.source,
    author: m.author,
    sourceUrl: m.source_url,
    license: m.license,
    attribution: m.attribution,
    builtIn: m.owner_id === null,
    createdAt: m.created_at,
  };
}
