import { useCallback, useEffect, useRef, useState, type CSSProperties } from 'react';
import { mediaUrl } from '../../../api';
import type { AdventureStepView } from '../../../types';
import { Paragraphs } from '../../Paragraphs';
import { formatDate } from '../../stage';
import { playEffect } from '../../sound';
import { StepTitle } from '../StepTitle';
import { Confetti } from '../Scene';
import { useSaved } from '../progress/Saved';
import { ActionRow, Dialog } from '../quiz/QuizParts';
import { useSpeaker } from '../speak';
import { PopupShell, ScheduleBanner } from './Schedule';
import './premium.css';

type Phase = 'package' | 'shake' | 'burst' | 'tickets' | 'win' | 'title' | 'voucher';
type Premium = NonNullable<AdventureStepView['premium']>;

const SPARKS = Array.from({ length: 14 }, (_, i) => ({ left: `${6 + ((i * 37) % 88)}%`, top: `${10 + ((i * 53) % 70)}%`, animationDelay: `${(i % 7) * 0.35}s`, animationDuration: `${2.4 + (i % 4) * 0.5}s` }));
const STARS = Array.from({ length: 12 }, (_, i) => ({ left: `${4 + ((i * 29) % 92)}%`, animationDelay: `${(i % 6) * 0.6}s`, animationDuration: `${4 + (i % 4)}s` }));

const reducedMotion = () => typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

/** Rader som börjar med "Bokningsvillkor" blir en liten underrubrik; texten i övrigt är oförändrad. */
const renderLine = (line: string) => (/^\s*Bokningsvillkor\b/i.test(line) ? <strong className="pv-terms">{line}</strong> : line);

/** Ljussvep bokstav för bokstav; orden hålls ihop så att inget bryts mitt i. */
function Reveal({ text }: { text: string }) {
  let n = 0;
  return (
    <p className="pv-reveal" aria-label={text}>
      {text.split(' ').map((word, w) => (
        <span key={w} className="pv-reveal__word" aria-hidden="true">
          {Array.from(word).map((ch, i) => (
            <span key={i} className="pv-reveal__ch" style={{ animationDelay: `${n++ * 55}ms` }}>
              {ch}
            </span>
          ))}
        </span>
      ))}
    </p>
  );
}

