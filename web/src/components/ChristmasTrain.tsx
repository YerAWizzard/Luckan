import { memo, useEffect, useRef, type CSSProperties, type ReactNode } from 'react';
import { useElementSize, usePrefersReducedMotion } from '../calendar/stage';
import { TRAIN, TrainDriver } from './trainDriver';
import { Visitors } from './TrainVisitors';

const { W, H, RAIL } = TRAIN;

const GREEN = 'url(#train-green)';
const ROOF = 'url(#train-roof)';
const RED = 'url(#train-red)';
const GOLD = '#d9ad4a';
const IRON = '#1d1a20';
const SNOW = '#f7fafc';

const delay = (s: number): CSSProperties => ({ animationDelay: `${-s}s` });

/** Hjul som [x, radie, ekrar] i tågets SVG-enheter. Egna lager, så att tågkroppen inte ritas om när de snurrar. */
const WHEELS: [number, number, number][] = [
  ...[8, 212].flatMap((c) => [32, 58, 134, 160].map((x): [number, number, number] => [c + x, 11, 8])),
  [448, 12, 8],
  [522, 12, 8],
  [586, 11, 8],
  [618, 11, 8],
  [672, 18, 10],
  [714, 18, 10],
  [756, 11, 8],
];

const box = (x: number, y: number, w: number, h: number): CSSProperties => ({
  left: `${(x / W) * 100}%`,
  top: `${(y / H) * 100}%`,
  width: `${(w / W) * 100}%`,
  height: `${(h / H) * 100}%`,
});

function Wheel({ x, r, spokes }: { x: number; r: number; spokes: number }) {
  return (
    <svg className="train__part train__wheel" data-r={r} viewBox={`${-r} ${-r} ${2 * r} ${2 * r}`} style={box(x - r, RAIL - 2 * r, 2 * r, 2 * r)}>
      <circle r={r - 1.2} fill="#3a1218" stroke={IRON} strokeWidth="2.4" />
      <circle r={r - 3.2} fill="none" stroke={GOLD} strokeWidth="1" />
      {Array.from({ length: spokes / 2 }, (_, i) => (
        <path key={i} d={`M${3 - r} 0H${r - 3}`} transform={`rotate(${(360 / spokes) * i})`} stroke={GOLD} strokeWidth="1.2" />
      ))}
      <circle r={r * 0.22} fill={GOLD} />
    </svg>
  );
}

/** Girlang med kulor. */
function Garland({ x, y, width, step = 22 }: { x: number; y: number; width: number; step?: number }) {
  const n = Math.round(width / step);
  const s = width / n;
  const d = `M${x} ${y}` + `q${s / 2} 9 ${s} 0`.repeat(n);
  return (
    <g fill="none" strokeLinecap="round">
      <path d={d} stroke="#12401f" strokeWidth="4" />
      <path d={d} stroke="#4f9a4d" strokeWidth="3" strokeDasharray="1 3" />
      {Array.from({ length: n }, (_, i) => (
        <circle key={i} className="train__bulb" cx={x + s * (i + 0.5)} cy={y + 5} r="2.1" fill={['#ffd76a', '#e2474b', '#fff3d0'][i % 3]} style={delay((i % 3) * 0.8)} />
      ))}
    </g>
  );
}

function Tomte() {
  return (
    <g>
      <path d="M4 34Q4 23 11 23T18 34Z" fill="#b3202a" />
      <circle cx="11" cy="20" r="5" fill="#f0c3a0" />
      <path d="M6 20Q11 32 16 20Q11 23 6 20Z" fill="#fff" />
      <path d="M5 17Q9 5 18 12Q15 12 17 17Z" fill="#b3202a" />
      <path d="M5 17H17" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" />
    </g>
  );
}

