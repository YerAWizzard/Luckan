import { useEffect, useRef, useState } from 'react';
import { get, mediaUrl, post } from '../api';
import type { AdventureMusic, CalendarView, SecretLine, Surprise, ViewDoor } from '../types';
import { splitSub, Subtitle } from './adventure/subtitle';
import { adventureTrack, CALENDAR_MUSIC, playEffect, sound, type Playback } from './sound';
import { voiceUrl } from './voice';
import './secret-door.css';

/** Hur ofta och hur länge kalendern frågar efter en överraskning efter att den visats eller en lucka stängts. */
const POLL_MS = 5000;
const POLLS = 40;

/** Frågar servern om en överraskning väntar, bara medan kalendern syns (idle). Svaret är null när inget väntar. */
export function useSurprise(calendarId: string, idle: boolean) {
  const [surprise, setSurprise] = useState<Surprise | null>(null);
  useEffect(() => {
    if (!idle || surprise) return;
    let live = true;
    let polls = 0;
    let timer = 0;
    const ask = async () => {
      const r = await get<{ surprise: Surprise | null }>(`/api/calendars/${calendarId}/surprise`).catch(() => null);
      if (!live) return;
      if (r?.surprise) setSurprise(r.surprise);
      else if (++polls < POLLS) timer = window.setTimeout(ask, POLL_MS);
    };
    void ask();
    return () => {
      live = false;
      window.clearTimeout(timer);
    };
  }, [calendarId, idle, surprise]);

  /** Markerar överraskningen som sedd och hämtar kalendern, som nu innehåller den nya luckan. */
  async function finish(): Promise<{ doors: ViewDoor[]; doorId: string } | null> {
    if (!surprise) return null;
    await post(`/api/calendars/${calendarId}/surprise/${surprise.doorId}/seen`);
    const view = await get<CalendarView>(`/api/calendars/${calendarId}`);
    setSurprise(null);
    return { doors: view.doors, doorId: surprise.doorId };
  }
  return { surprise, finish };
}

/** Visar en replik i taget med ljud och röst; går vidare av sig själv eller vid Nästa. */
function Lines({ lines, onDone }: { lines: SecretLine[]; onDone?: () => void }) {
  const [i, setI] = useState(0);
  const line = lines[i];
  const next = () => (i + 1 < lines.length ? setI(i + 1) : onDone?.());
  const advance = useRef(next);
  advance.current = next;
  useEffect(() => {
    if (!line) {
      onDone?.();
      return;
    }
    let live = true;
    let spoken: Playback | null = null;
    let timer = 0;
    const shown = Date.now();
    const read = (line.seconds || 0) * 1000 || 2200 + line.text.length * 55;
    const later = (ms: number) => (timer = window.setTimeout(() => live && advance.current(), ms));
    playEffect(line.sound, { duck: true });
    void (line.voice ? Promise.resolve(line.voice) : voiceUrl(splitSub(line.text).text)).then((url) => {
      if (!live) return;
      spoken = url ? sound.voice(url) : null;
      if (!spoken) return void later(read);
      // Inspelad röst: vänta in den. Faller den bort räknas lästiden.
      spoken.addEventListener('ended', () => live && later(Math.max(600, (line.seconds || 0) * 1000 - (Date.now() - shown))), { once: true });
      spoken.addEventListener('error', () => live && later(read), { once: true });
    });
    return () => {
      live = false;
      window.clearTimeout(timer);
      spoken?.pause();
    };
  }, [i]); // eslint-disable-line react-hooks/exhaustive-deps
  return line ? <Bubble key={i} line={line} /> : null;
}

function Bubble({ line }: { line: SecretLine }) {
  const { text, sub } = splitSub(line.text);
  return (
    <div className={`secret__line secret__line--${line.side}`}>
      {line.image && <img className="secret__face" src={line.image} alt="" />}
      <p className="secret__bubble" role="status">
        {line.speaker && <strong>{line.speaker}</strong>}
        <span>{text}</span>
        <Subtitle text={sub} />
      </p>
    </div>
  );
}

