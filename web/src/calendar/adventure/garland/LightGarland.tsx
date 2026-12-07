import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import { playEffect } from '../../sound';

/** Inställningar för ljusslingan (stegets garland, redigeras i admin). Tomma ljud = standardljuden nedan. */
export interface GarlandConfig {
  /** Sekunder för ljusvågen ett varv runt rutan. */
  seconds: number;
  /** Antal lampor (0 = efter rutans storlek). */
  lamps?: number;
  click?: string;
  rise?: string;
  finish?: string;
}

/** Från klicket (första lampan) till att vågen börjar gå runt. */
const LEAD = 0.25;
const COLORS = ['red', 'gold', 'green', 'gold'] as const;

/**
 * Ljusslinga runt stegets ruta (generell, alla teman). Släckt tills on blir sant; då tänds första lampan med ett klick,
 * en ljusvåg går medurs runt rutan med ett stegrande ljud och hela slingan blossar upp med ett festligt avslut.
 * Ljud och lampor styrs av samma tidslinje (LEAD och seconds): lamporna får sina fördröjningar som CSS-variabler och
 * ljuden startas med setTimeout från samma startpunkt. Slingan fortsätter lysa efteråt.
 * Placering i CSS: utanför rutan på desktop, längs rutans kant på mobil (ingen horisontell scroll), bakom innehållet.
 */
export function LightGarland({ config, on }: { config: GarlandConfig; on: boolean }) {
  const svg = useRef<SVGSVGElement>(null);
  const path = useRef<SVGPathElement>(null);
  const [size, setSize] = useState<{ w: number; h: number } | null>(null);
  const [lamps, setLamps] = useState<{ x: number; y: number; a: number }[]>([]);
  const [complete, setComplete] = useState(false);
  const wave = Math.min(12, Math.max(2, config.seconds || 4));

  // Rutans storlek följs, så att slingan alltid går runt hela rutan (även när texten växer).
  useLayoutEffect(() => {
    const el = svg.current;
    if (!el) return;
    const measure = () => {
      const r = el.getBoundingClientRect();
      setSize((s) => (s && Math.abs(s.w - r.width) < 1 && Math.abs(s.h - r.height) < 1 ? s : { w: Math.round(r.width), h: Math.round(r.height) }));
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Lamporna placeras jämnt längs ramen, medurs från mitten av överkanten.
  const pad = 5;
  const d = size ? outline(size.w, size.h, pad, Math.min(26, size.h / 4)) : '';
  useLayoutEffect(() => {
    const p = path.current;
    if (!p || !d) return;
    const total = p.getTotalLength();
    const n = config.lamps && config.lamps > 0 ? Math.round(config.lamps) : Math.max(16, Math.round(total / (window.innerWidth < 768 ? 30 : 36)));
    const out: { x: number; y: number; a: number }[] = [];
    // Desktop: lamporna hänger utåt från rutan. Mobil: inåt mot rutans kant, så att inget sticker ut i sidled.
    const turn = window.innerWidth < 768 ? 0 : 180;
    for (let i = 0; i < n; i++) {
      const at = (i / n) * total;
      const pt = p.getPointAtLength(at);
      const next = p.getPointAtLength(Math.min(total, at + 1));
      out.push({ x: pt.x, y: pt.y, a: (Math.atan2(next.y - pt.y, next.x - pt.x) * 180) / Math.PI + turn });
    }
    setLamps(out);
  }, [d, config.lamps]);

  // Tidslinjen: klick, stegring och avslut från samma startpunkt som lampornas fördröjningar.
  useEffect(() => {
    setComplete(false);
    if (!on) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    playEffect(config.click || 'lampa-klick', { duck: true });
    const timers: number[] = [];
    let rise: HTMLAudioElement | null = null;
    if (!reduced) timers.push(window.setTimeout(() => (rise = playEffect(config.rise || 'slinga-stegring', { duck: true })), LEAD * 1000));
    timers.push(
      window.setTimeout(
        () => {
          setComplete(true);
          playEffect(config.finish || 'slinga-final', { duck: true });
        },
        reduced ? 300 : (LEAD + wave) * 1000,
      ),
    );
    return () => {
      timers.forEach((t) => window.clearTimeout(t));
      (rise as HTMLAudioElement | null)?.pause();
    };
  }, [on, wave, config.click, config.rise, config.finish]);

  return (
    <svg ref={svg} className={`garland ${on ? 'is-on' : ''} ${complete ? 'is-complete' : ''}`} aria-hidden="true" style={{ '--wave': `${wave}s`, '--lead': `${LEAD}s` } as CSSProperties}>
      {size && (
        <>
          <path ref={path} className="garland__wire" d={d} />
          {lamps.map((l, i) => (
            <g key={i} className={`garland__lamp garland__lamp--${COLORS[i % COLORS.length]}`} transform={`translate(${l.x.toFixed(1)} ${l.y.toFixed(1)}) rotate(${l.a.toFixed(1)})`} style={{ '--f': i === 0 ? 0 : i / lamps.length, '--first': i === 0 ? 1 : 0 } as CSSProperties}>
              <rect className="garland__cap" x={-2} y={-1} width={4} height={3} rx={0.8} />
              <ellipse className="garland__bulb" cx={0} cy={6} rx={3.4} ry={5} />
            </g>
          ))}
        </>
      )}
    </svg>
  );
}

/** Rundad rektangel som börjar mitt på överkanten och går medurs. */
function outline(w: number, h: number, pad: number, r: number) {
  const x0 = pad;
  const y0 = pad;
  const x1 = w - pad;
  const y1 = h - pad;
  const cx = w / 2;
  return [
    `M ${cx} ${y0}`,
    `H ${x1 - r}`,
    `A ${r} ${r} 0 0 1 ${x1} ${y0 + r}`,
    `V ${y1 - r}`,
    `A ${r} ${r} 0 0 1 ${x1 - r} ${y1}`,
    `H ${x0 + r}`,
    `A ${r} ${r} 0 0 1 ${x0} ${y1 - r}`,
    `V ${y0 + r}`,
    `A ${r} ${r} 0 0 1 ${x0 + r} ${y0}`,
    `Z`,
  ].join(' ');
}
