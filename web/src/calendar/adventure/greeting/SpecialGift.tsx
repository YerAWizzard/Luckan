import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { mediaUrl } from '../../../api';
import type { AdventureStepView } from '../../../types';
import { Paragraphs } from '../../Paragraphs';
import { adventureTrack, playEffect, sound } from '../../sound';
import { usePrefersReducedMotion } from '../../stage';

/**
 * Specialgåva (generell, belöningssteget `reward.special`): ett litet paket under rekvisitan. Klick får paketet att
 * poppa (smällkaramell), och efter poppet öppnas en festlig popup: stegets musik byts mot special.music, emojin
 * (special.emoji) dansar överst och regnar som konfetti, partyljus pulserar bakom kortet. Stäng = stegets musik tillbaka.
 * Servern skickar bara gåvan till dem i onlyFor. Reducerad rörelse: inga animationer, popupen öppnas direkt.
 * Bara användarens bild, emoji och CSS-rörelse, inga egenritade figurer.
 */
type Special = NonNullable<AdventureStepView['special']>;

/** Hur länge paketet poppar innan popupen öppnas (ms). */
const POP_MS = 520;
/** Antal fallande och studsande emoji i popupen. */
const RAIN = 22;

export function SpecialGift({ special, step }: { special: Special; step: AdventureStepView }) {
  const [open, setOpen] = useState(false);
  const [popping, setPopping] = useState(false);
  const reduced = usePrefersReducedMotion();
  const timer = useRef(0);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const show = () => {
    if (popping || open) return;
    playEffect('smallkaramell');
    if (special.music) sound.play(adventureTrack(special.music, null));
    if (reduced) return setOpen(true);
    setPopping(true);
    timer.current = window.setTimeout(() => {
      setPopping(false);
      setOpen(true);
    }, POP_MS);
  };
  const close = () => {
    setOpen(false);
    if (special.music) sound.play(adventureTrack(step.music, step.audioId), { start: step.musicStart, volume: (step.musicVolume ?? 100) / 100 });
  };

  return (
    <>
      <button type="button" className={`special-gift ${popping ? 'is-popping' : ''}`} onClick={show} aria-haspopup="dialog" aria-label={special.label || special.title || 'Specialgåva'}>
        <span className="special-gift__art">
          {special.mediaId ? <img src={mediaUrl(special.mediaId)} alt="" draggable={false} /> : <span className="special-gift__emoji">{special.emoji || '🎁'}</span>}
          {special.mediaId && special.emoji && (
            <span className="special-gift__badge" aria-hidden="true">
              {special.emoji}
            </span>
          )}
        </span>
        {special.label && <span className="special-gift__label">{special.label}</span>}
      </button>
      {open && <SpecialPopup special={special} reduced={reduced} onClose={close} />}
    </>
  );
}

function SpecialPopup({ special, reduced, onClose }: { special: Special; reduced: boolean; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = dialog.current!;
    if (!d.open) d.showModal();
    // Luckan under ska inte få Escape eller Tab medan popupen är öppen.
    const shield = (e: KeyboardEvent) => e.stopPropagation();
    window.addEventListener('keydown', shield, true);
    return () => {
      window.removeEventListener('keydown', shield, true);
      d.close();
    };
  }, []);
  const emoji = special.emoji || '🎉';
  return (
    <dialog
      ref={dialog}
      className="special-pop"
      aria-label={special.title || special.heading || 'Specialgåva'}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      {!reduced && (
        <div className="special-pop__party" aria-hidden="true">
          {Array.from({ length: 5 }, (_, i) => (
            <i key={`l${i}`} className="special-pop__light" style={{ '--i': i } as CSSProperties} />
          ))}
          {Array.from({ length: RAIN }, (_, i) => (
            <i key={`r${i}`} className="special-pop__drop" style={{ '--x': `${(i * 37) % 100}%`, '--d': `${(i * 0.29) % 3.2}s`, '--s': `${0.8 + ((i * 7) % 5) * 0.18}`, '--r': `${((i * 53) % 90) - 45}deg` } as CSSProperties}>
              {emoji}
            </i>
          ))}
        </div>
      )}
      <div className="special-pop__card">
        <div className="special-pop__dancers" aria-hidden="true">
          <span className="special-pop__dancer special-pop__dancer--left">{emoji}</span>
          <span className="special-pop__dancer special-pop__dancer--main">{emoji}</span>
          <span className="special-pop__dancer special-pop__dancer--right">{emoji}</span>
        </div>
        {special.title && <p className="special-pop__kicker">{special.title}</p>}
        {special.heading && <h3 className="special-pop__heading">{special.heading}</h3>}
        {special.text && (
          <div className="special-pop__text">
            <Paragraphs text={special.text} />
          </div>
        )}
        <button type="button" className="btn btn--primary special-pop__close" onClick={onClose} autoFocus>
          Stäng
        </button>
      </div>
    </dialog>
  );
}
