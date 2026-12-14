import type { AuthContext, Ctx } from '../context.js';
import type { DB } from '../db/index.js';
import { all, one } from '../db/index.js';
import { notFound } from '../lib/http.js';
import { todayIn } from '../lib/dates.js';
import type { CalendarRow, DoorRow, MediaRow } from './rows.js';
import { secretMediaIds, secretOf, secretState, secretWait } from './secretDoor.js';

/**
 * All behörighetskontroll för mottagare samlas här. Grundregel: en mottagare ser endast
 * PUBLICERADE kalendrar hos SIN EGEN kalenderägare som tilldelats hen direkt eller via grupp.
 * Administratörer (lösenordsinloggade) ser ägarens publicerade kalendrar utan tilldelning.
 */
const ACCESSIBLE_CALENDARS_SQL = `
  SELECT c.id FROM calendars c
  WHERE c.owner_id = ? AND c.status = 'published' AND (? = 1 OR c.id IN (
    SELECT a.calendar_id FROM calendar_assignments a WHERE a.user_id = ?
    UNION
    SELECT a.calendar_id FROM calendar_assignments a
      JOIN group_members gm ON gm.group_id = a.group_id
      WHERE gm.user_id = ?
  ))`;

const accessParams = (auth: AuthContext) => [auth.user.ownerId, auth.isAdmin ? 1 : 0, auth.user.id, auth.user.id];

export function listAccessibleCalendars(db: DB, auth: AuthContext): CalendarRow[] {
  return all<CalendarRow>(
    db,
    `SELECT * FROM calendars WHERE id IN (${ACCESSIBLE_CALENDARS_SQL}) ORDER BY year DESC, start_date, name`,
    ...accessParams(auth),
  );
}

export function getAccessibleCalendar(db: DB, auth: AuthContext, calendarId: string): CalendarRow {
  const cal = one<CalendarRow>(
    db,
    `SELECT * FROM calendars WHERE id = ? AND id IN (${ACCESSIBLE_CALENDARS_SQL})`,
    calendarId,
    ...accessParams(auth),
  );
  if (!cal) throw notFound('Kalendern hittades inte');
  return cal;
}

export type DoorState = 'opened' | 'openable' | 'locked';

export interface DoorWithState {
  door: DoorRow;
  state: DoorState;
  lockReason: 'date' | 'time' | null;
  openedAt: string | null;
  /** Framtida lucka som administratören låst upp i förväg för användaren. */
  unlocked: boolean;
  /** Hemlig lucka som ännu inte får öppnas: sekunder kvar. */
  waitSeconds?: number;
}

/** Luckor som låsts upp i förväg för användaren (oavsett datum). */
export function unlockedDoorIds(db: DB, calendarId: string, userId: string | null): Set<string> {
  if (!userId) return new Set();
  return new Set(all<{ door_id: string }>(db, 'SELECT door_id FROM door_unlocks WHERE calendar_id = ? AND user_id = ?', calendarId, userId).map((r) => r.door_id));
}

/**
 * Öppningsregler (gäller per användare):
 * En lucka får öppnas när dess datum har inträffat i kalenderns tidszon, i valfri ordning.
 * Redan öppnade luckor kan öppnas igen, men en lucka med framtida datum är låst – om inte administratören
 * låst upp just den luckan för användaren (door_unlocks). Med allowFuture (administratörens egen vy) gäller ingen datumspärr.
 * Hemliga luckor (style.secret) tas inte med förrän överraskningen visats för användaren (se secretDoor.ts);
 * revealSecret är bara för administratörens förhandsgranskning.
 */
export function computeDoorStates(db: DB, calendar: CalendarRow, userId: string | null, now: Date, allowFuture = false, revealSecret = false): DoorWithState[] {
  const doors = all<DoorRow>(db, 'SELECT * FROM doors WHERE calendar_id = ? ORDER BY seq, open_date, id', calendar.id);
  const opened = new Map<string, string>();
  if (userId) {
    for (const o of all<{ door_id: string; first_opened_at: string }>(
      db,
      'SELECT door_id, first_opened_at FROM door_openings WHERE calendar_id = ? AND user_id = ?',
      calendar.id,
      userId,
    )) {
      opened.set(o.door_id, o.first_opened_at);
    }
  }
  const unlocks = unlockedDoorIds(db, calendar.id, userId);
  const today = todayIn(now, calendar.timezone);
  return doors.flatMap((door): DoorWithState[] | DoorWithState => {
    const secret = secretOf(door);
    if (secret && userId) {
      const state = secretState(db, door.id, userId);
      if (!state.seen && !revealSecret) return [];
      // Den hemliga luckan har egna tidsregler (klockslag och timmar); administratörens datumfrihet gäller inte den.
      const openedAt = opened.get(door.id) ?? null;
      if (openedAt) return { door, state: 'opened', lockReason: null, openedAt, unlocked: false };
      const waitSeconds = state.bypass || unlocks.has(door.id) ? 0 : secretWait(db, calendar, door, secret, userId, now);
      return { door, state: waitSeconds ? 'locked' : 'openable', lockReason: waitSeconds ? 'time' : null, openedAt: null, unlocked: false, waitSeconds };
    }
    if (secret && !revealSecret) return [];
    const openedAt = opened.get(door.id) ?? null;
    const unlocked = door.open_date > today && unlocks.has(door.id);
    if (!allowFuture && !unlocked && door.open_date > today) return { door, state: 'locked', lockReason: 'date', openedAt: null, unlocked };
    if (openedAt) return { door, state: 'opened', lockReason: null, openedAt, unlocked };
    return { door, state: 'openable', lockReason: null, openedAt: null, unlocked };
  });
}

