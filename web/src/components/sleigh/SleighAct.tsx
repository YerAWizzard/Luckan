import { memo, useEffect, useRef, type CSSProperties } from 'react';
import { startLoop, type ActProps } from '../parade/loop';
import { SLEIGH, SleighDriver } from './sleighDriver';

/* Samma palett som jultåget. */
const GOLD = '#d9ad4a';
const SNOW = '#f7fafc';
const FUR = '#a9673a';
const FUR_DARK = '#7d4a28';
const ANTLER = '#6b4526';
const INK = '#2a1a14';

const delay = (s: number): CSSProperties => ({ animationDelay: `${-s}s` });

/** Ett ben från höften, med hov. back = benet på andra sidan, lite mörkare. */
function Leg({ x, y, kind, phase, back = false }: { x: number; y: number; kind: 'front' | 'hind'; phase: number; back?: boolean }) {
  const d = kind === 'front' ? 'M0 0Q3 10 1 18L3 27' : 'M0 0Q-4 11 0 18L-2 27';
  return (
    <g transform={`translate(${x} ${y})`}>
      <g className={`sleigh__leg sleigh__leg--${kind} ${back ? 'is-back' : ''}`} style={delay(phase)}>
        <path d={d} stroke={back ? '#5e3519' : FUR_DARK} strokeWidth="4.6" strokeLinecap="round" fill="none" />
        <circle cx={kind === 'front' ? 3 : -2} cy="27.500" r="2.6" fill={INK} />
      </g>
    </g>
  );
}

/** Ren i flygande galopp, vänd åt höger. Ungefär 96 × 70 enheter med hovarna vid y ≈ 66. */
function Reindeer({ x, y, phase }: { x: number; y: number; phase: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <g className="sleigh__deer" style={delay(phase)}>
        <Leg x={24} y={38} kind="hind" phase={phase} back />
        <Leg x={58} y={38} kind="front" phase={phase} back />
        <path d="M10 32q-8-4-6 4q4 3 8 0Z" fill="#f6ead8" />
        <ellipse cx="38" cy="34" rx="27" ry="12.500" fill={FUR} />
        <path d="M18 39Q38 50 60 39Q40 45 18 39Z" fill="#e8cfae" />
        <path d="M56 28Q64 16 70 10L80 15Q74 28 66 40Z" fill={FUR} />
        <path d="M58 24Q66 31 67 40" stroke="#c2262f" strokeWidth="4.5" fill="none" />
        <circle cx="66" cy="34" r="2.8" fill={GOLD} />
        <g className="sleigh__head" style={delay(phase)}>
          <path d="M71 9Q73 -1 67 -8M70 1L63 0M76 8Q81 -2 78 -11M79 -1L86 -5" stroke={ANTLER} strokeWidth="2.6" strokeLinecap="round" fill="none" />
          <path d="M68 9L60 4Q64 10 69 11Z" fill="#8f5630" />
          <path d="M68 10Q74 3 82 8L93 13Q96 18 89 19L78 19Q68 18 68 10Z" fill={FUR} />
          <circle cx="93" cy="15" r="2.6" fill={INK} />
          <circle cx="79" cy="11" r="1.6" fill={INK} />
        </g>
        <Leg x={26} y={38} kind="hind" phase={phase} />
        <Leg x={60} y={38} kind="front" phase={phase} />
      </g>
    </g>
  );
}

