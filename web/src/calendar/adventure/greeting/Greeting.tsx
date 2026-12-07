import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { mediaUrl } from '../../../api';
import type { AdventureStepView } from '../../../types';
import { sound, type Playback } from '../../sound';
import { voiceUrl } from '../../voice';
import { usePrefersReducedMotion } from '../../stage';

/**
 * Julhälsning (generell, belöningssteget `reward.greeting`): kortets bild (giftMediaId) blir en klickbar hälsning med
 * uppmaning, diskret hover och glitter. Klick öppnar en popup med hälsningens bild (greeting.mediaId) som visas hel,
 * utan beskärning, med mjuk öppningsanimation, glitter och valfria effekter ovanpå bilden: blinkande ljus i en gran
 * (lights, en triangel i procent av bilden) och snö i ett fönster (snow, en rektangel i procent).
 * Ljud: replikerna (greeting.lines, inspelade röster via voiceUrl) spelas i slumpad ordning med naturliga pauser så
 * länge popupen är öppen; musiken sänks något medan den är öppen och allt stoppas direkt vid stängning.
 * Bara effekter ovanpå användarens bild, inga egenritade figurer.
 */
type Area = { x: number; y: number; w: number; h: number };
type Greeting = NonNullable<AdventureStepView['greeting']>;

/** Musiknivå medan popupen är öppen (något sänkt). Rösterna sänker inte mer än så, så musiken ligger stilla. */
const OPEN_DUCK = 0.55;
/** Paus mellan ljuden (ms): naturlig och varierad, aldrig en jämn loop. */
const PAUSE_MIN = 1800;
const PAUSE_MAX = 5200;

/** Jämnt utspridda men oregelbundna punkter (gyllene snittet), samma varje gång. */
const spread = (i: number, a: number, b: number) => (((i + 1) * a + b) % 1 + 1) % 1;

function Sparkles({ count, className }: { count: number; className: string }) {
  return (
    <span className={className} aria-hidden="true">
      {Array.from({ length: count }, (_, i) => (
        <i key={i} style={{ left: `${4 + spread(i, 0.618, 0.11) * 92}%`, top: `${4 + spread(i, 0.382, 0.53) * 92}%`, '--d': `${(spread(i, 0.271, 0.3) * 3.2).toFixed(2)}s`, '--s': `${0.6 + spread(i, 0.732, 0.2) * 0.8}` } as CSSProperties} />
      ))}
    </span>
  );
}

/** Ljusen i granen: punkter jämnt fördelade i en triangel (toppen mitt upptill, basen nedtill). */
function Lights({ area }: { area: Area }) {
  const colors = ['#ff4b4b', '#ffd35a', '#7dff8a', '#fff4d6', '#ff9a3c'];
  return (
    <span className="greeting-pop__lights" style={{ left: `${area.x}%`, top: `${area.y}%`, width: `${area.w}%`, height: `${area.h}%` }} aria-hidden="true">
      {Array.from({ length: 22 }, (_, i) => {
        const y = Math.sqrt(0.06 + spread(i, 0.618, 0.07) * 0.94);
        const x = 0.5 + (spread(i, 0.4142, 0.29) - 0.5) * y * 0.9;
        return <i key={i} style={{ left: `${x * 100}%`, top: `${y * 100}%`, '--c': colors[i % colors.length], '--d': `${(spread(i, 0.271, 0.6) * 2.4).toFixed(2)}s` } as CSSProperties} />;
      })}
    </span>
  );
}

function Snow({ area }: { area: Area }) {
  return (
    <span className="greeting-pop__snow" style={{ left: `${area.x}%`, top: `${area.y}%`, width: `${area.w}%`, height: `${area.h}%` }} aria-hidden="true">
      {Array.from({ length: 26 }, (_, i) => (
        <i key={i} style={{ left: `${spread(i, 0.618, 0.17) * 100}%`, '--d': `${(-spread(i, 0.382, 0.4) * 6).toFixed(2)}s`, '--t': `${(4 + spread(i, 0.271, 0.8) * 3.5).toFixed(2)}s`, '--s': `${2 + Math.round(spread(i, 0.732, 0.1) * 3)}px` } as CSSProperties} />
      ))}
    </span>
  );
}

