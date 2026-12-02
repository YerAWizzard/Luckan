import type { CSSProperties } from 'react';

/**
 * Egna vektorteckningar för Albert & Herberts jul, gjorda med hjälp av AI. Ett gult trähus i Haga med skrotgård,
 * däckstaplar och julbelysning, Skansen Kronan i bakgrunden. Figurerna är egna gubbar och avbildar inte
 * skådespelarna. SVG:erna står still; bara lampor, snö och ljuskäglor rör sig, i egna lager.
 */
const flakes = Array.from({ length: 30 }, (_, i) => ({
  left: `${(i * 61.8) % 100}%`,
  '--size': `${3 + (i % 4) * 2}px`,
  '--time': `${7 + (i % 6) * 1.7}s`,
  '--delay': `${-((i * 1.37) % 13)}s`,
}) as CSSProperties);

const BULB_COLORS = ['#ff4b3e', '#ffd84a', '#4be08a', '#4bb8ff', '#ff9a3c'];

/** Ett ljusband i en båge mellan två punkter. */
function Lights({ x1, y1, x2, y2, sag, n, r = 6 }: { x1: number; y1: number; x2: number; y2: number; sag: number; n: number; r?: number }) {
  const at = (t: number) => {
    const x = x1 + (x2 - x1) * t;
    const y = y1 + (y2 - y1) * t + sag * 4 * t * (1 - t);
    return [x, y];
  };
  const [mx, my] = [(x1 + x2) / 2, (y1 + y2) / 2 + sag * 2];
  return (
    <g>
      <path d={`M${x1} ${y1}Q${mx} ${my} ${x2} ${y2}`} stroke="#1d1a17" strokeWidth="2" fill="none" />
      {Array.from({ length: n }, (_, i) => {
        const [x, y] = at((i + 0.5) / n);
        return <circle key={i} className="ah-bulb" cx={x} cy={y + r * 0.6} r={r} fill={BULB_COLORS[i % BULB_COLORS.length]} style={{ '--delay': `${-(i * 0.37) % 2}s` } as CSSProperties} />;
      })}
    </g>
  );
}

/** Ett bildäck sett snett framifrån. */
const Tyre = ({ x, y, w = 110 }: { x: number; y: number; w?: number }) => (
  <g>
    <ellipse cx={x} cy={y} rx={w / 2} ry={w * 0.2} fill="#1b1b20" />
    <rect x={x - w / 2} y={y - w * 0.18} width={w} height={w * 0.18} fill="#26262d" />
    <ellipse cx={x} cy={y - w * 0.18} rx={w / 2} ry={w * 0.2} fill="#2f2f37" />
    <ellipse cx={x} cy={y - w * 0.18} rx={w * 0.26} ry={w * 0.1} fill="#121216" />
    <path d={`M${x - w * 0.42} ${y - w * 0.2}h${w * 0.08}M${x + w * 0.34} ${y - w * 0.2}h${w * 0.08}`} stroke="#4a4a55" strokeWidth="3" />
    <ellipse cx={x} cy={y - w * 0.27} rx={w * 0.4} ry={w * 0.06} fill="#f2f6ff" opacity=".9" />
  </g>
);

const Window = ({ x, y, star, candles }: { x: number; y: number; star?: boolean; candles?: boolean }) => (
  <g>
    <rect x={x - 6} y={y - 6} width="82" height="112" rx="3" fill="#f3ead7" />
    <rect x={x} y={y} width="70" height="100" className="ah-window" fill="#ffd27a" />
    <path d={`M${x + 35} ${y}v100M${x} ${y + 48}h70`} stroke="#f3ead7" strokeWidth="6" />
    {star && (
      <g transform={`translate(${x + 35} ${y + 26})`}>
        <path d="M0-18 5-5 18-5 8 3 12 17 0 9-12 17-8 3-18-5-5-5z" fill="#fff4c4" stroke="#d8932c" strokeWidth="2" />
      </g>
    )}
    {candles && (
      <g>
        <path d={`M${x + 8} ${y + 96}l27-20 27 20z`} fill="#6b3c1e" />
        {[0, 1, 2, 3, 4, 5, 6].map((i) => (
          <g key={i}>
            <rect x={x + 9 + i * 8} y={y + 96 - 18 + Math.abs(3 - i) * 4} width="3" height="12" fill="#fff" />
            <ellipse cx={x + 10.5 + i * 8} cy={y + 96 - 21 + Math.abs(3 - i) * 4} rx="2" ry="3.5" fill="#ffb02e" className="ah-flame" />
          </g>
        ))}
      </g>
    )}
    <path d={`M${x - 8} ${y - 8}h86`} stroke="#fff" strokeWidth="7" strokeLinecap="round" />
  </g>
);

