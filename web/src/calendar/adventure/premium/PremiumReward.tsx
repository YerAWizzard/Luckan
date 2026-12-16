import { useCallback, useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { mediaUrl } from '../../../api';
import type { AdventureStepView } from '../../../types';
import { playEffect } from '../../sound';
import { Confetti } from '../Scene';
import { useSaved } from '../progress/Saved';
import { ActionRow, Dialog } from '../quiz/QuizParts';
import { useSpeaker } from '../speak';
import { ScheduleBanner } from './Schedule';
import { GiftParts } from '../albert/Show';
import { CastLine, spokenText } from '../castLine';
import { OffersButton } from '../offers/Offers';
import './premium.css';

type Phase = 'package' | 'shake' | 'burst' | 'tickets' | 'win' | 'title' | 'voucher';

const SPARKS = Array.from({ length: 14 }, (_, i) => ({ left: `${6 + ((i * 37) % 88)}%`, top: `${10 + ((i * 53) % 70)}%`, animationDelay: `${(i % 7) * 0.35}s`, animationDuration: `${2.4 + (i % 4) * 0.5}s` }));

/**
 * Väntar tills repliken är sagd. Hördes den går nästa replik direkt efter en kort paus; utan ljud får texten sin lästid.
 * Säkerhetsnät: når ljudet aldrig "ended" går dialogen ändå vidare. Längden räknas på det sagda (inte [undertext: …]).
 */
const lineDone = async (spoken: Promise<void>, line: string) => {
  const len = spokenText(line).length;
  const wait = (ms: number) => new Promise<void>((r) => window.setTimeout(r, ms));
  const start = Date.now();
  await Promise.race([spoken, wait(6000 + len * 110)]);
  await wait(Date.now() - start > 800 ? 250 : 1200 + len * 45);
};

const reducedMotion = () => typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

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

/**
 * Belöningens vyvariant premium: paketet öppnas, biljetterna stiger upp, texten avslöjas och vouchern vecklas ut.
 * Vouchern (children) är den vanliga belöningen (Reward i Adventure.tsx), utan egen variant. Julkort är ett eget steg med greeting.
 */
export function PremiumReward({ step, storageKey, next, children }: { step: AdventureStepView; storageKey: string; next: (() => void) | null; children: ReactNode }) {
  const premium = step.premium;
  const [opened, setOpened] = useSaved<boolean>(storageKey, false);
  const [phase, setPhase] = useState<Phase>(opened ? 'voucher' : 'package');
  const [openImg, setOpenImg] = useState(false);
  /** Paketet öppnades under det här besöket: då visas alternativen (offers) direkt i en popup. */
  const [fresh, setFresh] = useState(false);
  const timers = useRef<number[]>([]);
  const speak = useSpeaker();
  /** Introt kan vara flera rader ("Namn: text" eller berättartext): de sägs i tur och ordning, knappen kommer efter sista. */
  const introLines = (premium?.intro ?? '').split('\n').filter((l) => l.trim());
  const [at, setAt] = useState(0);
  const [talked, setTalked] = useState(introLines.length < 2);
  const talk = useRef(0);
  /** Raderna efter att presenten avslöjats (premium.reveal); vouchern och valet kommer när de sagts. */
  const revealLines = (premium?.reveal ?? '').split('\n').filter((l) => l.trim());
  const [revealAt, setRevealAt] = useState(-1);
  const sayReveal = async () => {
    const id = ++talk.current;
    for (let i = 0; i < revealLines.length; i++) {
      setRevealAt(i);
      await lineDone(speak(spokenText(revealLines[i])), revealLines[i]);
      if (talk.current !== id) return;
    }
    setPhase('voucher');
  };
  const sayIntro = async () => {
    const id = ++talk.current;
    for (let i = 0; i < introLines.length; i++) {
      if (talk.current !== id) return;
      setAt(i);
      if (introLines.length < 2) return speak(introLines[i]);
      await lineDone(speak(spokenText(introLines[i])), introLines[i]);
    }
    if (talk.current === id) setTalked(true);
  };
  const clear = () => {
    timers.current.forEach((t) => window.clearTimeout(t));
    timers.current = [];
  };
  const later = (ms: number, fn: () => void) => timers.current.push(window.setTimeout(fn, ms));
  useEffect(
    () => () => {
      talk.current++;
      clear();
    },
    [],
  );

  const intro = premium?.intro ?? '';
  // Introt läses upp när paketet visas första gången.
  useEffect(() => {
    if (!intro || opened) return;
    const t = window.setTimeout(() => void sayIntro(), 700);
    return () => {
      talk.current++;
      window.clearTimeout(t);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const open = useCallback(() => {
    if (!premium || phase !== 'package' || !talked) return;
    const q = reducedMotion() ? 0.3 : 1;
    const tickets = Math.min(Math.max(premium.tickets || 1, 1), 4);
    talk.current++;
    speak('');
    playEffect(premium.openSound, { duck: true });
    setOpened(true);
    setFresh(true);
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
    later((titleAt + (step.subtitle ? letters * 55 + 1800 : 600)) * q, () => (revealLines.length ? void sayReveal() : setPhase('voucher')));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [premium, phase, step.subtitle, talked]);

  const replay = () => {
    clear();
    talk.current++;
    speak('');
    setRevealAt(-1);
    // Hela upplevelsen spelas om: hälsningen från början, knappen efter sista repliken.
    setAt(0);
    setTalked(introLines.length < 2);
    if (intro) later(500, () => void sayIntro());
    setOpenImg(false);
    setPhase('package');
  };

  if (!premium) return null;
  const tickets = Math.min(Math.max(premium.tickets || 1, 1), 4);
  const photo = premium.ticketMediaId ?? step.mediaId;
  const showScene = phase !== 'voucher';
  const gift = step.giftMediaId ? mediaUrl(step.giftMediaId) : '';
  const openGift = premium.openMediaId ? mediaUrl(premium.openMediaId) : gift;
  const rising = phase === 'tickets' || phase === 'win' || phase === 'title';
  const panel = !gift && !!premium.heading;

  return (
    <>
      {showScene && (
        <section className={`pv-stage pv-stage--${phase}${panel ? ' pv-stage--panel' : ''}`}>
          {/* Med kalenderns julpaket (ingen paketbild) visas stegets scenbild ovanför. */}
          {phase === 'package' && !gift && !panel && step.mediaId && <img className="pv-photo" src={mediaUrl(step.mediaId)} alt="" />}
          {phase === 'package' && premium.heading && <h3 className="pv-heading">{premium.heading}</h3>}
          {phase === 'package' && premium.figureMediaId && <img className="pv-figure" src={mediaUrl(premium.figureMediaId)} alt="" />}
          {phase === 'package' && intro && introLines.length < 2 && <Dialog speaker={premium.from}>{intro}</Dialog>}
          {/* Den som överlämnar presenten: porträtt i guldram ovanför hälsningen. */}
          {phase === 'package' && panel && step.cast?.[0]?.mediaId && <img className="pv-host" src={mediaUrl(step.cast[0].mediaId)} alt={step.cast[0].name} />}
          {phase === 'package' && introLines.length > 1 && (
            <div className="pv-lines" aria-live="polite">
              <CastLine key={at} line={introLines[at]} cast={step.cast} />
            </div>
          )}
          {/* Sista repliken före öppningen: paketet börjar glittra. */}
          <div className={`pv-scene${introLines.length > 1 && at === introLines.length - 1 ? ' is-glitter' : ''}`}>
            <div className="pv-glow" aria-hidden="true" />
            <div className="pv-rays" aria-hidden="true" />
            <div className="pv-sparks" aria-hidden="true">
              {SPARKS.map((s, i) => (
                <span key={i} style={s as CSSProperties} />
              ))}
            </div>
            {/* Paketet går också att klicka på; knappen under är den som skärmläsare och tangentbord använder. */}
            <button
              type="button"
              className="pv-pack"
              onClick={open}
              disabled={phase !== 'package' || (panel && !talked)}
              tabIndex={-1}
              aria-hidden="true"
            >
              {(openImg ? openGift : gift) ? <img src={openImg ? openGift : gift} alt="" /> : null}
              {/* Utan paketbild: kalenderns animerade julpaket (lock, rosett, öppning). */}
              {!gift && !openGift && (
                <span className={`ah-gift is-${phase === 'package' ? 'wrapped' : phase === 'shake' ? 'snap' : 'open'}`}>
                  <GiftParts />
                </span>
              )}
            </button>
            {/* Med egna avslöjanderepliker visas voucherbilden stort i stället för biljetter. */}
            {rising && premium.reveal && step.voucherMediaId && <img className="pv-prize" src={mediaUrl(step.voucherMediaId)} alt="" />}
            {rising && !premium.reveal && (
              <div className="pv-tickets">
                {Array.from({ length: tickets }, (_, i) => (
                  <div key={i} className="pv-ticket" style={{ '--i': i, '--n': tickets } as CSSProperties}>
                    <div className="pv-ticket__main">
                      {photo && <img src={mediaUrl(photo)} alt="" />}
                      <span className="pv-ticket__label">{premium.ticketLabel}</span>
                      {premium.ticketDate && <span className="pv-ticket__date">{premium.ticketDate}</span>}
                    </div>
                    {tickets > 1 && (
                      <div className="pv-ticket__stub">
                        <span>
                          {i + 1} av {tickets}
                        </span>
                      </div>
                    )}
                    <span className="pv-ticket__foil" aria-hidden="true" />
                  </div>
                ))}
              </div>
            )}
            {phase === 'win' || phase === 'title' ? <Confetti /> : null}
          </div>
          {phase === 'title' && premium.reveal && <h3 className="pv-heading">{step.title}</h3>}
          {phase === 'title' && step.subtitle && <Reveal text={step.subtitle} />}
          {phase === 'title' && revealAt >= 0 && (
            <div className="pv-lines" aria-live="polite">
              <CastLine key={`r${revealAt}`} line={revealLines[revealAt]} cast={step.cast} />
            </div>
          )}
          {phase === 'package' && talked && (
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
          {children}
          <div className="pv-after">
            <ScheduleBanner schedule={step.schedule} />
            <OffersButton offers={step.offers} title={step.gift?.label || step.kicker} subtitle={step.gift?.title || (step.gift?.label && step.subtitle) || step.title} startOpen={fresh} />
            <ActionRow>
              {next && (
                <button type="button" className="btn btn--primary" onClick={next}>
                  Fortsätt
                </button>
              )}
              {opened && (
                <button type="button" className="btn btn--ghost" onClick={replay}>
                  Öppna paketet igen
                </button>
              )}
            </ActionRow>
          </div>
        </div>
      )}
    </>
  );
}
