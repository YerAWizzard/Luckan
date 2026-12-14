import { useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type PointerEvent as RPointerEvent } from 'react';
import { mediaUrl } from '../../../api';
import type { AdventureAction, AdventureStepView } from '../../../types';
import { playEffect, sound } from '../../sound';
import { useSpeaker } from '../speak';
import { ActionRow, Dialog } from '../quiz/QuizParts';
import { StepTitle } from '../StepTitle';
import { useTestHandle } from '../testing/TestTools';
import './wheel.css';

interface Props {
  step: AdventureStepView;
  busy: boolean;
  last: boolean;
  act: (a: AdventureAction) => Promise<boolean | null>;
  onNext: () => void;
}

/** Fysik: viskös friktion K (1/s) och konstant friktion C (grader/s²); ansats W grader bakåt, acceleration på TA s. */
const K = 0.6;
const C = 45;
const WINDUP = 14;
const TW = 0.35;
const TA = 0.45;
const LAMPS = 24;
const PIVOT_Y = -232;
const TICK_GAP = 70;
const CLUE_DELAY = 1500;

const mod = (a: number, n: number) => ((a % n) + n) % n;
const pt = (a: number, r: number) => {
  const t = (a * Math.PI) / 180;
  return `${(r * Math.sin(t)).toFixed(2)} ${(-r * Math.cos(t)).toFixed(2)}`;
};
/** Tårtbit mellan två vinklar (grader medurs från toppen). */
const slice = (a0: number, a1: number, r: number) => `M0 0 L${pt(a0, r)} A${r} ${r} 0 ${a1 - a0 > 180 ? 1 : 0} 1 ${pt(a1, r)} Z`;
const STAR = Array.from({ length: 10 }, (_, i) => pt(i * 36, i % 2 ? 9 : 22).replace(' ', ',')).join(' ');

/** Sträcka (grader) och tid för utrullningen med startfart w0 under viskös + konstant friktion. */
function decel(w0: number) {
  const T = Math.log(1 + (K * w0) / C) / K;
  return { T, D: ((w0 + C / K) * (1 - Math.exp(-K * T))) / K - (C * T) / K };
}

interface Plan {
  start: number;
  w0: number;
  reduced: boolean;
  total: number;
  /** Total tid i sekunder. */
  dur: number;
}

/** Planerar ett snurr som slutar exakt på slutvinkeln `final` (modulo 360, minst ca 4 varv). */
function plan(from: number, final: number, reduced: boolean): Plan {
  if (reduced) {
    const total = mod(final - from, 360) + 360;
    return { start: from, w0: 0, reduced, total, dur: 1 };
  }
  // Önskad sluttid 4,6–6,2 s för utrullningen ger ungefär 5–7 s totalt.
  const want = 4.6 + Math.random() * 1.6;
  const w0g = (C * (Math.exp(K * want) - 1)) / K;
  const approx = decel(w0g).D + (w0g * TA) / 2 - WINDUP;
  const target = approx - 180 + mod(final - from - (approx - 180), 360);
  let lo = 100;
  let hi = 8000;
  for (let i = 0; i < 50; i++) {
    const m = (lo + hi) / 2;
    if (decel(m).D + (m * TA) / 2 - WINDUP < target) lo = m;
    else hi = m;
  }
  const w0 = (lo + hi) / 2;
  return { start: from, w0, reduced, total: target, dur: TW + TA + decel(w0).T };
}