/** Tomten i släden med säck och tömmar. Medarna står vid y ≈ 136. */
function Sled() {
  return (
    <g transform="translate(0 24)">
      {/* Säck med paket */}
      <path d="M26 62Q18 30 38 20Q54 14 64 26Q74 42 68 62Z" fill="#6d4a2a" />
      <path d="M34 22q10 6 24 0" stroke="#4b2f1f" strokeWidth="3" fill="none" />
      <rect x="40" y="6" width="18" height="18" rx="1.5" fill="#1f6a43" transform="rotate(-12 49 15)" />
      <path d="M49 6V24M40 15H58" stroke="#ffe2a0" strokeWidth="2.6" transform="rotate(-12 49 15)" />
      <rect x="24" y="12" width="16" height="14" rx="1.5" fill="#e8d3a2" transform="rotate(10 32 19)" />
      <path d="M32 12V26M24 19H40" stroke="#b3202a" strokeWidth="2.4" transform="rotate(10 32 19)" />
      {/* Tomten */}
      <path d="M74 64Q72 36 92 33Q112 35 112 64Z" fill="#b3202a" />
      <path d="M74 52H112" stroke={INK} strokeWidth="5" />
      <rect x="89" y="49" width="7" height="6" fill={GOLD} />
      <circle cx="96" cy="24" r="8.500" fill="#f0c3a0" />
      <path d="M87 24Q90 42 99 42Q108 40 106 25Q100 30 94 28Q90 28 87 24Z" fill="#fff" />
      <circle cx="101" cy="22" r="1.3" fill={INK} />
      <path d="M86 21Q88 8 100 10Q106 12 105 19Z" fill="#b3202a" />
      <path className="sleigh__hat" d="M88 13Q78 10 72 18" stroke="#b3202a" strokeWidth="5" strokeLinecap="round" fill="none" />
      <circle className="sleigh__hat" cx="71" cy="19" r="3.600" fill="#fff" />
      <path d="M85 20H106" stroke="#fff" strokeWidth="4" strokeLinecap="round" />
      <path d="M102 44Q116 48 128 42" stroke="#b3202a" strokeWidth="7" strokeLinecap="round" fill="none" />
      <circle cx="129" cy="41" r="4.200" fill="#1f6a43" />
      {/* Släden */}
      <path d="M12 104H138Q152 104 154 90L158 56Q144 64 130 64H66Q54 64 48 46L42 32Q26 30 20 42Q10 62 12 104Z" fill="url(#sleigh-red)" />
      <path d="M20 42Q26 32 42 34L48 48Q54 66 66 66H130Q144 66 157 58" stroke={GOLD} strokeWidth="2.6" fill="none" />
      <path d="M26 92q16-16 32 0q16-16 32 0q16-16 32 0" stroke={GOLD} strokeWidth="1.6" fill="none" />
      <path d="M14 104H154" stroke={GOLD} strokeWidth="2.4" />
      <path d="M18 42q8-8 18-6q4-4 8 2" stroke={SNOW} strokeWidth="4" strokeLinecap="round" fill="none" />
      {/* Medar */}
      <path d="M32 104V112M126 104V112" stroke={GOLD} strokeWidth="3" />
      <path d="M2 112H142Q164 112 166 98Q167 88 158 88" stroke={GOLD} strokeWidth="3.600" strokeLinecap="round" fill="none" />
    </g>
  );
}

const DEER: [number, number, number][] = [
  [180, 66, 0],
  [270, 58, 0.17],
  [360, 50, 0.08],
  [452, 42, 0.25],
];

const Sleigh = memo(function Sleigh() {
  const reins = DEER.map(([x, y]) => `${x + 64} ${y + 30}`).join('L');
  return (
    <svg className="sleigh__svg" viewBox={`0 0 ${SLEIGH.W} ${SLEIGH.H}`}>
      <defs>
        <linearGradient id="sleigh-red" x2="0" y2="1">
          <stop stopColor="#c2263a" />
          <stop offset="1" stopColor="#5f0f20" />
        </linearGradient>
      </defs>
      {/* Selen mellan renarna och tömmarna från tomtens hand */}
      {DEER.slice(1).map(([x, y], i) => (
        <path key={x} d={`M${DEER[i][0] + 62} ${DEER[i][1] + 36}L${x + 16} ${y + 34}`} stroke="#5d3a20" strokeWidth="2.2" />
      ))}
      <path d={`M156 112L${DEER[0][0] + 16} ${DEER[0][1] + 34}`} stroke="#5d3a20" strokeWidth="2.4" />
      <path d={`M129 65L${reins}`} stroke={GOLD} strokeWidth="1.2" fill="none" />
      <Sled />
      {DEER.map(([x, y, phase]) => (
        <Reindeer key={x} x={x} y={y} phase={phase} />
      ))}
    </svg>
  );
});

/** Tomtesläde som flyger över remsan. Ren dekoration som aldrig fångar klick. */
export const SleighAct = memo(function SleighAct({ size, paused, still, onDone }: ActProps) {
  const root = useRef<HTMLDivElement>(null);
  const live = useRef({ size, paused, onDone });
  live.current = { size, paused, onDone };

  useEffect(() => {
    if (still || !root.current) return;
    const driver = new SleighDriver(root.current, () => live.current.onDone());
    const stop = startLoop((dt) => {
      if (!live.current.paused) driver.frame(live.current.size.width, live.current.size.height, dt);
    });
    return () => {
      stop();
      driver.dispose();
    };
  }, [still]);

  return (
    <div ref={root} className={`parade__act sleigh ${still ? 'is-still' : ''}`}>
      {!still && <canvas className="sleigh__glitter" />}
      <div className="sleigh__run">
        <Sleigh />
      </div>
    </div>
  );
});
