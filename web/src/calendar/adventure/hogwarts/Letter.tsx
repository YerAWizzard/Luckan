import { createContext, useContext, useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { usePrefersReducedMotion } from '../../stage';
import { hogwarts } from './hogwartsAudio';

/**
 * Uggleposten (återanvändbar, även för andra luckor och kalendrar): en egen filmisk introduktion före brevsteget.
 *
 * 1. En snöuggla flyger in med brevet i klorna och flaxar.  2. Den släpper brevet, som swooshar fram mot mottagaren
 * och växer.  3. Brevet landar med den handskrivna adressen (mottagarens namn) uppåt.  4. Det vänds så att det röda
 * vaxsigillet syns.  5. Sigillet bryts, fliken öppnas och brevet glider upp.  6. Sekvensen tonar över i brevsteget.
 *
 * Sekvensen spelas varje gång luckan öppnas (inte när man bläddrar tillbaka inom samma öppning) och kan spelas
 * upp igen från brevet. Allt är egna vektorteckningar utom Hogwarts vapen (se docs/IMAGE-CREDITS.md).
 */

/** Tider i millisekunder, samma som i hogwarts.css (.hw-owlpost). */
const T = { hoot: 1100, release: 2500, land: 3600, flip: 5000, crack: 5900, flap: 6300, rise: 6800, fade: 7900, done: 8500 };

const ReplayContext = createContext<(() => void) | null>(null);

import { Dia, DiaSvg } from './Diacritics';

/** Brevets avsändare: Hogwarts (standard) eller Kråkboet (burrow, lucka 16): samma uggla, kuvert och sigill utan skolvapen. */
export type LetterBrand = 'hogwarts' | 'burrow';
const BRANDS = {
  hogwarts: { name: 'Hogwarts', crest: true, mark: 'H', from: 'Hogwarts' },
  burrow: { name: 'Kråkboet', crest: false, mark: 'K', from: 'Kråkboet' },
} as const;

export type Envelope = { titles: Record<string, string>; lines: string[]; crest?: string } | null | undefined;

/** Skolvapnet: brevets eget (envelope.crest) eller standardvapnet. */
const crestOf = (envelope: Envelope) => envelope?.crest || '/api/protected/hogwarts/vapen-film.png';

/**
 * Visar Uggleposten först och sedan brevsteget. played och onPlayed ägs av luckan, så att sekvensen spelas på nytt
 * varje gång luckan öppnas. Utan active visas bara innehållet.
 */
export function OwlPostGate({ active, played, onPlayed, to, envelope, brand, children }: { active: boolean; played: boolean; onPlayed: (v: boolean) => void; to?: string | null; envelope?: Envelope; brand?: LetterBrand; children: ReactNode }) {
  if (!active) return <>{children}</>;
  if (!played) return <OwlPost to={to} envelope={envelope} brand={brand} onDone={() => onPlayed(true)} />;
  return <ReplayContext.Provider value={() => onPlayed(false)}>{children}</ReplayContext.Provider>;
}

/** Adressen: titel och förnamn om titeln är känd (t.ex. Miss Frida), annars bara namnet. Sedan adressraderna. */
export function addressLines(to: string | null | undefined, envelope: Envelope, brand: LetterBrand = 'hogwarts') {
  const full = to?.trim() || '';
  const first = full.split(/\s+/)[0] ?? '';
  const titles = envelope?.titles ?? {};
  const title = Object.entries(titles).find(([n]) => n.toLocaleLowerCase('sv') === first.toLocaleLowerCase('sv'))?.[1];
  const name = title ? `${title} ${first}` : full || 'Till dig';
  const fallback = brand === 'burrow' ? ['Med ugglepost', 'Mölndal', 'SVERIGE'] : ['Sovrummet under taknocken', '4, Julgransvägen', 'Lilla Snöstorp', 'SVERIGE'];
  const rest = (envelope?.lines?.length ? envelope.lines : fallback).map((l) => l.replaceAll('{namn}', first || full));
  return [name, ...rest];
}

/**
 * Brevhuvudet som på originalbrevet: vapnet tryckt i svart, mottagarens adress inskjuten rad för rad och en
 * hälsning med namnet. Brödtexten kommer från steget och följs av LetterSign.
 */
export function LetterHead({ to, envelope, brand = 'hogwarts' }: { to?: string | null; envelope?: Envelope; brand?: LetterBrand }) {
  const replay = useContext(ReplayContext);
  const b = BRANDS[brand];
  const [name, ...rest] = addressLines(to, envelope, brand);
  return (
    <header className="hw-letterhead">
      <p className="hw-letterhead__banner" aria-hidden="true">
        {b.name}
      </p>
      {brand === 'burrow' && !envelope?.crest && (
        <span className="hw-letterhead__seal" aria-hidden="true">
          <WaxSeal mark={b.mark} />
        </span>
      )}
      {(b.crest || envelope?.crest) && <img className="hw-letterhead__crest" src={crestOf(envelope)} alt={`${b.name} vapen`} />}
      {replay && (
        <button type="button" className="hw-letterhead__replay" onClick={replay}>
          ↻ Se ugglan igen
        </button>
      )}
      <div className="hw-letterhead__to">
        <span>Till:</span>
        <address>
          {[name, ...rest].map((l, i) => (
            <span key={i} style={{ '--i': Math.min(i, 2) } as CSSProperties}>
              <Dia text={l} />
            </span>
          ))}
        </address>
      </div>
      {/* Kråkboets brev inleder själv med hälsningen. */}
      {brand === 'hogwarts' && (
        <p className="hw-letterhead__dear">
          <Dia text={`Kära ${name},`} />
        </p>
      )}
    </header>
  );
}

/** Avslutningen: hälsning, namnteckning och skolans sidfot med rektorn och hans titlar. */
export function LetterSign() {
  return (
    <footer className="hw-lettersign">
      <p>
        <Dia text="Med vänliga hälsningar," />
      </p>
      <p className="hw-lettersign__sig" aria-hidden="true">
        M. McGonagall
      </p>
      <p className="hw-lettersign__title">
        <Dia text="Professor McGonagall, biträdande rektor" />
      </p>
      <p className="hw-lettersign__school">
        Hogwarts skola för häxkonster och trolldom
        <small>Rektor: Albus Dumbledore</small>
        <small>(Merlinorden, första klass, storhäxmästare, högste mugwump, Internationella trollkarlsförbundet)</small>
      </p>
    </footer>
  );
}

/** Ungefärlig textbredd i 4PrivetDrive (versaler är bredare): storleken krymper så att raden slutar minst 40 enheter från högerkanten. */
const fit = (text: string, max: number, x: number) => Math.min(max, (280 - x) / Math.max(1, text.length * 0.47));

/** Mäter adressraderna när typsnittet har laddats och krymper en rad som ändå skulle gå närmare kanten än 40 enheter. */
function keepInside(svg: SVGSVGElement | null) {
  if (!svg) return;
  void document.fonts.ready.then(() =>
    svg.querySelectorAll<SVGTextElement>('text.hw-address').forEach((t) => {
      const room = 280 - Number(t.getAttribute('x'));
      const w = t.getComputedTextLength();
      if (w > room) t.setAttribute('font-size', String((Number(t.getAttribute('font-size')) * room) / w));
    }),
  );
}
/** Raderna trappas in som på originalbrevet. */
const INDENT = [40, 58, 58, 76, 76, 76];

export function OwlPost({ to, envelope, brand = 'hogwarts', onDone }: { to?: string | null; envelope?: Envelope; brand?: LetterBrand; onDone: () => void }) {
  const b = BRANDS[brand];
  const crest = b.crest || envelope?.crest ? crestOf(envelope) : null;
  const reduced = usePrefersReducedMotion();
  const timers = useRef<number[]>([]);
  const [leaving, setLeaving] = useState(false);
  const lines = addressLines(to, envelope, brand);
  const name = lines[0];
  const top = 105 - ((lines.length - 1) * 30) / 2;

  useEffect(() => {
    if (reduced) {
      onDone();
      return;
    }
    const at = (ms: number, f: () => void) => timers.current.push(window.setTimeout(f, ms));
    // Bara naturliga inspelningar: vingslag, ett lågt hoande, kuvertet som landar, sigillet som bryts och brevet
    // som vecklas ut. Vingslagen hörs igen när ugglan lyfter och glider iväg.
    // Vingslagen följer hw-owl-path (6.4 s) och hw-snowy-flap (0.34 s fram och tillbaka = ett slag per 0.68 s):
    // inflygning 0–1.4 s blir starkare, stilla svävande till 2.6 s, sedan avtar de när ugglan flyger iväg.
    hogwarts.owlWings(10, 0.68, (t) => (t < 1.4 ? 0.45 + (t / 1.4) * 0.55 : t < 2.6 ? 0.7 : Math.max(0, 0.9 * (1 - (t - 2.6) / 3.8))));
    at(T.hoot, () => hogwarts.effect('owl'));
    at(T.land, () => hogwarts.effect('land'));
    at(T.crack, () => hogwarts.effect('seal'));
    at(T.flap, () => hogwarts.effect('unfold', 0.6));
    at(T.rise, () => hogwarts.effect('unfold'));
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
    <div className={`hw-owlpost ${brand === 'burrow' ? 'hw-owlpost--burrow' : ''} ${leaving ? 'is-leaving' : ''}`} role="img" aria-label={`En uggla levererar ett brev från ${b.from} till ${name}`}>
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
            <svg viewBox="0 0 320 210" ref={keepInside}>
              <rect x="3" y="3" width="314" height="204" rx="5" className="hw-paper" />
              <rect x="3" y="3" width="314" height="204" rx="5" fill="url(#hw-grain)" opacity=".35" />
              {/* Adressen i grönt bläck som på originalbrevet, inskjuten rad för rad, med marginal till kanterna. */}
              {lines.map((l, i) => (
                <text key={i} x={INDENT[i] ?? 76} y={top + i * 30} className={`hw-address ${i === 0 ? 'hw-address--name' : ''}`} fontSize={fit(l, i === 0 ? 27 : 20, INDENT[i] ?? 76)}>
                  <DiaSvg text={l} />
                </text>
              ))}
            </svg>
          </div>
          <div className="hw-owlpost__face hw-owlpost__face--back">
            <svg viewBox="0 0 320 210" className="hw-owlpost__inside">
              <rect x="3" y="3" width="314" height="204" rx="6" fill="#cdb183" />
            </svg>
            <div className="hw-owlpost__sheet">
              {crest && <img src={crest} alt="" />}
              <span />
              <span />
              <span />
            </div>
            <svg viewBox="0 0 320 210" className="hw-owlpost__pocket">
              <path d="M3 9 Q3 3 9 3 L160 116 L311 3 Q317 3 317 9 V201 Q317 207 311 207 H9 Q3 207 3 201 Z" className="hw-paper" />
              <path d="M3 9 Q3 3 9 3 L160 116 L311 3 Q317 3 317 9 V201 Q317 207 311 207 H9 Q3 207 3 201 Z" fill="url(#hw-grain)" opacity=".3" />
              {/* de svaga vikningarna från hörnen */}
              <path d="M6 204 C60 160 100 132 136 112 M314 204 C260 160 220 132 184 112" stroke="#cfc6b2" strokeWidth="1.3" fill="none" />
            </svg>
            <svg viewBox="0 0 320 135" className="hw-owlpost__flap">
              {/* Fliken med mjukt svängda kanter som möts vid sigillet, och Hogwarts vapen tryckt i svart ovanför */}
              <path d="M3 3 H317 C268 44 214 92 176 118 Q160 129 144 118 C106 92 52 44 3 3 Z" className="hw-paper hw-paper--flap" />
              <path d="M3 3 H317 C268 44 214 92 176 118 Q160 129 144 118 C106 92 52 44 3 3 Z" fill="url(#hw-grain)" opacity=".3" />
              <text x="160" y={crest ? 16 : 44} textAnchor="middle" className="hw-owlpost__printname">
                {b.name.toLocaleUpperCase('sv')}
              </text>
              {crest && <image href={crest} x="133" y="19" width="54" height="52" className="hw-owlpost__print" />}
            </svg>
            <WaxSeal mark={b.mark} />
          </div>
        </div>
      </div>

      {/* Gemensamma mönster för papperet */}
      <PaperDefs />

      <button type="button" className="hw-owlpost__skip" onClick={skip}>
        Hoppa över ›
      </button>
    </div>
  );
}

/** Papperets gradient och struktur (hw-paper-grad, hw-grain) för kuvertets SVG:er. Delas av ugglepost och Hogwarts-julkortet. */
export function PaperDefs() {
  return (
    <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true">
      <defs>
        <linearGradient id="hw-paper-grad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#f4f0e6" />
          <stop offset=".55" stopColor="#e9e2d2" />
          <stop offset="1" stopColor="#d8cfbc" />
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
  );
}

/** Det röda vaxsigillet med Hogwarts H. Två halvor som spricker isär när brevet öppnas. */
export function WaxSeal({ mark = 'H' }: { mark?: string }) {
  const body = (
    <>
      <path d="M50 6 C60 7 66 3 73 10 C82 13 81 22 87 28 C94 36 90 44 93 52 C95 62 88 68 84 76 C80 86 70 85 62 90 C54 95 46 92 38 93 C28 94 22 87 15 81 C7 74 8 66 6 57 C3 48 9 41 10 33 C12 23 20 19 27 13 C34 6 42 5 50 6 Z" fill="url(#hw-wax)" />
      <circle cx="50" cy="50" r="30" fill="none" stroke="#6e0c0c" strokeWidth="2.5" opacity=".8" />
      <circle cx="50" cy="50" r="26" fill="url(#hw-wax-in)" />
      <path d="M50 30 L66 36 V52 C66 62 58 68 50 72 C42 68 34 62 34 52 V36 Z" fill="none" stroke="#5c0808" strokeWidth="2" opacity=".8" />
      <text x="50" y="60" textAnchor="middle" className="hw-seal__h">
        {mark}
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