/** Engångsöverraskningen ovanpå kalendern: något flyger förbi, repliker, sedan visar sig den nya luckan. */
export function SurpriseOverlay({ surprise, onDone }: { surprise: Surprise; onDone: () => Promise<void> }) {
  const [phase, setPhase] = useState<'fly' | 'talk' | 'end'>('fly');
  const [sent, setSent] = useState(false);
  useEffect(() => {
    const a = playEffect(surprise.sound, { duck: true });
    const t = window.setTimeout(() => setPhase('talk'), matchMedia('(prefers-reduced-motion: reduce)').matches ? 800 : 6000);
    return () => {
      window.clearTimeout(t);
      a?.pause();
    };
  }, [surprise]);
  useEffect(() => {
    const src = surprise.music ? adventureTrack(surprise.music as AdventureMusic, null) : null;
    if (!src) return;
    sound.play(src);
    return () => sound.play(CALENDAR_MUSIC);
  }, [surprise]);
  return (
    <div className={`secret secret--${phase}`} role="dialog" aria-modal="true" aria-label="En överraskning">
      <div className="secret__flyer" aria-hidden="true">
        {surprise.flyer ? <img src={surprise.flyer} alt="" /> : <span className="secret__glow" />}
      </div>
      <div className="secret__panel">
        {phase !== 'fly' && surprise.petMediaId && <img className="secret__pet" src={mediaUrl(surprise.petMediaId)} alt="" />}
        {phase === 'talk' && <Lines lines={surprise.lines} onDone={() => setPhase('end')} />}
        {/* Sista repliken står kvar vid knappen. */}
        {phase === 'end' && surprise.lines.length > 0 && <Bubble line={surprise.lines[surprise.lines.length - 1]} />}
        {phase === 'end' ? (
          <button
            type="button"
            className="btn btn--primary btn--big"
            autoFocus
            disabled={sent}
            onClick={() => {
              setSent(true);
              playEffect(surprise.arriveSound);
              // Misslyckas det (t.ex. nätet) går knappen att trycka igen.
              void onDone().finally(() => setSent(false));
            }}
          >
            {surprise.button || 'Titta på kalendern'}
          </button>
        ) : (
          <button type="button" className="btn btn--ghost" onClick={() => setPhase('end')}>
            Hoppa över
          </button>
        )}
      </div>
    </div>
  );
}

const clock = (s: number) => [Math.floor(s / 3600), Math.floor(s / 60) % 60, s % 60].map((n) => String(n).padStart(2, '0')).join(':');

/** För tidigt klick på den hemliga luckan: kort dialog och nedräkning. */
export function SecretCountdown({ door, onClose, onReady }: { door: ViewDoor; onClose: () => void; onReady: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const [left, setLeft] = useState(door.secret?.waitSeconds ?? 0);
  useEffect(() => ref.current?.showModal(), []);
  // Uppsättning A och B turas om mellan klicken.
  const setKey = `secret-set:${door.id}`;
  const [set] = useState<'A' | 'B'>(() => (localStorage.getItem(setKey) === 'B' ? 'B' : 'A'));
  useEffect(() => localStorage.setItem(setKey, set === 'A' ? 'B' : 'A'), [setKey, set]);
  const lines = door.secret?.lines.filter((l) => !l.set || l.set === set) ?? [];
  useEffect(() => {
    const until = Date.now() + (door.secret?.waitSeconds ?? 0) * 1000;
    const t = window.setInterval(() => {
      const s = Math.max(0, Math.ceil((until - Date.now()) / 1000));
      setLeft(s);
      if (!s) {
        window.clearInterval(t);
        onReady();
      }
    }, 500);
    return () => window.clearInterval(t);
  }, [door]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <dialog ref={ref} className="secret-wait" onClose={onClose} onClick={(e) => e.target === ref.current && onClose()}>
      <div className="secret-wait__body">
        <h2>{door.secret?.title || 'Inte riktigt än'}</h2>
        {lines.length > 0 && <Lines lines={lines} />}
        <p className="secret-wait__clock" role="timer">
          {clock(left)}
        </p>
        <button type="button" className="btn btn--primary" onClick={onClose}>
          Stäng
        </button>
      </div>
    </dialog>
  );
}
