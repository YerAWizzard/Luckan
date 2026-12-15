import { useState } from 'react';
import { mediaUrl } from '../../../api';
import type { OffersConfig } from '../../../types';
import { PopupShell } from '../premium/Schedule';
import './offers.css';

/**
 * Alternativ att välja bland (belöningens offers, generell modul): en knapp som öppnar en popup med ett kort per
 * alternativ (bild, namn, ort, beskrivning, datum, tider, "Läs mer" i ny flik och pris i liten text längst ner).
 * Alternativ vars sista dag (until) har passerat markeras automatiskt. Används i belöningen och i Mina vouchers.
 */
const today = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

export function OffersPopup({ offers, title, subtitle, onClose }: { offers: OffersConfig; title?: string; subtitle?: string; onClose: () => void }) {
  const now = today();
  return (
    <PopupShell label={offers.heading || offers.label || 'Alternativ'} onClose={onClose} className="pv-popup--offers">
      <div className="of-body">
        {title && <p className="of-kicker">{title}</p>}
        {subtitle && <h3 className="of-gift">{subtitle}</h3>}
        {offers.heading && <p className="of-heading">{offers.heading}</p>}
        {offers.text && <p className="of-text">{offers.text}</p>}
        <ul className="of-grid">
          {offers.items.map((o, i) => {
            const past = !!o.until && o.until < now;
            return (
              <li key={i} className={`of-card ${past ? 'is-past' : ''}`}>
                <div className="of-card__media">{o.mediaId ? <img src={mediaUrl(o.mediaId)} alt="" loading="lazy" /> : <span aria-hidden="true">★</span>}</div>
                <div className="of-card__body">
                  <h4 className="of-card__name">{o.name}</h4>
                  {o.place && <p className="of-card__place">{o.place}</p>}
                  {o.text && <p className="of-card__text">{o.text}</p>}
                  {(o.dates || past) && (
                    <p className="of-card__dates">
                      {past ? <strong>Serveringen är slut för i år</strong> : o.dates}
                    </p>
                  )}
                  {o.times && !past && <p className="of-card__times">{o.times}</p>}
                  {o.url && (
                    <a className="of-card__link" href={o.url} target="_blank" rel="noreferrer">
                      Läs mer
                    </a>
                  )}
                  {o.price && <p className="of-card__price">{o.price}</p>}
                </div>
              </li>
            );
          })}
          {offers.other && (
            <li className="of-card of-card--other">
              <div className="of-card__body">
                <h4 className="of-card__name">{offers.other}</h4>
                {offers.otherText && <p className="of-card__text">{offers.otherText}</p>}
              </div>
            </li>
          )}
        </ul>
      </div>
    </PopupShell>
  );
}

/** Knapp som öppnar alternativen. startOpen = popupen visas direkt (t.ex. strax efter att paketet öppnats). */
export function OffersButton({ offers, title, subtitle, startOpen = false }: { offers: OffersConfig | null | undefined; title?: string; subtitle?: string; startOpen?: boolean }) {
  const [open, setOpen] = useState(startOpen);
  if (!offers || !offers.items.length) return null;
  return (
    <>
      <button type="button" className="btn btn--primary of-open" onClick={() => setOpen(true)} aria-haspopup="dialog">
        {offers.label || 'Se alternativen'}
      </button>
      {open && <OffersPopup offers={offers} title={title} subtitle={subtitle} onClose={() => setOpen(false)} />}
    </>
  );
}
