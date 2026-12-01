import type { CSSProperties } from 'react';
import type { MediaRef, Rect } from '../types';

/** Tid från att luckan lyfts fram tills innehållet visas. Stämmer med door-opening.css. */
export const REVEAL_MS = 2500;
/** Övertoningen efter REVEAL_MS innan helskärmsvyn tas bort. */
export const FADE_MS = 450;

const STRIPS = 9;

/** Luckor vid vänsterkanten får gångjärnet till höger så att det öppna bladet ryms i kalendern. */
export function hingeFor(rect: Rect): 'left' | 'right' {
  return rect.x < rect.w * 0.75 ? 'right' : 'left';
}

/** Luckans utseende och plats på skärmen, avläst från kalendern när den öppnas. */
export interface OpeningScene {
  doorId: string;
  label: string;
  back: MediaRef | null;
  hasFront: boolean;
  width: number;
  height: number;
  fromX: number;
  fromY: number;
  fromScale: number;
  radius: string;
  front: CSSProperties;
  text: CSSProperties;
}

export function captureScene(el: HTMLElement, door: { id: string; label: string; front: MediaRef | null }, back: MediaRef | null): OpeningScene {
  const r = el.getBoundingClientRect();
  const front = getComputedStyle(el.querySelector('.door__front')!);
  const text = getComputedStyle(el.querySelector('.door__front .door__label')!);
  // Bladet behöver plats bredvid och framför luckan, därför fyller den inte hela bredden.
  const scale = Math.min((window.innerWidth * 0.54) / r.width, (window.innerHeight * 0.56) / r.height);
  const size = Math.min(scale, 620 / Math.max(r.width, r.height));
  return {
    doorId: door.id,
    label: door.label,
    back,
    hasFront: !!door.front,
    width: r.width * size,
    height: r.height * size,
    fromX: r.left + r.width / 2 - window.innerWidth / 2,
    fromY: r.top + r.height / 2 - window.innerHeight / 2,
    fromScale: 1 / size,
    radius: getComputedStyle(el).borderRadius,
    front: { backgroundColor: front.backgroundColor, backgroundImage: front.backgroundImage, backgroundSize: 'cover', backgroundPosition: 'center' },
    text: { color: text.color, fontFamily: text.fontFamily, fontSize: parseFloat(text.fontSize) * size, background: door.front ? text.backgroundColor : undefined },
  };
}

// Fast spridning: samma gnistor varje gång, ingen slump vid omritning.
const golden = (i: number) => (i * 137.508 * Math.PI) / 180;
const SPARKS = Array.from({ length: 34 }, (_, i) => {
  const d = 30 + ((i * 29) % 60);
  return {
    '--dx': `${(Math.cos(golden(i)) * d).toFixed(1)}vmin`,
    '--dy': `${(Math.sin(golden(i)) * d).toFixed(1)}vmin`,
    '--size': `${8 + ((i * 7) % 16)}px`,
    '--delay': `${1050 + ((i * 53) % 900)}ms`,
  } as CSSProperties;
});
const SCRAPS = Array.from({ length: 14 }, (_, i) => ({
  '--y': `${(i * 37) % 100}%`,
  '--dx': `${8 + ((i * 17) % 22)}vmin`,
  '--dy': `${18 + ((i * 23) % 34)}vmin`,
  '--turn': `${200 + ((i * 97) % 500)}deg`,
  '--delay': `${880 + ((i * 41) % 260)}ms`,
}) as CSSProperties);
const DUST = Array.from({ length: 22 }, (_, i) => ({
  left: `${(i * 61.8) % 100}%`,
  top: `${20 + ((i * 43) % 75)}%`,
  '--size': `${3 + (i % 5) * 2}px`,
  '--delay': `${500 + ((i * 131) % 1200)}ms`,
}) as CSSProperties);

/** En lodrät remsa av kartongen. Remsorna sitter i varandra så att små vinklar adderas till en böj. */
function Strip({ i, scene }: { i: number; scene: OpeningScene }) {
  const style = {
    '--peel': `${i === 0 ? -5 : -(1.5 + i * 1.5)}deg`,
    '--rest': `${i === 0 ? -64 : -6}deg`,
    '--shade': (0.12 + (i / STRIPS) * 0.22).toFixed(2),
    left: i === 0 ? 0 : '100%',
    width: i === 0 ? `${100 / STRIPS}%` : '100%',
  } as CSSProperties;
  const art = (offset: number): CSSProperties => ({ left: `${-offset * 100}%`, width: `${STRIPS * 100}%`, borderRadius: scene.radius });
  return (
    <div className={`strip ${i === 0 ? 'strip--hinge' : ''}`} style={style}>
      <div className="strip__face strip__face--front">
        <div className="strip__art" style={{ ...art(i), ...scene.front }}>
          <span className="strip__perforation" />
          <span className={`strip__label ${scene.hasFront ? 'has-image' : ''}`} style={scene.text}>
            {scene.label}
          </span>
          <span className="strip__shade" />
        </div>
      </div>
      <div className="strip__face strip__face--back">
        <div className="strip__art strip__art--back" style={art(STRIPS - 1 - i)}>
          <span className="strip__shade strip__shade--back" />
        </div>
      </div>
      {i < STRIPS - 1 && <Strip i={i + 1} scene={scene} />}
    </div>
  );
}

/** Helskärmsöppningen, gemensam för alla kalendrar. Klick hoppar direkt till innehållet. */
export function DoorOpening({ scene, leaving, onSkip }: { scene: OpeningScene; leaving: boolean; onSkip: () => void }) {
  const vars = {
    '--w': `${scene.width}px`,
    '--h': `${scene.height}px`,
    '--from-x': `${scene.fromX}px`,
    '--from-y': `${scene.fromY}px`,
    '--from-scale': scene.fromScale,
  } as CSSProperties;
  return (
    <div className={`opening ${leaving ? 'is-leaving' : ''}`} style={vars} onClick={onSkip}>
      <span className="visually-hidden" role="status">
        Öppnar lucka {scene.label}
      </span>
      <div className="opening__veil" />
      <div className="opening__camera" aria-hidden="true">
        <div className="opening__flyer">
          <div className="opening__halo" />
          <div className="opening__rays" />
          <div className="opening__tug">
            <div className="opening__hole" style={{ borderRadius: scene.radius }}>
              {scene.back && <div className="opening__picture" style={{ backgroundImage: `url(${scene.back.url})` }} />}
              <div className="opening__light" />
              <div className="opening__depth" />
              <div className="opening__cast" />
            </div>
            <div className="opening__torn" style={{ borderRadius: scene.radius }} />
            <div className="opening__paper">
              <Strip i={0} scene={scene} />
            </div>
            {SCRAPS.map((s, i) => (
              <span key={i} className="scrap" style={s} />
            ))}
          </div>
        </div>
      </div>
      <div className="opening__fx" aria-hidden="true">
        {DUST.map((s, i) => (
          <span key={i} className="dust" style={s} />
        ))}
        {SPARKS.map((s, i) => (
          <span key={i} className={`spark spark--${i % 3}`} style={s} />
        ))}
      </div>
      <div className="opening__flash" />
    </div>
  );
}

/** Hämtar bilden bakom luckan innan den öppnas, men väntar aldrig länge på den. */
export async function preloadImage(url: string | undefined, maxMs = 600) {
  if (!url) return;
  const img = new Image();
  img.src = url;
  await Promise.race([img.decode().catch(() => undefined), new Promise((r) => setTimeout(r, maxMs))]);
}
