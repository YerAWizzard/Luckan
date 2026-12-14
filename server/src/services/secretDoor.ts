import { z } from 'zod';
import type { DB } from '../db/index.js';
import { all, one, run } from '../db/index.js';
import { zonedTime } from '../lib/dates.js';
import { adventureCompleted, progressSchema, emptyProgress, readAdventure } from './adventure.js';
import type { CalendarRow, DoorRow } from './rows.js';
import { loadMediaRefs, parseJson } from './rows.js';

/**
 * Hemlig bonuslucka (doors.style.secret). Luckan finns inte för mottagaren (antal, API-svar, bilder) förrän luckan
 * afterDoor är slutförd och engångsöverraskningen har spelats. Tillståndet per användare ligger i app_settings
 * (nyckel secret:<luckans id>:<användarens id>), så ingen migrering behövs. Se docs/MODULES.md.
 */
const str = (max: number) => z.string().trim().max(max).default('');
const media = z.string().min(1).max(64).nullable().default(null);

const lineSchema = z.object({
  speaker: str(40),
  text: z.string().trim().min(1).max(300),
  /** Bild på den som talar, ur bildbiblioteket. */
  mediaId: media,
  side: z.enum(['left', 'right']).default('left'),
  /** Inspelad röst: adress som börjar med /. Tomt = den gemensamma röstfilen för texten, om den finns. */
  voice: z.string().trim().max(200).regex(/^(\/.*)?$/).default(''),
  /** Effekt ur ljudbiblioteket när repliken visas. */
  sound: str(60),
  /** Nedräkningen: uppsättning A eller B visas växelvis. Utan värde visas repliken alltid. */
  set: z.enum(['A', 'B']).optional(),
});

export const secretSchema = z.object({
  /** Etiketten på luckan som ska vara slutförd. */
  afterDoor: z.string().trim().min(1).max(40),
  /** Sekunder från slutförandet till överraskningen. */
  delay: z.number().min(0).max(3600).default(10),
  /** Tidigast detta klockslag (kalenderns tidszon) på luckans datum. */
  notBefore: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/).default('00:00'),
  /** Och tidigast så här många timmar efter att afterDoor först öppnades. */
  minHoursAfterOpen: z.number().min(0).max(72).default(0),
  surprise: z
    .object({
      /** Bild som flyger över kalendern (genomskinlig PNG). Tom = ett ljussken. */
      flyerMediaId: media,
      /** Effekt ur ljudbiblioteket när flygningen börjar och när luckan visar sig. */
      sound: str(60),
      arriveSound: str(60),
      /** Spår ur ljudbibliotekets musik (TRACKS) under överraskningen. Tomt = kalenderns musik fortsätter. */
      music: str(40),
      /** Figur som står och studsar vid replikerna, t.ex. Max. */
      petMediaId: media,
      lines: z.array(lineSchema).max(20).default([]),
      /** Knappen som avslutar överraskningen. */
      button: str(60),
    })
    .prefault({}),
  /** Visas vid ett för tidigt klick, ovanför nedräkningen. */
  countdown: z.object({ title: str(120), lines: z.array(lineSchema).max(8).default([]) }).prefault({}),
});

export type Secret = z.infer<typeof secretSchema>;

export interface SecretState {
  /** När servern först såg att afterDoor var slutförd. */
  completedAt?: string;
  /** När överraskningen spelats klart; först då finns luckan för mottagaren. */
  seen?: string;
  /** Administratören har tagit bort väntetiden. */
  bypass?: boolean;
}

export function secretOf(door: Pick<DoorRow, 'style'>): Secret | null {
  const raw = parseJson<{ secret?: unknown }>(door.style, {}).secret;
  if (!raw) return null;
  const parsed = secretSchema.safeParse(raw);
  // En trasig konfiguration håller luckan hemlig i stället för att avslöja den.
  return parsed.success ? parsed.data : secretSchema.parse({ afterDoor: '?' });
}

const key = (doorId: string, userId: string) => `secret:${doorId}:${userId}`;

export function secretState(db: DB, doorId: string, userId: string): SecretState {
  const row = one<{ value: string }>(db, 'SELECT value FROM app_settings WHERE key = ?', key(doorId, userId));
  return row ? parseJson<SecretState>(row.value, {}) : {};
}

