import type { ReactNode } from 'react';

/**
 * Illustrerade ingredienser för trolldrycker (egna teckningar). Nyckeln är ingrediensens id i luckans data; saknas
 * en teckning visas ingrediensens ikon. Lägg till nya teckningar här så kan alla luckor använda dem.
 */
const ART: Record<string, ReactNode> = {
  kanel: (
    <>
      <rect x="9" y="16" width="32" height="8" rx="4" transform="rotate(-24 25 20)" fill="#8a4a20" stroke="#4a230c" strokeWidth="1.4" />
      <rect x="9" y="25" width="32" height="8" rx="4" transform="rotate(-24 25 29)" fill="#a35a28" stroke="#4a230c" strokeWidth="1.4" />
      <path d="M12 26 q2 -3 5 -2 M12 35 q2 -3 5 -2" stroke="#e0a060" strokeWidth="1.2" fill="none" />
      <path d="M18 19 l18 -8 M18 28 l18 -8" stroke="#c07a40" strokeWidth="1" opacity=".7" />
    </>
  ),
  sno: (
    <g stroke="#dff3ff" strokeWidth="2.4" strokeLinecap="round" fill="none">
      {[0, 60, 120].map((a) => (
        <g key={a} transform={`rotate(${a} 24 24)`}>
          <path d="M24 6 V42" />
          <path d="M24 12 l-5 -4 M24 12 l5 -4 M24 36 l-5 4 M24 36 l5 4 M24 19 l-4 -3 M24 19 l4 -3 M24 29 l-4 3 M24 29 l4 3" strokeWidth="1.6" />
        </g>
      ))}
      <circle cx="24" cy="24" r="3" fill="#9fd6ff" stroke="none" />
    </g>
  ),
  mistel: (
    <>
      <path d="M24 26 C14 24 8 16 10 8 C18 10 24 16 24 26 Z" fill="#5f8f3a" stroke="#2f4f1a" strokeWidth="1.3" />
      <path d="M24 26 C34 24 40 16 38 8 C30 10 24 16 24 26 Z" fill="#6fa044" stroke="#2f4f1a" strokeWidth="1.3" />
      <path d="M24 26 V40" stroke="#5a4020" strokeWidth="2" />
      {[
        [19, 30],
        [24, 33],
        [29, 30],
        [22, 37],
        [27, 38],
      ].map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r="3.4" fill="#eef1ff" stroke="#8a96d8" strokeWidth="1" />
      ))}
    </>
  ),
  drake: (
    <>
      {[
        [14, 12, '#c0392b'],
        [30, 12, '#d0402c'],
        [22, 22, '#e2553a'],
        [12, 30, '#b53225'],
        [32, 30, '#c84030'],
      ].map(([x, y, c], i) => (
        <path key={i} d={`M${x} ${y} q8 0 8 8 q0 8 -8 10 q-8 -2 -8 -10 q0 -8 8 -8 Z`} fill={c as string} stroke="#5e130b" strokeWidth="1.3" />
      ))}
      <path d="M16 15 q3 -1 5 2 M24 25 q3 -1 5 2 M32 15 q3 -1 5 2" stroke="#ffb08a" strokeWidth="1.2" fill="none" />
    </>
  ),
  ingefara: (
    <>
      <path d="M8 30 C8 22 16 20 20 24 C22 16 30 14 32 20 C38 16 44 22 40 28 C44 34 36 40 30 36 C26 42 16 42 14 36 C8 38 6 34 8 30 Z" fill="#e1b36a" stroke="#7a5420" strokeWidth="1.5" />
      <path d="M14 30 q4 2 8 0 M26 24 q3 3 7 2 M28 33 q3 1 6 -1" stroke="#a67c38" strokeWidth="1.2" fill="none" />
      <circle cx="20" cy="24" r="1.6" fill="#a67c38" />
    </>
  ),
  pepparkaka: (
    <>
      <path d="M24 40 C10 30 6 22 8 16 C10 9 19 8 24 15 C29 8 38 9 40 16 C42 22 38 30 24 40 Z" fill="#b86a2c" stroke="#6a3410" strokeWidth="1.5" />
      <path d="M24 35 C14 28 12 22 13 18 C14 14 19 13 24 19 C29 13 34 14 35 18 C36 22 34 28 24 35 Z" fill="none" stroke="#fff" strokeWidth="1.6" strokeDasharray="2.5 2" />
      <circle cx="20" cy="23" r="1.4" fill="#fff" />
      <circle cx="28" cy="23" r="1.4" fill="#fff" />
    </>
  ),
  enhorning: (
    <>
      <path d="M10 40 C16 30 8 22 16 14 C22 8 30 12 28 18 C26 24 34 26 38 18" stroke="#fdf4ff" strokeWidth="3" fill="none" strokeLinecap="round" />
      <path d="M14 40 C20 30 12 22 20 15" stroke="#e7c6ff" strokeWidth="1.6" fill="none" strokeLinecap="round" />
      {[
        [38, 12],
        [8, 22],
        [30, 34],
      ].map(([x, y], i) => (
        <path key={i} d={`M${x} ${y - 4} l1.2 3 3 1 -3 1 -1.2 3 -1.2 -3 -3 -1 3 -1 Z`} fill="#fff6c8" />
      ))}
    </>
  ),
};

export const hasIngredientArt = (id: string) => id in ART;

/** Ingrediensens teckning, eller ikonen om ingen teckning finns. */
export function IngredientArt({ id, icon, className = '' }: { id: string; icon?: string; className?: string }) {
  const art = ART[id];
  if (!art) return <span className={`hw-ing-art hw-ing-art--icon ${className}`}>{icon || '🧪'}</span>;
  return (
    <svg className={`hw-ing-art ${className}`} viewBox="0 0 48 48" aria-hidden="true">
      {art}
    </svg>
  );
}
