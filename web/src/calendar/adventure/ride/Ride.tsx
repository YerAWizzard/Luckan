import { useEffect, useRef, type CSSProperties } from 'react';
import { mediaUrl } from '../../../api';
import './ride.css';

interface Props {
  /** Stegets foto av karusellen. */
  photo: string | null;
  items: string[];
  media: Record<string, string>;
  /** Tända lampor per sak: den visuella ledtråden. */
  lamps: Record<string, number>;
  /** Saker som redan står på plats i raden (deras gungor är tomma). */
  taken: string[];
  done: boolean;
  disabled: boolean;
  onPick: (item: string) => void;
}

/** Ett varv i sekunder: lugnt medan man räknar lampor, fortare när pusslet är löst. */
const TURN = 17;
const TURN_DONE = 5;

/**
 * Karusellen i parpusslets vyvariant ride: sakerna åker runt i gungor framför stegets foto, med olika många tända lampor.
 * Ett klick fångar saken och ställer den på nästa lediga plats i raden. Rörelsen skrivs rakt i DOM (rAF). Gungorna saktar in
 * när man pekar eller fokuserar på en, så att de går att träffa. Vid reducerad rörelse hänger de stilla.
 */
export function Ride({ photo, items, media, lamps, taken, done, disabled, onPick }: Props) {
  const root = useRef<HTMLDivElement>(null);
  const hold = useRef(false);
  const most = Math.max(1, ...Object.values(lamps));
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const swings = [...el.querySelectorAll<HTMLElement>('.ride-swing')];
    const chains = [...el.querySelectorAll<SVGLineElement>('.ride-chains line')];
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let angle = 0.35;
    let speed = 0;
    let last = performance.now();
    let raf = 0;
    const draw = () => {
      swings.forEach((s, i) => {
        const a = angle + (i / swings.length) * Math.PI * 2;
        const depth = (Math.sin(a) + 1) / 2; // 0 = bakom, 1 = närmast
        const x = 50 + Math.cos(a) * 37;
        const y = 49 + Math.sin(a) * 19;
        s.style.left = `${x}%`;
        s.style.top = `${y}%`;
        s.style.zIndex = String(2 + Math.round(depth * 10));
        s.style.setProperty('--depth', (0.78 + depth * 0.22).toFixed(3));
        s.style.setProperty('--lean', `${(-Math.cos(a) * (4 + speed * 8)).toFixed(1)}deg`);
        chains[i]?.setAttribute('x1', String(50 + Math.cos(a) * 15));
        chains[i]?.setAttribute('y1', String(13 + Math.sin(a) * 4));
        chains[i]?.setAttribute('x2', String(x));
        chains[i]?.setAttribute('y2', String(y - 8));
      });
    };
    const loop = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const target = (Math.PI * 2) / (done ? TURN_DONE : TURN) / (hold.current && !done ? 4 : 1);
      speed += (target - speed) * Math.min(1, dt * 2.2);
      angle += speed * dt;
      draw();
      raf = requestAnimationFrame(loop);
    };
    draw();
    if (!still) raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [done, items.length]);
  const slow = (on: boolean) => () => {
    hold.current = on;
  };
  return (
    <div ref={root} className={`ride ${done ? 'is-done' : ''}`}>
      {photo && <img className="ride-photo" src={mediaUrl(photo)} alt="" draggable={false} />}
      <svg className="ride-chains" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
        {items.map((x) => (
          <line key={x} vectorEffect="non-scaling-stroke" />
        ))}
      </svg>
      {items.map((x) => {
        const n = lamps[x] ?? 0;
        const empty = taken.includes(x);
        return (
          <button
            key={x}
            type="button"
            className={`ride-swing ${empty ? 'is-empty' : ''}`}
            disabled={disabled || empty || done}
            aria-label={`${x}, ${n} tända lampor`}
            onClick={() => onPick(x)}
            onPointerEnter={slow(true)}
            onPointerLeave={slow(false)}
            onFocus={slow(true)}
            onBlur={slow(false)}
          >
            <span className="ride-lamps" aria-hidden="true">
              {Array.from({ length: most }, (_, i) => (
                <i key={i} className={i < n ? 'is-on' : ''} style={{ '--i': i } as CSSProperties} />
              ))}
            </span>
            <span className="ride-seat">{media[x] && <img src={mediaUrl(media[x])} alt="" draggable={false} />}</span>
          </button>
        );
      })}
    </div>
  );
}
