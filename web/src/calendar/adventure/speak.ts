import { useEffect, useRef } from 'react';
import { sound } from '../sound';
import { voiceUrl } from '../voice';

/**
 * Läser upp en kort replik (toss, bins, melody m.fl.) med inspelad röst om en finns (voiceUrl, sound.voice, samma väg som
 * Greeting och Sequence). Saknas filen visas repliken bara som text, utan fel. En ny replik avbryter den förra.
 */
export function useSpeaker() {
  const current = useRef<{ pause: () => void } | null>(null);
  const run = useRef(0);
  useEffect(
    () => () => {
      run.current++;
      current.current?.pause();
    },
    [],
  );
  return (text: string | undefined) => {
    const id = ++run.current;
    current.current?.pause();
    current.current = null;
    if (!text) return;
    void voiceUrl(text).then((url) => {
      if (!url || run.current !== id) return;
      current.current = sound.voice(url);
    });
  };
}
