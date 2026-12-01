import { useEffect, useRef, type CSSProperties } from 'react';
import type { DoorContent } from '../types';
import { BlockView } from './BlockView';
import { Festive, FestiveFigure } from './Festive';
import { SoundButton } from './SoundButton';
import { formatDate } from './stage';

interface Props {
  content: DoorContent;
  calendarId: string;
  preview: boolean;
  /** Mjukare övergång när luckan just har öppnats. */
  reveal?: boolean;
  /** Kalenderns egen bild, som bakgrund i popupen. */
  village?: string;
  onClose: () => void;
}

/** Innehållet bakom luckan, som ett ark (helskärm på mobil, dialog på större skärmar). */
export function DoorSheet({ content, calendarId, preview, reveal, village, onClose }: Props) {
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
  const adventure = blocks.some((b) => b.type === 'adventure');
  return (
    <div className={`sheet-backdrop ${reveal ? 'is-reveal' : ''}`} style={village ? ({ '--village': `url("${village}")` } as CSSProperties) : undefined} onClick={onClose}>
      <div
        className={`sheet sheet--full ${adventure ? 'sheet--adventure' : 'sheet--festive'}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby="sheet-title"
        tabIndex={-1}
        ref={ref}
        onClick={(e) => e.stopPropagation()}
      >
        <SoundButton className="sound-button--sheet" />
        <button className="sheet__close" onClick={onClose} aria-label="Stäng">
          ✕
        </button>
        {!adventure && <Festive ownImage={door.back?.url} />}
        <div className="sheet__hero">
          <div className="sheet__hero-shade" />
          <div className="sheet__heading">
            <span className="sheet__date">{formatDate(door.openDate)}</span>
            <h2 id="sheet-title">{door.isBonus ? door.label : `Lucka ${door.label}`}</h2>
          </div>
        </div>
        {!adventure && <FestiveFigure label={door.label} delay={reveal ? 750 : 0} />}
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
