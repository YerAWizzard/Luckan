import { useMemo } from 'react';

/** Diskret snöfall i CSS. Stängs av automatiskt vid "reducerad rörelse". */
export function Snowfall({ count = 40 }: { count?: number }) {
  const flakes = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => {
        const r = (n: number) => {
          const v = Math.sin((i + 1) * n) * 10000;
          return v - Math.floor(v);
        };
        return {
          left: `${r(12.9) * 100}%`,
          size: `${2 + r(78.2) * 4}px`,
          duration: `${9 + r(37.7) * 12}s`,
          delay: `${-r(93.1) * 20}s`,
          drift: `${(r(45.3) - 0.5) * 60}px`,
          opacity: 0.35 + r(11.1) * 0.5,
        };
      }),
    [count],
  );
  return (
    <div className="snow" aria-hidden="true">
      {flakes.map((f, i) => (
        <span
          key={i}
          style={{ left: f.left, width: f.size, height: f.size, animationDuration: f.duration, animationDelay: f.delay, opacity: f.opacity, ['--drift' as string]: f.drift }}
        />
      ))}
    </div>
  );
}