function Skyline() {
  return (
    <g>
      {/* Skansen Kronan på sitt berg ovanför Haga. */}
      <path d="M0 470Q140 380 260 392T520 430L520 520H0z" fill="#25264a" />
      <g fill="#1c1d3b">
        <rect x="170" y="300" width="70" height="100" />
        <path d="M162 302h86l-8-16h-70z" />
        <rect x="160" y="284" width="90" height="8" />
        {[0, 1, 2, 3, 4].map((i) => (
          <rect key={i} x={162 + i * 18} y="272" width="10" height="14" />
        ))}
      </g>
      <path d="M190 268l6-14 9 10 9-10 6 14z" fill="#e8b13c" />
      <circle cx="205" cy="250" r="5" fill="#e8b13c" />
      <path d="M520 470h680v60H520z" fill="#262848" />
      <g fill="#20213f">
        <path d="M880 470v-90l40-30 40 30v90zM980 470v-60h70l20-26 20 26v60zM1110 470v-120l45-34 45 34v120z" />
      </g>
      <g fill="#ffc96b" opacity=".75">
        <rect x="900" y="400" width="10" height="14" />
        <rect x="1000" y="430" width="10" height="14" />
        <rect x="1135" y="380" width="10" height="14" />
        <rect x="1160" y="420" width="10" height="14" />
      </g>
    </g>
  );
}

function House() {
  return (
    <g>
      {/* Gult trähus med brädpanel och tegeltak. */}
      <path d="M390 300h430v360H390z" fill="#d9a441" />
      {Array.from({ length: 21 }, (_, i) => (
        <path key={i} d={`M${398 + i * 20.5} 300v360`} stroke="#b9842c" strokeWidth="2" />
      ))}
      <path d="M370 312L605 170 840 312z" fill="#7a2c22" />
      <path d="M370 312L605 170 840 312" stroke="#4d1913" strokeWidth="10" fill="none" />
      <path d="M396 300Q500 236 605 184Q710 236 814 300q-40-12-70-6-40-26-60-16-46-30-79-12-36-10-62 18-34-10-70 14-40-4-77 18z" fill="#f4f8ff" />
      <rect x="700" y="150" width="44" height="90" fill="#7a2c22" />
      <rect x="694" y="142" width="56" height="14" fill="#f4f8ff" />
      <g className="ah-smoke">
        <circle cx="722" cy="120" r="16" fill="#cfd4e6" opacity=".5" />
        <circle cx="736" cy="92" r="20" fill="#cfd4e6" opacity=".35" />
        <circle cx="728" cy="58" r="24" fill="#cfd4e6" opacity=".2" />
      </g>
      <circle cx="605" cy="252" r="26" fill="#f3ead7" />
      <circle cx="605" cy="252" r="20" className="ah-window" fill="#ffd27a" />
      <Window x={430} y={340} candles />
      <Window x={710} y={340} star />
      <Window x={430} y={500} />
      {/* Dörren med krans. */}
      <rect x="560" y="470" width="100" height="190" rx="6" fill="#3b5b3a" />
      <rect x="572" y="484" width="76" height="70" rx="4" fill="#2e4a2e" />
      <rect x="572" y="566" width="76" height="80" rx="4" fill="#2e4a2e" />
      <circle cx="610" cy="520" r="26" fill="none" stroke="#2f7d45" strokeWidth="12" />
      <circle cx="610" cy="520" r="26" fill="none" stroke="#1f5a30" strokeWidth="12" strokeDasharray="4 7" />
      <path d="M600 540l10 8 10-8-4 16h-12z" fill="#d6331f" />
      <circle cx="645" cy="590" r="4" fill="#e3b54b" />
      <path d="M548 470h124" stroke="#f3ead7" strokeWidth="10" />
      <rect x="700" y="500" width="100" height="50" rx="4" fill="#f3ead7" stroke="#6b3c1e" strokeWidth="3" />
      <text x="750" y="522" textAnchor="middle" fontSize="15" fontWeight="800" fill="#6b3c1e" fontFamily="Georgia, serif">
        SKROT &amp;
      </text>
      <text x="750" y="541" textAnchor="middle" fontSize="15" fontWeight="800" fill="#6b3c1e" fontFamily="Georgia, serif">
        BEGAGNAT
      </text>
      <Lights x1={380} y1={312} x2={605} y2={176} sag={8} n={13} />
      <Lights x1={605} y1={176} x2={830} y2={312} sag={8} n={13} />
      <Lights x1={392} y1={302} x2={818} y2={302} sag={14} n={20} />
    </g>
  );
}

