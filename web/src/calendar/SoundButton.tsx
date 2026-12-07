import { unlockAudio, useAudioBlocked } from './audioEngine';
import { sound, useMuted } from './sound';

/**
 * Ljudknappen. Är ljudmotorn spärrad (t.ex. iOS efter ett samtal, en film eller ett flikbyte) medan en replik spelas,
 * blir knappen en uppmaning: ett klick återupptar ljudet (unlockAudio) i stället för att stänga av det.
 */
export function SoundButton({ className }: { className: string }) {
  const muted = useMuted();
  const blocked = useAudioBlocked() && !muted;
  return (
    <button
      type="button"
      className={`sound-button ${blocked ? 'is-blocked' : ''} ${className}`}
      aria-pressed={!muted}
      aria-label={blocked ? 'Tryck för att höra ljudet' : muted ? 'Slå på ljudet' : 'Stäng av ljudet'}
      onClick={blocked ? unlockAudio : sound.toggle}
    >
      {muted ? '🔇' : blocked ? '🔈' : '🎵'}
      {blocked && (
        <span className="sound-button__hint" aria-hidden="true">
          Tryck för ljud
        </span>
      )}
    </button>
  );
}
