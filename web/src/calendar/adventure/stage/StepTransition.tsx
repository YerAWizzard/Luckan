import { useEffect, useRef, type CSSProperties } from 'react';
import { createPortal } from 'react-dom';
import { getVolume, setVolume } from '../../audioEngine';
import { playEffect, sound } from '../../sound';
import './step-transition.css';

export type ExitKind = 'gold' | 'mist';
/** Här täcker ljuset eller dimman hela skärmen: då byts steget, osynligt. */
const SWAP_MS = 2500;
const TOTAL_MS = 5000;

/** Ljud per övergång: namn, start (ms) och om det ska växa fram (och tonas ut igen). */
const SOUNDS: Record<ExitKind, { name: string; at: number; swell: boolean }[]> = {
  gold: [
    { name: 'magi', at: 0, swell: false },
    { name: 'cc-kyrkklockor', at: 500, swell: true },
    { name: 'julbjallror', at: 1400, swell: true },
    { name: 'cc-festmingel', at: 1800, swell: true },
  ],
  mist: [
    { name: 'gh-vind', at: 0, swell: true },
    { name: 'viskningar', at: 1000, swell: true },
    { name: 'cc-klocka-ett', at: 2200, swell: false },
  ],
};

const DOTS = Array.from({ length: 36 }, (_, i) => ({ left: `${(i * 37) % 100}%`, top: `${(i * 61) % 100}%`, animationDelay: `${(i % 9) * 0.22}s` }));

/**
 * Helskärmsövergång när man lämnar ett steg (step.exit): det gamla tonar bort bakom ljuset (gold) eller dimman (mist),
 * steget byts när allt är täckt (onSwap) och det nya träder fram. Musiken och atmosfären tonas ner och sedan upp igen.
 */
export function StepTransition({ kind, onSwap, onDone }: { kind: ExitKind; onSwap: () => void; onDone: () => void }) {
  const calls = useRef({ onSwap, onDone });
  calls.current = { onSwap, onDone };
  useEffect(() => {
    const timers: number[] = [];
    const intervals: number[] = [];
    const later = (ms: number, fn: () => void) => timers.push(window.setTimeout(fn, ms));
    sound.duck(true, 0, 'skifte', 2000);
    for (const s of SOUNDS[kind]) {
      later(s.at, () => {
        const a = playEffect(s.name);
        if (!a || !s.swell) return;
        const full = getVolume(a);
        const born = performance.now();
        setVolume(a, 0);
        const id = window.setInterval(() => {
          const t = performance.now() - born;
          // Växer i 1,8 s, ligger kvar och tonas ut under 1,8 s efter övergången.
          const out = Math.max(0, t + s.at - TOTAL_MS);
          const v = full * Math.min(1, t / 1800) * Math.max(0, 1 - out / 1800);
          setVolume(a, v);
          if (out >= 1800) {
            a.pause();
            window.clearInterval(id);
          }
        }, 60);
        intervals.push(id);
      });
    }
    later(SWAP_MS, () => {
      calls.current.onSwap();
      sound.duck(false, 0, 'skifte', 2500);
    });
    later(TOTAL_MS, () => calls.current.onDone());
    return () => {
      timers.forEach((t) => window.clearTimeout(t));
      // Ljuden får tona ut klart efter övergången; intervallen stoppar sig själva. Vid avbrott släpps dämpningen.
      sound.duck(false, 0, 'skifte');
    };
  }, [kind]);
  return createPortal(
    <div className={`step-shift step-shift--${kind}`} aria-hidden="true">
      <div className="step-shift__veil" />
      <div className="step-shift__wash" />
      <div className="step-shift__fog" />
      <div className="step-shift__fog step-shift__fog--2" />
      <div className="step-shift__dots">
        {DOTS.map((d, i) => (
          <span key={i} style={d as CSSProperties} />
        ))}
      </div>
    </div>,
    document.body,
  );
}
