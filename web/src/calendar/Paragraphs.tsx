import type { ReactNode } from 'react';

/** En rad i en punktlista: börjar med "• " eller "- ". */
const BULLET = /^\s*[•-]\s+/;

/**
 * Text från admin: tom rad = nytt stycke, radbrytning = ny rad. Ett stycke där varje rad börjar med "• " eller "- "
 * blir en punktlista (gemensam, .ds-list i design-system.css).
 */
export function Paragraphs({ text, render }: { text: string; render?: (line: string) => ReactNode }) {
  if (!text) return null;
  const show = (line: string) => (render ? render(line) : line);
  return (
    <>
      {text.split(/\n{2,}/).map((p, i) => {
        const lines = p.split('\n');
        if (lines.length > 0 && lines.every((l) => BULLET.test(l)))
          return (
            <ul key={i} className="ds-list">
              {lines.map((l, j) => (
                <li key={j}>{show(l.replace(BULLET, ''))}</li>
              ))}
            </ul>
          );
        return (
          <p key={i}>
            {lines.map((line, j, arr) => (
              <span key={j}>
                {show(line)}
                {j < arr.length - 1 && <br />}
              </span>
            ))}
          </p>
        );
      })}
    </>
  );
}
