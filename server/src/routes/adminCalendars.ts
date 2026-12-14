import { Router } from 'express';
import { z } from 'zod';
import type { Ctx } from '../context.js';
import { all, one, run, tx } from '../db/index.js';
import { auth, requireAdmin } from '../auth/session.js';
import { newId } from '../lib/crypto.js';
import { DEFAULT_TIMEZONE, daysBetween, isDateStr, isValidTimezone, todayIn } from '../lib/dates.js';
import { badRequest, notFound, param, parseBody } from '../lib/http.js';
import { assertUsableMedia, computeDoorStates, getOwnedCalendar, getOwnedDoor } from '../services/access.js';
import { blockForAdmin, blockInputSchema, blockMedia, parseBlock } from '../services/blocks.js';
import {
  MAX_DOORS,
  applyOrder,
  createCalendar,
  doorContent,
  findBlockInCalendar,
  doorStyleSchema,
  duplicateCalendar,
  insertPosition,
  replaceBlocks,
  sortDoorsByDate,
  themeSchema,
  houseFor,
  completeDoorAdventures,
  completionStatus,
} from '../services/calendars.js';
import type { BlockRow, CalendarRow, DoorRow } from '../services/rows.js';
import { actionSchema, adventureView, applyAction, emptyProgress, progressSchema, readAdventure } from '../services/adventure.js';
import { loadMediaRefs, parseJson, positionsByDoor, rect } from '../services/rows.js';
import { buildCalendarView } from '../services/view.js';
import { resetSecretState, saveSecretState, secretMediaIds, secretSchema, secretState } from '../services/secretDoor.js';

const dateStr = z.string().refine(isDateStr, 'Ogiltigt datum (ÅÅÅÅ-MM-DD)');
const tz = z.string().refine(isValidTimezone, 'Okänd tidszon');
const mediaId = z.string().max(64).nullable();

const createSchema = z
  .object({
    name: z.string().trim().min(1).max(120),
    description: z.string().trim().max(2000).optional(),
    year: z.number().int().min(2000).max(2100),
    startDate: dateStr.optional(),
    endDate: dateStr.optional(),
    timezone: tz.optional(),
  })
  .transform((v) => ({
    ...v,
    startDate: v.startDate ?? `${v.year}-12-01`,
    endDate: v.endDate ?? `${v.year}-12-25`,
    timezone: v.timezone ?? DEFAULT_TIMEZONE,
  }))
  .refine((v) => v.endDate >= v.startDate, 'Slutdatum måste vara efter startdatum')
  .refine((v) => daysBetween(v.startDate, v.endDate) < MAX_DOORS, `Högst ${MAX_DOORS} luckor`);

const updateSchema = z.object({
  name: z.string().trim().min(1).max(120).optional(),
  description: z.string().trim().max(2000).optional(),
  year: z.number().int().min(2000).max(2100).optional(),
  startDate: dateStr.optional(),
  endDate: dateStr.optional(),
  timezone: tz.optional(),
  bgDesktopMediaId: mediaId.optional(),
  bgMobileMediaId: mediaId.optional(),
  defaultFrontMediaId: mediaId.optional(),
  defaultBackMediaId: mediaId.optional(),
  theme: themeSchema.optional(),
});

const doorInputSchema = z.object({
  label: z.string().trim().min(1).max(40),
  openDate: dateStr,
  isBonus: z.boolean().optional(),
  frontMediaId: mediaId.optional(),
  backMediaId: mediaId.optional(),
  style: doorStyleSchema.extend({ secret: secretSchema.nullable().optional() }).optional(),
});

const coord = z.number().min(-0.5).max(1.5);
const size = z.number().min(0.01).max(1);
const positionsSchema = z.object({
  layout: z.enum(['desktop', 'mobile']),
  positions: z.array(z.object({ doorId: z.string().max(64), x: coord, y: coord, w: size, h: size })).max(MAX_DOORS * 2),
});