export function saveSecretState(db: DB, doorId: string, userId: string, state: SecretState) {
  run(
    db,
    'INSERT INTO app_settings (key, value, updated_at) VALUES (?, ?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at',
    key(doorId, userId), JSON.stringify(state), new Date().toISOString(),
  );
}

export function resetSecretState(db: DB, doorId: string, userId: string) {
  run(db, 'DELETE FROM app_settings WHERE key = ?', key(doorId, userId));
}

/**
 * Sekunder tills luckan får öppnas (0 = nu). Klockslaget följer kalenderns klocka (now, även FAKE_NOW). Timmarna sedan
 * öppningen mäts i verklig tid, eftersom door_openings stämplas med den.
 */
export function secretWait(db: DB, cal: CalendarRow, door: DoorRow, secret: Secret, userId: string, now: Date): number {
  let wait = (zonedTime(door.open_date, secret.notBefore, cal.timezone).getTime() - now.getTime()) / 1000;
  if (secret.minHoursAfterOpen > 0) {
    const first = one<{ at: string }>(
      db,
      'SELECT MIN(o.first_opened_at) AS at FROM door_openings o JOIN doors d ON d.id = o.door_id WHERE d.calendar_id = ? AND d.label = ? AND o.user_id = ?',
      cal.id, secret.afterDoor, userId,
    )?.at;
    const length = secret.minHoursAfterOpen * 3600;
    wait = Math.max(wait, first ? length - (Date.now() - Date.parse(first)) / 1000 : length);
  }
  return Math.max(0, Math.ceil(wait));
}

/** Om luckan afterDoor är öppnad och alla dess äventyr slutförda. */
function triggerCompleted(db: DB, calendarId: string, label: string, ownDoorId: string, userId: string): boolean {
  const door = one<{ id: string }>(
    db,
    'SELECT d.id FROM doors d JOIN door_openings o ON o.door_id = d.id AND o.user_id = ? WHERE d.calendar_id = ? AND d.label = ? AND d.id <> ?',
    userId, calendarId, label, ownDoorId,
  );
  if (!door) return false;
  const blocks = all<{ data: string; progress: string | null }>(
    db,
    `SELECT b.data, p.progress FROM content_blocks b LEFT JOIN adventure_progress p ON p.block_id = b.id AND p.user_id = ?
     WHERE b.door_id = ? AND b.type = 'adventure'`,
    userId, door.id,
  );
  return blocks.every((b) => {
    const progress = progressSchema.safeParse(parseJson(b.progress ?? '{}', {}));
    return adventureCompleted(readAdventure(parseJson(b.data, {})), progress.success ? progress.data : emptyProgress());
  });
}

/**
 * Den hemliga lucka vars överraskning ska spelas nu, eller null. Noterar samtidigt när afterDoor först sågs slutförd,
 * så att fördröjningen räknas därifrån.
 */
export function pendingSurprise(db: DB, cal: CalendarRow, userId: string): { door: DoorRow; secret: Secret } | null {
  for (const door of all<DoorRow>(db, 'SELECT * FROM doors WHERE calendar_id = ? ORDER BY seq', cal.id)) {
    const secret = secretOf(door);
    if (!secret) continue;
    const state = secretState(db, door.id, userId);
    if (state.seen || !triggerCompleted(db, cal.id, secret.afterDoor, door.id, userId)) continue;
    if (!state.completedAt) {
      state.completedAt = new Date().toISOString();
      saveSecretState(db, door.id, userId, state);
    }
    if (state.bypass || Date.now() - Date.parse(state.completedAt) >= secret.delay * 1000) return { door, secret };
  }
  return null;
}

export const secretMediaIds = (secret: Secret) =>
  [secret.surprise.flyerMediaId, secret.surprise.petMediaId, ...[...secret.surprise.lines, ...secret.countdown.lines].map((l) => l.mediaId)].filter((id): id is string => !!id);

/** Replikerna med bildernas adresser, så som mottagaren får dem. */
export function secretLines(db: DB, lines: Secret['surprise']['lines']) {
  const refs = loadMediaRefs(db, lines.map((l) => l.mediaId));
  return lines.map(({ mediaId, ...line }) => ({ ...line, image: (mediaId && refs.get(mediaId)?.url) || null }));
}
