import { useEffect, useRef, useState } from 'react';
import { sound } from '../../sound';

/**
 * Spelknapp för ett ljudklipp i en quizfråga (musikquiz). Klippet spelas från start till end sekunder (sound.clip) och
 * stoppas när frågan byts, när ett svar låses (stop) eller när knappen trycks igen. Visas bara när frågan har ett klipp.
 */
export function AudioClip({ src, start, end, stop = false, label = 'Spela klippet' }: { src: string; start: number; end: number; stop?: boolean; label?: string }) {
  const audio = useRef<HTMLAudioElement | null>(null);
  const [playing, setPlaying] = useState(false);
  const [progress, setProgress] = useState(0);

  const halt = () => {
    audio.current?.pause();
    audio.current = null;
    setPlaying(false);
  };

  useEffect(() => halt, [src, start, end]);
  useEffect(() => {
    if (stop) halt();
  }, [stop]);

  function toggle() {
    if (playing) return halt();
    const a = sound.clip(src, start, end);
    audio.current = a;
    setPlaying(true);
    setProgress(0);
    const length = Math.max(1, end - start);
    a.addEventListener('timeupdate', () => setProgress(Math.min(1, Math.max(0, (a.currentTime - start) / length))));
    a.addEventListener(
      'pause',
      () => {
        if (audio.current === a) audio.current = null;
        setPlaying(false);
      },
      { once: true },
    );
  }

  return (
    <div className={`ds-clip ${playing ? 'is-playing' : ''}`}>
      <button type="button" className="btn btn--ghost ds-clip__button" onClick={toggle} aria-pressed={playing}>
        <span className="ds-clip__icon" aria-hidden="true">
          {playing ? '■' : '▶'}
        </span>
        {playing ? 'Stoppa' : label}
      </button>
      <span className="ds-clip__bar" aria-hidden="true">
        <span style={{ transform: `scaleX(${playing ? progress : 0})` }} />
      </span>
    </div>
  );
}
