import type { CSSProperties } from 'react';

/**
 * Egna vektorteckningar. Slottet är tecknat med Hjularöds slott som förebild: rött tegel, ett högt runt torn
 * med ärgat kopparband och spetsigt skiffertak. SVG:erna är stillastående; bara lagren ovanpå rörs.
 */
const flakes = Array.from({ length: 22 }, (_, i) => ({
  left: `${(i * 61.8) % 100}%`,
  '--size': `${3 + (i % 4) * 2}px`,
  '--time': `${8 + (i % 6) * 1.8}s`,
  '--delay': `${-((i * 1.37) % 14)}s`,
}) as CSSProperties);

const CANDLES: Record<'castle' | 'corridor' | 'cellar', [number, number][]> = {
  castle: [],
  corridor: [[2.5, 40], [97.5, 40]],
  cellar: [[9, 46], [91, 46]],
};

export function CastleScene({ scene }: { scene: 'castle' | 'corridor' | 'cellar' }) {
  return (
    <div className={`scene gh-scene gh-scene--${scene}`} aria-hidden="true">
      {scene === 'castle' ? <Castle /> : scene === 'corridor' ? <Corridor /> : <Cellar />}
      {CANDLES[scene].map(([x, y], i) => (
        <span key={i} className="gh-candle" style={{ left: `${x}%`, top: `${y}%`, '--delay': `${-i * 0.7}s` } as CSSProperties} />
      ))}
      <div className="gh-fog" />
      <div className="gh-fog gh-fog--b" />
      <div className="gh-shade" />
      {scene === 'castle' && flakes.map((s, i) => <span key={i} className="scene__flake" style={s} />)}
    </div>
  );
}

const Window = ({ x, y, lit = true }: { x: number; y: number; lit?: boolean }) => (
  <path d={`M${x} ${y + 26}v-18a7 9 0 0 1 14 0v18z`} fill={lit ? '#ffc45e' : '#1b1526'} stroke="#2a0f14" strokeWidth="2" />
);

/** Krenelering längs en kant. */
const merlons = (x: number, y: number, n: number, w: number) => Array.from({ length: n }, (_, i) => <rect key={i} x={x + i * w * 2} y={y} width={w} height={w} />);

