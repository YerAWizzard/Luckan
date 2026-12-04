import { useEffect, type CSSProperties } from 'react';
import { hogwarts } from './hogwartsAudio';

/**
 * Sorteringshattens uppläsning av gåvan. Texten måste vara exakt densamma som i server/src/voice/characters.ts
 * (hatten.lines), eftersom röstfilen slås upp på texten (calendar/voice.ts).
 */
export const VOUCHER_LINE =
  'Ah, en gåva! En förtrollad fikapaus för två, i Hogsmeade. Eller Haga, som mugglarna envisas med att kalla det. Något varmt att dricka och något gott att äta … Och om det blir en smula över, så vet du var du hittar mig. God jul!';

const SNOW = Array.from({ length: 26 }, (_, i) => ({ x: (i * 37) % 100, d: 6 + ((i * 7) % 6), delay: -((i * 1.3) % 9), s: 2 + (i % 3) }));
const SPARKS = Array.from({ length: 18 }, (_, i) => ({ a: (i / 18) * 360, r: 60 + ((i * 29) % 70), delay: (i % 6) * 0.05 }));

/**
 * Avslöjandet för Hogwarts-vouchern (lucka 5): ett foto av ett snötäckt Hogsmeade (Wikimedia Commons, CC BY-SA 3.0,
 * se docs/IMAGE-CREDITS.md) med fallande snö och en skur av guldpartiklar ovanpå. Spelar en diskret celesta och låter sedan Sorteringshatten läsa upp gåvan.
 * Respekterar prefers-reduced-motion (se hogwarts.css).
 */
export function HogsmeadeVoucherArt() {
  useEffect(() => {
    hogwarts.effect('celesta', 0.8);
    const t = window.setTimeout(() => hogwarts.effect('sparkle', 0.7), 350);
    const v = window.setTimeout(() => void hogwarts.say(VOUCHER_LINE), 1600);
    return () => {
      window.clearTimeout(t);
      window.clearTimeout(v);
      hogwarts.stopVoice();
    };
  }, []);

  return (
    <div className="hw-hogsmeade" aria-hidden="true">
      <img className="hw-hogsmeade__photo" src="/hogwarts/hogsmeade.webp" alt="" />
      <div className="hw-hogsmeade__snow">
        {SNOW.map((f, i) => (
          <span key={i} style={{ '--x': `${f.x}%`, '--d': `${f.d}s`, '--delay': `${f.delay}s`, '--s': `${f.s}px` } as CSSProperties} />
        ))}
      </div>
      <div className="hw-hogsmeade__sparks">
        {SPARKS.map((p, i) => (
          <span key={i} style={{ '--a': `${p.a}deg`, '--r': `${p.r}px`, '--delay': `${p.delay}s` } as CSSProperties} />
        ))}
      </div>
    </div>
  );
}
