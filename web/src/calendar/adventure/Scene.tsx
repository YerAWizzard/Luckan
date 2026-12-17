import type { CSSProperties } from 'react';
import { mediaUrl } from '../../api';
import type { AdventureScene, AdventureStepView } from '../../types';
import { Lottie } from '../Lottie';
import { CastleScene } from './greveholm/Art';
import { AlbertScene } from './albert/Art';
import { isRoyalScene, royalImage, RoyalScene } from './royal/RoyalScene';
import { useVideoMedia } from './stage/Backdrop';
import { HogwartsScene, hogwartsImage, isHogwartsScene } from './hogwarts/HogwartsScene';

const flakes = Array.from({ length: 26 }, (_, i) => ({
  left: `${(i * 61.8) % 100}%`,
  '--size': `${3 + (i % 4) * 2}px`,
  '--time': `${7 + (i % 6) * 1.6}s`,
  '--delay': `${-((i * 1.37) % 12)}s`,
}) as CSSProperties);

/** Vilken animation varje scen spelar. Bakgrunden är kalenderns egen målning. */
const ACTOR: Record<AdventureScene, string | null> = { workshop: 'spis', night: 'snoglob', cave: 'tjuv', celebration: 'tomte-paket', castle: null, corridor: null, cellar: null, haga: null, studio: null, palace: null, moonlight: 'slade', santashop: null, ballroom: null, salon: null, treasury: null, bedchamber: null, hogwarts: null, greathall: null, potions: null, library: null, 'corridor-hw': null, christmastree: null, sortinghall: null, 'hw-night': null, 'hw-stairs': null, requirement: null, 'greathall-lit': null };

type Awaken = NonNullable<AdventureStepView['awaken']>;

/** Fönster som tänds (procent av scenen): utspridda över husen i nedre två tredjedelar, i en fast ordning. */
const windows = Array.from({ length: 34 }, (_, i) => ({ x: 4 + ((i * 37.7) % 92), y: 34 + ((i * 23.3) % 52) }));
/** Julbelysningens lampor längs överkanten. */
const GARLAND = ['#ffcf6b', '#ff8a5c', '#fff1c9', '#9fe3ff', '#ffd98a'];

/**
 * Staden vaknar (story.awaken, generell): bakgrunden är kall och mörk tills samtalet säger [scen: ljus]. Då sprids
 * varmt ljus från (x, y), fönstren tänds ett efter ett i ordning efter avståndet, julbelysningen tänds och den kalla
 * tonen tonar bort. [scen: figurer] låter figurerna (friställda bilder) resa sig ur snön längst ned, en i taget.
 * Bara animationer ovanpå riktiga bilder; inga egenritade illustrationer.
 */
function Awakening({ src, awaken, cues }: { src: string; awaken: Awaken; cues: string[] }) {
  const lit = cues.includes('ljus');
  const rising = cues.includes('figurer');
  const order = [...windows].sort((a, b) => Math.hypot(a.x - awaken.x, a.y - awaken.y) - Math.hypot(b.x - awaken.x, b.y - awaken.y));
  return (
    <div className={`wake ${lit ? 'is-lit' : ''} ${rising ? 'is-rising' : ''}`} style={{ '--wx': `${awaken.x}%`, '--wy': `${awaken.y}%` } as CSSProperties}>
      <div className="wake__warm" style={{ backgroundImage: `url(${src})` }} />
      <div className="wake__cold" />
      {order.map((w, i) => (
        <span key={i} className="wake__window" style={{ left: `${w.x}%`, top: `${w.y}%`, '--d': `${2 + i * 0.45}s` } as CSSProperties} />
      ))}
      <div className="wake__garland">
        {Array.from({ length: 18 }, (_, i) => (
          <i key={i} style={{ left: `${((i + 0.5) / 18) * 100}%`, top: `${6 + Math.abs(Math.sin(((i + 0.5) / 18) * Math.PI * 6)) * 22}px`, color: GARLAND[i % GARLAND.length], '--d': `${14 + (i % 6) * 0.35}s` } as CSSProperties} />
        ))}
      </div>
      {awaken.figures.map((id, i) => (
        <img key={id} className={`wake__figure wake__figure--${i}`} src={mediaUrl(id)} alt="" style={{ '--d': `${i * 1.8}s` } as CSSProperties} />
      ))}
    </div>
  );
}

type FrostSpot = NonNullable<AdventureStepView['frost']>;

/** Fast pseudoslump (samma sprickor varje gång). */
const rnd = (n: number) => {
  const x = Math.sin(n * 12.9898) * 43758.5453;
  return x - Math.floor(x);
};
/** Sprickor från mitten (0–100 i en kvadrat): sicksackande huvudsprickor med en gren var, i den ordning de spricker upp. */
const CRACKS = (() => {
  const main: string[] = [];
  const branches: string[] = [];
  for (let i = 0; i < 12; i++) {
    let a = (i / 12) * Math.PI * 2 + rnd(i + 1) * 0.45;
    let x = 50;
    let y = 50;
    let d = 'M50 50';
    const step = (30 + rnd(i + 40) * 16) / 5;
    for (let s = 1; s <= 5; s++) {
      a += (rnd(i * 7 + s) - 0.5) * 0.8;
      x += Math.cos(a) * step;
      y += Math.sin(a) * step;
      d += ` L${x.toFixed(1)} ${y.toFixed(1)}`;
      if (s === 2) {
        const b = a + (rnd(i + 90) > 0.5 ? 0.9 : -0.9);
        branches.push(`M${x.toFixed(1)} ${y.toFixed(1)} L${(x + Math.cos(b) * step * 0.9).toFixed(1)} ${(y + Math.sin(b) * step * 0.9).toFixed(1)} L${(x + Math.cos(b + 0.3) * step * 1.8).toFixed(1)} ${(y + Math.sin(b + 0.3) * step * 1.8).toFixed(1)}`);
      }
    }
    main.push(d);
  }
  // Ordningen sprids runt klockan i stället för medsols.
  const order = main.map((d, i) => ({ d, k: rnd(i + 200) })).sort((p, q) => p.k - q.k).map((p) => p.d);
  return [...order, ...branches];
})();

