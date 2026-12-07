import { useEffect, useState } from 'react';
import { errorText, get, mediaUrl, put } from '../api';
import { Modal } from '../admin/common';
import { VoucherFooter } from './adventure/quiz/QuizParts';
import { formatDate } from './stage';

/** En voucher från GET /api/calendars/:id/vouchers (server/src/services/vouchers.ts). */
export interface VoucherItem {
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
  test: boolean;
}

type Filter = 'active' | 'used';

const today = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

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
  const used = items?.filter((v) => v.redeemable && v.redeemed) ?? [];
  // Aktuella sorteras efter närmast utgångsdatum (utan datum sist), annars i luckornas ordning.
  const active = (items?.filter((v) => !(v.redeemable && v.redeemed)) ?? []).sort((a, b) => (a.validUntil ?? '9999-12-31').localeCompare(b.validUntil ?? '9999-12-31'));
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
                    <VoucherCard calendarId={calendarId} voucher={v} onChange={(r) => update(v.blockId, r)} />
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

function VoucherCard({ calendarId, voucher: v, onChange }: { calendarId: string; voucher: VoucherItem; onChange: (redeemed: boolean) => void }) {
  const [copied, setCopied] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const expired = !!v.validUntil && v.validUntil < today();
  const redeemed = v.redeemable && v.redeemed;
  const look = v.kind === 'coupon' ? 'coupon' : 'giftcard';

  async function toggle() {
    if (busy) return;
    setBusy(true);
    setError(null);
    try {
      await put(`/api/calendars/${calendarId}/blocks/${v.blockId}/redeemed`, { redeemed: !redeemed });
      onChange(!redeemed);
    } catch (err) {
      setError(errorText(err));
    } finally {
      setBusy(false);
    }
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(v.code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      /* urklipp kan vara blockerat */
    }
  }

  return (
    <article className={`voucher-card ${redeemed ? 'is-redeemed' : ''} ${expired && !redeemed ? 'is-expired' : ''}`}>
      <div className={look}>
        {v.mediaId && <img className="giftcard__image voucher-card__image" src={mediaUrl(v.mediaId)} alt="" loading="lazy" />}
        <div className="giftcard__body">
          <div className="voucher-card__meta">
            <span className="giftcard__kicker">{v.kicker || (v.kind === 'reward' ? 'Belöning' : 'Voucher')}</span>
            <span className="voucher-card__door">Lucka {v.doorLabel}</span>
          </div>
          <h3>{v.title}</h3>
          {v.subtitle && <p className="voucher-card__subtitle">{v.subtitle}</p>}
          {v.value && <div className="giftcard__value">{v.value}</div>}
          {v.text && <p className="voucher-card__text">{v.text}</p>}
          {v.code && (
            <div className="giftcard__code">
              <code>{v.code}</code>
              <button type="button" className="btn btn--small" onClick={() => void copy()}>
                {copied ? 'Kopierad!' : 'Kopiera'}
              </button>
            </div>
          )}
          {v.validUntil && (
            <small className="muted voucher-card__valid">
              {expired ? 'Gick ut' : 'Giltig t.o.m.'} {formatDate(v.validUntil)} {v.validUntil.slice(0, 4)}
            </small>
          )}
          {v.test && <small className="muted voucher-card__valid">Testläge: markeringen sparas inte.</small>}
        </div>
        {redeemed && <span className="stamp">Använd</span>}
      </div>
      {v.redeemable && <VoucherFooter checked={redeemed} onToggle={() => void toggle()} label="Markera som använd" />}
      {error && <p className="form-error">{error}</p>}
    </article>
  );
}
