import { all, type DB } from '../db/index.js';
import { computeDoorStates } from './access.js';
import { adventureView, readAdventure, rewardReached } from './adventure.js';
import { loadProgress } from './calendars.js';
import { parseJson, type CalendarRow } from './rows.js';

/**
 * Mottagarens vouchers i en kalender (menyn → Mina vouchers): kuponger och presentkort i öppnade luckor och
 * äventyrens belöningar som mottagaren har nått. Inget visas från luckor som inte är öppnade eller belöningar som
 * inte är upplåsta, så listan avslöjar aldrig något i förväg. Ren julhälsning utan inlösen (t.ex. lucka 8) räknas inte.
 */
export interface Voucher {
  /** Blockets id; inlösen görs med PUT /api/calendars/:id/blocks/:blockId/redeemed som i luckan. */
  blockId: string;
  doorLabel: string;
  kind: 'coupon' | 'giftcard' | 'reward';
  kicker: string;
  title: string;
  subtitle: string;
  value: string;
  text: string;
  code: string;
  validUntil: string | null;
  mediaId: string | null;
  redeemable: boolean;
  redeemed: boolean;
  /** Äventyret har spelats med testverktygen: inlösen registreras inte (se calendars.ts). */
  test: boolean;
}

const str = (v: unknown) => (typeof v === 'string' ? v : '');
const date = (v: unknown) => (typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v) ? v : null);

export function listVouchers(db: DB, calendar: CalendarRow, userId: string, now: Date, isAdmin: boolean): Voucher[] {
  const doors = computeDoorStates(db, calendar, userId, now, isAdmin).filter((d) => d.state === 'opened');
  if (!doors.length) return [];
  const redeemed = new Set(all<{ block_id: string }>(db, 'SELECT block_id FROM redemptions WHERE user_id = ?', userId).map((r) => r.block_id));
  const out: Voucher[] = [];
  for (const { door } of doors) {
    const blocks = all<{ id: string; type: string; data: string }>(db, 'SELECT id, type, data FROM content_blocks WHERE door_id = ? ORDER BY position', door.id);
    for (const b of blocks) {
      if (b.type === 'coupon' || b.type === 'giftcard') {
        const d = parseJson<Record<string, unknown>>(b.data, {});
        const redeemable = d.redeemable !== false;
        out.push({
          blockId: b.id,
          doorLabel: door.label,
          kind: b.type,
          kicker: b.type === 'giftcard' ? 'Presentkort' : 'Kupong',
          title: str(d.title) || (b.type === 'giftcard' ? 'Presentkort' : 'Kupong'),
          subtitle: '',
          value: str(d.value),
          text: str(d.description),
          code: str(d.code),
          validUntil: date(d.validUntil),
          mediaId: b.type === 'giftcard' ? str(d.mediaId) || null : null,
          redeemable,
          redeemed: redeemable && redeemed.has(b.id),
          test: false,
        });
      }
      if (b.type === 'adventure') {
        const data = readAdventure(parseJson(b.data, {}));
        const progress = loadProgress(db, userId, b.id);
        if (!rewardReached(data, progress)) continue;
        const view = adventureView(data, progress, redeemed.has(b.id));
        for (const s of view.steps as Record<string, unknown>[]) {
          if (s.kind !== 'reward') continue;
          const redeemable = s.redeemable !== false;
          // Belöningar utan något att lösa in (ren julhälsning) hör inte hemma bland vouchers.
          if (!redeemable && !str(s.code) && !str(s.value) && !date(s.validUntil)) continue;
          out.push({
            blockId: b.id,
            doorLabel: door.label,
            kind: 'reward',
            kicker: str(s.kicker),
            title: str(s.title),
            subtitle: str(s.subtitle),
            value: str(s.value),
            text: str(s.text),
            code: str(s.code),
            validUntil: date(s.validUntil),
            mediaId: str(s.giftMediaId) || null,
            redeemable,
            redeemed: !!s.redeemed,
            test: 'test' in progress && progress.test === true,
          });
        }
      }
    }
  }
  return out;
}
