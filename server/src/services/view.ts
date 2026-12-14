import type { DB } from '../db/index.js';
import { todayIn } from '../lib/dates.js';
import type { DoorWithState } from './access.js';
import type { CalendarRow } from './rows.js';
import { loadMediaRefs, parseJson, positionsByDoor, rect } from './rows.js';
import { secretLines, secretOf } from './secretDoor.js';

/**
 * Kalendervy för mottagare (och förhandsgranskning). Innehåller ALDRIG innehållsblock.
 * Bilden bakom en lucka tas bara med för luckor som är öppnade (eller vid förhandsgranskning).
 */
export function buildCalendarView(db: DB, cal: CalendarRow, states: DoorWithState[], now: Date, opts: { revealAllBacks?: boolean } = {}) {
  const positions = positionsByDoor(db, cal.id);
  const backIdFor = (s: DoorWithState) =>
    opts.revealAllBacks || s.state === 'opened' ? s.door.back_media_id ?? cal.default_back_media_id : null;
  const refs = loadMediaRefs(db, [
    cal.bg_desktop_media_id,
    cal.bg_mobile_media_id,
    cal.default_front_media_id,
    ...states.map((s) => s.door.front_media_id),
    ...states.map(backIdFor),
  ]);
  const ref = (id: string | null) => (id ? refs.get(id) ?? null : null);

  return {
    calendar: {
      id: cal.id,
      name: cal.name,
      description: cal.description,
      year: cal.year,
      timezone: cal.timezone,
      theme: parseJson(cal.theme, {}),
      background: { desktop: ref(cal.bg_desktop_media_id), mobile: ref(cal.bg_mobile_media_id) },
    },
    today: todayIn(now, cal.timezone),
    doors: states.map((s) => {
      const p = positions.get(s.door.id);
      // Den hemliga konfigurationen lämnar aldrig servern; bara nedräkningen för en redan avslöjad lucka.
      const { secret: _, ...style } = parseJson<Record<string, unknown>>(s.door.style, {});
      const secret = secretOf(s.door);
      return {
        id: s.door.id,
        seq: s.door.seq,
        label: s.door.label,
        openDate: s.door.open_date,
        isBonus: !!s.door.is_bonus,
        style,
        ...(secret ? { secret: { waitSeconds: s.waitSeconds ?? 0, title: secret.countdown.title, lines: secretLines(db, secret.countdown.lines) } } : {}),
        front: ref(s.door.front_media_id ?? cal.default_front_media_id),
        back: ref(backIdFor(s)),
        positions: { desktop: rect(p?.desktop), mobile: rect(p?.mobile) },
        state: s.state,
        lockReason: s.lockReason,
        openedAt: s.openedAt,
      };
    }),
  };
}