/**
 * Frost som spricker (story.frost, generell): ett frostlager över (x, y). Vid [scen: spricka] skakar bilden svagt,
 * sprickorna växer fram en i taget, varmt ljus tänds i dem och frosten tunnas ut. Animationer ovanpå riktiga bilder.
 */
function Frost({ spot, cracking }: { spot: FrostSpot; cracking: boolean }) {
  return (
    <div className={`frost ${cracking ? 'is-cracking' : ''}`} style={{ left: `${spot.x}%`, top: `${spot.y}%`, width: `${spot.size}%` }}>
      <div className="frost__ice" />
      <div className="frost__glow" />
      <svg viewBox="0 0 100 100" aria-hidden="true">
        {CRACKS.map((d, i) => (
          <path key={i} d={d} pathLength={1} style={{ '--d': `${i < 12 ? i * 0.55 : 3 + (i - 12) * 0.5}s` } as CSSProperties} />
        ))}
      </svg>
    </div>
  );
}

export function Scene({ scene, mediaId, awaken = null, frost = null, cues = [] }: { scene: AdventureScene; mediaId: string | null; awaken?: Awaken | null; frost?: FrostSpot | null; cues?: string[] }) {
  // En film som stegets bild spelas i bildramen (LiveStage); bakom den står scenens egen bakgrund kvar.
  const film = useVideoMedia([mediaId])(mediaId);
  if (!mediaId && (scene === 'haga' || scene === 'studio')) return <AlbertScene scene={scene} />;
  if (!mediaId && isRoyalScene(scene) && !awaken) return <RoyalScene scene={scene} />;
  // Staden vaknar fungerar även med temats inbyggda bild (t.ex. Stora salen i lucka 10), inte bara med egen bakgrund.
  const photo = mediaId ? mediaUrl(mediaId) : awaken ? (royalImage(scene) ?? hogwartsImage(scene)) : null;
  if (!mediaId && isHogwartsScene(scene) && !photo) return <HogwartsScene scene={scene} />;
  if (!mediaId && (scene === 'castle' || scene === 'corridor' || scene === 'cellar')) return <CastleScene scene={scene} />;
  // Senaste scenhändelsen ([scen: namn]) som klass och ett nytt lager per händelse, så att temats CSS kan animera den
  // (t.ex. skak, blixt och ljudord i lucka 9). Utan regler i temat syns ingenting.
  const latest = cues[cues.length - 1];
  return (
    <div className={`scene scene--${scene} ${awaken && photo ? 'scene--awaken' : ''} ${frost && cues.includes('spricka') ? 'is-ringing' : ''} ${latest ? `scene--cue-${latest}` : ''}`} aria-hidden="true">
      <div className="scene__photo" style={photo && !film ? { backgroundImage: `url(${photo})` } : undefined} />
      {awaken && photo && <Awakening src={photo} awaken={awaken} cues={cues} />}
      {frost && mediaId && <Frost spot={frost} cracking={cues.includes('spricka')} />}
      <div className="scene__shade" />
      {scene === 'celebration' && <div className="scene__rays" />}
      {latest && <div key={`cue-${cues.length}`} className={`scene__cue scene__cue--${latest}`} />}
      {flakes.map((s, i) => (
        <span key={i} className="scene__flake" style={s} />
      ))}
    </div>
  );
}

/**
 * Bildram överst i steget (återanvändbar): scenens bild eller egen bakgrund, tydligt synlig, med en stor animation
 * som flyger över. Tar en bestämd höjd så att resten av steget inte trycks undan.
 */
export function Banner({ scene, mediaId, name, large = false }: { scene: AdventureScene; mediaId: string | null; name: string; large?: boolean }) {
  const image = mediaId ? mediaUrl(mediaId) : (royalImage(scene) ?? hogwartsImage(scene));
  return (
    <div className={`adv-banner adv-banner--${scene} ${large ? 'adv-banner--large' : ''} adv-banner--actor-${name}`} aria-hidden="true">
      <div className="adv-banner__photo" style={image ? { backgroundImage: `url(${image})` } : undefined} />
      <div className="adv-banner__glow" />
      {flakes.slice(0, 14).map((s, i) => (
        <span key={i} className="scene__flake" style={s} />
      ))}
      <div className="adv-banner__flight">
        <Lottie name={name} className="adv-banner__actor" />
      </div>
    </div>
  );
}

/** Om scenen har en animerad figur (för upphovet). */
export const hasActor = (scene: AdventureScene) => !!ACTOR[scene];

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