/** Vinkel och fart (grader/s) vid tiden t sedan start. */
function sample(p: Plan, t: number): { th: number; w: number; done: boolean } {
  if (p.reduced) {
    const u = Math.min(1, t / p.dur);
    return { th: p.start + p.total * (1 - (1 - u) ** 3), w: (3 * p.total * (1 - u) ** 2) / p.dur, done: u >= 1 };
  }
  const th1 = p.start - WINDUP;
  if (t < TW) {
    const u = t / TW;
    return { th: p.start - WINDUP * Math.sin((u * Math.PI) / 2), w: -(WINDUP * Math.PI) / 2 / TW * Math.cos((u * Math.PI) / 2), done: false };
  }
  if (t < TW + TA) {
    const u = (t - TW) / TA;
    return { th: th1 + p.w0 * TA * (u ** 3 - u ** 4 / 2), w: p.w0 * (3 * u ** 2 - 2 * u ** 3), done: false };
  }
  const th2 = th1 + (p.w0 * TA) / 2;
  const { T } = decel(p.w0);
  const s = Math.min(T, t - TW - TA);
  return { th: th2 + ((p.w0 + C / K) * (1 - Math.exp(-K * s))) / K - (C * s) / K, w: (p.w0 + C / K) * Math.exp(-K * s) - C / K, done: s >= T };
}

const reducedMotion = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
const SPARKS = Array.from({ length: 22 }, (_, i) => ({ a: (i * 360) / 22 + (i % 3) * 7, d: 38 + ((i * 13) % 22), s: i % 3 }));

/**
 * Lyckohjulet (stegtypen wheel, generell modul): ett tivolihjul i SVG med fast visare och lampor. Snurret styrs av
 * requestAnimationFrame direkt mot DOM (ansats, acceleration, friktion, pinnar som böjer visaren, klick per pinne).
 * Målfältet slumpas och snurret planeras så att hjulet stannar inne i fältet. Servern får svaret först när hjulet stannat.
 * Temat styr färgerna via --wheel-*.
 */
