import { all, type DB } from '../db/index.js';
import { computeDoorStates } from './access.js';
import { adventureView, readAdventure, rewardReached } from './adventure.js';
import { loadProgress } from './calendars.js';
import { parseJson, type CalendarRow } from './rows.js';

/**
 * Mottagarens vouchers i en kalender (menyn → Mina vouchers): kuponger och presentkort i öppnade luckor och
 * äventyrens belöningar som mottagaren har nått. Inget visas från luckor som inte är öppnade eller belöningar som
 * inte är upplåsta, så listan avslöjar aldrig något i förväg. Ren julhälsning (ingen inlösen, kod eller
 * giltighetstid, t.ex. lucka 8) räknas inte.
 *
 * Standarden för korten (CLAUDE.md, "Voucherstandard"): överrad med vouchertyp (lucknumret visas separat),
 * huvudrubrik = själva gåvan, mellanrubrik = tematisk underrubrik, en kort beskrivning, och längst ner
 * giltighetstid, kod och Markera som använd. Berättelsetexter hör hemma i luckan och tas inte med.
 */
export interface Voucher {
  /** Blockets id; inlösen görs med PUT /api/calendars/:id/blocks/:blockId/redeemed som i luckan. */
  blockId: string;
  doorLabel: string;
  kind: 'coupon' | 'giftcard' | 'reward';
  /** Vouchertyp, t.ex. "Christmas voucher" (utan lucknummer). */
  kicker: string;
  /** Gåvan eller upplevelsen, t.ex. "Middag på Pinchos". */
  title: string;
  /** Tematisk underrubrik eller värde, t.ex. "Any day of the week". */
  subtitle: string;
  /** Kort beskrivning av vad gåvan innebär. */
  text: string;
  code: string;
  validUntil: string | null;
  mediaId: string | null;
  redeemable: boolean;
  redeemed: boolean;
  /** Äventyret har spelats med testverktygen: inlösen registreras inte (se calendars.ts). */
  test: boolean;
}

const str = (v: unknown) => (typeof v === 'string' ? v.trim() : '');
const date = (v: unknown) => (typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v) ? v : null);
/** Längsta brödtext som tas med när ingen kort beskrivning är ifylld. */
const SHORT = 160;

/** "CHRISTMAS VOUCHER · 001 🎁" → "CHRISTMAS VOUCHER": lucknumret visas separat. */
export function voucherKicker(kicker: string) {
  return kicker
    .replace(/\s*[·•|–-]\s*(lucka\s*)?\d+.*$/i, '')
    .replace(/[\p{Extended_Pictographic}️]/gu, '')
    .trim();
}

/** Jämför rubriker utan versaler, skiljetecken och inledande en/ett. */
const same = (a: string, b: string) => {
  const n = (s: string) => s.toLowerCase().replace(/^(en|ett)\s+/, '').replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
  return !!a && !!b && n(a) === n(b);
};

/** "JULMYS I HAGA" → "Julmys i haga": rubriker i bara versaler blir vanlig skrift, resten lämnas orört. */
function sentenceCase(s: string) {
  if (!s || s !== s.toUpperCase() || !/\p{L}/u.test(s)) return s;
  const lower = s.toLowerCase();
  return lower.charAt(0).toUpperCase() + lower.slice(1);
}

/** Första stycket om det är kort nog, annars ingenting (berättelser hör hemma i luckan). */
function shortText(text: string) {
  const first = text.split(/\n\s*\n/)[0]?.trim() ?? '';
  return first.length <= SHORT ? first : '';
}

export interface RewardLike {
  kicker?: unknown;
  title?: unknown;
  subtitle?: unknown;
  value?: unknown;
  text?: unknown;
  gift?: { title?: unknown; text?: unknown } | null;
  voucherTitle?: unknown;
  voucherText?: unknown;
}

/** Överrad, rubrik, underrubrik och beskrivning för en belöning enligt voucherstandarden. Äldre luckor utan de nya fälten härleds. */
export function rewardVoucherText(s: RewardLike) {
  const title = str(s.voucherTitle) || sentenceCase(str(s.gift?.title) || str(s.title));
  const subtitle = [str(s.subtitle), str(s.value), str(s.title)].find((c) => c && !same(c, title)) ?? '';
  const text = str(s.voucherText) || str(s.gift?.text) || shortText(str(s.text));
  return { kicker: voucherKicker(str(s.kicker)), title, subtitle, text };
}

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
        const fallback = b.type === 'giftcard' ? 'Presentkort' : 'Kupong';
        out.push({
          blockId: b.id,
          doorLabel: door.label,
          kind: b.type,
          kicker: fallback,
          title: str(d.title) || fallback,
          subtitle: str(d.value),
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
          // Julhälsningar utan något att lösa in hör inte hemma bland vouchers.
          if (!redeemable && !str(s.code) && !date(s.validUntil)) continue;
          out.push({
            blockId: b.id,
            doorLabel: door.label,
            kind: 'reward',
            ...rewardVoucherText(s as RewardLike),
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