/** Slumpade Bean-ljud medan popupen är öppen: aldrig samma två gånger i rad, pauser som varierar. */
function useRandomVoices(lines: string[], open: boolean) {
  useEffect(() => {
    if (!open || !lines.length) return;
    let live = true;
    let timer = 0;
    let current: Playback | null = null;
    let last = -1;
    sound.duck(true, OPEN_DUCK, 'halsning');
    const next = (wait: number) => {
      timer = window.setTimeout(async () => {
        if (!live) return;
        let i = Math.floor(Math.random() * lines.length);
        if (lines.length > 1 && i === last) i = (i + 1 + Math.floor(Math.random() * (lines.length - 1))) % lines.length;
        last = i;
        const url = await voiceUrl(lines[i]);
        if (!live) return;
        const pause = PAUSE_MIN + Math.random() * (PAUSE_MAX - PAUSE_MIN);
        current = url ? sound.voice(url, OPEN_DUCK) : null;
        if (!current) return next(pause);
        const done = () => {
          current = null;
          if (live) next(pause);
        };
        current.addEventListener('ended', done, { once: true });
        current.addEventListener('error', done, { once: true });
      }, wait);
    };
    next(900);
    return () => {
      live = false;
      window.clearTimeout(timer);
      current?.pause();
      current = null;
      sound.duck(false, OPEN_DUCK, 'halsning');
    };
  }, [lines, open]);
}

function Popup({ greeting, onClose }: { greeting: Greeting; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const reduced = usePrefersReducedMotion();
  useRandomVoices(greeting.lines, true);
  useEffect(() => {
    const d = dialog.current!;
    if (!d.open) d.showModal();
    // Luckan under ska inte få Escape eller Tab medan hälsningen är öppen.
    const shield = (e: KeyboardEvent) => e.stopPropagation();
    window.addEventListener('keydown', shield, true);
    return () => {
      window.removeEventListener('keydown', shield, true);
      d.close();
    };
  }, []);
  return (
    <dialog
      ref={dialog}
      className="greeting-pop"
      aria-label={greeting.title || 'Julhälsning'}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="greeting-pop__card">
        <span className="greeting-pop__art">
          {greeting.mediaId && <img src={mediaUrl(greeting.mediaId)} alt={greeting.title || 'Julhälsning'} />}
          {!reduced && greeting.lights && <Lights area={greeting.lights} />}
          {!reduced && greeting.snow && <Snow area={greeting.snow} />}
          {!reduced && <Sparkles count={16} className="greeting-glitter greeting-glitter--pop" />}
        </span>
        <button type="button" className="btn btn--ghost greeting-pop__close" onClick={onClose} autoFocus>
          Stäng
        </button>
      </div>
    </dialog>
  );
}

/** Kortets bild som klickbar julhälsning. Utan greeting visas bilden som vanligt (anroparen). */
export function GreetingCard({ greeting, imageId, alt }: { greeting: Greeting; imageId: string; alt: string }) {
  const [open, setOpen] = useState(false);
  const reduced = usePrefersReducedMotion();
  return (
    <>
      <button type="button" className="greeting-card" onClick={() => setOpen(true)} aria-haspopup="dialog">
        <span className="greeting-card__art">
          <img src={mediaUrl(imageId)} alt={alt} draggable={false} />
          {!reduced && <Sparkles count={10} className="greeting-glitter" />}
        </span>
        <span className="btn btn--primary greeting-card__cta">{greeting.button || 'Öppna din julhälsning'}</span>
      </button>
      {open && <Popup greeting={greeting} onClose={() => setOpen(false)} />}
    </>
  );
}