export function Wheel({ step, busy, last, act, onNext }: Props) {
  const segs = step.segments ?? [];
  const n = segs.length;
  const w = n ? 360 / n : 360;
  const lines = step.figureLines ?? { before: '', spinning: '' };
  const speak = useSpeaker();
  const speakRef = useRef(speak);
  speakRef.current = speak;
  const revisit = typeof step.spun === 'number';
  const [result, setResult] = useState<number | null>(revisit ? (step.spun as number) : null);
  const [phase, setPhase] = useState<'idle' | 'spin' | 'win'>('idle');
  const [showClue, setShowClue] = useState(revisit);
  const [burst, setBurst] = useState(0);
  const wheelG = useRef<SVGGElement>(null);
  const pointerG = useRef<SVGGElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const live = useRef({ th: 0, phi: 0, phiV: 0, raf: 0, spinning: false, lastTick: 0, spoken: revisit, timers: [] as number[], drag: null as null | { a: number; moved: number } });
  const nRef = useRef(n);
  nRef.current = n;

  const paint = useCallback(() => {
    const L = live.current;
    wheelG.current?.setAttribute('transform', `rotate(${L.th.toFixed(3)})`);
    pointerG.current?.setAttribute('transform', `rotate(${(-L.phi).toFixed(2)} 0 ${PIVOT_Y})`);
  }, []);

  // Hjulet står på det senaste fältet vid återbesök.
  useLayoutEffect(() => {
    if (!n) return;
    live.current.th = typeof step.spun === 'number' ? -(step.spun + 0.5) * w : 0;
    paint();
  }, [n]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!revisit && lines.before) speakRef.current(lines.before);
    const L = live.current;
    return () => {
      cancelAnimationFrame(L.raf);
      L.timers.forEach((t) => window.clearTimeout(t));
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  /** Snurrar till `forced` (eller ett slumpat fält); resolvar när hjulet stannat och servern svarat. */
  const spin = useCallback(
    (forced?: number): Promise<void> => {
      const L = live.current;
      const count = nRef.current;
      if (!count || L.spinning) return Promise.resolve();
      L.spinning = true;
      L.timers.forEach((t) => window.clearTimeout(t));
      L.timers = [];
      const target = forced !== undefined && forced >= 0 && forced < count ? forced : Math.floor(Math.random() * count);
      const seg = 360 / count;
      const off = (Math.random() - 0.5) * 0.7;
      const final = -(target + 0.5 + off) * seg;
      const reduced = reducedMotion();
      const p = plan(L.th, final, reduced);
      setPhase('spin');
      setShowClue((c) => c);
      speakRef.current(lines.spinning);
      return new Promise<void>((resolve) => {
        let t0 = 0;
        let prevIdx = Math.floor(-L.th / seg);
        let prevNow = 0;
        let settle = 0;
        const finish = async () => {
          L.spinning = false;
          L.phi = 0;
          L.phiV = 0;
          paint();
          const ok = await act({ type: 'part', stepId: step.id, index: target, answer: '' });
          void ok;
          setResult(target);
          setPhase('win');
          setBurst((b) => b + 1);
          playEffect(step.winSound, { duck: true });
          L.timers.push(
            window.setTimeout(() => {
              setShowClue(true);
              setPhase('idle');
              if (!L.spoken && step.clue) {
                L.spoken = true;
                speakRef.current(step.clue);
              }
            }, reduced ? 300 : CLUE_DELAY),
          );
          resolve();
        };
        const frame = (now: number) => {
          if (!t0) {
            t0 = now;
            prevNow = now;
          }
          const dt = Math.min(0.05, (now - prevNow) / 1000);
          prevNow = now;
          const t = (now - t0) / 1000;
          const s = sample(p, t);
          let th = s.th;
          if (s.done) {
            // Liten fjäder tillbaka när hjulet stannat (inom fältet, aldrig över kanten).
            settle += dt;
            th = p.start + p.total - seg * 0.04 * Math.exp(-7 * settle) * Math.sin(2 * Math.PI * 2.5 * settle);
          }
          L.th = th;
          const idx = Math.floor(-th / seg);
          if (idx !== prevIdx && !p.reduced) {
            const dir = Math.sign(s.w) || 1;
            L.phiV += dir * Math.min(420, Math.max(90, Math.abs(s.w) * 0.5));
            if (now - L.lastTick >= TICK_GAP) {
              L.lastTick = now;
              const rate = 0.85 + 0.25 * Math.min(1, Math.abs(s.w) / 900);
              sound.tick(step.tickSound, rate);
            }
          }
          prevIdx = idx;
          if (!p.reduced) {
            // Visaren: fjäder med dämpning.
            const steps = Math.max(1, Math.ceil(dt / 0.004));
            const h = dt / steps;
            for (let i = 0; i < steps; i++) {
              L.phiV += (-700 * L.phi - 18 * L.phiV) * h;
              L.phi = Math.max(-32, Math.min(32, L.phi + L.phiV * h));
            }
          }
          paint();
          if (s.done && (settle > 0.5 || p.reduced)) {
            L.th = p.start + p.total;
            void finish();
            return;
          }
          L.raf = requestAnimationFrame(frame);
        };
        L.raf = requestAnimationFrame(frame);
      });
    },
    [act, lines.spinning, paint, step.clue, step.id, step.tickSound, step.winSound],
  );

  useTestHandle({
    fill: () => undefined,
    submit: async (s) => {
      await spin(typeof s.segment === 'number' ? s.segment : 0);
    },
  });

  // Dra eller svep i hjulet snurrar det; ett klick räcker också.
  const angleOf = (e: RPointerEvent) => {
    const r = svgRef.current?.getBoundingClientRect();
    if (!r) return 0;
    return (Math.atan2(e.clientY - (r.top + r.height / 2), e.clientX - (r.left + r.width / 2)) * 180) / Math.PI;
  };
  const onDown = (e: RPointerEvent) => {
    if (busy || live.current.spinning) return;
    live.current.drag = { a: angleOf(e), moved: 0 };
    e.currentTarget.setPointerCapture?.(e.pointerId);
  };
  const onMove = (e: RPointerEvent) => {
    const L = live.current;
    if (!L.drag || L.spinning) return;
    const a = angleOf(e);
    let d = a - L.drag.a;
    if (d > 180) d -= 360;
    if (d < -180) d += 360;
    L.drag.a = a;
    L.drag.moved += Math.abs(d);
    L.th += d;
    paint();
  };
  const onUp = () => {
    const L = live.current;
    if (!L.drag) return;
    L.drag = null;
    void spin();
  };

  if (!n) return null;
  const won = result !== null ? segs[result] : null;
  const spinning = phase === 'spin';
  const line = spinning && lines.spinning ? lines.spinning : lines.before;
  const portrait = step.cast?.[0]?.mediaId;
  const showRow = showClue && !spinning;
  const colorOf = (i: number) => (i === n - 1 && n % 3 === 1 ? 1 : i % 3);
  const COLORS = ['red', 'cream', 'green'] as const;

  return (
    <>
      <StepTitle text={step.title} />
      <div className={`wheel ${spinning ? 'is-spin' : ''} ${phase === 'win' || (result !== null && !spinning) ? 'is-won' : ''}`}>
        <div className="wheel__talk">
          {portrait && <img className="wheel__portrait" src={mediaUrl(portrait)} alt="" draggable={false} />}
          <Dialog speaker={step.speaker} className="wheel__dialog">
            {line}
          </Dialog>
        </div>
        <div className="wheel__stage" onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={() => (live.current.drag = null)}>
          <svg ref={svgRef} className="wheel__svg" viewBox="-256 -256 512 512" role="img" aria-label={`Lyckohjul med ${n} fält`}>
            <defs>
              <linearGradient id="wh-brass" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" style={{ stopColor: 'var(--wheel-brass-light, #f6dd8e)' }} />
                <stop offset="0.5" style={{ stopColor: 'var(--wheel-brass, #d9a441)' }} />
                <stop offset="1" style={{ stopColor: 'var(--wheel-brass-dark, #8a5a14)' }} />
              </linearGradient>
              <radialGradient id="wh-peg" cx="0.35" cy="0.3" r="0.8">
                <stop offset="0" stopColor="#fff6c8" />
                <stop offset="0.6" style={{ stopColor: 'var(--wheel-brass, #d9a441)' }} />
                <stop offset="1" style={{ stopColor: 'var(--wheel-brass-dark, #8a5a14)' }} />
              </radialGradient>
              <radialGradient id="wh-shade" cx="0.5" cy="0.5" r="0.5">
                <stop offset="0.55" stopColor="#000" stopOpacity="0" />
                <stop offset="1" stopColor="#000" stopOpacity="0.38" />
              </radialGradient>
              <linearGradient id="wh-gloss" x1="0" y1="0" x2="0.6" y2="1">
                <stop offset="0" stopColor="#fff" stopOpacity="0.28" />
                <stop offset="0.45" stopColor="#fff" stopOpacity="0" />
              </linearGradient>
              <radialGradient id="wh-lamp" cx="0.4" cy="0.35" r="0.7">
                <stop offset="0" stopColor="#fffbe0" />
                <stop offset="1" style={{ stopColor: 'var(--wheel-lamp, #ffd45c)' }} />
              </radialGradient>
            </defs>
            {/* Fast ram */}
            <circle r="250" fill="url(#wh-brass)" className="wheel__shadow" />
            <circle r="232" style={{ fill: 'var(--wheel-frame, #5b1a14)' }} />
            <circle r="216" fill="url(#wh-brass)" />
            {/* Snurrande hjul */}
            <g ref={wheelG}>
              {segs.map((sg, i) => (
                <g key={i}>
                  <path d={slice(i * w, (i + 1) * w, 200)} className={`wheel__seg wheel__seg--${COLORS[colorOf(i)]}`} />
                  <g transform={`rotate(${(i + 0.5) * w}) translate(0 -150)`}>
                    <text className={`wheel__num wheel__num--${COLORS[colorOf(i)]}`} textAnchor="middle" dominantBaseline="central" fontSize={sg.label.length > 2 ? 34 : 54}>
                      {sg.label}
                    </text>
                  </g>
                </g>
              ))}
              {result !== null && !spinning && <path d={slice(result * w, (result + 1) * w, 200)} className="wheel__win" />}
              <circle r="200" fill="url(#wh-shade)" pointerEvents="none" />
              <circle r="200" fill="none" stroke="url(#wh-brass)" strokeWidth="9" />
              {segs.map((_, i) => (
                <circle key={i} cx={pt(i * w, 192).split(' ')[0]} cy={pt(i * w, 192).split(' ')[1]} r="6.5" fill="url(#wh-peg)" stroke="#5a3a0a" strokeWidth="1" />
              ))}
              <circle r="200" fill="url(#wh-gloss)" pointerEvents="none" />
              <circle r="40" fill="url(#wh-brass)" stroke="#5a3a0a" strokeWidth="2" />
              <circle r="30" fill="url(#wh-peg)" />
              <polygon points={STAR} style={{ fill: 'var(--wheel-red, #c8102e)' }} stroke="#5a3a0a" strokeWidth="1" />
            </g>
            {/* Fast visare överst */}
            <g ref={pointerG}>
              <path d={`M-15 ${PIVOT_Y - 6} L15 ${PIVOT_Y - 6} L9 ${PIVOT_Y + 30} L0 ${PIVOT_Y + 52} L-9 ${PIVOT_Y + 30} Z`} fill="url(#wh-brass)" stroke="#5a3a0a" strokeWidth="2" />
              <circle cx="0" cy={PIVOT_Y} r="7" fill="url(#wh-peg)" stroke="#5a3a0a" strokeWidth="1.5" />
            </g>
          </svg>
          {/* Lamporna: två egna lager som bara tonas (opacity), så att hjulet aldrig ritas om för deras skull. */}
          {[0, 1].map((odd) => (
            <svg key={odd} className={`wheel__lamps ${odd ? 'is-odd' : ''}`} viewBox="-256 -256 512 512" aria-hidden="true">
              {Array.from({ length: LAMPS }, (_, i) => i)
                // Lampan överst sitter bakom visaren.
                .filter((i) => i % 2 === odd && i > 0)
                .map((i) => {
                  const [cx, cy] = pt((i * 360) / LAMPS, 224).split(' ');
                  return (
                    <g key={i}>
                      <circle cx={cx} cy={cy} r="12" className="wheel__halo" />
                      <circle cx={cx} cy={cy} r="7" fill="url(#wh-lamp)" />
                    </g>
                  );
                })}
            </svg>
          ))}
          {burst > 0 && (
            <div key={burst} className="wheel__burst" aria-hidden="true">
              {SPARKS.map((s, i) => (
                <span key={i} className={`wheel__spark wheel__spark--${s.s}`} style={{ '--a': `${s.a}deg`, '--d': `${s.d}%`, '--i': i } as CSSProperties} />
              ))}
            </div>
          )}
        </div>
        <div className="wheel__side">
          <div className="wheel__prize" role="status" aria-live="polite">
            {won && !spinning && (
              <>
                <strong className="wheel__prize-no">Nummer {won.label}!</strong>
                {won.prize && <span className="wheel__prize-text">{won.prize}</span>}
              </>
            )}
          </div>
          <div className={`wheel__clue ${showClue && step.clue ? 'is-on' : ''}`}>
            {step.clue && (
              <Dialog speaker={step.speaker} tone="clue">
                {step.clue}
              </Dialog>
            )}
          </div>
          <div className={`wheel__actions ${result === null || showRow ? '' : 'is-hidden'}`}>
            <ActionRow>
              {result === null ? (
                <button type="button" className="btn btn--primary btn--big" disabled={busy || spinning} onClick={() => void spin()}>
                  Snurra hjulet
                </button>
              ) : (
                <>
                  {!last && (
                    <button type="button" className="btn btn--primary btn--big" disabled={busy} onClick={onNext}>
                      {step.button || 'Fortsätt'}
                    </button>
                  )}
                  <button type="button" className="btn btn--ghost btn--big" disabled={busy || spinning} onClick={() => void spin()}>
                    Snurra igen
                  </button>
                </>
              )}
            </ActionRow>
          </div>
        </div>
      </div>
    </>
  );
}
