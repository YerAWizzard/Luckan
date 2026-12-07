import { useState } from 'react';
import { mediaUrl } from '../api';
import { formatDate } from './stage';

/**
 * Ett voucherkort enligt voucherstandarden (CLAUDE.md): överrad med vouchertyp och lucka, gåvan som huvudrubrik,
 * tematisk underrubrik, kort beskrivning och längst ner giltighetstid, kod och Markera som använd inuti kortet.
 * Används i Mina vouchers och för presentkort och kuponger i luckorna (BlockView).
 */
export interface VoucherCardData {
  kicker: string;
  doorLabel?: string;
  title: string;
  subtitle: string;
  text: string;
  code: string;
  validUntil: string | null;
  mediaId: string | null;
  redeemable: boolean;
  redeemed: boolean;
  test?: boolean;
}

const today = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

export function VoucherCard({ voucher: v, onToggle, busy = false, error }: { voucher: VoucherCardData; onToggle?: () => void; busy?: boolean; error?: string | null }) {
  const [copied, setCopied] = useState(false);
  const redeemed = v.redeemable && v.redeemed;
  const expired = !!v.validUntil && v.validUntil < today();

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
    <article className={`vcard ${redeemed ? 'is-redeemed' : ''} ${expired && !redeemed ? 'is-expired' : ''}`}>
      {v.mediaId && <img className="vcard__image" src={mediaUrl(v.mediaId)} alt="" loading="lazy" />}
      <div className="vcard__body">
        <div className="vcard__meta">
          <span>{v.kicker || 'Voucher'}</span>
          {v.doorLabel && <span>Lucka {v.doorLabel}</span>}
        </div>
        <h3 className="vcard__title">{v.title}</h3>
        {v.subtitle && <p className="vcard__subtitle">{v.subtitle}</p>}
        {v.text && <p className="vcard__text">{v.text}</p>}
        <div className="vcard__foot">
          {v.validUntil && (
            <p className="vcard__valid">
              {expired ? 'Gick ut' : 'Giltig t.o.m.'} {formatDate(v.validUntil)} {v.validUntil.slice(0, 4)}
            </p>
          )}
          {v.code && (
            <div className="vcard__code">
              <code>{v.code}</code>
              <button type="button" className="vcard__copy" onClick={() => void copy()}>
                {copied ? 'Kopierad!' : 'Kopiera'}
              </button>
            </div>
          )}
          {v.redeemable && onToggle && (
            <label className="vcard__check">
              <input type="checkbox" checked={redeemed} disabled={busy} onChange={onToggle} />
              <span>Markera som använd</span>
            </label>
          )}
          {v.test && <p className="vcard__valid">Testläge: markeringen sparas inte.</p>}
          {error && <p className="vcard__error">{error}</p>}
        </div>
      </div>
      {redeemed && <span className="vcard__stamp">Använd</span>}
    </article>
  );
}
