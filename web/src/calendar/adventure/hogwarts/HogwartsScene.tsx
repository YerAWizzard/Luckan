import type { CSSProperties } from 'react';
import type { AdventureScene } from '../../../types';

/**
 * Scener för temat Jul på Hogwarts (lucka 5): riktiga foton och målningar i /hogwarts med magi ovanpå,
 * till exempel snö över slottet, flytande ljus i Stora salen, ånga ur kitteln och svävande gnistor i biblioteket.
 * Källor och licenser: docs/IMAGE-CREDITS.md och informationsrutan (credits/Credits.tsx).
 */
export const HOGWARTS_SCENES = ['hogwarts', 'greathall', 'potions', 'library', 'corridor-hw', 'christmastree', 'sortinghall', 'hw-night', 'hw-stairs', 'requirement', 'greathall-lit'] as const;
type Name = (typeof HOGWARTS_SCENES)[number];
export const isHogwartsScene = (s: AdventureScene): s is Name => (HOGWARTS_SCENES as readonly string[]).includes(s);

const SCENES: Record<Name, { image: string; snow: boolean; candles: boolean; motes: boolean; steam: boolean }> = {
  hogwarts: { image: '/hogwarts/slott-sno.jpg', snow: true, candles: false, motes: true, steam: false },
  greathall: { image: '/hogwarts/stora-salen-studio.jpg', snow: true, candles: true, motes: true, steam: false },
  potions: { image: '/hogwarts/trolldryckssalen.jpg', snow: false, candles: false, motes: true, steam: true },
  library: { image: '/hogwarts/bibliotek.jpg', snow: false, candles: true, motes: true, steam: false },
  'corridor-hw': { image: '/hogwarts/korridor.jpg', snow: false, candles: false, motes: true, steam: false },
  christmastree: { image: '/hogwarts/julgran.jpg', snow: true, candles: false, motes: true, steam: false },
  // Filmens riktiga Stora sal (kulissen i Warner Bros. Studio Tour). Godkänd av användaren; byt inte utan instruktion.
  sortinghall: { image: '/hogwarts/stora-salen-studio.jpg', snow: true, candles: true, motes: true, steam: false },
  // Lucka 10 (Mysteriet i Hogwarts hemliga korridorer): skärmbilder ur spelet Hogwarts Legacy. Licensen är inte verifierad,
  // så de ligger i skyddad lagring (endast privat bruk, se IMAGE-CREDITS.md).
  'hw-night': { image: '/api/protected/hogwarts/slott-natt.jpg', snow: true, candles: false, motes: false, steam: false },
  'hw-stairs': { image: '/api/protected/hogwarts/trappor.jpg', snow: false, candles: true, motes: true, steam: false },
  requirement: { image: '/api/protected/hogwarts/vid-behov-rummet.jpg', snow: false, candles: false, motes: true, steam: false },
  'greathall-lit': { image: '/api/protected/hogwarts/stora-salen-ljus.jpg', snow: true, candles: false, motes: true, steam: false },
};

export const hogwartsImage = (scene: AdventureScene) => (isHogwartsScene(scene) ? SCENES[scene].image : null);

const flakes = Array.from({ length: 36 }, (_, i) => ({
  left: `${(i * 61.8) % 100}%`,
  '--size': `${2 + (i % 5) * 1.4}px`,
  '--time': `${9 + (i % 7) * 1.5}s`,
  '--delay': `${-((i * 1.37) % 14)}s`,
  '--drift': `${((i * 37) % 60) - 30}px`,
}) as CSSProperties);

/** Flytande ljus: utspridda i övre halvan, i olika djup (storlek) och takt. */
const candles = Array.from({ length: 18 }, (_, i) => ({
  left: `${4 + ((i * 53.7) % 92)}%`,
  top: `${4 + ((i * 29.3) % 42)}%`,
  '--scale': `${0.55 + ((i * 7) % 6) / 10}`,
  '--time': `${4 + (i % 5) * 0.8}s`,
  '--delay': `${-((i * 0.77) % 5)}s`,
}) as CSSProperties);

const motes = Array.from({ length: 24 }, (_, i) => ({
  left: `${(i * 38.2) % 100}%`,
  top: `${20 + ((i * 61.8) % 75)}%`,
  '--time': `${6 + (i % 6)}s`,
  '--delay': `${-((i * 0.9) % 8)}s`,
  '--size': `${3 + (i % 4) * 2}px`,
}) as CSSProperties);

const steam = Array.from({ length: 9 }, (_, i) => ({
  left: `${50 + ((i * 17) % 18) - 9}%`,
  '--delay': `${-(i * 0.7)}s`,
  '--size': `${60 + (i % 3) * 30}px`,
}) as CSSProperties);

export function HogwartsScene({ scene }: { scene: Name }) {
  const s = SCENES[scene];
  return (
    <div className={`scene hw-scene hw-scene--${scene}`} aria-hidden="true">
      <div className="hw-scene__photo" style={{ backgroundImage: `url(${s.image})` }} />
      <div className="hw-scene__light" />
      {s.candles && candles.map((st, i) => <span key={`c${i}`} className="hw-candle" style={st} />)}
      {s.steam && steam.map((st, i) => <span key={`s${i}`} className="hw-steam" style={st} />)}
      {s.motes && motes.map((st, i) => <span key={`m${i}`} className="hw-mote" style={st} />)}
      {s.snow && flakes.map((st, i) => <span key={i} className="rk-scene__flake" style={st} />)}
    </div>
  );
}