/** Julkortet: ett vikt kort som öppnas i 3D, med uppläst text och fallande stjärnor. */
function ChristmasCard({ card, onClose }: { card: NonNullable<Premium['card']>; onClose: () => void }) {
  const speak = useSpeaker();
  useEffect(() => {
    const t = window.setTimeout(() => speak(card.text), 1300);
    return () => window.clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [card.text]);
  return (
    <PopupShell label={card.title || card.button} onClose={onClose} className="pv-popup--card">
      <div className="pv-cardstage">
        <div className="pv-stars" aria-hidden="true">
          {STARS.map((s, i) => (
            <span key={i} style={s as CSSProperties}>
              ✦
            </span>
          ))}
        </div>
        <div className="pv-card">
          <div className="pv-card__inside">
            <Paragraphs text={card.text} />
            {card.from && <p className="pv-card__from">/ {card.from}</p>}
          </div>
          <div className="pv-card__front">
            {card.mediaId && <img src={mediaUrl(card.mediaId)} alt="" />}
            {card.title && <span className="pv-card__title">{card.title}</span>}
          </div>
        </div>
      </div>
      <ActionRow>
        <button type="button" className="btn btn--ghost" onClick={onClose}>
          Stäng
        </button>
      </ActionRow>
    </PopupShell>
  );
}

/** Belöningens vyvariant premium: paketet öppnas, biljetterna stiger upp, texten avslöjas och vouchern vecklas ut. */
export function PremiumReward({ step, storageKey, next }: { step: AdventureStepView; storageKey: string; next: (() => void) | null }) {
  const premium = step.premium;
  const [opened, setOpened] = useSaved<boolean>(storageKey, false);
  const [phase, setPhase] = useState<Phase>(opened ? 'voucher' : 'package');
  const [openImg, setOpenImg] = useState(false);
  const [cardOpen, setCardOpen] = useState(false);
  const timers = useRef<number[]>([]);
  const speak = useSpeaker();
  const clear = () => {
    timers.current.forEach((t) => window.clearTimeout(t));
    timers.current = [];
  };
  const later = (ms: number, fn: () => void) => timers.current.push(window.setTimeout(fn, ms));
  useEffect(() => clear, []);

  const intro = premium?.intro ?? '';
  // Introt läses upp när paketet visas första gången.
  useEffect(() => {
    if (!intro || opened) return;
    const t = window.setTimeout(() => speak(intro), 700);
    return () => window.clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const open = useCallback(() => {
    if (!premium || phase !== 'package') return;
    const q = reducedMotion() ? 0.3 : 1;
    const tickets = Math.min(Math.max(premium.tickets || 1, 1), 4);
    speak('');
    playEffect(premium.openSound, { duck: true });
    setOpened(true);
    setPhase('shake');
    const settle = 1300 + 1500 + (tickets - 1) * 350;
    const letters = Array.from(step.subtitle ?? '').length;
    later(500 * q, () => setPhase('burst'));
    later(700 * q, () => setOpenImg(true));
    later(1300 * q, () => setPhase('tickets'));
    later(settle * q, () => {
      setPhase('win');
      playEffect(premium.winSound, { duck: true });
    });
    const titleAt = settle + 2500;
    later(titleAt * q, () => setPhase('title'));
    later((titleAt + (step.subtitle ? letters * 55 + 1800 : 600)) * q, () => setPhase('voucher'));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [premium, phase, step.subtitle]);

  const replay = () => {
    clear();
    setOpenImg(false);
    setPhase('package');
    if (intro) later(500, () => speak(intro));
  };

  if (!premium) return null;
  const tickets = Math.min(Math.max(premium.tickets || 1, 1), 4);
  const photo = premium.ticketMediaId ?? step.mediaId;
  const showScene = phase !== 'voucher';
  const gift = step.giftMediaId ? mediaUrl(step.giftMediaId) : '';
  const openGift = premium.openMediaId ? mediaUrl(premium.openMediaId) : gift;
  const rising = phase === 'tickets' || phase === 'win' || phase === 'title';

  return (
    <>
      {showScene && (
        <section className={`pv-stage pv-stage--${phase}`}>
          {phase === 'package' && premium.figureMediaId && <img className="pv-figure" src={mediaUrl(premium.figureMediaId)} alt="" />}
          {phase === 'package' && intro && <Dialog speaker={premium.from}>{intro}</Dialog>}
          <div className="pv-scene">
            <div className="pv-glow" aria-hidden="true" />
            <div className="pv-rays" aria-hidden="true" />
            <div className="pv-sparks" aria-hidden="true">
              {SPARKS.map((s, i) => (
                <span key={i} style={s as CSSProperties} />
              ))}
            </div>
            {/* Paketet går också att klicka på; knappen under är den som skärmläsare och tangentbord använder. */}
            <button type="button" className="pv-pack" onClick={open} disabled={phase !== 'package'} tabIndex={-1} aria-hidden="true">
              {(openImg ? openGift : gift) && <img src={openImg ? openGift : gift} alt="" />}
            </button>
            {rising && (
              <div className="pv-tickets">
                {Array.from({ length: tickets }, (_, i) => (
                  <div key={i} className="pv-ticket" style={{ '--i': i, '--n': tickets } as CSSProperties}>
                    <div className="pv-ticket__main">
                      {photo && <img src={mediaUrl(photo)} alt="" />}
                      <span className="pv-ticket__label">{premium.ticketLabel}</span>
                      {premium.ticketDate && <span className="pv-ticket__date">{premium.ticketDate}</span>}
                    </div>
                    <div className="pv-ticket__stub">
                      <span>
                        {i + 1} av {tickets}
                      </span>
                    </div>
                    <span className="pv-ticket__foil" aria-hidden="true" />
                  </div>
                ))}
              </div>
            )}
            {phase === 'win' || phase === 'title' ? <Confetti /> : null}
          </div>
          {phase === 'title' && step.subtitle && <Reveal text={step.subtitle} />}
          {phase === 'package' && (
            <ActionRow>
              <button type="button" className="btn btn--primary btn--big" onClick={open}>
                {premium.openButton}
              </button>
            </ActionRow>
          )}
        </section>
      )}
      {!showScene && (
        <div className="pv-unfold">
          <article className="voucher voucher--premium">
            <header className="pv-head">
              {photo && <img className="voucher__image" src={mediaUrl(photo)} alt="" />}
              <div>
                {step.kicker && <span className="voucher__kicker">{step.kicker}</span>}
                <StepTitle text={step.title} />
                {step.subtitle && <p className="voucher__subtitle">{step.subtitle}</p>}
                {step.value && <p className="voucher__value">{step.value}</p>}
              </div>
            </header>
            <Paragraphs text={step.text} render={renderLine} />
            {step.code && <code className="voucher__code">{step.code}</code>}
            {step.validUntil && !/^\s*giltig/i.test(step.footer ?? '') && (
              <p className="voucher__valid">
                Giltig t.o.m. {formatDate(step.validUntil)} {step.validUntil.slice(0, 4)}
              </p>
            )}
            {step.closing && <p className="voucher__closing">{step.closing}</p>}
            {step.footer && <p className="voucher__footer">{step.footer}</p>}
          </article>
          <ScheduleBanner schedule={step.schedule} />
          <ActionRow>
            {premium.card && (
              <button type="button" className="btn btn--ghost" onClick={() => setCardOpen(true)} aria-haspopup="dialog">
                {premium.card.button}
              </button>
            )}
            {opened && (
              <button type="button" className="btn btn--ghost" onClick={replay}>
                Öppna paketet igen
              </button>
            )}
          </ActionRow>
        </div>
      )}
      {cardOpen && premium.card && <ChristmasCard card={premium.card} onClose={() => setCardOpen(false)} />}
      {next && phase === 'voucher' && (
        <button className="btn btn--primary btn--big" onClick={next}>
          Fortsätt
        </button>
      )}
    </>
  );
}
