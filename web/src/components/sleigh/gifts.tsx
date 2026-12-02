/** Julklappar i klassiska julfärger. Papperen är SVG-mönster som definieras en gång i slädens SVG (GiftDefs). */
export type Paper = 'dots' | 'stripes' | 'candy' | 'gold' | 'plaid' | 'stars';
export interface Gift {
  paper: Paper;
  ribbon: string;
  w: number;
  h: number;
  /** Snöre åt båda hållen. Används inte på ljusa papper, så att inget paket liknar en flagga. */
  cross?: boolean;
}

const RED = '#b3202a';
const GREEN = '#1d6a3e';
const GOLD = '#e2b44f';
const CREAM = '#fff3d6';

export function GiftDefs() {
  return (
    <>
      <pattern id="gift-dots" width="5" height="5" patternUnits="userSpaceOnUse">
        <rect width="5" height="5" fill={RED} />
        <circle cx="2.500" cy="2.500" r=".9" fill={CREAM} />
      </pattern>
      <pattern id="gift-stripes" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(40)">
        <rect width="6" height="6" fill={GREEN} />
        <rect width="1.600" height="6" fill="#d23a3f" />
        <rect x="3.200" width=".6" height="6" fill={GOLD} />
      </pattern>
      <pattern id="gift-candy" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(-45)">
        <rect width="7" height="7" fill="#f7efe0" />
        <rect width="3" height="7" fill="#c2263a" />
      </pattern>
      <linearGradient id="gift-gold" x2="1" y2="1">
        <stop stopColor="#f6dc8c" />
        <stop offset=".55" stopColor="#d9a943" />
        <stop offset="1" stopColor="#b07f26" />
      </linearGradient>
      <pattern id="gift-plaid" width="8" height="8" patternUnits="userSpaceOnUse">
        <rect width="8" height="8" fill="#a51d2c" />
        <rect y="2.500" width="8" height="2.400" fill="#14522f" opacity=".75" />
        <rect x="2.500" width="2.400" height="8" fill="#14522f" opacity=".6" />
        <rect y="6.200" width="8" height=".5" fill={GOLD} opacity=".8" />
      </pattern>
      <pattern id="gift-stars" width="7" height="7" patternUnits="userSpaceOnUse">
        <rect width="7" height="7" fill="#17543a" />
        <path d="M3.500 1.400l.55 1.350 1.400.15-1.050.9.35 1.400-1.250-.75-1.250.75.35-1.400-1.050-.9 1.400-.15Z" fill={GOLD} />
      </pattern>
    </>
  );
}

const fill = (p: Paper) => (p === 'gold' ? 'url(#gift-gold)' : `url(#gift-${p})`);

/** Ett paket med mitten i (0, 0). */
export function Present({ gift }: { gift: Gift }) {
  const { w, h, ribbon, cross } = gift;
  return (
    <g>
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx="1.400" fill={fill(gift.paper)} />
      <rect x={-w / 2} y={-h / 2} width={w} height={h * 0.22} rx="1.400" fill="#fff" opacity=".14" />
      <rect x="-1.500" y={-h / 2} width="3" height={h} fill={ribbon} />
      {cross && <rect x={-w / 2} y="-1.500" width={w} height="3" fill={ribbon} />}
      {/* Rosett */}
      <path d={`M0 ${-h / 2}q-7-6-7-1.500t7 1.500q7-6 7-1.500t-7 1.500`} fill="none" stroke={ribbon} strokeWidth="2" strokeLinejoin="round" />
      <circle cy={-h / 2} r="1.700" fill={ribbon} />
    </g>
  );
}

/** Paketen som syns i säcken: [paket, x, y, vridning]. */
export const SACK_GIFTS: [Gift, number, number, number][] = [
  [{ paper: 'plaid', ribbon: GOLD, w: 17, h: 15, cross: true }, 24, 2, -18],
  [{ paper: 'gold', ribbon: '#b3202a', w: 19, h: 18, cross: true }, 41, -6, -6],
  [{ paper: 'stars', ribbon: '#e2474b', w: 15, h: 20 }, 58, -5, 10],
  [{ paper: 'candy', ribbon: GREEN, w: 13, h: 12 }, 71, 4, 22],
  [{ paper: 'dots', ribbon: GOLD, w: 14, h: 11, cross: true }, 33, 8, 8],
  [{ paper: 'stripes', ribbon: GOLD, w: 13, h: 13, cross: true }, 52, 7, -12],
];

/** Paket som kan ramla ur säcken. */
export const DROP_GIFTS: Gift[] = [
  { paper: 'dots', ribbon: GOLD, w: 14, h: 12, cross: true },
  { paper: 'stripes', ribbon: GOLD, w: 13, h: 13, cross: true },
  { paper: 'candy', ribbon: GREEN, w: 13, h: 12 },
  { paper: 'stars', ribbon: '#e2474b', w: 12, h: 14 },
];
