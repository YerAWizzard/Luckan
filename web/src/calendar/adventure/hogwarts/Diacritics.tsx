import type { ReactNode } from 'react';

/**
 * Brevets typsnitt (DearMrPotter, 4PrivetDrive, Lumos) saknar Å, Ä och Ö. Bokstaven skrivs därför i brevets typsnitt
 * och prickarna eller ringen läggs ovanpå (EB Garamond), placerade efter typsnittets mått i hogwarts.css (.hw-dia).
 * Ord med en sådan bokstav radbryts aldrig mitt i.
 */
const DIA: Record<string, [string, 'uml' | 'ring']> = { å: ['a', 'ring'], ä: ['a', 'uml'], ö: ['o', 'uml'], Å: ['A', 'ring'], Ä: ['A', 'uml'], Ö: ['O', 'uml'] };

export function Dia({ text }: { text: string }): ReactNode {
  if (!/[åäöÅÄÖ]/.test(text)) return text;
  return text.split(/(\s+)/).map((word, i) =>
    /[åäöÅÄÖ]/.test(word) ? (
      <span key={i} className="hw-dia-word" aria-label={word}>
        {word.split(/([åäöÅÄÖ])/).map((p, j) =>
          DIA[p] ? (
            <span key={j} className={`hw-dia hw-dia--${DIA[p][1]} ${p === p.toUpperCase() ? 'is-cap' : ''}`} aria-hidden="true">
              {DIA[p][0]}
            </span>
          ) : (
            <span key={j} aria-hidden="true">{p}</span>
          ),
        )}
      </span>
    ) : (
      word
    ),
  );
}

/** Bredd (em) i 4PrivetDrive och EB Garamond, för kuvertets SVG-text där CSS inte kan placera prickarna. */
const W: Record<string, number> = { a: 0.468, o: 0.539, A: 0.905, O: 0.851 };
const MARK = { uml: { ch: '\u00a8', w: 0.3, bottom: 0.508 }, ring: { ch: '\u02da', w: 0.2, bottom: 0.48 } };

/** SVG-tspans för kuvertets adress i 4PrivetDrive: x-höjd 0.5 em, versalhöjd 0.7 em. */
export function DiaSvg({ text }: { text: string }): ReactNode {
  if (!/[åäöÅÄÖ]/.test(text)) return text;
  const out: ReactNode[] = [];
  let pending: { dx: number; dy: number } | null = null;
  text.split(/([åäöÅÄÖ])/).forEach((p, i) => {
    if (!p) return;
    const shift = pending;
    pending = null;
    if (!DIA[p]) {
      out.push(shift ? <tspan key={i} dx={`${shift.dx}em`} dy={`${shift.dy}em`}>{p}</tspan> : p);
      return;
    }
    const [base, kind] = DIA[p];
    const m = MARK[kind];
    const lift = (p === p.toUpperCase() ? 0.7 : 0.5) + 0.06 - m.bottom;
    out.push(shift ? <tspan key={i} dx={`${shift.dx}em`} dy={`${shift.dy}em`}>{base}</tspan> : <tspan key={i}>{base}</tspan>);
    out.push(
      <tspan key={`${i}m`} className="hw-address__mark" dx={`${-(W[base] / 2 + m.w / 2)}em`} dy={`${-lift}em`}>
        {m.ch}
      </tspan>,
    );
    pending = { dx: W[base] / 2 - m.w / 2, dy: lift };
  });
  if (pending) out.push(<tspan key="end" dx={`${(pending as { dx: number }).dx}em`} dy={`${(pending as { dy: number }).dy}em`}>{'\u200b'}</tspan>);
  return out;
}
