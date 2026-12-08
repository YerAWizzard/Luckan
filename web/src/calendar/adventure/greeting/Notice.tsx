import { useEffect, useRef, useState } from 'react';
import { mediaUrl } from '../../../api';
import type { AdventureStepView } from '../../../types';
import { Paragraphs } from '../../Paragraphs';
import { playEffect, sound, type Playback } from '../../sound';
import { usePrefersReducedMotion } from '../../stage';
import { voiceUrl } from '../../voice';
import { splitSub, Subtitle } from '../subtitle';

/**
 * Leveransnotis efter presenten (generell, belöningssteget `reward.notice`). Notisen dyker upp `delay` sekunder efter
 * kortet (ljud `sound`), stämplas med `stamp` i en studsande stämpel (ljud `stampSound`) och följs av en figurs
 * kommentar (`quote`, inspelad röst via voiceUrl). Raderna i `details` visas som en statusruta. Utan notice: inget.
 * Reducerad rörelse: samma ordning, utan animationer.
 */
type Notice = NonNullable<AdventureStepView['notice']>;

const STAMP_MS = 1100;
const QUOTE_MS = 1300;

export function DeliveryNotice({ notice }: { notice: Notice }) {
  const reduced = usePrefersReducedMotion();
  const [stage, setStage] = useState(0);
  const box = useRef<HTMLElement>(null);
  const quote = splitSub(notice.quote?.text ?? '');
  useEffect(() => {
    let live = true;
    let spoken: Playback | null = null;
    const timers: number[] = [];
    const at = (ms: number, f: () => void) => timers.push(window.setTimeout(() => live && f(), ms));
    const start = notice.delay * 1000;
    at(start, () => {
      setStage(1);
      playEffect(notice.sound);
      box.current?.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'nearest' });
    });
    if (notice.stamp) {
      at(start + STAMP_MS, () => {
        setStage(2);
        playEffect(notice.stampSound);
      });
    }
    if (quote.text) {
      at(start + STAMP_MS + QUOTE_MS, () => {
        setStage(3);
        void voiceUrl(quote.text).then((url) => {
          if (live && url) spoken = sound.voice(url);
        });
      });
    }
    return () => {
      live = false;
      timers.forEach((t) => window.clearTimeout(t));
      spoken?.pause();
    };
  }, [JSON.stringify(notice), reduced]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <section ref={box} className={`notice ${stage >= 1 ? 'is-shown' : ''} ${stage >= 2 ? 'is-stamped' : ''}`} aria-live="polite">
      {stage >= 1 && (
        <>
          <div className="notice__slip">
            {notice.title && <p className="notice__title">{notice.title}</p>}
            <Paragraphs text={notice.text} />
            {(notice.status || notice.details) && (
              <div className="notice__status">
                {notice.status && <strong>{notice.status}</strong>}
                {notice.details && <Paragraphs text={notice.details} />}
              </div>
            )}
            {notice.stamp && stage >= 2 && (
              <span className="notice__stamp" role="img" aria-label={notice.stamp}>
                {notice.stamp}
              </span>
            )}
          </div>
          {notice.quote?.text && stage >= 3 && (
            <figure className="voucher__quote notice__quote">
              {notice.quote.mediaId && <img className="voucher__quote-face" src={mediaUrl(notice.quote.mediaId)} alt="" />}
              <blockquote>
                <p>”{quote.text}”</p>
                <Subtitle text={quote.sub} />
                {notice.quote.name && <figcaption>{notice.quote.name}</figcaption>}
              </blockquote>
            </figure>
          )}
        </>
      )}
    </section>
  );
}