function Yard() {
  return (
    <g>
      {/* Skrothögen: badkar, cykel, vedspis och däck, med en gran som växer ur däcken. */}
      <path d="M40 640q30-60 110-62 50-30 120-8 40 10 60 70z" fill="#5c4a3d" />
      <path d="M70 600h150q6 40-20 46H92q-26-6-22-46z" fill="#e9edf3" stroke="#8d98a8" strokeWidth="4" />
      <path d="M86 646l-8 16M204 646l8 16" stroke="#8d98a8" strokeWidth="6" strokeLinecap="round" />
      <g stroke="#7e8796" strokeWidth="5" fill="none">
        <circle cx="300" cy="606" r="34" />
        <circle cx="380" cy="612" r="34" />
        <path d="M300 606l36-34 44 40M336 572h-16M336 572l12 40" />
      </g>
      <rect x="230" y="530" width="64" height="56" rx="4" fill="#2c2b31" />
      <rect x="240" y="542" width="44" height="22" rx="3" fill="#ff8f3a" className="ah-window" />
      <path d="M248 530v-34h14v34" fill="#2c2b31" />
      <Tyre x={130} y={700} w={130} />
      <Tyre x={130} y={672} w={130} />
      <Tyre x={130} y={644} w={130} />
      {/* Granen. */}
      <path d="M130 360l-66 120h28l-46 86h168l-46-86h28z" fill="#1f6b3a" />
      <path d="M130 360l-66 120h28l-46 86h84z" fill="#185a30" />
      <path d="M126 352l4-14 4 14 14 1-11 8 4 14-11-8-11 8 4-14-11-8z" fill="#ffd84a" />
      <Lights x1={78} y1={470} x2={182} y2={440} sag={10} n={6} r={5} />
      <Lights x1={58} y1={540} x2={202} y2={520} sag={12} n={8} r={5} />
      {/* Däcken som står för dörren. */}
      <Tyre x={505} y={712} w={96} />
      <Tyre x={505} y={688} w={96} />
      <Tyre x={715} y={712} w={96} />
      <g transform="translate(680 600) rotate(-8)">
        <rect x="-6" y="0" width="8" height="70" fill="#6b3c1e" />
        <rect x="-70" y="-46" width="140" height="52" rx="4" fill="#f6e7c1" stroke="#6b3c1e" strokeWidth="3" />
        <text x="0" y="-24" textAnchor="middle" fontSize="15" fontWeight="800" fill="#b0281c" fontFamily="Georgia, serif">
          HJULEN STÅR
        </text>
        <text x="0" y="-6" textAnchor="middle" fontSize="15" fontWeight="800" fill="#b0281c" fontFamily="Georgia, serif">
          FÖR DÖRREN!
        </text>
      </g>
      {/* Gatlykta. */}
      <rect x="1000" y="400" width="10" height="300" fill="#24252c" />
      <path d="M985 400h40l-8-40h-24z" fill="#24252c" />
      <rect x="992" y="368" width="26" height="30" className="ah-window" fill="#ffd98c" />
      <circle cx="1005" cy="384" r="90" fill="url(#ah-glow)" />
      {/* Staket och en gammal kälke. */}
      <g stroke="#6b5a49" strokeWidth="8">
        {Array.from({ length: 8 }, (_, i) => (
          <path key={i} d={`M${860 + i * 40} 700v-90`} />
        ))}
        <path d="M850 630h330M850 670h330" />
      </g>
      <path d="M860 610h330" stroke="#f4f8ff" strokeWidth="8" strokeLinecap="round" />
    </g>
  );
}