function Castle() {
  return (
    <svg className="gh-art" viewBox="0 -30 1200 900" preserveAspectRatio="xMidYMin slice">
      <defs>
        <linearGradient id="gh-sky" x2="0" y2="1">
          <stop stopColor="#090d28" />
          <stop offset=".55" stopColor="#233163" />
          <stop offset="1" stopColor="#59517f" />
        </linearGradient>
        <linearGradient id="gh-brick">
          <stop stopColor="#7c2f25" />
          <stop offset=".45" stopColor="#8f3a2a" />
          <stop offset="1" stopColor="#3d151b" />
        </linearGradient>
        <linearGradient id="gh-slate">
          <stop stopColor="#454a68" />
          <stop offset="1" stopColor="#171a33" />
        </linearGradient>
        <radialGradient id="gh-moon">
          <stop stopColor="#fff8dc" />
          <stop offset=".24" stopColor="#f8ebbc" />
          <stop offset=".26" stopColor="#f8ebbc" stopOpacity=".35" />
          <stop offset="1" stopColor="#f8ebbc" stopOpacity="0" />
        </radialGradient>
        <pattern id="gh-tegel" width="20" height="12" patternUnits="userSpaceOnUse">
          <path d="M0 0h20M0 6h20M5 0v6M15 6v6" stroke="#000" strokeOpacity=".2" fill="none" />
        </pattern>
      </defs>
      <rect width="1200" height="900" fill="url(#gh-sky)" />
      <circle cx="335" cy="190" r="210" fill="url(#gh-moon)" />
      {Array.from({ length: 46 }, (_, i) => (
        <circle key={i} cx={(i * 263) % 1200} cy={(i * 97) % 420} r={1 + (i % 3) * 0.6} fill="#fff" opacity={0.3 + (i % 5) * 0.12} />
      ))}
      <path d="M0 640q160-90 330-40t320-20 550 10v310H0z" fill="#1a2148" />
      {[40, 110, 170, 985, 1050, 1120, 1180].map((x, i) => (
        <path key={x} d={`M${x} ${520 - (i % 3) * 40}l-52 170h22l-34 90h128l-34-90h22z`} fill="#10162f" />
      ))}
      {/* Huvudbyggnaden */}
      <g>
        <path d="M400 470h330v250H400z" fill="url(#gh-brick)" />
        <path d="M382 474l60-104h250l56 104z" fill="url(#gh-slate)" />
        <path d="M400 720V440h14v-22h14v-22h14v-22h14v-22h28v22h14v22h14v22h14v22h14v280z" fill="#7a2c23" />
        <path d="M400 720V440h14v-22h14v-22h14v-22h14v-22h28v22h14v22h14v22h14v22h14v280zM540 470h190v250H540z" fill="url(#gh-tegel)" />
        <path d="M690 720V300h40v420z" fill="#6b271f" />
        <path d="M684 292h52v14h-52z" fill="#47161a" />
        <path d="M590 372v-60h34v60z" fill="#6b271f" />
      </g>
      {/* Det stora tornet */}
      <g>
        <path d="M618 720V250h160v470z" fill="url(#gh-brick)" />
        <path d="M618 720V250h160v470z" fill="url(#gh-tegel)" />
        <path d="M604 246h188l-12 26H616z" fill="#5e9184" />
        <path d="M604 246h188v-34H604z" fill="#7a2c23" />
        <g fill="#7a2c23">{merlons(604, 198, 7, 14.4)}</g>
        <path d="M626 212v-40h144v40z" fill="url(#gh-brick)" />
        <path d="M620 160h156v14H620z" fill="#5e9184" />
        <path d="M612 164L698 10l86 154z" fill="url(#gh-slate)" />
        <path d="M698 10l-40 154h-46z" fill="#fff" opacity=".07" />
        <path d="M698 10v-36" stroke="#d9b86a" strokeWidth="4" />
        <path d="M699-26l30 8-30 9z" fill="#b3261e" />
      </g>
      {/* Det lilla tornet */}
      <g>
        <path d="M762 720V440h120v280z" fill="url(#gh-brick)" />
        <path d="M762 720V440h120v280z" fill="url(#gh-tegel)" />
        <path d="M750 428h144v16H750z" fill="#5e9184" />
        <path d="M748 430l74-118 74 118z" fill="url(#gh-slate)" />
        <path d="M882 720V540h110v180z" fill="#54191c" />
        <g fill="#54191c">{merlons(882, 528, 5, 12)}</g>
      </g>
      {[[450, 420], [474, 420], [430, 500], [482, 500], [560, 500], [588, 500], [430, 580], [482, 580], [560, 580]].map(([x, y], i) => (
        <Window key={i} x={x} y={y} lit={i % 4 !== 2} />
      ))}
      {[[650, 300], [690, 360], [730, 430], [680, 500], [640, 176], [691, 176], [742, 176], [790, 480], [840, 480], [815, 560], [910, 590], [950, 590]].map(([x, y], i) => (
        <Window key={i} x={x} y={y} lit={i % 3 !== 1} />
      ))}
      <path d="M556 720v-62a30 34 0 0 1 60 0v62z" fill="#1c0b0d" stroke="#c98d4b" strokeWidth="6" />
      <path d="M586 626v94" stroke="#5d3316" strokeWidth="3" />
      {/* Snö på taken */}
      <path d="M382 474l60-104h20l-52 104zM612 164L698 10l8 14-70 140zM748 430l74-118 7 11-62 107z" fill="#e8f0ff" opacity=".55" />
      <path d="M0 735q200-70 420-28t420-6 360 10v189H0z" fill="#b9c7ea" />
      <path d="M0 780q300-70 560-24t640-20v164H0z" fill="#dbe5fb" />
      <path d="M570 716q-30 70-120 110T300 900h310q-10-60 20-110t-18-74z" fill="#9fb0da" opacity=".75" />
    </svg>
  );
}