/** Välvt fönster med varmt sken. */
function Window({ x, children }: { x: number; children?: ReactNode }) {
  const d = 'M0 34V10Q0 0 11 0T22 10V34Z';
  return (
    <g transform={`translate(${x} 43)`}>
      <path d={d} fill="url(#train-glow)" />
      {children}
      <path d={`${d}M11 0V10M0 11H22`} fill="none" stroke={GOLD} strokeWidth="1.8" />
    </g>
  );
}

function Wreath() {
  return (
    <g>
      <circle r="8" fill="none" stroke="#2c7a3d" strokeWidth="4.5" />
      <path d="M0 8l-4 6M0 8l4 6" stroke="#d4323a" strokeWidth="3" />
      <circle cy="8" r="2.4" fill="#d4323a" />
    </g>
  );
}

function Carriage({ x, tail = false }: { x: number; tail?: boolean }) {
  return (
    <g transform={`translate(${x} 0)`}>
      <path d="M186 95H208" stroke={IRON} strokeWidth="4" />
      <rect x="4" y="90" width="184" height="9" rx="2" fill={IRON} />
      <path d="M8 30H184V92H8Z" fill={GREEN} />
      <path d="M0 33Q4 12 30 12H162Q188 12 192 33Z" fill={ROOF} />
      <path d="M11 22Q18 10 32 11H160Q176 11 182 22Q170 18 160 21T134 19T104 21T72 19T44 21T11 22Z" fill={SNOW} />
      <path d="M0 33H192" stroke={GOLD} strokeWidth="2.4" />
      <path d="M8 82H184M8 87H184" stroke={GOLD} strokeWidth="1.2" />
      {[17, 51, 85, 119, 153].map((wx, i) => (
        <Window key={wx} x={wx}>
          {i === (tail ? 3 : 1) && <Tomte />}
          {i === 2 && <path d="M11 12L19 33H3Z" fill="#1e5a36" />}
        </Window>
      ))}
      <Garland x={8} y={35} width={176} />
      {tail && (
        <g transform="translate(6 62)">
          <Wreath />
        </g>
      )}
      <path d="M8 99q10 5 22 1t30 1t32-1t34 1t30-1t28 1" stroke={SNOW} strokeWidth="3.5" strokeLinecap="round" fill="none" />
    </g>
  );
}

function Present({ x, y, w, h, fill, ribbon }: { x: number; y: number; w: number; h: number; fill: string; ribbon: string }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect width={w} height={h} rx="1.5" fill={fill} />
      <path d={`M${w / 2} 0V${h}M0 ${h * 0.45}H${w}`} stroke={ribbon} strokeWidth="3" />
      <path d={`M${w / 2} 0q-9-9-9-2t9 2q9-9 9-2t-9 2`} fill="none" stroke={ribbon} strokeWidth="2.2" />
    </g>
  );
}

/** Öppen vagn med paket och gran. */
function GiftWagon({ x }: { x: number }) {
  return (
    <g transform={`translate(${x} 0)`}>
      <path d="M136 95H158" stroke={IRON} strokeWidth="4" />
      <Present x={12} y={42} w={30} h={32} fill="#b3202a" ribbon="#ffe2a0" />
      <Present x={98} y={46} w={32} h={28} fill="#e8d3a2" ribbon="#b3202a" />
      <Present x={38} y={52} w={22} h={22} fill="#f7f0e0" ribbon="#1f6a43" />
      <path d="M72 6L84 26H78L91 44H83L98 70H46L61 44H53L66 26H60Z" fill="#1e6a3c" />
      <path d="M62 27q10 5 20-1M55 45q16 7 32-1M50 62q22 8 44-1" stroke={GOLD} strokeWidth="1.6" fill="none" />
      <path d="M72-1l2 5h5l-4 3 2 5-5-3-5 3 2-5-4-3h5Z" fill="#ffd76a" />
      {[[66, 34], [80, 38], [60, 54], [75, 56], [88, 60]].map(([cx, cy], i) => (
        <circle key={cx} className="train__bulb" cx={cx} cy={cy} r="2.4" fill={i % 2 ? '#ffd76a' : '#e2474b'} style={delay((i % 3) * 0.8)} />
      ))}
      <rect x="4" y="90" width="134" height="9" rx="2" fill={IRON} />
      <path d="M4 64H138L134 92H8Z" fill={RED} />
      <path d="M4 65H138M7 86H135" stroke={GOLD} strokeWidth="2" />
      <path d="M4 63q12-5 26-1t30-1t30 1t28-1t20 2" stroke={SNOW} strokeWidth="4.5" strokeLinecap="round" fill="none" />
    </g>
  );
}