function Ground() {
  return (
    <g>
      <path d="M0 650Q300 620 600 660T1200 650V800H0z" fill="#e8eef7" />
      <path d="M0 700Q400 680 700 720T1200 705V800H0z" fill="#d3ddee" />
      <path d="M560 660h100l40 140H520z" fill="#c8d2e4" opacity=".6" />
    </g>
  );
}

function SkyDefs() {
  return (
    <defs>
      <linearGradient id="ah-sky" x2="0" y2="1">
        <stop stopColor="#0d1433" />
        <stop offset=".55" stopColor="#2b3a73" />
        <stop offset="1" stopColor="#9a5e78" />
      </linearGradient>
      <radialGradient id="ah-glow">
        <stop stopColor="#ffd98c" stopOpacity=".55" />
        <stop offset="1" stopColor="#ffd98c" stopOpacity="0" />
      </radialGradient>
    </defs>
  );
}

const STARS = Array.from({ length: 34 }, (_, i) => [(i * 137.5) % 1200, (i * 53.3) % 260, 1 + (i % 3) * 0.7]);

/** Albert och Herberts gård i Haga en vinterkväll. */
function Haga() {
  return (
    <svg className="ah-art" viewBox="0 0 1200 800" preserveAspectRatio="xMidYMax slice">
      <SkyDefs />
      <rect width="1200" height="800" fill="url(#ah-sky)" />
      {STARS.map(([x, y, r], i) => (
        <circle key={i} cx={x} cy={y} r={r} fill="#fff" opacity=".7" />
      ))}
      <circle cx="1040" cy="110" r="44" fill="#fff6dc" />
      <circle cx="1058" cy="98" r="40" fill="#2b3a73" opacity=".18" />
      <Skyline />
      <Ground />
      <House />
      <Yard />
    </svg>
  );
}

/** Frågesporten i tomteverkstaden: brasa, arbetsbänk med leksaker, julgran och snö utanför fönstret (illustration, docs/IMAGE-CREDITS.md). */
function Workshop() {
  return (
    <>
      <div className="ah-workshop" />
      <span className="ah-workshop__fire" />
    </>
  );
}

export function AlbertScene({ scene }: { scene: 'haga' | 'studio' }) {
  return (
    <div className={`scene ah-scene ah-scene--${scene}`} aria-hidden="true">
      {scene === 'haga' ? <Haga /> : <Workshop />}
      <div className="ah-shade" />
      {flakes.map((s, i) => (
        <span key={i} className="scene__flake" style={s} />
      ))}
    </div>
  );
}

