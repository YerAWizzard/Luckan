import { useEffect, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { mediaUrl } from '../../../api';
import type { ScheduleConfig } from '../../../types';
import { Paragraphs } from '../../Paragraphs';
import './premium.css';

const WEEKDAYS = ['Söndag', 'Måndag', 'Tisdag', 'Onsdag', 'Torsdag', 'Fredag', 'Lördag'];
const MONTHS = ['januari', 'februari', 'mars', 'april', 'maj', 'juni', 'juli', 'augusti', 'september', 'oktober', 'november', 'december'];

/** Datum (ÅÅÅÅ-MM-DD) i lokal tid, utan tidszonsfel. */
function parseDate(iso: string): Date | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso);
  if (!m) return null;
  const d = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
  return Number.isNaN(d.getTime()) ? null : d;
}

/** "Onsdag 16 december" */
function dayLabel(iso: string): string {
  const d = parseDate(iso);
  return d ? `${WEEKDAYS[d.getDay()]} ${d.getDate()} ${MONTHS[d.getMonth()]}` : iso;
}

/** "14 december 2026" */
function longDate(iso: string): string {
  const d = parseDate(iso);
  return d ? `${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}` : iso;
}

/**
 * Gemensam popup: portal till body, Escape, fokus in och tillbaka, stängknapp 44 px, intern scroll.
 * Används av öppettiderna och julkortet.
 */
export function PopupShell({ label, onClose, className = '', children }: { label: string; onClose: () => void; className?: string; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const before = document.activeElement as HTMLElement | null;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    ref.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        onClose();
      } else if (e.key === 'Tab' && ref.current) {
        // Fokus stannar i popupen.
        const items = Array.from(ref.current.querySelectorAll<HTMLElement>('a[href],button:not([disabled])'));
        if (!items.length) return;
        const first = items[0];
        const last = items[items.length - 1];
        if (e.shiftKey && (document.activeElement === first || document.activeElement === ref.current)) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = overflow;
      before?.focus?.();
    };
  }, [onClose]);
  return createPortal(
    <div className="pv-backdrop" onMouseDown={onClose}>
      <div className={`pv-popup ${className}`} role="dialog" aria-modal="true" aria-label={label} tabIndex={-1} ref={ref} onMouseDown={(e) => e.stopPropagation()}>
        <button type="button" className="pv-close" onClick={onClose} aria-label="Stäng">
          ✕
        </button>
        {children}
      </div>
    </div>,
    document.body,
  );
}

/** Klickbar banner med öppettider som öppnar en popup. Utan schema renderas inget. */
export function ScheduleBanner({ schedule }: { schedule: ScheduleConfig | null | undefined }) {
  const [open, setOpen] = useState(false);
  if (!schedule) return null;
  const first = parseDate(schedule.highlight ?? '') ?? parseDate(schedule.days[0]?.date ?? '');
  return (
    <>
      <button type="button" className="pv-banner" onClick={() => setOpen(true)} aria-haspopup="dialog">
        <span className="pv-banner__leaf" aria-hidden="true">
          <span className="pv-banner__month">{first ? MONTHS[first.getMonth()].slice(0, 3) : '★'}</span>
          <span className="pv-banner__day">{first ? first.getDate() : ''}</span>
        </span>
        <span className="pv-banner__text">
          <span className="pv-banner__label">{schedule.label}</span>
          {schedule.title && <span className="pv-banner__sub">{schedule.title}</span>}
        </span>
        <span className="pv-banner__go" aria-hidden="true">
          ›
        </span>
      </button>
      {open && <SchedulePopup schedule={schedule} onClose={() => setOpen(false)} />}
    </>
  );
}

function SchedulePopup({ schedule, onClose }: { schedule: ScheduleConfig; onClose: () => void }) {
  return (
    <PopupShell label={schedule.title || schedule.label} onClose={onClose} className="pv-popup--schedule">
      {schedule.mediaId && <img className="pv-sched__photo" src={mediaUrl(schedule.mediaId)} alt="" />}
      <div className="pv-sched__body">
        <h3 className="pv-sched__title">{schedule.title || schedule.label}</h3>
        {schedule.text && (
          <div className="pv-sched__text">
            <Paragraphs text={schedule.text} />
          </div>
        )}
        <ul className="pv-days">
          {schedule.days.map((d) => {
            const hl = !!schedule.highlight && schedule.highlight === d.date;
            return (
              <li key={d.date} className={`pv-day pv-day--${d.status} ${hl ? 'is-highlight' : ''}`}>
                <span className="pv-day__name">
                  {hl && (
                    <span className="pv-day__star" aria-hidden="true">
                      ★
                    </span>
                  )}
                  {dayLabel(d.date)}
                </span>
                <span className="pv-day__hours">{d.status === 'closed' ? 'Stängt' : d.hours}</span>
                {(hl || d.status === 'limited') && (
                  <span className="pv-day__tags">
                    {hl && <span className="pv-tag pv-tag--hl">{schedule.highlightLabel || 'Din dag!'}</span>}
                    {d.status === 'limited' && <span className="pv-tag">Begränsat öppet</span>}
                  </span>
                )}
                {d.note && <span className="pv-day__note">{d.note}</span>}
              </li>
            );
          })}
        </ul>
        {schedule.url && (
          <a className="btn btn--primary pv-sched__link" href={schedule.url} target="_blank" rel="noreferrer">
            {schedule.urlLabel || 'Läs mer'}
          </a>
        )}
        {schedule.checked && <p className="pv-sched__checked">Kontrollerat mot liseberg.se {longDate(schedule.checked)}</p>}
      </div>
    </PopupShell>
  );
}
