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

const FUR_LIGHT = '#c99067';
const CREAM = '#efe2cc';

/** Galoppens takt och fas per ren, som CSS-variabler som ärvs ner till ben, kropp och huvud. */
type Gait = { gallop: number; phase: number; float: number; floatPhase: number };
const gaitStyle = (g: Gait) =>
  ({
    '--gallop': `${g.gallop}s`,
    '--phase': `${-g.phase}s`,
    '--float': `${g.float}s`,
    '--float-phase': `${-g.floatPhase}s`,
  }) as CSSProperties;

/**
 * Ett ben i två delar. Leden ligger i varje grupps origo, så att låret vrids kring höften/bogen och underbenet kring
 * knät/hasen. back = benet på andra sidan: mörkare och en aning efter i takten.
 */
function Leg({ x, y, kind, back = false }: { x: number; y: number; kind: 'front' | 'hind'; back?: boolean }) {
  const fur = back ? '#6a3d1f' : FUR;
  const shin = back ? '#5e3519' : FUR_DARK;
  const front = kind === 'front';
  return (
    <g transform={`translate(${x} ${y})`}>
      <g className={`deer__upper deer__upper--${kind} ${back ? 'is-back' : ''}`}>
        {/* Lår/överarm: kraftigt upptill, smalare ner mot leden. */}
        <path d={front ? 'M-3.200 -2Q-3.600 6-1.600 12.500H1.600Q3 5 3.400-2Z' : 'M-4.600 -3Q-5 6-1.800 13H1.600Q4.400 5 4.200-3Z'} fill={fur} />
        <g transform={`translate(0 ${front ? 12 : 12.500})`}>
          <g className={`deer__lower deer__lower--${kind} ${back ? 'is-back' : ''}`}>
            {/* Smalt underben med hov. */}
            <path d="M-1.500 0L-1.100 13H1.100L1.500 0Z" fill={shin} />
            <path d="M-2 12.400H2.200L2.800 15.600H-1.600Z" fill={INK} />
          </g>
        </g>
      </g>
    </g>
  );
}

/**
 * Ren i flygande galopp, vänd åt höger: djup bringa, smal midja, lång hals med ljus man, långsmalt huvud med mule
 * och bakåtsvepta horn med framåtriktade ögontaggar. Kroppens mitt (40, 32) är origo för kroppsrörelsen.
 */
function Reindeer({ x, y, gait }: { x: number; y: number; gait: Gait }) {
  return (
    <g transform={`translate(${x + 40} ${y + 32}) scale(0.92)`} style={gaitStyle(gait)}>
      <g className="deer__float">
        <g className="deer__body">
          <g transform="translate(-40 -32)">
            <Leg x={22} y={37} kind="hind" back />
            <Leg x={58} y={38} kind="front" back />
            {/* Svans och ljus bakdel */}
            <path d="M15 28Q8 24 7 29Q10 33 16 32Z" fill={CREAM} />
            {/* Kropp: rund bakdel, smal midja, djup bringa */}
            <path d="M15 31Q15 21 29 21Q44 18 57 21Q69 23 69 33Q68 43 58 45Q46 42 36 43Q22 45 17 39Q14 36 15 31Z" fill={FUR} />
            <path d="M23 41Q36 46 50 43Q58 44 62 41Q52 40 40 41Q30 42 23 41Z" fill={FUR_LIGHT} />
            <path d="M22 24Q36 19 54 22" stroke="#bf7d4e" strokeWidth="2" strokeLinecap="round" fill="none" />
            {/* Seldon */}
            <path d="M57 21Q64 30 62 42" stroke="#c2262f" strokeWidth="3.400" strokeLinecap="round" fill="none" />
            <circle cx="62.500" cy="36" r="2.300" fill={GOLD} />
            <g className="deer__head">
              {/* Lång hals med ljus man under */}
              <path d="M55 25Q61 14 71 8L79 13Q72 21 68 34Z" fill={FUR} />
              <path d="M66 33Q68 23 76 15Q75 24 71 31Q69 36 66 33Z" fill={CREAM} />
              {/* Horn: bortre lite mörkare, båda svepta bakåt med taggar */}
              <g stroke="#57381f" strokeWidth="1.900" strokeLinecap="round" fill="none">
                <path d="M78 5Q77-4 72-10Q69-15 71-21" />
                <path d="M76-3L81-9M72-10L76-17M78 3Q82 0 83-4" />
              </g>
              <g stroke={ANTLER} strokeWidth="2.200" strokeLinecap="round" fill="none">
                <path d="M75 5Q72-5 66-10Q61-14 62-21" />
                <path d="M71-4L74-12M66-10L67-18M74 3Q78 1 80-3" />
              </g>
              {/* Öra */}
              <path d="M73 8Q67 3 63 4Q66 9 73 10Z" fill="#8f5630" />
              {/* Huvud och mule */}
              <path d="M71 7Q79 2 86 7L95 11Q99 13 97 16Q95 18 90 18L84 18Q75 17 71 11Z" fill={FUR} />
              <path d="M89 10L95 11Q99 13 97 16Q95 18 90 18Q88 14 89 10Z" fill={FUR_LIGHT} />
              <ellipse cx="96.600" cy="13.400" rx="1.700" ry="1.300" fill={INK} />
              <path d="M91 17.400q2 .6 4-.2" stroke="#6b4526" strokeWidth=".8" fill="none" />
              <circle cx="81.500" cy="9.500" r="1.500" fill={INK} />
              <circle cx="81.100" cy="9.100" r=".45" fill="#fff" />
            </g>
            <Leg x={24} y={37} kind="hind" />
            <Leg x={60} y={38} kind="front" />
          </g>
        </g>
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

/** Renarna bakifrån och fram: läge och egen takt, så att de aldrig galopperar exakt i fas. */
const DEER: [number, number, Gait][] = [
  [180, 66, { gallop: 0.64, phase: 0, float: 2.6, floatPhase: 0 }],
  [270, 58, { gallop: 0.6, phase: 0.23, float: 3.1, floatPhase: 1.2 }],
  [360, 50, { gallop: 0.66, phase: 0.41, float: 2.4, floatPhase: 0.5 }],
  [450, 42, { gallop: 0.62, phase: 0.12, float: 2.9, floatPhase: 1.9 }],
];

const Sleigh = memo(function Sleigh() {
  const reins = DEER.map(([x, y]) => `${x + 62} ${y + 31}`).join('L');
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
        <path key={x} d={`M${DEER[i][0] + 64} ${DEER[i][1] + 38}L${x + 17} ${y + 35}`} stroke="#5d3a20" strokeWidth="2.2" />
      ))}
      <path d={`M156 112L${DEER[0][0] + 17} ${DEER[0][1] + 35}`} stroke="#5d3a20" strokeWidth="2.4" />
      <path d={`M129 65L${reins}`} stroke={GOLD} strokeWidth="1.2" fill="none" />
      <Sled />
      {DEER.map(([x, y, gait]) => (
        <Reindeer key={x} x={x} y={y} gait={gait} />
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
