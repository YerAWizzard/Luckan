import { useEffect, useRef, useState, type ReactNode } from 'react';
import { mediaUrl } from '../../../api';
import type { AdventureStepView } from '../../../types';
import { playEffect, sound, type Playback } from '../../sound';
import { voiceUrl } from '../../voice';

/**
 * Rekvisita bredvid julkortet (generell, belöningssteget `reward.prop`): en liten klickbar bild (paket, dörr …).
 * Varje klick skakar bilden, spelar nästa replik i tur och ordning (ljudeffekt ur biblioteket och valfri inspelad röst)
 * och visar replikens text under kortet. Före första klicket visas `hint`. Raden har fast höjd, så inget hoppar.
 * Bara användarens bild och CSS-rörelse, inga egenritade figurer. Utan `prop` visas julkortet precis som förut.
 */
type Prop = NonNullable<AdventureStepView['prop']>;

/** extra: valfritt innehåll under rekvisitan i samma spalt (t.ex. specialgåvan, SpecialGift). Utan extra som förut. */
export function PropRow({ prop, children, extra }: { prop: Prop; children: ReactNode; extra?: ReactNode }) {
  const [index, setIndex] = useState(-1);
  const [shake, setShake] = useState(0);
  const voice = useRef<Playback | null>(null);
  const live = useRef(true);
  useEffect(() => {
    live.current = true;
    return () => {
      live.current = false;
      voice.current?.pause();
    };
  }, []);
  const lines = prop.lines;
  const line = index >= 0 && lines.length ? lines[index % lines.length] : null;
  const poke = () => {
    if (!lines.length) return setShake((n) => n + 1);
    const next = (index + 1) % lines.length;
    const l = lines[next];
    setIndex(next);
    setShake((n) => n + 1);
    voice.current?.pause();
    voice.current = null;
    playEffect(l.sound);
    if (l.voice) {
      void voiceUrl(l.voice).then((url) => {
        if (live.current && url) voice.current = sound.voice(url);
      });
    }
  };
  const item = (
    <button type="button" className="greeting-prop__item" onClick={poke} aria-label={prop.label || 'Rekvisita'} aria-describedby="greeting-prop-line">
      <span key={shake} className={`greeting-prop__art ${shake ? 'is-shaking' : ''}`}>
        {prop.mediaId && <img src={mediaUrl(prop.mediaId)} alt="" draggable={false} />}
      </span>
      {prop.label && <span className="greeting-prop__label">{prop.label}</span>}
    </button>
  );
  return (
    <div className="greeting-prop">
      <div className="greeting-prop__row">
        {children}
        {extra ? (
          <div className="greeting-prop__side">
            {item}
            {extra}
          </div>
        ) : (
          item
        )}
      </div>
      <p id="greeting-prop-line" className={`greeting-prop__line ${line ? 'is-said' : ''}`} aria-live="polite">
        <span key={index}>{line ? line.text : prop.hint}</span>
      </p>
    </div>
  );
}
