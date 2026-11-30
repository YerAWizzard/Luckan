import type { AuthContext, Ctx } from '../context.js';
import type { DB } from '../db/index.js';
import { all, one } from '../db/index.js';
import { notFound } from '../lib/http.js';
import { todayIn } from '../lib/dates.js';
import type { CalendarRow, DoorRow, MediaRow } from './rows.js';

/**
 * All behörighetskontroll för mottagare samlas här. Grundregel: en mottagare ser endast
 * PUBLICERADE kalendrar hos SIN EGEN kalenderägare som tilldelats hen direkt eller via grupp.
 */
const ACCESSIBLE_CALENDARS_SQL = `
  SELECT c.id FROM calendars c
  WHERE c.owner_id = ? AND c.status = 'published' AND c.id IN (
    SELECT a.calendar_id FROM calendar_assignments a WHERE a.user_id = ?
    UNION
    SELECT a.calendar_id FROM calendar_assignments a
      JOIN group_members gm ON gm.group_id = a.group_id
      WHERE gm.user_id = ?
  )`;

export function listAccessibleCalendars(db: DB, auth: AuthContext): CalendarRow[] {
  return all<CalendarRow>(
    db,
    `SELECT * FROM calendars WHERE id IN (${ACCESSIBLE_CALENDARS_SQL}) ORDER BY year DESC, start_date, name`,
    auth.user.ownerId,
    auth.user.id,
    auth.user.id,
  );
}

export function getAccessibleCalendar(db: DB, auth: AuthContext, calendarId: string): CalendarRow {
  const cal = one<CalendarRow>(
    db,
    `SELECT * FROM calendars WHERE id = ? AND id IN (${ACCESSIBLE_CALENDARS_SQL})`,
    calendarId,
    auth.user.ownerId,
    auth.user.id,
    auth.user.id,
  );
  if (!cal) throw notFound('Kalendern hittades inte');
  return cal;
}

export type DoorState = 'opened' | 'openable' | 'locked';

export interface DoorWithState {
  door: DoorRow;
  state: DoorState;
  lockReason: 'date' | 'sequence' | null;
  openedAt: string | null;
}

/**
 * Öppningsregler (gäller per användare):
 *  1. Luckans datum har inträffat i kalenderns tidszon.
 *  2. Föregående lucka i sekvensen har öppnats av samma användare.
 * Redan öppnade luckor kan alltid öppnas igen.
 */
export function computeDoorStates(db: DB, calendar: CalendarRow, userId: string | null, now: Date): DoorWithState[] {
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
  const today = todayIn(now, calendar.timezone);
  return doors.map((door, i) => {
    const openedAt = opened.get(door.id) ?? null;
    if (openedAt) return { door, state: 'opened', lockReason: null, openedAt };
    if (door.open_date > today) return { door, state: 'locked', lockReason: 'date', openedAt: null };
    const prev = doors[i - 1];
    if (prev && !opened.has(prev.id)) return { door, state: 'locked', lockReason: 'sequence', openedAt: null };
    return { door, state: 'openable', lockReason: null, openedAt: null };
  });
}

/**
 * Får användaren hämta mediefilen? Administratörer (lösenordsinloggade) får se sin ägares filer
 * och det gemensamma biblioteket. Mottagare får endast se filer som faktiskt visas för dem:
 * bakgrund och luckframsidor i tilldelade kalendrar, samt bild bakom och innehåll i luckor de öppnat.
 */
export function canAccessMedia(ctx: Ctx, auth: AuthContext, media: MediaRow): boolean {
  if (auth.isAdmin && (media.owner_id === auth.user.ownerId || media.owner_id === null)) return true;
  if (media.owner_id !== null && media.owner_id !== auth.user.ownerId) return false;

  const u = auth.user;
  const cals = `SELECT id FROM (${ACCESSIBLE_CALENDARS_SQL})`;
  const hit = one<{ ok: number }>(
    ctx.db,
    `SELECT 1 AS ok FROM calendars WHERE id IN (${cals}) AND ? IN (bg_desktop_media_id, bg_mobile_media_id, default_front_media_id)
     UNION ALL
     SELECT 1 FROM doors WHERE calendar_id IN (${cals}) AND front_media_id = ?
     UNION ALL
     SELECT 1 FROM doors d JOIN door_openings o ON o.door_id = d.id AND o.user_id = ?
       WHERE d.calendar_id IN (${cals}) AND d.back_media_id = ?
     UNION ALL
     SELECT 1 FROM calendars c JOIN doors d ON d.calendar_id = c.id AND d.back_media_id IS NULL
       JOIN door_openings o ON o.door_id = d.id AND o.user_id = ?
       WHERE c.id IN (${cals}) AND c.default_back_media_id = ?
     UNION ALL
     SELECT 1 FROM block_media bm JOIN content_blocks b ON b.id = bm.block_id JOIN doors d ON d.id = b.door_id
       JOIN door_openings o ON o.door_id = d.id AND o.user_id = ?
       WHERE d.calendar_id IN (${cals}) AND bm.media_id = ?
     LIMIT 1`,
    u.ownerId, u.id, u.id, media.id,
    u.ownerId, u.id, u.id, media.id,
    u.id, u.ownerId, u.id, u.id, media.id,
    u.id, u.ownerId, u.id, u.id, media.id,
    u.id, u.ownerId, u.id, u.id, media.id,
  );
  return !!hit;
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
