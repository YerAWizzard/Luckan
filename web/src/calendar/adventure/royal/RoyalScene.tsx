import type { CSSProperties } from 'react';
import type { AdventureScene } from '../../../types';

/**
 * Kungliga scener (lucka 4): riktiga målningar och foton i /kunglig, med ljus, snö och glitter ovanpå.
 * Källor och licenser: docs/IMAGE-CREDITS.md. Upphovet visas i informationsrutan (credits/Credits.tsx).
 */
export const ROYAL_SCENES = ['palace', 'moonlight', 'santashop', 'ballroom', 'salon', 'treasury', 'bedchamber'] as const;
type RoyalSceneName = (typeof ROYAL_SCENES)[number];
export const isRoyalScene = (s: AdventureScene): s is RoyalSceneName => (ROYAL_SCENES as readonly string[]).includes(s);

const SCENES: Record<RoyalSceneName, { image: string; snow: boolean; glitter: boolean }> = {
  palace: {
    image: '/kunglig/slott-vinter.jpg',
    snow: true,
    glitter: true,
  },
  moonlight: {
    image: '/kunglig/vintermansken.jpg',
    snow: true,
    glitter: false,
  },
  santashop: {
    image: '/albert/tomteverkstad-1909.jpg',
    snow: false,
    glitter: true,
  },
  ballroom: {
    image: '/kunglig/julhall.jpg',
    snow: false,
    glitter: true,
  },
  salon: {
    image: '/kunglig/julsalong.jpg',
    snow: false,
    glitter: true,
  },
  treasury: {
    image: '/kunglig/skattkammare.jpg',
    snow: false,
    glitter: true,
  },
  bedchamber: {
    image: '/kunglig/sangkammare.jpg',
    snow: false,
    glitter: true,
  },
};

/** Scenens bild, t.ex. till en bildram överst i steget. */
export const royalImage = (scene: AdventureScene) => (isRoyalScene(scene) ? SCENES[scene].image : null);

const flakes = Array.from({ length: 40 }, (_, i) => ({
  left: `${(i * 61.8) % 100}%`,
  '--size': `${2 + (i % 5) * 1.5}px`,
  '--time': `${8 + (i % 7) * 1.4}s`,
  '--delay': `${-((i * 1.37) % 14)}s`,
  '--drift': `${((i * 37) % 60) - 30}px`,
}) as CSSProperties);

const sparkles = Array.from({ length: 22 }, (_, i) => ({
  left: `${(i * 38.2) % 100}%`,
  top: `${(i * 61.8) % 70}%`,
  '--delay': `${((i * 43) % 50) / 10}s`,
  '--size': `${6 + (i % 4) * 3}px`,
}) as CSSProperties);

export function RoyalScene({ scene }: { scene: RoyalSceneName }) {
  const s = SCENES[scene];
  return (
    <div className={`scene rk-scene rk-scene--${scene}`} aria-hidden="true">
      <div className="rk-scene__photo" style={{ backgroundImage: `url(${s.image})` }} />
      <div className="rk-scene__light" />
      {s.glitter && sparkles.map((st, i) => <span key={`g${i}`} className="rk-scene__sparkle" style={st} />)}
      {s.snow && flakes.map((st, i) => <span key={i} className="rk-scene__flake" style={st} />)}
    </div>
  );
}