/** Albert: keps, stubb, rödnäsa, kofta och halsduk. */
export function AlbertFigure() {
  return (
    <svg className="ah-figure ah-figure--albert" viewBox="0 0 170 250" aria-hidden="true">
      <path d="M52 208h28v34H46zM92 208h28l6 34H92z" fill="#3a3530" />
      <path d="M40 244h44v-8H44zM88 244h44l-4-8H92z" fill="#1d1a17" />
      <path d="M34 128q50-26 102 0l10 86H24z" fill="#7a5131" />
      <path d="M70 116h32l-4 96H74z" fill="#d9d2c2" />
      <path d="M70 116h32l-4 96H74z" fill="url(#ah-check)" />
      <defs>
        <pattern id="ah-check" width="10" height="10" patternUnits="userSpaceOnUse">
          <path d="M0 5h10M5 0v10" stroke="#7a8fb0" strokeWidth="2" opacity=".6" />
        </pattern>
      </defs>
      <path d="M34 128q-22 30-16 70" stroke="#7a5131" strokeWidth="20" strokeLinecap="round" fill="none" />
      <g className="ah-arm">
        <path d="M136 128q26 14 22 52" stroke="#7a5131" strokeWidth="20" strokeLinecap="round" fill="none" />
        <circle cx="158" cy="184" r="10" fill="#f1c3a0" />
      </g>
      <circle cx="18" cy="200" r="10" fill="#f1c3a0" />
      <circle cx="70" cy="150" r="4" fill="#3d2814" />
      <circle cx="70" cy="172" r="4" fill="#3d2814" />
      <circle cx="70" cy="194" r="4" fill="#3d2814" />
      <path d="M54 112q32 18 64 0l4 16q-36 20-72 0z" fill="#c8331f" />
      <path d="M104 122l8 46-12 2-6-40z" fill="#c8331f" />
      <path d="M104 150h10M106 160h10" stroke="#f3e3c3" strokeWidth="3" />
      <ellipse cx="86" cy="76" rx="38" ry="42" fill="#f1c3a0" />
      <ellipse cx="48" cy="80" rx="7" ry="11" fill="#e8ad87" />
      <ellipse cx="124" cy="80" rx="7" ry="11" fill="#e8ad87" />
      <path d="M56 92q30 34 60 0q0 26-30 28t-30-28" fill="#b9b2a8" opacity=".55" />
      <g fill="#7d766d" opacity=".6">
        {[60, 70, 80, 92, 102, 112, 66, 76, 96, 106].map((x, i) => (
          <circle key={i} cx={x} cy={i < 6 ? 104 + (i % 2) * 4 : 112} r="1.6" />
        ))}
      </g>
      <path d="M64 64q8-6 16 0M94 64q8-6 16 0" stroke="#d7d2ca" strokeWidth="6" strokeLinecap="round" fill="none" />
      <circle cx="72" cy="74" r="4" fill="#2a1f17" />
      <circle cx="102" cy="74" r="4" fill="#2a1f17" />
      <ellipse cx="87" cy="88" rx="10" ry="9" fill="#e07e6a" />
      <g className="ah-mouth">
        <path d="M74 102q13 9 26 0q-13 5-26 0z" fill="#7a2a20" />
      </g>
      <path d="M44 52q42-34 86 0l2 6H42z" fill="#6d6459" />
      <path d="M40 56q54-6 108 6q-6 10-26 8-40-6-82-4z" fill="#5a5249" />
      <path d="M52 44q34-14 70 0" stroke="#857b6e" strokeWidth="3" fill="none" />
    </svg>
  );
}

