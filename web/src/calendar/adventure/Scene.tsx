import type { CSSProperties } from 'react';
import { mediaUrl } from '../../api';
import type { AdventureScene } from '../../types';
import { Lottie } from '../Lottie';
import { CastleScene } from './greveholm/Art';
import { AlbertScene } from './albert/Art';

const flakes = Array.from({ length: 26 }, (_, i) => ({
  left: `${(i * 61.8) % 100}%`,
  '--size': `${3 + (i % 4) * 2}px`,
  '--time': `${7 + (i % 6) * 1.6}s`,
  '--delay': `${-((i * 1.37) % 12)}s`,
}) as CSSProperties);

/** Vilken animation varje scen spelar. Bakgrunden är kalenderns egen målning. */
const ACTOR: Record<AdventureScene, string | null> = { workshop: 'spis', night: 'snoglob', cave: 'tjuv', celebration: 'tomte-paket', castle: null, corridor: null, cellar: null, haga: null, studio: null };

export function Scene({ scene, mediaId }: { scene: AdventureScene; mediaId: string | null }) {
  if (!mediaId && (scene === 'haga' || scene === 'studio')) return <AlbertScene scene={scene} />;
  if (!mediaId && (scene === 'castle' || scene === 'corridor' || scene === 'cellar')) return <CastleScene scene={scene} />;
  return (
    <div className={`scene scene--${scene}`} aria-hidden="true">
      <div className="scene__photo" style={mediaId ? { backgroundImage: `url(${mediaUrl(mediaId)})` } : undefined} />
      <div className="scene__shade" />
      {scene === 'celebration' && <div className="scene__rays" />}
      {flakes.map((s, i) => (
        <span key={i} className="scene__flake" style={s} />
      ))}
    </div>
  );
}

/** Figuren ovanför rutan. Vid egen bakgrundsbild visas bara bilden. */
export function Actor({ scene }: { scene: AdventureScene }) {
  const name = ACTOR[scene];
  return name && <Lottie name={name} className={`scene__actor scene__actor--${scene}`} />;
}

const COLORS = ['#f7c948', '#d6331f', '#2f8f5b', '#fff6d8', '#ffd76a', '#e98f1c'];
const confetti = Array.from({ length: 90 }, (_, i) => ({
  left: `${(i * 38.2) % 100}%`,
  background: COLORS[i % COLORS.length],
  '--drift': `${((i * 47) % 40) - 20}vmin`,
  '--turn': `${360 + ((i * 131) % 900)}deg`,
  '--time': `${2.6 + ((i * 17) % 26) / 10}s`,
  '--delay': `${((i * 29) % 22) / 10}s`,
}) as CSSProperties);
const glitter = Array.from({ length: 30 }, (_, i) => ({
  left: `${(i * 61.8) % 100}%`,
  top: `${(i * 37.3) % 100}%`,
  '--delay': `${((i * 43) % 30) / 10}s`,
}) as CSSProperties);

export function Confetti() {
  return (
    <div className="confetti" aria-hidden="true">
      {confetti.map((s, i) => (
        <span key={i} className={`confetti__bit confetti__bit--${i % 3}`} style={s} />
      ))}
      {glitter.map((s, i) => (
        <span key={`g${i}`} className="confetti__glitter" style={s} />
      ))}
    </div>
  );
}
