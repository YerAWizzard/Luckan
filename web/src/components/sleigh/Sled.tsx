import { Present, SACK_GIFTS } from './gifts';

const GOLD = '#d9ad4a';
const GOLD_DARK = '#a8792a';
const INK = '#2a1a14';
const SKIN = '#f2c6a2';
const BEARD = '#fbfbf8';
const BEARD_SHADE = '#dfe3ea';

/** Gradienter för släden och tomten. Läggs i slädens <defs>. */
export function SledDefs() {
  return (
    <>
      <linearGradient id="sleigh-red" x2="0" y2="1">
        <stop stopColor="#d02f43" />
        <stop offset=".55" stopColor="#9c1a2e" />
        <stop offset="1" stopColor="#5a0d1c" />
      </linearGradient>
      <linearGradient id="sleigh-gold" x2="0" y2="1">
        <stop stopColor="#f7dc8a" />
        <stop offset="1" stopColor="#b8862f" />
      </linearGradient>
      <linearGradient id="sleigh-coat" x2="1" y2="1">
        <stop stopColor="#dd3445" />
        <stop offset="1" stopColor="#8f1426" />
      </linearGradient>
      <linearGradient id="sleigh-sack" x2="1" y2="1">
        <stop stopColor="#a77446" />
        <stop offset="1" stopColor="#5d3a20" />
      </linearGradient>
    </>
  );
}

/** Stor, välfylld säck (1,5 gånger) med julklappar som sticker upp bakom tomten. */
function Sack() {
  return (
    <g transform="translate(40 62) scale(1.5) translate(-40 -62)">
      <ellipse cx="47" cy="11" rx="29" ry="6.500" fill="#3b2414" />
      {SACK_GIFTS.map(([gift, x, y, r]) => (
        <g key={`${x}-${y}`} transform={`translate(${x} ${y}) rotate(${r})`}>
          <Present gift={gift} />
        </g>
      ))}
      <path d="M8 62Q0 38 12 20Q16 13 22 12Q47 20 74 12Q82 14 86 22Q96 42 88 62Z" fill="url(#sleigh-sack)" />
      <path d="M22 26Q18 42 24 58M40 24Q38 42 42 60M66 24Q72 42 68 60" stroke="#4b2f1f" strokeWidth="1.400" strokeLinecap="round" opacity=".55" fill="none" />
      <path d="M14 22Q12 30 13 36" stroke="#c9956a" strokeWidth="2" strokeLinecap="round" opacity=".6" fill="none" />
      {/* Guldsnöre med tofs */}
      <path d="M18 17Q47 27 78 16" stroke={GOLD} strokeWidth="2.400" fill="none" />
      <path d="M76 17q3 6 1 12M76 17q6 4 8 10" stroke={GOLD} strokeWidth="1.600" strokeLinecap="round" fill="none" />
      <circle cx="76" cy="17" r="2.200" fill={GOLD} />
    </g>
  );
}

/** Tomten sitter lite bakåtlutad med tömmarna i handen. Vanten ligger kvar vid (129, 41). */
function Santa() {
  return (
    <g>
      {/* Rock med mage och bälte */}
      <path d="M80 66Q76 46 84 36Q92 28 104 28Q118 30 122 44Q127 56 124 66Z" fill="url(#sleigh-coat)" />
      <path d="M80 58Q102 64 124 57" stroke={INK} strokeWidth="5" fill="none" />
      <rect x="99" y="56.500" width="9" height="7" rx="1" fill={GOLD} />
      <rect x="101.500" y="58.500" width="4" height="3" fill={INK} />
      {/* Arm och vante */}
      <path d="M109 37Q117 53 126 43" stroke="url(#sleigh-coat)" strokeWidth="8.500" strokeLinecap="round" fill="none" />
      <circle cx="124.500" cy="44.500" r="4.400" fill={BEARD} />
      <circle cx="129" cy="41" r="4.500" fill="#1f6a43" />
      {/* Ansikte */}
      <circle cx="92" cy="19" r="3" fill="#e9b08e" />
      <circle cx="101" cy="17" r="10" fill={SKIN} />
      {/* Fylligt skägg i lockar */}
      <path d="M88 15Q83 30 88 41Q93 52 104 51Q115 52 118 41Q123 28 115 15Q111 24 103 24Q95 24 88 15Z" fill={BEARD} />
      <path d="M90 34q3 4 7 1M98 42q3 4 7 1M106 36q3 4 7 1M95 46q4 3 8 0" stroke={BEARD_SHADE} strokeWidth="1.600" strokeLinecap="round" fill="none" />
      <circle cx="110.500" cy="18.500" r="3" fill="#f08f86" opacity=".6" />
      <path d="M103 23Q108 19 113 21Q118 20 120 23Q115 27 111 24Q107 27 103 23Z" fill={BEARD} />
      <ellipse cx="114" cy="18" rx="3" ry="2.500" fill="#e99c84" />
      <path d="M104 14.500q2.200-2.200 4.400 0" stroke={INK} strokeWidth="1.500" strokeLinecap="round" fill="none" />
      <path d="M102 10.500q4.500-3.500 9 .5" stroke={BEARD} strokeWidth="2.600" strokeLinecap="round" fill="none" />
      {/* Stor luva med böjd topp och tofs */}
      <path d="M89 11Q86-9 104-13Q117-13 116 9Z" fill="url(#sleigh-coat)" />
      <path className="sleigh__hat" d="M96-8Q80-17 70-5Q66 1 70 8Q74 0 82-2Q90-3 97 0Z" fill="#b8202f" />
      <circle className="sleigh__hat" cx="69" cy="8" r="5.200" fill={BEARD} />
      <path d="M87 11Q101 3 118 10" stroke={BEARD} strokeWidth="7.500" strokeLinecap="round" fill="none" />
    </g>
  );
}