function Corridor() {
  return (
    <svg className="gh-art" viewBox="0 0 1200 900" preserveAspectRatio="xMidYMid slice">
      <defs>
        <linearGradient id="gh-wall">
          <stop stopColor="#2c1420" />
          <stop offset="1" stopColor="#120a18" />
        </linearGradient>
        <linearGradient id="gh-floor" x2="0" y2="1">
          <stop stopColor="#140b14" />
          <stop offset="1" stopColor="#3a1c17" />
        </linearGradient>
      </defs>
      <rect width="1200" height="900" fill="#0d0813" />
      <path d="M0 0l470 250v330L0 900z" fill="url(#gh-wall)" />
      <path d="M1200 0L730 250v330l470 320z" fill="url(#gh-wall)" />
      <path d="M0 900l470-320h260l470 320z" fill="url(#gh-floor)" />
      <path d="M390 900l132-320h156l132 320z" fill="#6c121c" />
      <path d="M420 900l110-320M780 900L670 580" stroke="#d6a425" strokeWidth="4" opacity=".5" />
      <path d="M0 0h1200L730 250H470z" fill="#17101c" />
      {[0, 1, 2].map((i) => (
        <path key={i} d={`M${60 + i * 150} ${40 + i * 78}q${540 - i * 150} -${130 - i * 30} ${1080 - i * 300} 0`} stroke="#3b2230" strokeWidth={20 - i * 5} fill="none" />
      ))}
      {/* Fönstret längst bort, med månsken */}
      <path d="M530 560V390a70 80 0 0 1 140 0v170z" fill="#34508f" />
      <circle cx="622" cy="385" r="22" fill="#fff3c8" />
      <path d="M600 560V312M530 420h140M530 490h140" stroke="#170d16" strokeWidth="8" />
      <path d="M530 560l-120 340h380L670 560z" fill="#7aa0ff" opacity=".07" />
      {/* Porträtt */}
      {[[60, 200, 1], [250, 290, 0.66]].map(([x, y, s], i) => (
        <g key={i}>
          <Portrait x={x} y={y} s={s} wig={i === 0} skew={14} />
          <Portrait x={1200 - x - 150 * s} y={y} s={s} wig={i !== 0} skew={-14} />
        </g>
      ))}
      {/* Rustningar */}
      <Armor x={395} />
      <Armor x={735} />
    </svg>
  );
}

