import { memo } from 'react';

/** Figurer som hoppar upp på spåret. Alla tittar åt vänster, mot tåget. Höjden anges i tågets SVG-enheter. */
export const VISITORS = ['deer', 'squirrel', 'tomte'] as const;
export type Visitor = (typeof VISITORS)[number];

const INK = '#2a1a14';
const size = (w: number, h: number) => ({ viewBox: `0 0 ${w} ${h}`, style: { height: `${(h / 116) * 100}%`, aspectRatio: `${w} / ${h}` } });

function Deer() {
  return (
    <svg className="train__visitor" data-visitor="deer" {...size(84, 92)}>
      <path d="M32 58L30 91M39 62L38 91M62 60L64 91M69 57L72 91" stroke="#7d4a28" strokeWidth="4.5" strokeLinecap="round" />
      <path d="M26 50Q34 42 52 44Q72 42 76 52Q78 64 66 67Q48 70 36 67Q26 64 26 50Z" fill="#a9673a" />
      <path d="M36 64Q50 71 66 65Q54 62 36 64Z" fill="#e8cfae" />
      <circle cx="52" cy="50" r="1.7" fill="#e8cfae" />
      <circle cx="60" cy="53" r="1.7" fill="#e8cfae" />
      <circle cx="66" cy="48" r="1.7" fill="#e8cfae" />
      <path className="train__wag" d="M74 48q8-5 8 2q-2 5-7 4Z" fill="#f6ead8" />
      <path d="M26 56Q20 44 22 32L34 30Q36 44 42 50Z" fill="#a9673a" />
      <path d="M22 45q8 5 15 0" stroke="#c2262f" strokeWidth="4.5" fill="none" />
      <circle cx="27" cy="50" r="3" fill="#ffd76a" />
      <g className="train__look">
        <path d="M28 22Q26 12 20 8M25 15L17 15M33 21Q37 12 34 3M36 13L43 9" stroke="#6b4526" strokeWidth="2.6" strokeLinecap="round" fill="none" />
        <path d="M36 25Q47 18 48 24Q44 31 36 30Z" fill="#8f5630" />
        <path d="M37 22Q38 36 26 38Q14 41 11 36Q10 31 18 28Q22 18 30 18Q36 18 37 22Z" fill="#a9673a" />
        <path d="M11 35Q16 41 24 37Q18 33 12 33Z" fill="#e8cfae" />
        <circle cx="12" cy="33" r="2.8" fill={INK} />
        <circle cx="25" cy="27" r="2.2" fill={INK} />
        <circle cx="24.400" cy="26.200" r=".7" fill="#fff" />
      </g>
    </svg>
  );
}

function Squirrel() {
  return (
    <svg className="train__visitor" data-visitor="squirrel" {...size(58, 52)}>
      <path className="train__wag" d="M34 50Q58 50 55 28Q53 6 38 6Q30 7 32 14Q40 12 42 22Q43 34 30 42Z" fill="#b5532a" />
      <path d="M36 11Q48 14 48 30Q47 40 38 45" stroke="#d9824d" strokeWidth="4" strokeLinecap="round" fill="none" />
      <path d="M20 50Q16 30 26 28Q40 30 38 50Z" fill="#b5532a" />
      <path d="M20 49Q18 34 24 33Q29 38 27 50Z" fill="#f3dfc6" />
      <path d="M16 50h14q0-4-6-4t-8 4Z" fill="#8f3f1e" />
      <g className="train__look">
        <path d="M18 14L17 4L23 11ZM26 12L30 3L31 14Z" fill="#8f3f1e" />
        <path d="M33 22Q33 32 23 32Q12 33 10 27Q10 23 14 20Q16 11 24 11Q33 12 33 22Z" fill="#b5532a" />
        <path d="M11 28q6 5 12 1q-5-4-11-2Z" fill="#f3dfc6" />
        <circle cx="10.500" cy="25.500" r="1.700" fill={INK} />
        <circle cx="20" cy="20" r="2.200" fill={INK} />
        <circle cx="19.400" cy="19.200" r=".7" fill="#fff" />
      </g>
      <path d="M26 36Q19 35 16 38" stroke="#8f3f1e" strokeWidth="3.500" strokeLinecap="round" />
      <path d="M11 37q4-4 8 0q0 7-4 8q-4-1-4-8Z" fill="#c98d45" />
      <path d="M10 38q5-6 10 0Z" fill="#6b4526" />
    </svg>
  );
}

function TomteOnTrack() {
  return (
    <svg className="train__visitor" data-visitor="tomte" {...size(56, 78)}>
      <path d="M22 64V74M34 64V74" stroke="#3a2a24" strokeWidth="7" />
      <path d="M14 76q0-5 11-5v6H14ZM28 76q0-5 11-5v6H28Z" fill={INK} />
      <path d="M36 38Q54 40 50 60Q46 68 36 64Z" fill="#8a6238" />
      <path d="M40 40l6-6M41 41l8-3" stroke="#6b4526" strokeWidth="2.600" strokeLinecap="round" />
      <path d="M14 68Q13 38 28 38T42 68Z" fill="#b3202a" />
      <path d="M13.500 66H42.500" stroke="#fff" strokeWidth="4.500" strokeLinecap="round" />
      <path d="M15 56H41" stroke={INK} strokeWidth="3.500" />
      <rect x="22" y="53.500" width="6" height="5" fill="#d9ad4a" />
      <g className="train__look">
        <circle cx="26" cy="31" r="11" fill="#f0c3a0" />
        <path d="M14 31Q13 54 26 55Q40 53 38 30Q34 36 26 36Q18 36 14 31Z" fill="#fff" />
        <circle cx="21" cy="29" r="1.600" fill={INK} />
        <circle cx="29" cy="29" r="1.600" fill={INK} />
        <circle cx="23.500" cy="33" r="3" fill="#e08d77" />
        <path d="M14 26Q18 4 42 10Q50 13 46 20Q42 14 37 17L39 26Z" fill="#b3202a" />
        <path d="M14 25Q26 20 39 25" stroke="#fff" strokeWidth="5" strokeLinecap="round" fill="none" />
        <circle cx="46" cy="20" r="4" fill="#fff" />
      </g>
      {/* Vinkar åt lokföraren */}
      <g className="train__wave">
        <path d="M18 46L7 35" stroke="#b3202a" strokeWidth="6" strokeLinecap="round" />
        <circle cx="5.500" cy="33" r="4" fill="#2c7a3d" />
      </g>
    </svg>
  );
}

export const Visitors = memo(function Visitors() {
  return (
    <>
      <Deer />
      <Squirrel />
      <TomteOnTrack />
    </>
  );
});
