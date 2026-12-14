import fs from 'node:fs';
import { Router, type Response } from 'express';
import multer from 'multer';
import { z } from 'zod';
import type { Ctx } from '../context.js';
import { all, one, run } from '../db/index.js';
import { auth, requireAdmin, requireUser } from '../auth/session.js';
import { HttpError, badRequest, notFound, param, parseBody } from '../lib/http.js';
import { canAccessMedia } from '../services/access.js';
import { MAX_AUDIO_BYTES, MAX_VIDEO_BYTES, mediaPath, mediaUsage, serializeMedia, storeMedia, storeVideo } from '../services/media.js';
import type { MediaRow } from '../services/rows.js';

/** Skyddad filleverans: varje begäran kontrolleras mot behörighet, inga publika filadresser. */
export function mediaFileRoutes(ctx: Ctx): Router {
  const r = Router();
  r.get('/:id/file', requireUser, (req, res) => {
    const a = auth(req);
    const m = one<MediaRow>(ctx.db, 'SELECT * FROM media WHERE id = ?', param(req, 'id'));
    if (!m || !canAccessMedia(ctx, a, m)) throw notFound('Filen hittades inte');
    const file = mediaPath(ctx, m);
    if (!fs.existsSync(file)) throw notFound('Filen saknas på disken');
    sendPrivateFile(res, file, m.mime);
  });
  return r;
}

/** Skickar en fil som bara får nå inloggade: aldrig publikt cachad, med stöd för Range (ljud i Safari). */
export function sendPrivateFile(res: Response, file: string, mime: string): void {
  res.set({
    'Content-Type': mime,
    'Cache-Control': 'private, no-cache',
    'X-Content-Type-Options': 'nosniff',
    'Content-Disposition': 'inline',
    'Cross-Origin-Resource-Policy': 'same-origin',
  });
  res.sendFile(file, { headers: { 'Content-Type': mime } });
}

const metaSchema = z.object({
  category: z.string().trim().max(60).optional(),
  title: z.string().trim().max(200).optional(),
  source: z.string().trim().max(200).nullable().optional(),
  author: z.string().trim().max(200).nullable().optional(),
  sourceUrl: z.string().trim().max(500).nullable().optional(),
  license: z.string().trim().max(200).nullable().optional(),
  attribution: z.string().trim().max(500).nullable().optional(),
});

export function adminMediaRoutes(ctx: Ctx): Router {
  const r = Router();
  r.use(requireAdmin);
  const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: MAX_AUDIO_BYTES, files: 1 } });

  r.get('/', (req, res) => {
    const a = auth(req);
    const rows = all<MediaRow>(
      ctx.db,
      'SELECT * FROM media WHERE owner_id = ? OR owner_id IS NULL ORDER BY owner_id IS NULL, created_at DESC',
      a.user.ownerId,
    );
    res.json({ media: rows.map(serializeMedia) });
  });

  r.post('/', upload.single('file'), (req, res) => {
    const a = auth(req);
    if (!req.file) throw badRequest('Ingen fil skickades');
    const meta = metaSchema.parse(req.body ?? {});
    const row = storeMedia(ctx, a.user.ownerId, req.file.buffer, req.file.originalname, meta);
    res.status(201).json({ media: serializeMedia(row) });
  });

  const videoUpload = multer({ storage: multer.memoryStorage(), limits: { fileSize: MAX_VIDEO_BYTES, files: 1 } });
  r.post('/video', videoUpload.single('file'), (req, res) => {
    if (!req.file) throw badRequest('Ingen fil skickades');
    res.status(201).json({ url: storeVideo(ctx, req.file.buffer) });
  });

  function ownMedia(ownerId: string, id: string): MediaRow {
    const m = one<MediaRow>(ctx.db, 'SELECT * FROM media WHERE id = ? AND owner_id = ?', id, ownerId);
    if (!m) throw notFound('Filen hittades inte');
    return m;
  }

  r.patch('/:id', (req, res) => {
    const a = auth(req);
    const m = ownMedia(a.user.ownerId, param(req, 'id'));
    const b = parseBody(metaSchema, req);
    run(
      ctx.db,
      `UPDATE media SET category = ?, title = ?, source = ?, author = ?, source_url = ?, license = ?, attribution = ? WHERE id = ?`,
      b.category ?? m.category, b.title ?? m.title, b.source !== undefined ? b.source : m.source, b.author !== undefined ? b.author : m.author,
      b.sourceUrl !== undefined ? b.sourceUrl : m.source_url, b.license !== undefined ? b.license : m.license,
      b.attribution !== undefined ? b.attribution : m.attribution, m.id,
    );
    res.json({ media: serializeMedia(one<MediaRow>(ctx.db, 'SELECT * FROM media WHERE id = ?', m.id)!) });
  });

  r.get('/:id/usage', (req, res) => {
    const a = auth(req);
    const id = param(req, 'id');
    if (!one(ctx.db, 'SELECT 1 FROM media WHERE id = ? AND (owner_id = ? OR owner_id IS NULL)', id, a.user.ownerId)) throw notFound();
    res.json({ usage: mediaUsage(ctx.db, a.user.ownerId, id) });
  });

  r.delete('/:id', (req, res) => {
    const a = auth(req);
    const m = ownMedia(a.user.ownerId, param(req, 'id'));
    const usage = mediaUsage(ctx.db, a.user.ownerId, m.id);
    if (usage.length) throw new HttpError(409, 'Filen används fortfarande och kan inte raderas', { usage });
    run(ctx.db, 'DELETE FROM media WHERE id = ?', m.id);
    fs.rmSync(mediaPath(ctx, m), { force: true });
    res.json({ ok: true });
  });

  return r;
}
