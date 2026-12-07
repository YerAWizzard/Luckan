import { useEffect } from 'react';
import { mediaUrl } from '../../api';
import type { AdventureStepView } from '../../types';
import { sound, type Playback } from '../sound';
import { voiceUrl } from '../voice';
import { Dialog } from './quiz/QuizParts';
import { splitSub, Subtitle } from './subtitle';

/**
 * En figur som kommenterar ett spelmoment (generell): avatar + pratbubbla, samma layout som
 * resultatstegets reaktion (.ds-score-reaction). Figuren är stegets första cast-post.
 * Repliken läses upp med inspelad röst (om den finns) när speak är sant; [undertext: …] visas under.
 * mood styr en kort reaktion på avataren (ok = skutt, fail = skak), avstängd vid reducerad rörelse.
 */
export function Reaction({ step, line, mood, speak, delay = 700 }: { step: AdventureStepView; line: string; mood: 'ok' | 'fail'; speak: boolean; delay?: number }) {
  const figure = step.cast?.[0];
  const said = splitSub(line);
  useEffect(() => {
    if (!speak || !said.text) return;
    let live = true;
    let spoken: Playback | null = null;
    const t = window.setTimeout(() => {
      void voiceUrl(said.text).then((url) => {
        if (live && url) spoken = sound.voice(url);
      });
    }, delay);
    return () => {
      live = false;
      window.clearTimeout(t);
      spoken?.pause();
    };
  }, [speak, said.text, delay]);
  if (!said.text) return null;
  return (
    <div className={`ds-score-reaction ds-reaction ds-reaction--${mood}`}>
      {figure?.mediaId && (
        <figure className="ds-avatar ds-avatar--left is-talking" data-figure={figure.name}>
          <img src={mediaUrl(figure.mediaId)} alt="" />
          <figcaption>{figure.name}</figcaption>
        </figure>
      )}
      <Dialog speaker={figure?.name || undefined} className="ds-line ds-line--left">
        {said.text}
        <Subtitle text={said.sub} />
      </Dialog>
    </div>
  );
}
