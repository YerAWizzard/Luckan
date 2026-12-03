import { createContext, useContext, useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { usePrefersReducedMotion } from '../../stage';
import { useSaved } from '../progress/Saved';
import { hogwarts } from './hogwartsAudio';

/**
 * Uggleposten (återanvändbar, även för andra luckor och kalendrar): en egen filmisk introduktion före brevsteget.
 *
 * 1. En snöuggla flyger in med brevet i klorna och flaxar.  2. Den släpper brevet, som swooshar fram mot mottagaren
 * och växer.  3. Brevet landar med den handskrivna adressen (mottagarens namn) uppåt.  4. Det vänds så att det röda
 * vaxsigillet syns.  5. Sigillet bryts, fliken öppnas och brevet glider upp.  6. Sekvensen tonar över i brevsteget.
 *
 * Sekvensen visas en gång; sedan går man direkt till brevet och kan spela upp den igen därifrån. Allt är egna
 * vektorteckningar utom Hogwarts vapen i brevhuvudet (se docs/IMAGE-CREDITS.md).
 */

/** Tider i millisekunder, samma som i hogwarts.css (.hw-owlpost). */
const T = { hoot: 1100, release: 2500, land: 3600, flip: 5000, crack: 5900, flap: 6300, rise: 6800, fade: 7900, done: 8500 };

const ReplayContext = createContext<(() => void) | null>(null);

/** Visar Uggleposten först och sedan brevsteget. Utan active visas bara innehållet. */
export function OwlPostGate({ active, storageKey, to, children }: { active: boolean; storageKey: string; to?: string | null; children: ReactNode }) {
  const [seen, setSeen] = useSaved(storageKey, false);
  if (!active) return <>{children}</>;
  if (!seen) return <OwlPost to={to} onDone={() => setSeen(true)} />;
  return <ReplayContext.Provider value={() => setSeen(false)}>{children}</ReplayContext.Provider>;
}

/** Brevhuvudet överst i brevsteget: vapnet, skolans namn och en knapp för att se ugglan igen. */
export function LetterHead() {
  const replay = useContext(ReplayContext);
  return (
    <header className="hw-letterhead">
      <img className="hw-letterhead__crest" src="/hogwarts/vapen.svg" alt="Hogwarts vapen" />
      <p className="hw-letterhead__school">
        <span>Hogwarts</span> skola för häxkonster och trolldom
      </p>
      <p className="hw-letterhead__head">Rektor: Albus Dumbledore</p>
      {replay && (
        <button type="button" className="hw-letterhead__replay" onClick={replay}>
          ↻ Se ugglan igen
        </button>
      )}
    </header>
  );
}

/** Ungefärlig textbredd i Pinyon Script: storleken krymper så att raden alltid har marginal till kuvertets kanter. */
const fit = (text: string, max: number, room = 236) => Math.min(max, room / Math.max(1, text.length * 0.42));

export function OwlPost({ to, onDone }: { to?: string | null; onDone: () => void }) {
  const reduced = usePrefersReducedMotion();
  const timers = useRef<number[]>([]);
  const [leaving, setLeaving] = useState(false);
  const name = to?.trim() || 'Dig';
  const lines = [name, 'Sovrummet med den mjukaste kudden', 'Sverige'];

  useEffect(() => {
    if (reduced) {
      onDone();
      return;
    }
    const at = (ms: number, f: () => void) => timers.current.push(window.setTimeout(f, ms));
    at(80, () => hogwarts.effect('wings'));
    at(T.hoot, () => hogwarts.effect('owl'));
    at(T.release - 100, () => hogwarts.effect('swoosh'));
    at(T.land, () => hogwarts.effect('paper', 0.8));
    at(T.flip, () => hogwarts.effect('paper', 0.6));
    at(T.crack, () => hogwarts.effect('seal'));
    at(T.flap, () => hogwarts.effect('paper', 0.7));
    at(T.rise, () => hogwarts.effect('celesta'));
    at(T.rise + 500, () => hogwarts.effect('sparkle', 0.8));
    at(T.fade, () => setLeaving(true));
    at(T.done, onDone);
    const list = timers.current;
    return () => list.forEach((t) => window.clearTimeout(t));
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  function skip() {
    timers.current.forEach((t) => window.clearTimeout(t));
    hogwarts.stopAll();
    onDone();
  }

  return (
    <div className={`hw-owlpost ${leaving ? 'is-leaving' : ''}`} role="img" aria-label={`En uggla levererar ett brev från Hogwarts till ${name}`}>
      <div className="hw-owlpost__sky" aria-hidden="true">
        {Array.from({ length: 18 }, (_, i) => (
          <span key={i} className="hw-owlpost__dust" style={{ left: `${(i * 37) % 100}%`, top: `${(i * 53) % 90}%`, '--d': `${(i % 6) * 0.4}s` } as CSSProperties} />
        ))}
      </div>

      <div className="hw-owlpost__owl" aria-hidden="true">
        <SnowyOwl />
      </div>

      <div className="hw-owlpost__env" aria-hidden="true">
        <div className="hw-owlpost__card">
          <div className="hw-owlpost__face hw-owlpost__face--front">
            <svg viewBox="0 0 320 210">
              <rect x="3" y="3" width="314" height="204" rx="6" className="hw-paper" />
              <rect x="3" y="3" width="314" height="204" rx="6" fill="url(#hw-grain)" opacity=".5" />
              {/* Adressen: handskriven i rött bläck, med god marginal till kanterna. */}
              <text x="160" y="88" textAnchor="middle" className="hw-address hw-address--name" fontSize={fit(lines[0], 34)}>
                {lines[0]}
              </text>
              <text x="160" y="126" textAnchor="middle" className="hw-address" fontSize={fit(lines[1], 20)}>
                {lines[1]}
              </text>
              <text x="160" y="160" textAnchor="middle" className="hw-address" fontSize={fit(lines[2], 22)}>
                {lines[2]}
              </text>
            </svg>
          </div>
          <div className="hw-owlpost__face hw-owlpost__face--back">
            <svg viewBox="0 0 320 210" className="hw-owlpost__inside">
              <rect x="3" y="3" width="314" height="204" rx="6" fill="#cdb183" />
            </svg>
            <div className="hw-owlpost__sheet">
              <img src="/hogwarts/vapen.svg" alt="" />
              <span />
              <span />
              <span />
            </div>
            <svg viewBox="0 0 320 210" className="hw-owlpost__pocket">
              <path d="M3 9 Q3 3 9 3 L160 120 L311 3 Q317 3 317 9 V201 Q317 207 311 207 H9 Q3 207 3 201 Z" className="hw-paper" />
              <path d="M3 9 Q3 3 9 3 L160 120 L311 3 Q317 3 317 9 V201 Q317 207 311 207 H9 Q3 207 3 201 Z" fill="url(#hw-grain)" opacity=".5" />
              <path d="M3 207 L130 104 M317 207 L190 104" stroke="#b59565" strokeWidth="1.5" fill="none" opacity=".7" />
            </svg>
            <svg viewBox="0 0 320 130" className="hw-owlpost__flap">
              <path d="M3 3 H317 L172 122 Q160 130 148 122 Z" className="hw-paper hw-paper--flap" />
            </svg>
            <WaxSeal />
          </div>
        </div>
      </div>

      {/* Gemensamma mönster för papperet */}
      <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true">
        <defs>
          <linearGradient id="hw-paper-grad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#f6e9cc" />
            <stop offset=".55" stopColor="#ead5a8" />
            <stop offset="1" stopColor="#d9bc87" />
          </linearGradient>
          <filter id="hw-grain-f">
            <feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="4" />
            <feColorMatrix values="0 0 0 0 .45  0 0 0 0 .32  0 0 0 0 .15  0 0 0 .35 0" />
          </filter>
          <pattern id="hw-grain" width="320" height="210" patternUnits="userSpaceOnUse">
            <rect width="320" height="210" filter="url(#hw-grain-f)" />
          </pattern>
        </defs>
      </svg>

      <button type="button" className="hw-owlpost__skip" onClick={skip}>
        Hoppa över ›
      </button>
    </div>
  );
}

/** Det röda vaxsigillet med Hogwarts H. Två halvor som spricker isär när brevet öppnas. */
function WaxSeal() {
  const body = (
    <>
      <path d="M50 6 C60 7 66 3 73 10 C82 13 81 22 87 28 C94 36 90 44 93 52 C95 62 88 68 84 76 C80 86 70 85 62 90 C54 95 46 92 38 93 C28 94 22 87 15 81 C7 74 8 66 6 57 C3 48 9 41 10 33 C12 23 20 19 27 13 C34 6 42 5 50 6 Z" fill="url(#hw-wax)" />
      <circle cx="50" cy="50" r="30" fill="none" stroke="#6e0c0c" strokeWidth="2.5" opacity=".8" />
      <circle cx="50" cy="50" r="26" fill="url(#hw-wax-in)" />
      <path d="M50 30 L66 36 V52 C66 62 58 68 50 72 C42 68 34 62 34 52 V36 Z" fill="none" stroke="#5c0808" strokeWidth="2" opacity=".8" />
      <text x="50" y="60" textAnchor="middle" className="hw-seal__h">
        H
      </text>
      <path d="M24 28 C30 20 40 16 50 16" stroke="#ff9d8a" strokeWidth="2.5" fill="none" opacity=".45" strokeLinecap="round" />
    </>
  );
  return (
    <svg viewBox="0 0 100 100" className="hw-seal">
      <defs>
        <radialGradient id="hw-wax" cx=".38" cy=".32" r=".8">
          <stop offset="0" stopColor="#d23a32" />
          <stop offset=".55" stopColor="#a3171a" />
          <stop offset="1" stopColor="#6a0a0c" />
        </radialGradient>
        <radialGradient id="hw-wax-in" cx=".6" cy=".65" r=".7">
          <stop offset="0" stopColor="#b62022" />
          <stop offset="1" stopColor="#7e0e10" />
        </radialGradient>
        <clipPath id="hw-seal-l">
          <path d="M0 0 H52 L46 30 L56 48 L44 66 L52 100 H0 Z" />
        </clipPath>
        <clipPath id="hw-seal-r">
          <path d="M52 0 H100 V100 H52 L44 66 L56 48 L46 30 Z" />
        </clipPath>
      </defs>
      <g className="hw-seal__half hw-seal__half--l" clipPath="url(#hw-seal-l)">
        {body}
      </g>
      <g className="hw-seal__half hw-seal__half--r" clipPath="url(#hw-seal-r)">
        {body}
      </g>
    </svg>
  );
}

/** Snöuggla med utbredda vingar och brevet i klorna. Egen teckning. */
function SnowyOwl() {
  const wing = (
    <>
      <path d="M0 0 C-30 -26 -76 -34 -118 -18 C-130 -12 -136 0 -134 8 C-126 4 -118 6 -114 12 C-106 8 -98 12 -94 18 C-86 14 -78 18 -74 24 C-64 20 -54 24 -50 30 C-38 26 -22 24 -8 22 Z" fill="url(#hw-owl-wing)" stroke="#9aa3ad" strokeWidth="1.2" />
      <path d="M-134 8 C-126 4 -118 6 -114 12 M-114 12 C-106 8 -98 12 -94 18 M-94 18 C-86 14 -78 18 -74 24" stroke="#5c6670" strokeWidth="2.2" fill="none" strokeLinecap="round" />
      {[
        [-36, -10],
        [-58, -16],
        [-82, -18],
        [-102, -12],
        [-48, 4],
        [-72, 2],
        [-96, 0],
        [-26, 8],
      ].map(([x, y], i) => (
        <ellipse key={i} cx={x} cy={y} rx="3.4" ry="1.8" fill="#4b545e" opacity=".75" transform={`rotate(-12 ${x} ${y})`} />
      ))}
    </>
  );
  return (
    <svg viewBox="0 0 300 230" className="hw-snowy">
      <defs>
        <linearGradient id="hw-owl-wing" x1="1" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset=".7" stopColor="#e7ebef" />
          <stop offset="1" stopColor="#c3cad1" />
        </linearGradient>
        <radialGradient id="hw-owl-body" cx=".45" cy=".35" r=".75">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="1" stopColor="#d6dce2" />
        </radialGradient>
      </defs>
      <g transform="translate(128 96)">
        <g className="hw-snowy__wing hw-snowy__wing--l">{wing}</g>
      </g>
      <g transform="translate(172 96) scale(-1 1)">
        <g className="hw-snowy__wing hw-snowy__wing--r">{wing}</g>
      </g>
      {/* kropp */}
      <ellipse cx="150" cy="128" rx="36" ry="48" fill="url(#hw-owl-body)" stroke="#aab2ba" strokeWidth="1.2" />
      {[
        [138, 118],
        [160, 124],
        [146, 136],
        [166, 142],
        [134, 148],
        [154, 154],
      ].map(([x, y], i) => (
        <path key={i} d={`M${x - 4} ${y} q4 3 8 0`} stroke="#59626c" strokeWidth="1.8" fill="none" opacity=".7" />
      ))}
      {/* huvud */}
      <circle cx="150" cy="70" r="32" fill="url(#hw-owl-body)" stroke="#aab2ba" strokeWidth="1.2" />
      <ellipse cx="138" cy="70" rx="13" ry="12" fill="#f4f6f8" />
      <ellipse cx="162" cy="70" rx="13" ry="12" fill="#f4f6f8" />
      <circle cx="138" cy="70" r="7.5" fill="#f2c230" stroke="#8a6a10" strokeWidth="1" />
      <circle cx="162" cy="70" r="7.5" fill="#f2c230" stroke="#8a6a10" strokeWidth="1" />
      <circle cx="138" cy="70" r="4" fill="#121212" />
      <circle cx="162" cy="70" r="4" fill="#121212" />
      <circle cx="136.5" cy="68" r="1.4" fill="#fff" />
      <circle cx="160.5" cy="68" r="1.4" fill="#fff" />
      <path d="M150 76 L145 82 Q150 90 155 82 Z" fill="#2c2f33" />
      <path d="M126 58 Q138 52 146 60 M154 60 Q162 52 174 58" stroke="#c3cad1" strokeWidth="2" fill="none" />
      {/* ben och klor med brevet */}
      <path d="M140 172 v10 M160 172 v10" stroke="#e7ebef" strokeWidth="7" strokeLinecap="round" />
      <g className="hw-snowy__parcel">
        <rect x="124" y="182" width="52" height="34" rx="2" fill="#efdfbd" stroke="#a98a5a" strokeWidth="1.2" />
        <path d="M124 182 L150 202 L176 182" fill="none" stroke="#a98a5a" strokeWidth="1.2" />
        <circle cx="150" cy="200" r="5" fill="#a3171a" />
      </g>
      <path d="M134 182 l-3 5 M140 182 v6 M146 182 l3 5 M154 182 l-3 5 M160 182 v6 M166 182 l3 5" stroke="#2c2f33" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}