function Tender({ x }: { x: number }) {
  return (
    <g transform={`translate(${x} 0)`}>
      <path d="M66 95H88" stroke={IRON} strokeWidth="4" />
      <path d="M10 52q4-12 14-7q8-10 18-2q12-6 16 9Z" fill="#5d3a20" />
      <path d="M13 49q8-6 14 0t14-1t14 2" stroke={SNOW} strokeWidth="3" fill="none" strokeLinecap="round" />
      <path d="M4 52H68V92H4Z" fill={GREEN} />
      <path d="M4 53H68M10 60H62V84H10Z" fill="none" stroke={GOLD} strokeWidth="1.6" />
      <path d="M36 63V81M28 67.5L44 76.500M44 67.500L28 76.500" stroke="#f4e3b0" strokeWidth="2" strokeLinecap="round" />
      <rect x="2" y="90" width="68" height="8" rx="2" fill={IRON} />
    </g>
  );
}

function Locomotive({ x }: { x: number }) {
  return (
    <g transform={`translate(${x} 0)`}>
      <path d="M160 49L340 22V108Z" fill="url(#train-beam)" />
      <rect x="4" y="86" width="152" height="10" rx="2" fill={IRON} />
      {/* Panna och ångdom */}
      <path d="M52 38H144Q152 38 152 46V80Q152 88 144 88H52Z" fill={GREEN} />
      <path d="M54 43H150" stroke="#fff" strokeOpacity=".18" strokeWidth="4" />
      <path d="M74 38V88M100 38V88M134 38V88" stroke={GOLD} strokeWidth="2.4" />
      <path d="M78 38V32Q78 24 87 24T96 32V38Z" fill={GOLD} />
      <path d="M80 27Q87 19 94 27Z" fill={SNOW} />
      {/* Skorsten */}
      <path d="M111 38L108 16H128L125 38Z" fill={IRON} />
      <path d="M105 10H131L128 18H108Z" fill={RED} stroke={GOLD} strokeWidth="1.4" />
      <Garland x={54} y={40} width={96} step={19} />
      {/* Hytt */}
      <path d="M6 30H54V90H6Z" fill={GREEN} />
      <path d="M14 68V46Q14 38 28 38T42 46V68Z" fill="url(#train-glow)" />
      <g transform="translate(17 34)">
        <Tomte />
      </g>
      <path d="M14 68V46Q14 38 28 38T42 46V68ZM10 73H50V85H10Z" fill="none" stroke={GOLD} strokeWidth="1.8" />
      <path d="M0 32Q2 14 30 14T60 32Z" fill={ROOF} />
      <path d="M8 22Q16 12 30 12T53 22Q42 18 30 21T8 22Z" fill={SNOW} />
      <path d="M0 32H60" stroke={GOLD} strokeWidth="2.4" />
      {/* Front: krans, lykta och plog */}
      <rect x="150" y="42" width="5" height="42" rx="2" fill="#3a1218" />
      <g transform="translate(155 68)">
        <Wreath />
      </g>
      <path d="M148 42h10v14h-10Z" fill={GOLD} />
      <circle cx="159" cy="49" r="5" fill="#fff4c8" />
      <path d="M144 88H162L176 109H136Z" fill={RED} />
      <path d="M150 90L146 108M156 90L156 108M161 90L166 108" stroke={GOLD} strokeWidth="1.6" />
      <path d="M138 109q10-5 19-1t18 1" stroke={SNOW} strokeWidth="4" strokeLinecap="round" fill="none" />
      <rect x="118" y="86" width="20" height="10" rx="3" fill={GOLD} />
    </g>
  );
}