/** Herbert: lång och gänglig, toppluva, randig halsduk och en kopp glögg. */
export function HerbertFigure() {
  return (
    <svg className="ah-figure ah-figure--herbert" viewBox="0 0 140 270" aria-hidden="true">
      <path d="M48 196h16l-2 58H46zM78 196h16l2 58H80z" fill="#2c3550" />
      <path d="M38 258h28v-8H42zM76 258h28l-4-8H78z" fill="#1d1a17" />
      <path d="M36 118q34-16 68 0l6 86H30z" fill="#2f4f7a" />
      <path d="M70 120v84" stroke="#223a5c" strokeWidth="3" />
      <circle cx="78" cy="140" r="3" fill="#c9b27a" />
      <circle cx="78" cy="160" r="3" fill="#c9b27a" />
      <circle cx="78" cy="180" r="3" fill="#c9b27a" />
      <path d="M36 122q-14 34-6 74" stroke="#2f4f7a" strokeWidth="16" strokeLinecap="round" fill="none" />
      <path d="M104 122q20 24 4 52" stroke="#2f4f7a" strokeWidth="16" strokeLinecap="round" fill="none" />
      <circle cx="30" cy="200" r="8" fill="#f3cdb0" />
      <g transform="translate(96 166)">
        <rect x="0" y="0" width="22" height="24" rx="4" fill="#f6f1e6" stroke="#b8341f" strokeWidth="3" />
        <path d="M22 6q10 2 0 12" stroke="#b8341f" strokeWidth="3" fill="none" />
        <g className="ah-steam">
          <path d="M6-4q-4-6 0-12M14-4q-4-6 0-12" stroke="#fff" strokeWidth="2" opacity=".7" fill="none" />
        </g>
        <circle cx="10" cy="26" r="8" fill="#f3cdb0" />
      </g>
      <path d="M44 106q26 16 52 0l4 16q-30 16-60 0z" fill="#e7e1d2" />
      <path d="M44 106q26 16 52 0l4 16q-30 16-60 0z" fill="url(#ah-stripe)" />
      <path d="M50 120l-6 56 12 2 6-50z" fill="#e7e1d2" />
      <path d="M50 120l-6 56 12 2 6-50z" fill="url(#ah-stripe)" />
      <defs>
        <pattern id="ah-stripe" width="12" height="12" patternUnits="userSpaceOnUse">
          <rect width="12" height="6" fill="#2f8f5b" />
        </pattern>
      </defs>
      <ellipse cx="70" cy="70" rx="30" ry="36" fill="#f3cdb0" />
      <ellipse cx="40" cy="74" rx="6" ry="9" fill="#e9b996" />
      <ellipse cx="100" cy="74" rx="6" ry="9" fill="#e9b996" />
      <path d="M44 56q6 10 16 6M96 56q-6 10-16 6" stroke="#6b4426" strokeWidth="8" strokeLinecap="round" fill="none" />
      <circle cx="58" cy="70" r="4" fill="#2a1f17" />
      <circle cx="82" cy="70" r="4" fill="#2a1f17" />
      <path d="M68 76q-4 10 4 10" stroke="#d99a7b" strokeWidth="3" fill="none" />
      <path d="M56 92q14 12 28 0" stroke="#7a2a20" strokeWidth="4" strokeLinecap="round" fill="none" />
      <circle cx="50" cy="86" r="6" fill="#f0a08a" opacity=".5" />
      <circle cx="90" cy="86" r="6" fill="#f0a08a" opacity=".5" />
      <path d="M38 52q32-58 64 0z" fill="#c8331f" />
      <path d="M36 50h68v12H36z" fill="#f3e3c3" />
      <path d="M36 50h68v12H36z" fill="url(#ah-knit)" />
      <defs>
        <pattern id="ah-knit" width="8" height="12" patternUnits="userSpaceOnUse">
          <path d="M0 0l4 6 4-6" stroke="#d6c6a0" strokeWidth="2" fill="none" />
        </pattern>
      </defs>
      <circle cx="74" cy="6" r="10" fill="#f3e3c3" />
    </svg>
  );
}

/** Figurerna ovanför rutan. Den som talar är tydligast. */
export function Duo({ speaker, small }: { speaker?: string; small?: boolean }) {
  const who = (speaker ?? '').toLocaleLowerCase('sv-SE');
  const dim = (name: string) => (who && !who.includes(name) ? 'is-quiet' : '');
  return (
    <div className={`ah-duo ${small ? 'ah-duo--small' : ''}`} aria-hidden="true">
      <span className={`ah-duo__one ah-duo__one--albert ${dim('albert')}`}>
        <AlbertFigure />
      </span>
      <span className={`ah-duo__one ah-duo__one--herbert ${dim('herbert')}`}>
        <HerbertFigure />
      </span>
    </div>
  );
}
