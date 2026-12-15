import { useState } from 'react';
import { mediaUrl } from '../api';
import type { OffersConfig } from '../types';
import { OffersButton } from './adventure/offers/Offers';

/**
 * Ett voucherkort enligt voucherstandarden (CLAUDE.md), alltid i samma ordning:
 *  bild (16:9; en neutral yta med lucknumret om bild saknas) → vouchertyp och lucka → titel (gåvan eller upplevelsen)
 *  → underrubrik (kort tematisk text) → beskrivning (vad som ingår) → bokat datum (om det finns) → giltighetstid
 *  ("Ingen utgångstid" när inget datum finns) → kod → Markera som använd.
 * Används i Mina vouchers och för presentkort och kuponger i luckorna (BlockView).
 */
export interface VoucherCardData {
  kicker: string;
  doorLabel?: string;
  title: string;
  subtitle: string;
  text: string;
  code: string;
  validFrom?: string | null;
  validUntil: string | null;
  bookedDate?: string | null;
  mediaId: string | null;
  redeemable: boolean;
  redeemed: boolean;
  test?: boolean;
  /** Alternativ att välja bland (belöningens offers). */
  offers?: OffersConfig | null;
}

const today = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

const day = new Intl.DateTimeFormat('sv-SE', { day: 'numeric', timeZone: 'UTC' });
const full = new Intl.DateTimeFormat('sv-SE', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
const weekday = new Intl.DateTimeFormat('sv-SE', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
const at = (d: string) => new Date(`${d}T12:00:00Z`);
const capital = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/** Giltighetstiden i klartext: intervall, t.o.m., fr.o.m. eller "Ingen utgångstid". */
export function validityText(from: string | null | undefined, until: string | null | undefined, expired: boolean) {
  if (until && expired) return `Gick ut ${full.format(at(until))}`;
  if (from && until) {
    if (from === until) return full.format(at(until));
    // Samma månad och år: "12–13 december 2026", annars hela datum på båda sidor.
    if (from.slice(0, 7) === until.slice(0, 7)) return `${day.format(at(from))}–${full.format(at(until))}`;
    return `${full.format(at(from))} – ${full.format(at(until))}`;
  }
  if (until) return `t.o.m. ${full.format(at(until))}`;
  if (from) return `fr.o.m. ${full.format(at(from))}`;
  return 'Ingen utgångstid';
}

export function VoucherCard({ voucher: v, onToggle, busy = false, error }: { voucher: VoucherCardData; onToggle?: () => void; busy?: boolean; error?: string | null }) {
  const [copied, setCopied] = useState(false);
  const redeemed = v.redeemable && v.redeemed;
  const expired = !!v.validUntil && v.validUntil < today();
  const door = v.doorLabel ? `Lucka ${v.doorLabel}` : '';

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
      <div className="vcard__media">
        {v.mediaId ? (
          <img className="vcard__image" src={mediaUrl(v.mediaId)} alt="" loading="lazy" />
        ) : (
          <span className="vcard__placeholder" aria-hidden="true">
            {v.doorLabel || '★'}
          </span>
        )}
      </div>
      <div className="vcard__body">
        <div className="vcard__meta">
          <span>{v.kicker || 'Voucher'}</span>
          {door && <span>{door}</span>}
        </div>
        <h3 className="vcard__title">{v.title}</h3>
        {v.subtitle && <p className="vcard__subtitle">{v.subtitle}</p>}
        {v.text && <p className="vcard__text">{v.text}</p>}
        <div className="vcard__foot">
          <dl className="vcard__facts">
            {v.bookedDate && (
              <div>
                <dt>Bokat datum</dt>
                <dd>{capital(weekday.format(at(v.bookedDate)))}</dd>
              </div>
            )}
            <div className={expired && !redeemed ? 'is-expired' : ''}>
              <dt>Giltighetstid</dt>
              <dd>{capital(validityText(v.validFrom, v.validUntil, expired))}</dd>
            </div>
          </dl>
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
          {v.offers && <OffersButton offers={v.offers} title={v.kicker} subtitle={v.title} />}
          {v.test && <p className="vcard__valid">Testläge: markeringen sparas inte.</p>}
          {error && <p className="vcard__error">{error}</p>}
        </div>
      </div>
      {redeemed && <span className="vcard__stamp">Använd</span>}
    </article>
  );
}
