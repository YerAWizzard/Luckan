import type { ReactNode } from 'react';

/** Stycken och radbrytningar. render kan byta hur en rad skrivs ut (t.ex. brevets å, ä och ö). */
export function Paragraphs({ text, render }: { text: string; render?: (line: string) => ReactNode }) {
  if (!text) return null;
  return (
    <>
      {text.split(/\n{2,}/).map((p, i) => (
        <p key={i}>
          {p.split('\n').map((line, j, arr) => (
            <span key={j}>
              {render ? render(line) : line}
              {j < arr.length - 1 && <br />}
            </span>
          ))}
        </p>
      ))}
    </>
  );
}
