import { sound, useMuted } from './sound';

export function SoundButton({ className }: { className: string }) {
  const muted = useMuted();
  return (
    <button type="button" className={`sound-button ${className}`} aria-pressed={!muted} aria-label={muted ? 'Slå på ljudet' : 'Stäng av ljudet'} onClick={sound.toggle}>
      {muted ? '🔇' : '🎵'}
    </button>
  );
}