/** Pampig släde: rundad ryggstols-snirkel, svanhalsformad front, guldornament och dubbla medar med spiraler. */
function Body() {
  return (
    <g>
      <path
        d="M16 104Q4 104 6 84Q7 54 13 38Q20 24 34 25Q45 27 43 38Q42 45 47 51Q55 63 70 64H128Q144 64 151 53Q157 42 166 39Q177 37 177 47Q176 54 169 53Q164 52 166 46Q160 62 158 80Q156 104 136 104Z"
        fill="url(#sleigh-red)"
      />
      {/* Glans och guldkant längs överkanten */}
      <path d="M12 60Q12 44 18 36" stroke="#fff" strokeOpacity=".22" strokeWidth="3" strokeLinecap="round" fill="none" />
      <path d="M13 39Q20 26 33 26Q44 28 42 38Q41 46 47 52Q55 64 70 65H128Q145 65 152 53Q158 42 166 40" stroke="url(#sleigh-gold)" strokeWidth="2.600" fill="none" />
      {/* Snirklar bak och fram */}
      <path d="M33 26q10 0 9 9q-1 6-7 5q-4-1-3-5q1-3 4-2" stroke={GOLD} strokeWidth="2.200" strokeLinecap="round" fill="none" />
      <path d="M160 52Q162 40 170 39Q178 39 177 47Q176 53 170 52Q166 51 167 47Q168 44 171 45" stroke={GOLD} strokeWidth="2.400" strokeLinecap="round" fill="none" />
      {/* Sidopanel med filigran och medaljong */}
      <path d="M24 92Q22 76 30 72H140Q150 72 150 83Q150 95 140 96H32Q24 96 24 92Z" stroke={GOLD} strokeWidth="1.400" fill="none" />
      <path d="M30 76H138" stroke={GOLD} strokeWidth=".7" opacity=".7" />
      <g stroke={GOLD} strokeWidth="1.300" strokeLinecap="round" fill="none">
        <path d="M74 84q-10-9-20-2q-6 5 0 9q5 2 6-3" />
        <path d="M98 84q10-9 20-2q6 5 0 9q-5 2-6-3" />
        <path d="M44 86q-6-6-12-1M128 86q6-6 12-1" />
        <path d="M54 92q8 3 16 0M102 92q8 3 16 0" />
      </g>
      <circle cx="86" cy="84" r="7" fill="url(#sleigh-gold)" />
      <circle cx="86" cy="84" r="4.800" fill="#8f1426" />
      <path d="M86 80.200l1 2.600 2.800.2-2.200 1.800.7 2.700-2.300-1.500-2.300 1.500.7-2.700-2.200-1.800 2.800-.2Z" fill="#f7dc8a" />
      {/* Guldnitar */}
      {[60, 78, 96, 114, 132].map((x) => (
        <circle key={x} cx={x} cy="68.500" r="1.300" fill="#f7dc8a" />
      ))}
      <path d="M10 101H154" stroke="url(#sleigh-gold)" strokeWidth="3" />
      {/* Snö på kanten */}
      <path d="M16 36q6-8 15-8q5-3 9 1" stroke="#f7fafc" strokeWidth="3.600" strokeLinecap="round" fill="none" />
    </g>
  );
}

function Runners() {
  return (
    <g fill="none" strokeLinecap="round">
      {/* Bärande bågar */}
      <g stroke={GOLD} strokeWidth="2.200">
        <path d="M34 103Q28 108 24 113M34 103Q40 108 44 113" />
        <path d="M120 103Q114 108 110 113M120 103Q126 108 130 113" />
      </g>
      {/* Dubbla medar med spiral fram och liten snirkel bak */}
      <path d="M4 116H138Q160 116 168 104" stroke={GOLD_DARK} strokeWidth="1.300" />
      <path d="M4 113H140Q170 113 172 96Q173 84 162 82Q154 82 155 90Q157 95 162 92" stroke="url(#sleigh-gold)" strokeWidth="3.600" />
      <path d="M4 113Q-3 113-3 108Q-3 104 1 105" stroke={GOLD} strokeWidth="2.400" />
      <path d="M20 113H130" stroke="#fff6d6" strokeOpacity=".55" strokeWidth="1" />
    </g>
  );
}

/** Tomten i släden med säck och tömmar, 22 % större än renarnas skala: förstorad kring medarnas framkant (172, 137), så att medarna står kvar och släden växer bakåt och uppåt. */
export function Sled() {
  return (
    <g transform="translate(172 137) scale(1.22) translate(-172 -113)">
      <Sack />
      <Santa />
      <Body />
      <Runners />
    </g>
  );
}