/**
 * Får användaren hämta mediefilen? Administratörer (lösenordsinloggade) får se sin ägares filer
 * och det gemensamma biblioteket. Mottagare får endast se filer som faktiskt visas för dem:
 * bakgrund och luckframsidor i tilldelade kalendrar, samt bild bakom och innehåll i luckor de öppnat och vars datum har inträffat
 * eller som låsts upp i förväg för dem.
 */
export function canAccessMedia(ctx: Ctx, auth: AuthContext, media: MediaRow): boolean {
  if (auth.isAdmin && (media.owner_id === auth.user.ownerId || media.owner_id === null)) return true;
  if (media.owner_id !== null && media.owner_id !== auth.user.ownerId) return false;

  const u = auth.user;
  const p = accessParams(auth);
  const cals = `SELECT id FROM (${ACCESSIBLE_CALENDARS_SQL})`;
  const hits = all<{ openDate: string | null; tz: string | null; doorId: string | null }>(
    ctx.db,
    `SELECT NULL AS openDate, NULL AS tz, NULL AS doorId FROM calendars WHERE id IN (${cals}) AND ? IN (bg_desktop_media_id, bg_mobile_media_id, default_front_media_id)
     UNION ALL
     SELECT NULL, NULL, NULL FROM doors WHERE calendar_id IN (${cals}) AND front_media_id = ? AND json_extract(style, '$.secret') IS NULL
     UNION ALL
     SELECT d.open_date, c.timezone, d.id FROM doors d JOIN calendars c ON c.id = d.calendar_id
       JOIN door_openings o ON o.door_id = d.id AND o.user_id = ?
       WHERE d.calendar_id IN (${cals}) AND d.back_media_id = ?
     UNION ALL
     SELECT d.open_date, c.timezone, d.id FROM calendars c JOIN doors d ON d.calendar_id = c.id AND d.back_media_id IS NULL
       JOIN door_openings o ON o.door_id = d.id AND o.user_id = ?
       WHERE c.id IN (${cals}) AND c.default_back_media_id = ?
     UNION ALL
     SELECT d.open_date, c.timezone, d.id FROM block_media bm JOIN content_blocks b ON b.id = bm.block_id
       JOIN doors d ON d.id = b.door_id JOIN calendars c ON c.id = d.calendar_id
       JOIN door_openings o ON o.door_id = d.id AND o.user_id = ?
       WHERE d.calendar_id IN (${cals}) AND bm.media_id = ?`,
    ...p, media.id,
    ...p, media.id,
    u.id, ...p, media.id,
    u.id, ...p, media.id,
    u.id, ...p, media.id,
  );
  const unlocked = (doorId: string) => !!one(ctx.db, 'SELECT 1 FROM door_unlocks WHERE user_id = ? AND door_id = ?', u.id, doorId);
  if (hits.some((h) => !h.openDate || h.openDate <= todayIn(ctx.now(), h.tz!) || unlocked(h.doorId!))) return true;
  // Hemliga luckor: överraskningens bilder när villkoret är uppfyllt, framsidan när överraskningen visats.
  const secrets = all<DoorRow>(ctx.db, `SELECT * FROM doors WHERE calendar_id IN (${cals}) AND json_extract(style, '$.secret') IS NOT NULL`, ...p);
  return secrets.some((door) => {
    const state = secretState(ctx.db, door.id, u.id);
    if (state.seen && door.front_media_id === media.id) return true;
    return !!state.completedAt && secretMediaIds(secretOf(door)!).includes(media.id);
  });
}

/** Hämtar en kalender som tillhör administratörens ägare (annars 404 – avslöja inte att den finns). */
export function getOwnedCalendar(db: DB, auth: AuthContext, calendarId: string): CalendarRow {
  const cal = one<CalendarRow>(db, 'SELECT * FROM calendars WHERE id = ? AND owner_id = ?', calendarId, auth.user.ownerId);
  if (!cal) throw notFound('Kalendern hittades inte');
  return cal;
}

export function getOwnedDoor(db: DB, calendarId: string, doorId: string): DoorRow {
  const door = one<DoorRow>(db, 'SELECT * FROM doors WHERE id = ? AND calendar_id = ?', doorId, calendarId);
  if (!door) throw notFound('Luckan hittades inte');
  return door;
}

/** Kontrollerar att ett media-id får användas av ägaren (egen fil eller gemensamt bibliotek). */
export function assertUsableMedia(db: DB, ownerId: string, mediaId: string | null | undefined, kind?: 'image' | 'audio'): void {
  if (mediaId == null) return;
  const m = one<{ kind: string }>(db, 'SELECT kind FROM media WHERE id = ? AND (owner_id = ? OR owner_id IS NULL)', mediaId, ownerId);
  if (!m) throw notFound('Bilden eller filen hittades inte');
  if (kind && m.kind !== kind) throw notFound(kind === 'image' ? 'Filen är inte en bild' : 'Filen är inte en ljudfil');
}
