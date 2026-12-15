import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { setVolume } from '../../audioEngine';
import { playEffect } from '../../sound';

/**
 * Portkey-transport (inspirerad av Harry Potter och den flammande bägaren) som två stage-effekter:
 * countdown = en stor nedräkning (mm:ss i guld, Hogwarts-typsnitt) som rusar mot noll, surrar och tickar allt
 * snabbare och vid noll skickar scenhändelsen "transport"; vortex = under "transport" dras omgivningen in i en virvel,
 * den riktiga bilden tonas fram ur virveln ("framme", 2 s före slutet) och sist skickas "landning". Ljuden spelas av
 * effekterna själva. CSS i burrow-portkey.css (.fx--countdown, .fx--vortex).
 */
export type CueEmitter = (cue: string) => void;

/** Sekunder som tiden rusar mot noll. */
const RUN = 6;
/** Sekunder nedräkningen står stilla innan den börjar rusa. */
const HOLD = 1.4;
const K = 5;

/** Kvarvarande tid: långsam i början, exponentiellt snabbare mot noll. p = 0..1 av körtiden. */
export const remainingAt = (from: number, p: number) => Math.max(0, from * (1 - (Math.exp(K * p) - 1) / (Math.exp(K) - 1)));
const mmss = (s: number) => {
  const t = Math.ceil(s);
  return `${String(Math.floor(t / 60)).padStart(2, '0')}:${String(t % 60).padStart(2, '0')}`;
};

export function Countdown({ from, cues, onCue, reduced }: { from: number; cues: string[]; onCue: CueEmitter; reduced: boolean }) {
  const [left, setLeft] = useState(from);
  const gone = cues.includes('transport');
  const emit = useRef(onCue);
  emit.current = onCue;
  useEffect(() => {
    const start = performance.now();
    let raf = 0;
    let tick = 0;
    let done = false;
    // Surret: ett magiskt ljud som stiger i tonhöjd och styrka.
    const hum = playEffect('magi', { loop: true });
    const frame = (now: number) => {
      const u = (now - start) / 1000 - HOLD;
      const p = Math.min(1, Math.max(0, u / RUN));
      setLeft(remainingAt(from, p));
      if (hum) {
        hum.playbackRate = 1 + p * 0.9;
        setVolume(hum, 0.25 + p * 0.75);
      }
      if (p >= 1) {
        if (!done) {
          done = true;
          if (hum) hum.pause();
          window.setTimeout(() => emit.current('transport'), 450);
        }
        return;
      }
      raf = requestAnimationFrame(frame);
    };
    // Tickandet blir tätare och snabbare ju närmare noll (intervallet krymper från 1 s till 0,07 s).
    const ticking = () => {
      const p = Math.min(1, Math.max(0, ((performance.now() - start) / 1000 - HOLD) / RUN));
      if (p >= 1) return;
      const a = playEffect('klocka-tick');
      if (a) a.playbackRate = 1 + p * 1.6;
      tick = window.setTimeout(ticking, 1000 * (1 - p * p) * 0.93 + 70);
    };
    raf = requestAnimationFrame(frame);
    tick = window.setTimeout(ticking, 300);
    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(tick);
      if (hum) hum.pause();
    };
  }, [from, reduced]);
  const hot = left < from * 0.5;
  return (
    <b className={`fx-countdown__disc ${gone ? 'is-gone' : ''} ${hot ? 'is-hot' : ''}`} role="timer" aria-live="off">
      <span>{mmss(left)}</span>
    </b>
  );
}

/** Streck som rusar mot mitten: vinkel, startavstånd, fördröjning och längd är fast pseudoslump. */
const spread = (i: number, a: number, b: number) => (((i + 1) * a + b) % 1 + 1) % 1;
const STREAKS = Array.from({ length: 30 }, (_, i) => ({
  '--a': `${Math.round((i / 30) * 360 + spread(i, 0.618, 0.2) * 9)}deg`,
  '--dl': `${(-spread(i, 0.382, 0.4) * 1.1).toFixed(2)}s`,
  '--len': `${(14 + spread(i, 0.732, 0.1) * 26).toFixed(0)}%`,
  '--dur': `${(0.55 + spread(i, 0.271, 0.6) * 0.7).toFixed(2)}s`,
}) as CSSProperties);

export function Vortex({ seconds, onCue }: { seconds: number; onCue: CueEmitter }) {
  const emit = useRef(onCue);
  emit.current = onCue;
  useEffect(() => {
    const total = Math.max(3, seconds) * 1000;
    playEffect('hw-swoosh');
    const wind = playEffect('vind', { loop: true });
    const timers = [
      // Bilden tonas fram ur virveln under de sista två sekunderna, sedan landar man.
      window.setTimeout(() => emit.current('framme'), total - 2000),
      window.setTimeout(() => {
        if (wind) wind.pause();
        playEffect('boing');
        emit.current('landning');
      }, total),
    ];
    // Vinden växer under färden.
    let step = 0;
    const swell = window.setInterval(() => {
      step += 1;
      if (wind) setVolume(wind, Math.min(1, 0.3 + step * 0.07));
    }, 250);
    return () => {
      timers.forEach((t) => window.clearTimeout(t));
      window.clearInterval(swell);
      if (wind) wind.pause();
    };
  }, [seconds]);
  return (
    <>
      <i className="fx-vortex__swirl" />
      <i className="fx-vortex__core" />
      {STREAKS.map((s, i) => (
        <i key={i} className="fx-vortex__streak" style={s} />
      ))}
    </>
  );
}
