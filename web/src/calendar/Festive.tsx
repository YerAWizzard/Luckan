import type { CSSProperties } from 'react';
import { Lottie, preloadLottie } from './Lottie';

// Ordningen får inte ändras: lucka N får ANIMATIONS[N % 10]. Lucka 25 ska ha 'spis'
// (öppna spisen och fåtöljen, godkänd och bevarad för återanvändning, se docs/MODULES.md).
// Nya motiv läggs sist, och då ändras fördelningen, så kontrollera lucka 25 först.
const ANIMATIONS = ['slade', 'gran', 'tomte-sack', 'snoglob', 'tomte-gran', 'spis', 'renar', 'tomte-paket', 'tomte-bakom-gran', 'sladtur'];

/** Samma lucka får alltid samma animation, och grannluckor får olika. */
function motif(label: string) {
  const n = /^\d+$/.test(label) ? Number(label) : [...label].reduce((s, c) => s + c.charCodeAt(0), 0);
  return ANIMATIONS[n % ANIMATIONS.length];
}

const flakes = Array.from({ length: 36 }, (_, i) => ({
  left: `${(i * 61.8) % 100}%`,
  '--size': `${4 + (i % 4) * 2}px`,
  '--time': `${8 + (i % 6) * 1.7}s`,
  '--delay': `${-((i * 1.37) % 14)}s`,
}) as CSSProperties);

/** Hämtar luckans animation medan den öppnas. */
export const preloadFigure = (label: string) => preloadLottie(motif(label));

/** Kalenderns egen målning, mjukt suddad, bakom innehållet. En egen bild på luckan visas i stället. */
export function Festive({ ownImage }: { ownImage?: string }) {
  return (
    <div className="festive" aria-hidden="true">
      <div className={`festive__photo ${ownImage ? 'is-own' : ''}`} style={ownImage ? { backgroundImage: `url("${ownImage}")` } : undefined} />
      <div className="festive__shade" />
      {flakes.map((s, n) => (
        <span key={n} className="scene__flake" style={s} />
      ))}
    </div>
  );
}

export function FestiveFigure({ label, delay }: { label: string; delay?: number }) {
  return <Lottie name={motif(label)} className="festive__figure" delay={delay} />;
}
