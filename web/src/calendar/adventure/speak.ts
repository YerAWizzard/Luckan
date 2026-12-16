import { useEffect, useRef } from 'react';
import { effectEnded, sound, type Playback } from '../sound';
import { voiceUrl } from '../voice';

/**
 * Läser upp en kort replik (toss, bins, melody m.fl.) med inspelad röst om en finns (voiceUrl, sound.voice, samma väg som
 * Greeting och Sequence). Saknas filen visas repliken bara som text, utan fel. En ny replik avbryter den förra.
 * Löftet blir klart när repliken har talat färdigt (eller direkt om den inte spelas).
 */
export function useSpeaker() {
  const current = useRef<Playback | null>(null);
  const run = useRef(0);
  useEffect(
    () => () => {
      run.current++;
      current.current?.pause();
    },
    [],
  );
  return (text: string | undefined): Promise<void> => {
    const id = ++run.current;
    current.current?.pause();
    current.current = null;
    if (!text) return Promise.resolve();
    return voiceUrl(text).then((url) => {
      if (!url || run.current !== id) return;
      current.current = sound.voice(url);
      if (current.current) return effectEnded(current.current);
    });
  };
}
