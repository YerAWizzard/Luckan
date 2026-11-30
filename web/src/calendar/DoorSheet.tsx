import { useEffect, useRef } from 'react';
import type { DoorContent } from '../types';
import { BlockView } from './BlockView';
import { formatDate } from './stage';

interface Props {
  content: DoorContent;
  calendarId: string;
  preview: boolean;
  onClose: () => void;
}

/** Innehållet bakom luckan, som ett ark (helskärm på mobil, dialog på större skärmar). */
export function DoorSheet({ content, calendarId, preview, onClose }: Props) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const prev = document.activeElement as HTMLElement | null;
    ref.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'Tab' && ref.current) {
        const focusable = ref.current.querySelectorAll<HTMLElement>('button, a[href], input, select, textarea, iframe, audio, [tabindex]:not([tabindex="-1"])');
        if (!focusable.length) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (e.shiftKey && document.activeElement === first) {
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
      prev?.focus?.();
    };
  }, [onClose]);

  const { door, blocks } = content;
  return (
    <div className="sheet-backdrop" onClick={onClose}>
      <div
        className="sheet"
        role="dialog"
        aria-modal="true"
        aria-labelledby="sheet-title"
        tabIndex={-1}
        ref={ref}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sheet__hero" style={door.back ? { backgroundImage: `url(${door.back.url})` } : undefined}>
          <div className="sheet__hero-shade" />
          <div className="sheet__heading">
            <span className="sheet__date">{formatDate(door.openDate)}</span>
            <h2 id="sheet-title">{door.isBonus ? door.label : `Lucka ${door.label}`}</h2>
          </div>
          <button className="sheet__close" onClick={onClose} aria-label="Stäng">
            ✕
          </button>
        </div>
        {preview && <div className="preview-note">Förhandsgranskning – ingen öppning registreras</div>}
        <div className="sheet__body">
          {blocks.length === 0 && <p className="muted center">Den här luckan är tom – men visst är bilden fin?</p>}
          {blocks.map((b, i) => (
            <BlockView key={b.id ?? i} block={b} calendarId={calendarId} preview={preview} />
          ))}
        </div>
      </div>
    </div>
  );
}
