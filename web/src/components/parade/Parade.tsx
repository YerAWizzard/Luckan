import { memo, useCallback, useEffect, useRef, useState } from 'react';
import { useElementSize, usePrefersReducedMotion } from '../../calendar/stage';
import type { ParadeActId, ParadeSettings } from '../../types';
import { ACT_IDS, actById } from './acts';
import { allowedActs, nextAct, restSeconds } from './schedule';

interface Props {
  settings?: ParadeSettings;
  /** Framför en öppen lucka. */
  front?: boolean;
  /** Fryst medan en lucka öppnas. Pausen mellan animationerna räknas inte heller ner. */
  paused?: boolean;
  /** Förhandsvisning i administrationen: bara den här, om och om igen med kort paus. */
  preview?: ParadeActId;
  /** Animationerna får spela ljud. */
  audible?: boolean;
}

/**
 * Remsan längst ner på sidan där animationerna passerar, en åt gången. Ren dekoration som aldrig fångar klick.
 * Väljer slumpvis bland tillåtna animationer (aldrig samma två gånger i rad) med slumpad paus emellan.
 */
export const Parade = memo(function Parade({ settings, front = false, paused = false, preview, audible = false }: Props) {
  const lane = useRef<HTMLDivElement>(null);
  const size = useElementSize(lane);
  const reduced = usePrefersReducedMotion();
  const allowed = preview ? [preview] : allowedActs(ACT_IDS, settings);
  const key = allowed.join(',');
  const frequency = settings?.frequency;

  // Första animationen går direkt, precis som tåget alltid har gjort.
  const [current, setCurrent] = useState(() => nextAct(allowed, null));
  const [run, setRun] = useState(0);
  const last = useRef<ParadeActId | null>(current);
  const pausedRef = useRef(paused);
  pausedRef.current = paused;
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  // Ny uppsättning (ändrad inställning eller förhandsvisning): börja om.
  const shownKey = useRef(key);
  useEffect(() => {
    if (shownKey.current === key) return;
    shownKey.current = key;
    clearTimeout(timer.current);
    const first = nextAct(key ? (key.split(',') as ParadeActId[]) : [], null);
    last.current = first;
    setCurrent(first);
    setRun((r) => r + 1);
  }, [key]);
  useEffect(() => () => clearTimeout(timer.current), []);

  const onDone = useCallback(() => {
    setCurrent(null);
    const list = key ? (key.split(',') as ParadeActId[]) : [];
    let left = preview ? 1.5 : restSeconds(frequency);
    const wait = () => {
      timer.current = setTimeout(() => {
        // Pausen står still medan en lucka öppnas.
        if (pausedRef.current) return wait();
        left -= 0.5;
        if (left > 0) return wait();
        const next = nextAct(list, last.current);
        last.current = next;
        setCurrent(next);
        setRun((r) => r + 1);
      }, 500);
    };
    wait();
  }, [key, frequency, preview]);

  if (!allowed.length) return null;
  const rails = allowed.some((id) => actById(id).rails);
  // Reducerad rörelse: en stillastående figur, helst tåget.
  const shown = reduced ? (allowed.includes('train') ? 'train' : allowed[0]) : current;
  const Act = shown ? actById(shown).Component : null;

  return (
    <div className={`train parade ${front ? 'is-front' : ''} ${paused ? 'is-paused' : ''}`} aria-hidden="true" data-act={shown ?? ''}>
      <div className={`train__track ${rails ? '' : 'train__track--snow'}`} />
      <div className="train__lane" ref={lane}>
        {Act && <Act key={`${shown}-${run}-${reduced}`} size={size} paused={paused} still={reduced} audible={audible} onDone={onDone} />}
      </div>
    </div>
  );
});