function Portrait({ x, y, s, wig, skew }: { x: number; y: number; s: number; wig: boolean; skew: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s}) skewY(${skew})`}>
      <rect width="150" height="200" fill="#8a6420" />
      <rect x="8" y="8" width="134" height="184" fill="#d6a425" />
      <rect x="16" y="16" width="118" height="168" fill="#2d3626" />
      <path d="M25 184q0-54 50-54t50 54z" fill={wig ? '#4b1a35' : '#1e3555'} />
      <ellipse cx="75" cy="92" rx="28" ry="35" fill="#e2b899" />
      <path d={wig ? 'M42 112q-14-74 33-74t33 74q-4-48-33-48t-33 48z' : 'M47 82q2-34 28-34t28 34l-10-14H57z'} fill={wig ? '#eee6da' : '#4a2c1c'} />
      <circle cx="65" cy="90" r="4" fill="#fff" />
      <circle cx="87" cy="90" r="4" fill="#fff" />
      <circle cx={skew > 0 ? 67 : 63} cy="90" r="2.4" />
      <circle cx={skew > 0 ? 89 : 85} cy="90" r="2.4" />
      <path d={wig ? 'M66 112q10 6 20-1' : 'M62 106q13-8 26 0'} stroke="#59281e" strokeWidth="4" fill="none" />
    </g>
  );
}

function Armor({ x }: { x: number }) {
  return (
    <g transform={`translate(${x} 440)`} fill="#4c5366" stroke="#20232f" strokeWidth="2">
      <path d="M22 4h26l6 30H16z" />
      <path d="M20 18h30" stroke="#0b0c12" strokeWidth="5" />
      <path d="M35 4q-4-20 10-22-2 10 2 22z" fill="#b3261e" />
      <path d="M8 38h54l-6 60H14z" fill="#596075" />
      <path d="M16 98h16v70H14zM38 98h16l2 70H38z" />
      <path d="M8 42l-8 54h12zM62 42l8 54H58z" />
    </g>
  );
}

function Cellar() {
  return (
    <svg className="gh-art" viewBox="0 0 1200 900" preserveAspectRatio="xMidYMid slice">
      <defs>
        <radialGradient id="gh-cellar" cy=".62" r=".7">
          <stop stopColor="#5a3524" />
          <stop offset=".6" stopColor="#24141a" />
          <stop offset="1" stopColor="#0a070e" />
        </radialGradient>
        <pattern id="gh-stone" width="160" height="90" patternUnits="userSpaceOnUse">
          <path d="M0 2h160M0 47h160M36 2v45M118 47v43M122 2v45M30 47v43" stroke="#000" strokeOpacity=".45" strokeWidth="5" fill="none" />
          <path d="M0 6h160M0 51h160" stroke="#fff" strokeOpacity=".04" strokeWidth="3" fill="none" />
        </pattern>
      </defs>
      <rect width="1200" height="900" fill="url(#gh-cellar)" />
      <rect width="1200" height="900" fill="url(#gh-stone)" />
      <path d="M0 0h1200v900h-150V420Q1050 110 600 110T150 420v480H0z" fill="#0b0810" opacity=".82" />
      <path d="M150 900V420Q150 110 600 110t450 310v480" fill="none" stroke="#4a3230" strokeWidth="26" />
      <path d="M0 780h1200v120H0z" fill="#150c0e" />
      {/* Väv i hörnet */}
      <g stroke="#e8e2ff" strokeOpacity=".3" strokeWidth="2" fill="none">
        <path d="M0 0l230 120M0 0l130 210M0 0l205 190M0 0h260M0 0v250M90 0q-10 50 10 60t-28 46T0 90M170 0q-14 70 10 94t-48 78T0 170" />
      </g>
      <g fill="#3a2016" stroke="#180c08" strokeWidth="4">
        <path d="M205 640q50-16 100 0 18 70 0 140-50 16-100 0-18-70 0-140z" />
        <path d="M895 640q50-16 100 0 18 70 0 140-50 16-100 0-18-70 0-140z" />
      </g>
      <path d="M198 672h114M198 748h114M888 672h114M888 748h114" stroke="#7a6a50" strokeWidth="8" />
    </svg>
  );
}

/** Jean: lång, smal och förnäm, med peruk och krås. */
export function JeanFigure() {
  return (
    <svg className="gh-ghost" viewBox="0 0 160 250" aria-hidden="true">
      <path d="M38 96Q44 60 80 60t42 36l10 120q-10 26-22 8t-20 12-20-10-20 10-12-26z" fill="#e9f1ff" />
      <path d="M56 100l-10 110q18 14 34 4V98zM104 100l10 110q-18 14-34 4V98z" fill="#7d8fcf" opacity=".75" />
      <path d="M80 108v86" stroke="#dfbf62" strokeWidth="4" strokeDasharray="2 14" strokeLinecap="round" />
      <path d="M64 88q16 14 32 0l8 22-14-4-10 14-10-14-14 4z" fill="#fff" />
      <path d="M40 120Q14 130 20 160q20 4 26-12zM120 120q32-4 30-34-14-4-18 10z" fill="#a9b8e8" />
      <ellipse cx="80" cy="56" rx="25" ry="32" fill="#f2f6ff" />
      <path d="M54 66q-14 26-4 30 10-2 10-24M106 66q14 26 4 30-10-2-10-24" fill="#fff" />
      <path d="M52 54Q46 10 80 10t28 44q-6-24-28-24T52 54z" fill="#fff" stroke="#c9d5f2" strokeWidth="2" />
      <circle cx="50" cy="76" r="8" fill="#fff" stroke="#c9d5f2" strokeWidth="2" />
      <circle cx="110" cy="76" r="8" fill="#fff" stroke="#c9d5f2" strokeWidth="2" />
      <ellipse cx="70" cy="52" rx="4" ry="6" fill="#20284f" />
      <ellipse cx="92" cy="52" rx="4" ry="6" fill="#20284f" />
      <path d="M62 41l14-4M98 39l-12-3" stroke="#20284f" strokeWidth="3" strokeLinecap="round" />
      <path d="M80 56l5 11-7 1" stroke="#9fadd8" strokeWidth="2.5" fill="none" />
      <path d="M71 75q10 8 20-2" stroke="#20284f" strokeWidth="3" fill="none" strokeLinecap="round" />
    </svg>
  );
}

/** Staffan: kort, rund och skrajsen, med tofs och för stora skor att fylla. */
export function StaffanFigure() {
  return (
    <svg className="gh-ghost" viewBox="0 0 190 220" aria-hidden="true">
      <path d="M26 110q4-58 70-58t70 58l8 78q-12 24-26 6t-26 12-26-10-26 10-24-12-28-6z" fill="#e4fff3" />
      <path d="M44 118q48 22 104 0l8 66q-60 20-120 0z" fill="#6aa98e" opacity=".75" />
      <path d="M44 150q52 18 110 0" stroke="#5d3d1e" strokeWidth="9" fill="none" />
      <rect x="86" y="148" width="20" height="18" rx="3" fill="none" stroke="#dfbf62" strokeWidth="5" />
      <path d="M30 126Q4 118 6 96q20-4 30 16zM162 126q28-8 24-30-18-4-28 16z" fill="#b8ecd6" />
      <circle cx="96" cy="72" r="44" fill="#f2fff9" />
      <path d="M50 62Q56 16 96 18t46 44q-18-20-46-20T50 62z" fill="#8a6b3f" />
      <path d="M96 18q-6-16 10-16-2 8 6 16z" fill="#8a6b3f" />
      <circle cx="80" cy="72" r="11" fill="#fff" stroke="#b9dccb" />
      <circle cx="114" cy="72" r="11" fill="#fff" stroke="#b9dccb" />
      <circle cx="83" cy="74" r="5" fill="#17392c" />
      <circle cx="111" cy="74" r="5" fill="#17392c" />
      <circle cx="97" cy="86" r="7" fill="#ffc9b8" />
      <ellipse cx="97" cy="103" rx="10" ry="7" fill="#17392c" />
      <circle cx="64" cy="92" r="8" fill="#ffb7a8" opacity=".5" />
      <circle cx="130" cy="92" r="8" fill="#ffb7a8" opacity=".5" />
    </svg>
  );
}

/** Sprak: hembyggd robot av plåt, lampor och goda avsikter. */
export function SprakFigure() {
  return (
    <svg className="gh-ghost" viewBox="0 0 150 210" aria-hidden="true">
      <path d="M75 34V8" stroke="#98a2b3" strokeWidth="4" />
      <circle cx="75" cy="8" r="7" fill="#ff5c4d" />
      <rect x="32" y="32" width="86" height="58" rx="12" fill="#b9c3d2" stroke="#56606f" strokeWidth="4" />
      <circle cx="57" cy="58" r="13" fill="#0e2a35" />
      <circle cx="93" cy="58" r="13" fill="#0e2a35" />
      <circle cx="57" cy="58" r="7" fill="#7bf0ff" />
      <circle cx="93" cy="58" r="7" fill="#7bf0ff" />
      <path d="M56 79h38" stroke="#56606f" strokeWidth="5" strokeDasharray="4 4" />
      <rect x="22" y="96" width="106" height="78" rx="10" fill="#98a5b8" stroke="#56606f" strokeWidth="4" />
      <rect x="36" y="108" width="44" height="28" rx="4" fill="#12303a" />
      <path d="M39 124l8-6 6 10 8-14 6 12 10-4" stroke="#7cf5a0" strokeWidth="2.5" fill="none" />
      <circle cx="98" cy="114" r="6" fill="#ffd24a" />
      <circle cx="114" cy="114" r="6" fill="#ff5c4d" />
      <circle cx="98" cy="132" r="6" fill="#6ee08a" />
      <path d="M36 150h78M36 160h78" stroke="#56606f" strokeWidth="3" />
      <path d="M22 110Q0 118 8 148M128 110q22 4 16-26" stroke="#98a5b8" strokeWidth="11" fill="none" strokeLinecap="round" />
      <circle cx="46" cy="188" r="14" fill="#39414e" stroke="#b9c3d2" strokeWidth="4" />
      <circle cx="104" cy="188" r="14" fill="#39414e" stroke="#b9c3d2" strokeWidth="4" />
    </svg>
  );
}
