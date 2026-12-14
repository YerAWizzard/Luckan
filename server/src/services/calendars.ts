import { z } from 'zod';
import type { DB } from '../db/index.js';
import { all, one, run, tx } from '../db/index.js';
import { newId } from '../lib/crypto.js';
import { addDays, addYears, daysBetween } from '../lib/dates.js';
import { blockForAdmin, blockForRecipient, blockMediaIds, type ParsedBlock } from './blocks.js';
import { adventureCompleted, adventureView, completeAdventure, emptyProgress, houseOf, progressSchema, readAdventure, usesHouse, type AdventureData, type House, type Progress } from './adventure.js';
import { DEFAULT_ASPECT, defaultPositions } from './layout.js';
import type { BlockRow, CalendarRow, DoorRow } from './rows.js';
import { loadMediaRefs, parseJson } from './rows.js';

const hex = z.string().regex(/^#[0-9a-fA-F]{6}$/);
export const doorStyleSchema = z.object({
  shape: z.enum(['rect', 'rounded', 'arch', 'circle']).optional(),
  color: hex.optional(),
  labelColor: hex.optional(),
  labelSize: z.enum(['s', 'm', 'l']).optional(),
});
/** Animationerna längst ner på sidan. Ny animationstyp: lägg till id:t här och i web/src/components/parade/acts.tsx. */
export const PARADE_ACTS = ['train', 'sleigh'] as const;
export const paradeSchema = z.object({
  /** mixed = slumpar bland aktiverade, ett act-id = endast den, off = inga animationer. */
  mode: z.enum(['mixed', 'off', ...PARADE_ACTS]).optional(),
  /** Avstängda animationer i blandat läge. Saknas = på. */
  enabled: z.partialRecord(z.enum(PARADE_ACTS), z.boolean()).optional(),
  frequency: z.enum(['rare', 'normal', 'often']).optional(),
});
export const themeSchema = z.object({
  doorStyle: doorStyleSchema.optional(),
  backdrop: z.enum(['night', 'snow', 'forest', 'warm', 'drawn']).optional(),
  parade: paradeSchema.optional(),
});

export const MAX_DOORS = 60;

export interface CreateCalendarInput {
  name: string;
  description?: string;
  year: number;
  startDate: string;
  endDate: string;
  timezone: string;
}

export function createCalendar(db: DB, ownerId: string, input: CreateCalendarInput): string {
  const id = newId();
  const now = new Date().toISOString();
  const count = Math.min(daysBetween(input.startDate, input.endDate) + 1, MAX_DOORS);
  tx(db, () => {
    run(
      db,
      `INSERT INTO calendars (id, owner_id, name, description, year, start_date, end_date, timezone, status, theme, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'draft', '{}', ?, ?)`,
      id, ownerId, input.name, input.description ?? '', input.year, input.startDate, input.endDate, input.timezone, now, now,
    );
    const desktop = defaultPositions(count, DEFAULT_ASPECT.desktop);
    const mobile = defaultPositions(count, DEFAULT_ASPECT.mobile);
    for (let i = 0; i < count; i++) {
      const date = addDays(input.startDate, i);
      const doorId = newId();
      run(
        db,
        `INSERT INTO doors (id, calendar_id, seq, label, open_date, is_bonus, style, created_at, updated_at) VALUES (?, ?, ?, ?, ?, 0, '{}', ?, ?)`,
        doorId, id, i + 1, String(Number(date.slice(8, 10))), date, now, now,
      );
      insertPosition(db, doorId, 'desktop', desktop[i]);
      insertPosition(db, doorId, 'mobile', mobile[i]);
    }
  });
  return id;
}

export function insertPosition(db: DB, doorId: string, layout: 'desktop' | 'mobile', p: { x: number; y: number; w: number; h: number }) {
  run(
    db,
    `INSERT INTO door_positions (door_id, layout, x, y, w, h) VALUES (?, ?, ?, ?, ?, ?)
     ON CONFLICT (door_id, layout) DO UPDATE SET x = excluded.x, y = excluded.y, w = excluded.w, h = excluded.h`,
    doorId, layout, p.x, p.y, p.w, p.h,
  );
}

/** Numrerar om sekvensen enligt given ordning. */
export function applyOrder(db: DB, calendarId: string, orderedIds: string[]) {
  tx(db, () => {
    orderedIds.forEach((id, i) => run(db, 'UPDATE doors SET seq = ? WHERE id = ? AND calendar_id = ?', i + 1, id, calendarId));
  });
}

export function sortDoorsByDate(db: DB, calendarId: string) {
  const ids = all<{ id: string }>(db, 'SELECT id FROM doors WHERE calendar_id = ? ORDER BY open_date, is_bonus DESC, seq', calendarId).map((r) => r.id);
  applyOrder(db, calendarId, ids);
}

export function replaceBlocks(db: DB, doorId: string, blocks: ParsedBlock[]) {
  const now = new Date().toISOString();
  tx(db, () => {
    const existing = new Set(all<{ id: string }>(db, 'SELECT id FROM content_blocks WHERE door_id = ?', doorId).map((r) => r.id));
    const keep = new Set<string>();
    blocks.forEach((b, i) => {
      const id = b.id && existing.has(b.id) ? b.id : newId();
      keep.add(id);
      if (existing.has(id)) {
        run(db, 'UPDATE content_blocks SET position = ?, type = ?, data = ?, updated_at = ? WHERE id = ?', i, b.type, JSON.stringify(b.data), now, id);
      } else {
        run(
          db,
          'INSERT INTO content_blocks (id, door_id, position, type, data, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?)',
          id, doorId, i, b.type, JSON.stringify(b.data), now, now,
        );
      }
      run(db, 'DELETE FROM block_media WHERE block_id = ?', id);
      for (const mediaId of blockMediaIds(b.type, b.data)) run(db, 'INSERT INTO block_media (block_id, media_id) VALUES (?, ?)', id, mediaId);
    });
    for (const id of existing) if (!keep.has(id)) run(db, 'DELETE FROM content_blocks WHERE id = ?', id);
  });
}

/** Duplicerar kalender med luckor, placeringar och innehåll. Datum flyttas yearShift år. */
export function duplicateCalendar(db: DB, source: CalendarRow, name: string, yearShift: number): string {
  const id = newId();
  const now = new Date().toISOString();
  const shift = (d: string) => (yearShift ? addYears(d, yearShift) : d);
  tx(db, () => {
    run(
      db,
      `INSERT INTO calendars (id, owner_id, name, description, year, start_date, end_date, timezone, status,
         bg_desktop_media_id, bg_mobile_media_id, default_front_media_id, default_back_media_id, theme, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'draft', ?, ?, ?, ?, ?, ?, ?)`,
      id, source.owner_id, name, source.description, source.year + yearShift, shift(source.start_date), shift(source.end_date), source.timezone,
      source.bg_desktop_media_id, source.bg_mobile_media_id, source.default_front_media_id, source.default_back_media_id, source.theme, now, now,
    );
    for (const d of all<DoorRow>(db, 'SELECT * FROM doors WHERE calendar_id = ? ORDER BY seq', source.id)) {
      const doorId = newId();
      run(
        db,
        `INSERT INTO doors (id, calendar_id, seq, label, open_date, is_bonus, front_media_id, back_media_id, style, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        doorId, id, d.seq, d.label, shift(d.open_date), d.is_bonus, d.front_media_id, d.back_media_id, d.style, now, now,
      );
      run(db, 'INSERT INTO door_positions (door_id, layout, x, y, w, h) SELECT ?, layout, x, y, w, h FROM door_positions WHERE door_id = ?', doorId, d.id);
      for (const b of all<BlockRow>(db, 'SELECT * FROM content_blocks WHERE door_id = ? ORDER BY position', d.id)) {
        const blockId = newId();
        run(
          db,
          'INSERT INTO content_blocks (id, door_id, position, type, data, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?)',
          blockId, doorId, b.position, b.type, b.data, now, now,
        );
        run(db, 'INSERT INTO block_media (block_id, media_id) SELECT ?, media_id FROM block_media WHERE block_id = ?', blockId, b.id);
      }
    }
    run(
      db,
      'INSERT INTO calendar_assignments (id, calendar_id, user_id, group_id, created_at) SELECT lower(hex(randomblob(9))), ?, user_id, group_id, ? FROM calendar_assignments WHERE calendar_id = ?',
      id, now, source.id,
    );
  });
  return id;
}

export function loadProgress(db: DB, userId: string, blockId: string): Progress {
  const row = one<{ progress: string }>(db, 'SELECT progress FROM adventure_progress WHERE user_id = ? AND block_id = ?', userId, blockId);
  const parsed = progressSchema.safeParse(row ? parseJson(row.progress, {}) : {});
  return parsed.success ? parsed.data : emptyProgress();
}

/** Kalenderns äventyrsblock (luckans id och data), för Öppningsstatus i admin. */
function adventureBlocks(db: DB, calendarId: string, doorId?: string) {
  return all<{ id: string; door_id: string; data: string }>(
    db,
    `SELECT b.id, b.door_id, b.data FROM content_blocks b JOIN doors d ON d.id = b.door_id
     WHERE d.calendar_id = ? AND b.type = 'adventure' ${doorId ? 'AND d.id = ?' : ''}`,
    ...(doorId ? [calendarId, doorId] : [calendarId]),
  );
}

/**
 * Slutförda luckor per mottagare: luckor med äventyr där alla äventyr är slutförda (adventureCompleted), oavsett om
 * luckan räknas som öppnad. started: luckor där mottagaren har sparade framsteg i något äventyr. adventureDoors är luckorna som har äventyr; övriga luckor räknas som slutförda när de är
 * öppnade (det avgör klienten).
 */
export function completionStatus(db: DB, calendarId: string, userIds: string[]) {
  const blocks = adventureBlocks(db, calendarId).map((b) => ({ ...b, adventure: readAdventure(parseJson(b.data, {})) }));
  const adventureDoors = [...new Set(blocks.map((b) => b.door_id))];
  const completed = new Map<string, string[]>();
  const started = new Map<string, string[]>();
  for (const userId of userIds) {
    const progress = blocks.map((b) => ({ door: b.door_id, adventure: b.adventure, p: loadProgress(db, userId, b.id) }));
    const open = new Set(progress.filter((x) => !adventureCompleted(x.adventure, x.p)).map((x) => x.door));
    completed.set(userId, adventureDoors.filter((d) => !open.has(d)));
    // Sparade framsteg (klarade steg, svar eller lösta delar) finns kvar även när luckan markeras som ej öppnad.
    const has = (p: Progress) => p.done.length > 0 || Object.keys(p.quiz.answers).length > 0 || Object.keys(p.parts).length > 0;
    started.set(userId, [...new Set(progress.filter((x) => has(x.p)).map((x) => x.door))]);
  }
  return { adventureDoors, completed, started };
}

/** Admins Öppna och slutför: luckans alla äventyr slutförs för mottagaren (completeAdventure). Inlösen rörs inte. */
export function completeDoorAdventures(db: DB, calendarId: string, userId: string, doorId: string) {
  for (const b of adventureBlocks(db, calendarId, doorId)) {
    const adventure = readAdventure(parseJson(b.data, {}));
    const before = loadProgress(db, userId, b.id);
    if (!adventureCompleted(adventure, before)) saveProgress(db, userId, b.id, completeAdventure(adventure, before));
  }
}

export function saveProgress(db: DB, userId: string, blockId: string, progress: Progress) {
  run(
    db,
    `INSERT INTO adventure_progress (user_id, block_id, progress, updated_at) VALUES (?, ?, ?, ?)
     ON CONFLICT (user_id, block_id) DO UPDATE SET progress = excluded.progress, updated_at = excluded.updated_at`,
    userId, blockId, JSON.stringify(progress), new Date().toISOString(),
  );
}

/**
 * Spelarens elevhem i kalendern (generellt): sorteringsresultatet i det senast spelade äventyret med en sorteringshatt
 * (svaren i adventure_progress.parts), eller null. Används av {elevhem} och stegens house i senare luckor.
 */
export function sortedHouse(db: DB, calendarId: string, userId: string): House | null {
  const rows = all<{ data: string; progress: string }>(
    db,
    `SELECT b.data, p.progress FROM adventure_progress p JOIN content_blocks b ON b.id = p.block_id JOIN doors d ON d.id = b.door_id
     WHERE p.user_id = ? AND d.calendar_id = ? AND b.type = 'adventure' ORDER BY p.updated_at DESC`,
    userId,
    calendarId,
  );
  for (const r of rows) {
    const data = readAdventure(parseJson(r.data, { steps: [] }));
    if (!Array.isArray(data.steps) || !data.steps.some((s) => s.kind === 'sorting')) continue;
    const parsed = progressSchema.safeParse(parseJson(r.progress, {}));
    const house = parsed.success ? houseOf(data, parsed.data) : null;
    if (house) return house;
  }
  return null;
}

/** Elevhemmet bara för äventyr som använder det ({elevhem} eller house), annars undefined (inget extra uppslag). */
export const houseFor = (db: DB, calendarId: string, userId: string, data: AdventureData) => (usesHouse(data) ? sortedHouse(db, calendarId, userId) : undefined);

/** Innehållet bakom en lucka. audience styr om hemliga fält tas bort. */
export function doorContent(db: DB, calendar: CalendarRow, door: DoorRow, audience: { userId: string } | 'admin') {
  const blocks = all<BlockRow>(db, 'SELECT * FROM content_blocks WHERE door_id = ? ORDER BY position', door.id);
  const redeemed =
    audience === 'admin'
      ? new Set<string>()
      : new Set(
          all<{ block_id: string }>(
            db,
            `SELECT r.block_id FROM redemptions r JOIN content_blocks b ON b.id = r.block_id WHERE r.user_id = ? AND b.door_id = ?`,
            audience.userId,
            door.id,
          ).map((r) => r.block_id),
        );
  const backId = door.back_media_id ?? calendar.default_back_media_id;
  const refs = loadMediaRefs(db, [backId]);
  // Mottagaren, för innehåll som bara vissa ska se (reward.special).
  const person = audience === 'admin' ? undefined : one<{ username: string | null; display_name: string }>(db, 'SELECT username, display_name FROM users WHERE id = ?', audience.userId);
  const viewer = person ? { username: person.username, displayName: person.display_name } : null;
  return {
    door: { id: door.id, label: door.label, openDate: door.open_date, isBonus: !!door.is_bonus, back: backId ? refs.get(backId) ?? null : null },
    blocks: blocks.map((b) => {
      const data = parseJson<Record<string, unknown>>(b.data, {});
      return {
        id: b.id,
        type: b.type,
        data:
          audience === 'admin'
            ? blockForAdmin(b.type, data)
            : b.type === 'adventure'
              ? adventureView(readAdventure(data), loadProgress(db, audience.userId, b.id), redeemed.has(b.id), houseFor(db, calendar.id, audience.userId, readAdventure(data)), viewer)
              : blockForRecipient(b.type, data, redeemed.has(b.id)),
      };
    }),
  };
}

export function findBlockInCalendar(db: DB, calendarId: string, blockId: string) {
  return one<BlockRow & { calendar_id: string }>(
    db,
    'SELECT b.*, d.calendar_id FROM content_blocks b JOIN doors d ON d.id = b.door_id WHERE b.id = ? AND d.calendar_id = ?',
    blockId,
    calendarId,
  );
}