const Train = memo(function Train() {
  return (
    <div className="train__body">
      <svg className="train__svg" viewBox={`0 0 ${W} ${H}`}>
        <defs>
          <linearGradient id="train-green" x2="0" y2="1">
            <stop stopColor="#2f7355" />
            <stop offset="1" stopColor="#103424" />
          </linearGradient>
          <linearGradient id="train-roof" x2="0" y2="1">
            <stop stopColor="#8f1f3f" />
            <stop offset="1" stopColor="#4a0d22" />
          </linearGradient>
          <linearGradient id="train-red" x2="0" y2="1">
            <stop stopColor="#b3263a" />
            <stop offset="1" stopColor="#5f0f20" />
          </linearGradient>
          <linearGradient id="train-glow" x2="0" y2="1">
            <stop stopColor="#fff0b8" />
            <stop offset="1" stopColor="#f0912f" />
          </linearGradient>
          <linearGradient id="train-beam">
            <stop stopColor="#ffe9a8" stopOpacity=".55" />
            <stop offset="1" stopColor="#ffe9a8" stopOpacity="0" />
          </linearGradient>
        </defs>
        <Carriage x={8} tail />
        <Carriage x={212} />
        <GiftWagon x={414} />
        <Tender x={566} />
        <Locomotive x={644} />
      </svg>
      {WHEELS.map(([x, r, spokes]) => (
        <Wheel key={x} x={x} r={r} spokes={spokes} />
      ))}
      <svg className="train__part train__rod" viewBox="-3 -3 48 6" style={box(669, RAIL - 21, 48, 6)}>
        <path d="M0 0H42" stroke="#e9e3d6" strokeWidth="3.6" strokeLinecap="round" />
        <circle r="2.6" fill={GOLD} />
        <circle cx="42" r="2.6" fill={GOLD} />
      </svg>
    </div>
  );
});

/** Jultåg på räls längst ner på sidan. front = framför en öppen lucka, paused = fryst medan en lucka öppnas. Ren dekoration som aldrig fångar klick. Rörelsen sköts av TrainDriver. */
export const ChristmasTrain = memo(function ChristmasTrain({ front = false, paused = false }: { front?: boolean; paused?: boolean }) {
  const root = useRef<HTMLDivElement>(null);
  const lane = useRef<HTMLDivElement>(null);
  const size = useElementSize(lane);
  const reduced = usePrefersReducedMotion();
  const live = useRef({ size, paused });
  live.current = { size, paused };

  useEffect(() => {
    if (reduced || !root.current) return;
    const driver = new TrainDriver(root.current);
    let last = performance.now();
    let id = requestAnimationFrame(function tick(now) {
      id = requestAnimationFrame(tick);
      // Högst omkring 60 steg per sekund, även på 120 Hz-skärmar.
      if (now - last < 12) return;
      // Kort steg efter en dold flik, så att tåget fortsätter där det var.
      const dt = Math.min(0.05, Math.max(0, now - last) / 1000);
      last = now;
      if (!live.current.paused) driver.frame(live.current.size.width, live.current.size.height, dt);
    });
    return () => {
      cancelAnimationFrame(id);
      driver.dispose();
    };
  }, [reduced]);

  return (
    <div ref={root} className={`train ${front ? 'is-front' : ''} ${paused ? 'is-paused' : ''}`} aria-hidden="true">
      <div className="train__track" />
      <div className="train__lane" ref={lane}>
        <div className="train__run">
          <Train />
        </div>
        {!reduced && <canvas className="train__smoke" />}
        {!reduced && <Visitors />}
      </div>
    </div>
  );
});