export function adminCalendarRoutes(ctx: Ctx): Router {
  const r = Router();
  r.use(requireAdmin);
  const touch = (id: string) => run(ctx.db, 'UPDATE calendars SET updated_at = ? WHERE id = ?', new Date().toISOString(), id);

  r.get('/', (req, res) => {
    const a = auth(req);
    const rows = all<CalendarRow & { door_count: number; bonus_count: number; assignment_count: number }>(
      ctx.db,
      `SELECT c.*, (SELECT COUNT(*) FROM doors d WHERE d.calendar_id = c.id) AS door_count,
         (SELECT COUNT(*) FROM doors d WHERE d.calendar_id = c.id AND d.is_bonus = 1) AS bonus_count,
         (SELECT COUNT(*) FROM calendar_assignments x WHERE x.calendar_id = c.id) AS assignment_count
       FROM calendars c WHERE c.owner_id = ? ORDER BY c.status = 'archived', c.year DESC, c.updated_at DESC`,
      a.user.ownerId,
    );
    const refs = loadMediaRefs(ctx.db, rows.map((c) => c.bg_desktop_media_id));
    res.json({
      calendars: rows.map((c) => ({
        id: c.id,
        name: c.name,
        year: c.year,
        status: c.status,
        startDate: c.start_date,
        endDate: c.end_date,
        doorCount: c.door_count,
        bonusCount: c.bonus_count,
        assignmentCount: c.assignment_count,
        thumbnail: c.bg_desktop_media_id ? refs.get(c.bg_desktop_media_id) ?? null : null,
        updatedAt: c.updated_at,
      })),
    });
  });

  r.post('/', (req, res) => {
    const a = auth(req);
    const b = parseBody(createSchema, req);
    const id = createCalendar(ctx.db, a.user.ownerId, b);
    res.status(201).json({ id });
  });

  /** Fullständig redigeringsdata, inklusive allt innehåll (endast administratör). */
  r.get('/:id', (req, res) => {
    const a = auth(req);
    const cal = getOwnedCalendar(ctx.db, a, param(req, 'id'));
    const doors = all<DoorRow>(ctx.db, 'SELECT * FROM doors WHERE calendar_id = ? ORDER BY seq', cal.id);
    const positions = positionsByDoor(ctx.db, cal.id);
    const blocks = all<BlockRow>(
      ctx.db,
      'SELECT b.* FROM content_blocks b JOIN doors d ON d.id = b.door_id WHERE d.calendar_id = ? ORDER BY b.position',
      cal.id,
    );
    const mediaIds = [
      cal.bg_desktop_media_id,
      cal.bg_mobile_media_id,
      cal.default_front_media_id,
      cal.default_back_media_id,
      ...doors.flatMap((d) => [d.front_media_id, d.back_media_id]),
      ...blocks.flatMap((b) => blockMedia(b.type, parseJson(b.data, {})).map((m) => m.id)),
    ];
    const refs = loadMediaRefs(ctx.db, mediaIds);
    const assignments = all<{ user_id: string | null; group_id: string | null }>(
      ctx.db,
      'SELECT user_id, group_id FROM calendar_assignments WHERE calendar_id = ?',
      cal.id,
    );
    res.json({
      calendar: {
        id: cal.id,
        name: cal.name,
        description: cal.description,
        year: cal.year,
        startDate: cal.start_date,
        endDate: cal.end_date,
        timezone: cal.timezone,
        status: cal.status,
        bgDesktopMediaId: cal.bg_desktop_media_id,
        bgMobileMediaId: cal.bg_mobile_media_id,
        defaultFrontMediaId: cal.default_front_media_id,
        defaultBackMediaId: cal.default_back_media_id,
        theme: parseJson(cal.theme, {}),
        publishedAt: cal.published_at,
        updatedAt: cal.updated_at,
      },
      doors: doors.map((d) => {
        const p = positions.get(d.id);
        return {
          id: d.id,
          seq: d.seq,
          label: d.label,
          openDate: d.open_date,
          isBonus: !!d.is_bonus,
          frontMediaId: d.front_media_id,
          backMediaId: d.back_media_id,
          style: parseJson(d.style, {}),
          positions: { desktop: rect(p?.desktop), mobile: rect(p?.mobile) },
          blocks: blocks
            .filter((b) => b.door_id === d.id)
            .map((b) => ({ id: b.id, type: b.type, data: blockForAdmin(b.type, parseJson(b.data, {})) })),
        };
      }),
      media: Object.fromEntries(refs),
      assignments: {
        userIds: assignments.filter((x) => x.user_id).map((x) => x.user_id),
        groupIds: assignments.filter((x) => x.group_id).map((x) => x.group_id),
      },
      /** Användare med Testverktyg (Autofyll, Slutför, Nollställ) i den här kalendern. Avstängt som standard. */
      testUserIds: all<{ user_id: string }>(ctx.db, 'SELECT user_id FROM calendar_test_users WHERE calendar_id = ?', cal.id).map((x) => x.user_id),
    });
  });

  r.patch('/:id', (req, res) => {
    const a = auth(req);
    const cal = getOwnedCalendar(ctx.db, a, param(req, 'id'));
    const b = parseBody(updateSchema, req);
    for (const id of [b.bgDesktopMediaId, b.bgMobileMediaId, b.defaultFrontMediaId, b.defaultBackMediaId]) assertUsableMedia(ctx.db, a.user.ownerId, id, 'image');
    const pick = <T>(v: T | undefined, cur: T) => (v === undefined ? cur : v);
    const start = pick(b.startDate, cal.start_date);
    const end = pick(b.endDate, cal.end_date);
    if (end < start) throw badRequest('Slutdatum måste vara efter startdatum');
    run(
      ctx.db,
      `UPDATE calendars SET name = ?, description = ?, year = ?, start_date = ?, end_date = ?, timezone = ?,
         bg_desktop_media_id = ?, bg_mobile_media_id = ?, default_front_media_id = ?, default_back_media_id = ?, theme = ?, updated_at = ?
       WHERE id = ?`,
      pick(b.name, cal.name), pick(b.description, cal.description), pick(b.year, cal.year), start, end, pick(b.timezone, cal.timezone),
      pick(b.bgDesktopMediaId, cal.bg_desktop_media_id), pick(b.bgMobileMediaId, cal.bg_mobile_media_id),
      pick(b.defaultFrontMediaId, cal.default_front_media_id), pick(b.defaultBackMediaId, cal.default_back_media_id),
      b.theme ? JSON.stringify(b.theme) : cal.theme, new Date().toISOString(), cal.id,
    );
    res.json({ ok: true });
  });

  r.post('/:id/status', (req, res) => {
    const a = auth(req);
    const cal = getOwnedCalendar(ctx.db, a, param(req, 'id'));
    const { status } = parseBody(z.object({ status: z.enum(['draft', 'published', 'unpublished', 'archived']) }), req);
    if (status === 'published' && !one(ctx.db, 'SELECT 1 FROM doors WHERE calendar_id = ?', cal.id)) throw badRequest('Kalendern har inga luckor');
    run(
      ctx.db,
      'UPDATE calendars SET status = ?, published_at = CASE WHEN ? = \'published\' THEN ? ELSE published_at END, updated_at = ? WHERE id = ?',
      status, status, new Date().toISOString(), new Date().toISOString(), cal.id,
    );
    res.json({ ok: true, status });
  });

  r.post('/:id/duplicate', (req, res) => {
    const a = auth(req);
    const cal = getOwnedCalendar(ctx.db, a, param(req, 'id'));
    const b = parseBody(z.object({ name: z.string().trim().min(1).max(120).optional(), yearShift: z.number().int().min(0).max(10).default(1) }), req);
    const id = duplicateCalendar(ctx.db, cal, b.name ?? `${cal.name} (kopia)`, b.yearShift);
    res.status(201).json({ id });
  });

  r.delete('/:id', (req, res) => {
    const a = auth(req);
    const cal = getOwnedCalendar(ctx.db, a, param(req, 'id'));
    if (cal.status !== 'archived' && cal.status !== 'draft') throw badRequest('Endast utkast och arkiverade kalendrar kan raderas. Avpublicera/arkivera först.');
    const { confirmName } = parseBody(z.object({ confirmName: z.string() }), req);
    if (confirmName !== cal.name) throw badRequest('Bekräfta genom att skriva kalenderns namn exakt');
    run(ctx.db, 'DELETE FROM calendars WHERE id = ?', cal.id);
    res.json({ ok: true });
  });

  // ---- Luckor ----

  r.post('/:id/doors', (req, res) => {
    const a = auth(req);
    const cal = getOwnedCalendar(ctx.db, a, param(req, 'id'));
    const b = parseBody(doorInputSchema, req);
    assertUsableMedia(ctx.db, a.user.ownerId, b.frontMediaId, 'image');
    assertUsableMedia(ctx.db, a.user.ownerId, b.backMediaId, 'image');
    if (b.style?.secret) for (const id of secretMediaIds(b.style.secret)) assertUsableMedia(ctx.db, a.user.ownerId, id, 'image');
    const count = one<{ n: number }>(ctx.db, 'SELECT COUNT(*) AS n FROM doors WHERE calendar_id = ?', cal.id)!.n;
    if (count >= MAX_DOORS) throw badRequest(`Högst ${MAX_DOORS} luckor per kalender`);
    const id = newId();
    const now = new Date().toISOString();
    tx(ctx.db, () => {
      run(
        ctx.db,
        `INSERT INTO doors (id, calendar_id, seq, label, open_date, is_bonus, front_media_id, back_media_id, style, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        id, cal.id, count + 1, b.label, b.openDate, b.isBonus === false ? 0 : 1, b.frontMediaId ?? null, b.backMediaId ?? null,
        JSON.stringify(b.style ?? {}), now, now,
      );
      // Nya luckor sorteras in efter datum; placeras mitt på bilden tills administratören flyttar dem.
      const ordered = all<{ id: string; open_date: string }>(ctx.db, 'SELECT id, open_date FROM doors WHERE calendar_id = ? AND id <> ? ORDER BY seq', cal.id, id);
      const idx = ordered.findIndex((d) => d.open_date > b.openDate);
      const ids = ordered.map((d) => d.id);
      ids.splice(idx === -1 ? ids.length : idx, 0, id);
      applyOrder(ctx.db, cal.id, ids);
      insertPosition(ctx.db, id, 'desktop', { x: 0.45, y: 0.42, w: 0.08, h: 0.13 });
      insertPosition(ctx.db, id, 'mobile', { x: 0.42, y: 0.45, w: 0.16, h: 0.09 });
      touch(cal.id);
    });
    res.status(201).json({ id });
  });

  r.patch('/:id/doors/:doorId', (req, res) => {
    const a = auth(req);
    const cal = getOwnedCalendar(ctx.db, a, param(req, 'id'));
    const door = getOwnedDoor(ctx.db, cal.id, param(req, 'doorId'));
    const b = parseBody(doorInputSchema.partial(), req);
    assertUsableMedia(ctx.db, a.user.ownerId, b.frontMediaId, 'image');
    assertUsableMedia(ctx.db, a.user.ownerId, b.backMediaId, 'image');
    if (b.style?.secret) for (const id of secretMediaIds(b.style.secret)) assertUsableMedia(ctx.db, a.user.ownerId, id, 'image');
    run(
      ctx.db,
      `UPDATE doors SET label = ?, open_date = ?, is_bonus = ?, front_media_id = ?, back_media_id = ?, style = ?, updated_at = ? WHERE id = ?`,
      b.label ?? door.label,
      b.openDate ?? door.open_date,
      b.isBonus === undefined ? door.is_bonus : b.isBonus ? 1 : 0,
      b.frontMediaId === undefined ? door.front_media_id : b.frontMediaId,
      b.backMediaId === undefined ? door.back_media_id : b.backMediaId,
      b.style ? JSON.stringify(b.style) : door.style,
      new Date().toISOString(),
      door.id,
    );
    touch(cal.id);
    res.json({ ok: true });
  });

  r.delete('/:id/doors/:doorId', (req, res) => {
    const a = auth(req);
    const cal = getOwnedCalendar(ctx.db, a, param(req, 'id'));
    const door = getOwnedDoor(ctx.db, cal.id, param(req, 'doorId'));
    tx(ctx.db, () => {
      run(ctx.db, 'DELETE FROM doors WHERE id = ?', door.id);
      applyOrder(ctx.db, cal.id, all<{ id: string }>(ctx.db, 'SELECT id FROM doors WHERE calendar_id = ? ORDER BY seq', cal.id).map((d) => d.id));
      touch(cal.id);
    });
    res.json({ ok: true });
  });

  // ---- Hemlig bonuslucka: status per användare, återställ överraskningen och kringgå väntetiden ----

  r.get('/:id/doors/:doorId/secret', (req, res) => {
    const a = auth(req);
    const cal = getOwnedCalendar(ctx.db, a, param(req, 'id'));
    const door = getOwnedDoor(ctx.db, cal.id, param(req, 'doorId'));
    const users = all<{ id: string; display_name: string }>(ctx.db, 'SELECT id, display_name FROM users WHERE owner_id = ? AND active = 1 ORDER BY display_name COLLATE NOCASE', a.user.ownerId);
    res.json({ users: users.map((u) => ({ id: u.id, name: u.display_name, ...secretState(ctx.db, door.id, u.id) })) });
  });

  r.post('/:id/doors/:doorId/secret', (req, res) => {
    const a = auth(req);
    const cal = getOwnedCalendar(ctx.db, a, param(req, 'id'));
    const door = getOwnedDoor(ctx.db, cal.id, param(req, 'doorId'));
    const b = parseBody(z.object({ userId: z.string().max(64), action: z.enum(['reset', 'bypass']) }), req);
    if (!one(ctx.db, 'SELECT 1 FROM users WHERE id = ? AND owner_id = ?', b.userId, a.user.ownerId)) throw notFound('Användaren hittades inte');
    if (b.action === 'bypass') saveSecretState(ctx.db, door.id, b.userId, { ...secretState(ctx.db, door.id, b.userId), bypass: true });
    else {
      tx(ctx.db, () => {
        resetSecretState(ctx.db, door.id, b.userId);
        run(ctx.db, 'DELETE FROM door_openings WHERE user_id = ? AND door_id = ?', b.userId, door.id);
      });
    }
    res.json({ ok: true });
  });

  r.put('/:id/doors-order', (req, res) => {
    const a = auth(req);
    const cal = getOwnedCalendar(ctx.db, a, param(req, 'id'));
    const { doorIds } = parseBody(z.object({ doorIds: z.array(z.string().max(64)).max(MAX_DOORS) }), req);
    const existing = all<{ id: string }>(ctx.db, 'SELECT id FROM doors WHERE calendar_id = ?', cal.id).map((d) => d.id);
    if (doorIds.length !== existing.length || !existing.every((id) => doorIds.includes(id))) throw badRequest('Ordningen måste innehålla alla luckor exakt en gång');
    applyOrder(ctx.db, cal.id, doorIds);
    touch(cal.id);
    res.json({ ok: true });
  });

  r.post('/:id/doors-sort-by-date', (req, res) => {
    const a = auth(req);
    const cal = getOwnedCalendar(ctx.db, a, param(req, 'id'));
    sortDoorsByDate(ctx.db, cal.id);
    touch(cal.id);
    res.json({ ok: true });
  });

  r.put('/:id/positions', (req, res) => {
    const a = auth(req);
    const cal = getOwnedCalendar(ctx.db, a, param(req, 'id'));
    const { layout, positions } = parseBody(positionsSchema, req);
    const doorIds = new Set(all<{ id: string }>(ctx.db, 'SELECT id FROM doors WHERE calendar_id = ?', cal.id).map((d) => d.id));
    tx(ctx.db, () => {
      for (const p of positions) {
        if (!doorIds.has(p.doorId)) throw notFound('Luckan hittades inte');
        insertPosition(ctx.db, p.doorId, layout, p);
      }
      touch(cal.id);
    });
    res.json({ ok: true });
  });

  r.put('/:id/doors/:doorId/blocks', (req, res) => {
    const a = auth(req);
    const cal = getOwnedCalendar(ctx.db, a, param(req, 'id'));
    const door = getOwnedDoor(ctx.db, cal.id, param(req, 'doorId'));
    const { blocks } = parseBody(z.object({ blocks: z.array(blockInputSchema).max(40) }), req);
    const parsed = blocks.map(parseBlock);
    for (const b of parsed) {
      for (const m of blockMedia(b.type, b.data)) assertUsableMedia(ctx.db, a.user.ownerId, m.id, m.kind);
    }
    // Block-id som inte hör till luckan behandlas som nya block.
    replaceBlocks(ctx.db, door.id, parsed);
    touch(cal.id);
    res.json({ ok: true });
  });

  /** Testverktyg per användare i kalendern (Redigera → Mottagare). Listan ersätter den tidigare. */
  r.put('/:id/test-users', (req, res) => {
    const a = auth(req);
    const cal = getOwnedCalendar(ctx.db, a, param(req, 'id'));
    const b = parseBody(z.object({ userIds: z.array(z.string().max(64)).max(1000) }), req);
    const userIds = [...new Set(b.userIds)];
    for (const id of userIds) if (!one(ctx.db, 'SELECT 1 FROM users WHERE id = ? AND owner_id = ?', id, a.user.ownerId)) throw notFound('Användaren hittades inte');
    const now = new Date().toISOString();
    tx(ctx.db, () => {
      run(ctx.db, 'DELETE FROM calendar_test_users WHERE calendar_id = ?', cal.id);
      for (const id of userIds) run(ctx.db, 'INSERT INTO calendar_test_users (calendar_id, user_id, created_at) VALUES (?, ?, ?)', cal.id, id, now);
    });
    res.json({ ok: true });
  });

  r.put('/:id/assignments', (req, res) => {
    const a = auth(req);
    const cal = getOwnedCalendar(ctx.db, a, param(req, 'id'));
    const b = parseBody(z.object({ userIds: z.array(z.string().max(64)).max(1000), groupIds: z.array(z.string().max(64)).max(200) }), req);
    const userIds = [...new Set(b.userIds)];
    const groupIds = [...new Set(b.groupIds)];
    for (const id of userIds) if (!one(ctx.db, 'SELECT 1 FROM users WHERE id = ? AND owner_id = ?', id, a.user.ownerId)) throw notFound('Användaren hittades inte');
    for (const id of groupIds) if (!one(ctx.db, 'SELECT 1 FROM user_groups WHERE id = ? AND owner_id = ?', id, a.user.ownerId)) throw notFound('Gruppen hittades inte');
    const now = new Date().toISOString();
    tx(ctx.db, () => {
      run(ctx.db, 'DELETE FROM calendar_assignments WHERE calendar_id = ?', cal.id);
      for (const id of userIds) run(ctx.db, 'INSERT INTO calendar_assignments (id, calendar_id, user_id, created_at) VALUES (?, ?, ?, ?)', newId(), cal.id, id, now);
      for (const id of groupIds) run(ctx.db, 'INSERT INTO calendar_assignments (id, calendar_id, group_id, created_at) VALUES (?, ?, ?, ?)', newId(), cal.id, id, now);
      touch(cal.id);
    });
    res.json({ ok: true });
  });

  // ---- Förhandsgranskning (registreras aldrig som öppning) ----

  r.get('/:id/preview', (req, res) => {
    const a = auth(req);
    const cal = getOwnedCalendar(ctx.db, a, param(req, 'id'));
    const asUser = typeof req.query.asUser === 'string' ? req.query.asUser : null;
    if (asUser && !one(ctx.db, 'SELECT 1 FROM users WHERE id = ? AND owner_id = ?', asUser, a.user.ownerId)) throw notFound('Användaren hittades inte');
    const now = ctx.now();
    res.json(buildCalendarView(ctx.db, cal, computeDoorStates(ctx.db, cal, asUser, now, false, true), now, { revealAllBacks: true }));
  });

  r.get('/:id/preview/doors/:doorId', (req, res) => {
    const a = auth(req);
    const cal = getOwnedCalendar(ctx.db, a, param(req, 'id'));
    const door = getOwnedDoor(ctx.db, cal.id, param(req, 'doorId'));
    const content = doorContent(ctx.db, cal, door, 'admin');
    res.json({ ...content, preview: true });
  });

  /** Provkör en flerstegslucka. Läget skickas fram och tillbaka och sparas aldrig. */
  r.post('/:id/preview/blocks/:blockId/adventure', (req, res) => {
    const a = auth(req);
    const cal = getOwnedCalendar(ctx.db, a, param(req, 'id'));
    const b = parseBody(z.object({ progress: progressSchema.optional(), action: actionSchema.optional() }), req);
    const block = findBlockInCalendar(ctx.db, cal.id, param(req, 'blockId'));
    if (!block || block.type !== 'adventure') throw notFound('Innehållet hittades inte');
    const data = readAdventure(parseJson(block.data, {}));
    const before = b.progress ?? emptyProgress();
    const { progress, correct } = b.action ? applyAction(data, before, b.action) : { progress: before, correct: null };
    // Provkörningen visar administratörens eget elevhem (om det finns), annars reservtexten.
    res.json({ correct, progress, adventure: adventureView(data, progress, false, houseFor(ctx.db, cal.id, a.user.id, data), 'preview') });
  });

  /** Öppningsstatus per mottagare. */
  /** Mottagare som tilldelats kalendern direkt eller via grupp. */
  const isRecipient = (calendarId: string, ownerId: string, userId: string) =>
    !!one(
      ctx.db,
      `SELECT 1 FROM users u WHERE u.id = ? AND u.owner_id = ? AND (u.role = 'admin' OR u.id IN (
         SELECT user_id FROM calendar_assignments WHERE calendar_id = ? AND user_id IS NOT NULL
         UNION SELECT gm.user_id FROM calendar_assignments x JOIN group_members gm ON gm.group_id = x.group_id WHERE x.calendar_id = ?))`,
      userId, ownerId, calendarId, calendarId,
    );

  /**
   * Ändrar öppningsstatus för flera mottagare och luckor samtidigt.
   * - unlock: låser upp framtida luckor i förväg (luckor vars datum passerat är redan öppningsbara).
   * - lock:   tar bort förtida upplåsning. Framtida luckor markeras då också som ej öppnade.
   * - open:   markerar som öppnad (Bara öppna). Framtida luckor låses då upp, eftersom innehållet blir läsbart.
   * - complete: som open, och luckans äventyr slutförs så att belöningen syns (Öppna och slutför). Befintliga framsteg
   *           behålls; ingen inlösen registreras och testmarkeringen ändras inte.
   * - unopen: markerar som ej öppnad; med reset tas även äventyrsframsteg och "Använt" bort.
   */
  r.post('/:id/progress', (req, res) => {
    const a = auth(req);
    const cal = getOwnedCalendar(ctx.db, a, param(req, 'id'));
    const b = parseBody(
      z.object({
        action: z.enum(['unlock', 'lock', 'open', 'complete', 'unopen']),
        userIds: z.array(z.string().max(64)).min(1).max(200),
        doorIds: z.array(z.string().max(64)).min(1).max(200),
        reset: z.boolean().default(false),
      }),
      req,
    );
    const userIds = [...new Set(b.userIds)];
    const doors = [...new Set(b.doorIds)].map((id) => getOwnedDoor(ctx.db, cal.id, id));
    for (const userId of userIds) if (!isRecipient(cal.id, a.user.ownerId, userId)) throw notFound('Mottagaren hittades inte');
    const now = ctx.now();
    const at = now.toISOString();
    const today = todayIn(now, cal.timezone);
    const unlock = (userId: string, doorId: string) =>
      run(ctx.db, 'INSERT OR IGNORE INTO door_unlocks (user_id, door_id, calendar_id, created_at) VALUES (?, ?, ?, ?)', userId, doorId, cal.id, at);
    const unopen = (userId: string, doorId: string, reset: boolean) => {
      run(ctx.db, 'DELETE FROM door_openings WHERE user_id = ? AND door_id = ?', userId, doorId);
      if (reset) {
        const blocks = 'SELECT id FROM content_blocks WHERE door_id = ?';
        run(ctx.db, `DELETE FROM adventure_progress WHERE user_id = ? AND block_id IN (${blocks})`, userId, doorId);
        run(ctx.db, `DELETE FROM redemptions WHERE user_id = ? AND block_id IN (${blocks})`, userId, doorId);
      }
    };
    tx(ctx.db, () => {
      for (const userId of userIds) {
        for (const door of doors) {
          const future = door.open_date > today;
          switch (b.action) {
            case 'unlock':
              if (future) unlock(userId, door.id);
              break;
            case 'lock':
              run(ctx.db, 'DELETE FROM door_unlocks WHERE user_id = ? AND door_id = ?', userId, door.id);
              if (future) unopen(userId, door.id, false);
              break;
            case 'open':
            case 'complete':
              if (future) unlock(userId, door.id);
              run(
                ctx.db,
                `INSERT OR IGNORE INTO door_openings (user_id, door_id, calendar_id, first_opened_at, last_opened_at, open_count)
                 VALUES (?, ?, ?, ?, ?, 1)`,
                userId, door.id, cal.id, at, at,
              );
              if (b.action === 'complete') completeDoorAdventures(ctx.db, cal.id, userId, door.id);
              break;
            case 'unopen':
              unopen(userId, door.id, b.reset);
              break;
          }
        }
      }
    });
    res.json({ ok: true, changed: userIds.length * doors.length });
  });

  r.get('/:id/progress', (req, res) => {
    const a = auth(req);
    const cal = getOwnedCalendar(ctx.db, a, param(req, 'id'));
    // Mottagarna och ägarens administratörer: administratörer ser och öppnar kalendern utan att vara tilldelade.
    const recipients = all<{ id: string; display_name: string; active: number; role: string }>(
      ctx.db,
      `SELECT DISTINCT u.id, u.display_name, u.active, u.role FROM users u WHERE u.owner_id = ? AND (u.role = 'admin' OR u.id IN (
         SELECT user_id FROM calendar_assignments WHERE calendar_id = ? AND user_id IS NOT NULL
         UNION SELECT gm.user_id FROM calendar_assignments x JOIN group_members gm ON gm.group_id = x.group_id WHERE x.calendar_id = ?
       )) ORDER BY u.role <> 'admin', u.display_name COLLATE NOCASE`,
      a.user.ownerId, cal.id, cal.id,
    );
    const openings = all<{ user_id: string; door_id: string; first_opened_at: string; open_count: number }>(
      ctx.db,
      'SELECT user_id, door_id, first_opened_at, open_count FROM door_openings WHERE calendar_id = ?',
      cal.id,
    );
    const unlocks = all<{ user_id: string; door_id: string }>(ctx.db, 'SELECT user_id, door_id FROM door_unlocks WHERE calendar_id = ?', cal.id);
    const redemptions = all<{ user_id: string; block_id: string; redeemed_at: string; door_id: string }>(
      ctx.db,
      `SELECT r.user_id, r.block_id, r.redeemed_at, b.door_id FROM redemptions r JOIN content_blocks b ON b.id = r.block_id
       JOIN doors d ON d.id = b.door_id WHERE d.calendar_id = ?`,
      cal.id,
    );
    const testers = new Set(all<{ user_id: string }>(ctx.db, 'SELECT user_id FROM calendar_test_users WHERE calendar_id = ?', cal.id).map((x) => x.user_id));
    // Luckor där testverktygen har använts: framstegen där är ett test, inte en riktig lösning.
    const tested = all<{ user_id: string; door_id: string }>(
      ctx.db,
      `SELECT DISTINCT p.user_id, b.door_id FROM adventure_progress p JOIN content_blocks b ON b.id = p.block_id JOIN doors d ON d.id = b.door_id
       WHERE d.calendar_id = ? AND json_valid(p.progress) AND json_extract(p.progress, '$.test') = 1`,
      cal.id,
    );
    // Slutförda luckor: äventyret är slutfört. Luckor utan äventyr (inte i adventureDoors) räknas som slutförda när de är öppnade.
    const completion = completionStatus(ctx.db, cal.id, recipients.map((u) => u.id));
    res.json({
      today: todayIn(ctx.now(), cal.timezone),
      adventureDoors: completion.adventureDoors,
      recipients: recipients.map((u) => ({
        completedDoors: completion.completed.get(u.id) ?? [],
        /** Luckor med sparade äventyrsframsteg (finns kvar efter Markera som ej öppnad, tas bort av börja om). */
        startedDoors: completion.started.get(u.id) ?? [],
        /** Administratör: ingen datumspärr (alla luckor kan öppnas), visas först. */
        admin: u.role === 'admin',
        testTools: testers.has(u.id),
        testedDoors: tested.filter((x) => x.user_id === u.id).map((x) => x.door_id),
        id: u.id,
        displayName: u.display_name,
        active: !!u.active,
        openings: openings.filter((o) => o.user_id === u.id).map((o) => ({ doorId: o.door_id, firstOpenedAt: o.first_opened_at, openCount: o.open_count })),
        unlocks: unlocks.filter((x) => x.user_id === u.id).map((x) => x.door_id),
        redemptions: redemptions.filter((x) => x.user_id === u.id).map((x) => ({ blockId: x.block_id, doorId: x.door_id, redeemedAt: x.redeemed_at })),
      })),
    });
  });

  return r;
}
