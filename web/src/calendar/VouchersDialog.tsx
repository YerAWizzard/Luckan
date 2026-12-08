import { useEffect, useState } from 'react';
import { errorText, get, put } from '../api';
import { Modal } from '../admin/common';
import { VoucherCard } from './VoucherCard';

/** En voucher från GET /api/calendars/:id/vouchers (server/src/services/vouchers.ts). */
export interface VoucherItem {
  blockId: string;
  doorLabel: string;
  /** Luckans nummer, för sorteringen. */
  door: number;
  kind: 'coupon' | 'giftcard' | 'reward';
  kicker: string;
  title: string;
  subtitle: string;
  text: string;
  code: string;
  validFrom: string | null;
  validUntil: string | null;
  bookedDate: string | null;
  mediaId: string | null;
  redeemable: boolean;
  redeemed: boolean;
  test: boolean;
}

type Filter = 'active' | 'used';

/**
 * Menyn → Mina vouchers: alla kuponger, presentkort och belöningar mottagaren har fått i kalendern, som kort.
 * Markeringen "använd" är densamma som i luckan (PUT …/blocks/:blockId/redeemed), så den syns på båda ställena.
 */
export function VouchersDialog({ calendarId, onClose }: { calendarId: string; onClose: () => void }) {
  const [items, setItems] = useState<VoucherItem[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<Filter>('active');

  useEffect(() => {
    get<{ vouchers: VoucherItem[] }>(`/api/calendars/${calendarId}/vouchers`)
      .then((r) => setItems(r.vouchers))
      .catch((err) => setError(errorText(err)));
  }, [calendarId]);

  const update = (blockId: string, redeemed: boolean) => setItems((list) => list?.map((v) => (v.blockId === blockId ? { ...v, redeemed } : v)) ?? null);

  // Vouchers utan markering (ren information) räknas alltid som aktuella.
  // Standardordning: lucknummer (servern sorterar likadant).
  const byDoor = (a: VoucherItem, b: VoucherItem) => (a.door ?? 0) - (b.door ?? 0);
  const used = (items?.filter((v) => v.redeemable && v.redeemed) ?? []).sort(byDoor);
  const active = (items?.filter((v) => !(v.redeemable && v.redeemed)) ?? []).sort(byDoor);
  const shown = filter === 'active' ? active : used;

  return (
    <Modal title="Mina vouchers" onClose={onClose} wide>
      <div className="vouchers">
        {error && <p className="form-error">{error}</p>}
        {!items && !error && <p className="vouchers__empty">Hämtar dina vouchers …</p>}
        {items && items.length === 0 && (
          <p className="vouchers__empty">Här samlas kuponger, presentkort och belöningar från luckorna du har öppnat. Inga ännu – men december är lång!</p>
        )}
        {items && items.length > 0 && (
          <>
            <div className="vouchers__tabs" role="tablist">
              <button type="button" role="tab" aria-selected={filter === 'active'} className={filter === 'active' ? 'is-active' : ''} onClick={() => setFilter('active')}>
                Att använda ({active.length})
              </button>
              <button type="button" role="tab" aria-selected={filter === 'used'} className={filter === 'used' ? 'is-active' : ''} onClick={() => setFilter('used')}>
                Använda ({used.length})
              </button>
            </div>
            {shown.length === 0 ? (
              <p className="vouchers__empty">{filter === 'active' ? 'Allt är använt. Snyggt jobbat!' : 'Inget är markerat som använt ännu.'}</p>
            ) : (
              <ul className="vouchers__list">
                {shown.map((v) => (
                  <li key={`${v.blockId}-${v.kind}`}>
                    <RedeemableVoucher calendarId={calendarId} voucher={v} onChange={(r) => update(v.blockId, r)} />
                  </li>
                ))}
              </ul>
            )}
          </>
        )}
      </div>
    </Modal>
  );
}

function RedeemableVoucher({ calendarId, voucher: v, onChange }: { calendarId: string; voucher: VoucherItem; onChange: (redeemed: boolean) => void }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function toggle() {
    if (busy) return;
    const next = !(v.redeemable && v.redeemed);
    setBusy(true);
    setError(null);
    try {
      await put(`/api/calendars/${calendarId}/blocks/${v.blockId}/redeemed`, { redeemed: next });
      onChange(next);
    } catch (err) {
      setError(errorText(err));
    } finally {
      setBusy(false);
    }
  }

  return <VoucherCard voucher={v} onToggle={() => void toggle()} busy={busy} error={error} />;
}
