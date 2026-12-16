import { StepTitle } from '../StepTitle';
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import type { AdventureStepView } from '../../../types';
import { Paragraphs } from '../../Paragraphs';
import { usePrefersReducedMotion } from '../../stage';
import { sound, type Playback } from '../../sound';
import { albert, wait } from './albertAudio';
import { mediaUrl } from '../../../api';
import { voiceUrl } from '../../voice';
import { ActionRow, Dialog } from '../quiz/QuizParts';
import { splitSub, Subtitle } from '../subtitle';

/** Programmets vinjett: ett däck rullar in och stannar, loggan studsar fram. */
export function IntroTitle() {
  return (
    <div className="ah-intro" aria-hidden="true">
      <span className="ah-intro__tyre" />
      <span className="ah-intro__logo">
        {[...'Albert & Herberts jul'].map((c, i) => (
          <span key={i} style={{ '--i': i } as CSSProperties}>
            {c === ' ' ? ' ' : c}
          </span>
        ))}
      </span>
      <span className="ah-intro__sub">Hjulen står för dörren!</span>
    </div>
  );
}

/** Ett gammalt skrotdäck som skumpar över bilden mellan stegen, med lera och rostig fälg. */
export function TyreWipe() {
  const treads = Array.from({ length: 22 }, (_, i) => i * (360 / 22));
  return (
    <span className="ah-wipe" aria-hidden="true">
      <span className="ah-wipe__dust" />
      <span className="ah-wipe__bounce">
        <svg className="ah-wipe__tyre" viewBox="-100 -100 200 200">
          <defs>
            <radialGradient id="ahRubber" r="0.5">
              <stop offset="0.55" stopColor="#3a3632" />
              <stop offset="0.85" stopColor="#24211f" />
              <stop offset="1" stopColor="#151312" />
            </radialGradient>
            <radialGradient id="ahRim" r="0.5">
              <stop offset="0" stopColor="#7d7468" />
              <stop offset="0.7" stopColor="#5c4a3a" />
              <stop offset="1" stopColor="#3b2c20" />
            </radialGradient>
          </defs>
          {/* Slitna, ojämna klackar runt om. Några saknas helt. */}
          {treads.map((a, i) =>
            i % 7 === 3 ? null : (
              <rect key={a} x="-9" y="-99" width="18" height={i % 3 ? 15 : 11} rx="3" fill="#1d1a18" transform={`rotate(${a})`} />
            ),
          )}
          <circle r="88" fill="url(#ahRubber)" />
          {/* Sprickor i gummit */}
          <path d="M-62 -50 l10 6 -4 7 M48 58 l-9 -3 2 -8 M70 -30 l-8 2 M-40 70 l4 -9" stroke="#0d0c0b" strokeWidth="2.5" fill="none" strokeLinecap="round" />
          {/* Lera */}
          <path d="M-80 20 q10 -14 22 -4 q8 10 -4 18 q-14 6 -18 -14z M30 -84 q16 -4 18 8 q-4 10 -16 6z M60 50 q14 4 10 16 q-10 6 -16 -6z" fill="#5a4128" opacity="0.9" />
          <path d="M-20 80 q10 -6 18 2 q-6 8 -18 -2z M-86 -20 q6 -10 12 -2z" fill="#6e5233" opacity="0.8" />
          {/* Rostig fälg */}
          <circle r="46" fill="#121110" />
          <circle r="40" fill="url(#ahRim)" />
          <circle r="40" fill="none" stroke="#8a4b22" strokeWidth="3" strokeDasharray="14 9 4 12" opacity="0.8" />
          {[0, 72, 144, 216, 288].map((a) => (
            <circle key={a} cx="0" cy="-24" r="5" fill="#2a2018" transform={`rotate(${a})`} />
          ))}
          <circle r="12" fill="#4a3c30" stroke="#2a2018" strokeWidth="3" />
          <path d="M-30 -14 q8 -6 14 2 M18 22 q6 -4 12 4" stroke="#a0562a" strokeWidth="4" fill="none" opacity="0.7" strokeLinecap="round" />
        </svg>
      </span>
    </span>
  );
}

/**
 * Quizresultatet (modulen score, docs/MODULES.md): räknar upp antalet rätt. Utan resultatintervall: godkänt/underkänt
 * mot gränsen pass. Med intervall (step.choices): figurens avatar och reaktion med inspelad röst (musiken sänks),
 * och knapparna Försök igen och/eller Fortsätt enligt intervallet. Med review visas vilka frågor som blev rätt och fel.
 */
export function Score({ step, busy, onNext, onRetry }: { step: AdventureStepView; busy: boolean; onNext: () => void; onRetry: () => void }) {
  const reduced = usePrefersReducedMotion();
  const score = step.score ?? 0;
  const [count, setCount] = useState(reduced ? score : 0);
  /** Felbesvarade frågor vars rätta svar visats: svaret avslöjas först efter klick (gäller alla luckor). */
  const [revealed, setRevealed] = useState<number[]>([]);
  const spoken = useRef<Playback | null>(null);
  useEffect(() => {
    if (reduced) return setCount(score);
    let n = 0;
    setCount(0);
    const t = window.setInterval(() => {
      n++;
      setCount(n);
      if (n < score) albert.effect('beep');
      if (n >= score) window.clearInterval(t);
    }, 260);
    return () => window.clearInterval(t);
  }, [score, reduced]);
  const settled = count >= score;
  const choices = step.choices ?? null;
  const said = splitSub(choices ? (step.resultText ?? '') : '');
  const reaction = said.text;
  useEffect(() => {
    if (!settled) return;
    if (step.passed) albert.effect('fanfare');
    else sound.effect('fel');
    // Figurens reaktion läses upp strax efter ljudeffekten; rösten sänker musiken.
    if (!reaction) return;
    let live = true;
    const t = window.setTimeout(() => {
      void voiceUrl(reaction).then((url) => {
        if (live && url) spoken.current = sound.voice(url);
      });
    }, reduced ? 0 : 900);
    return () => {
      live = false;
      window.clearTimeout(t);
      spoken.current?.pause();
      spoken.current = null;
    };
  }, [settled, step.passed, reaction, reduced]);
  const figure = step.cast?.[0];
  const speaker = figure?.name || step.speaker || undefined;

  return (
    <>
      <StepTitle text={step.title} />
      <div className={`ah-score ${settled ? (step.passed ? 'is-pass' : 'is-fail') : ''}`} role="status" aria-label={`${score} av ${step.total} rätt`}>
        <b aria-hidden="true">{count}</b>
        <span aria-hidden="true">av {step.total} rätt</span>
      </div>
      {settled && choices && (
        <>
          <div className="ds-score-reaction">
            {figure?.mediaId && (
              <figure className="ds-avatar ds-avatar--left is-talking">
                <img src={mediaUrl(figure.mediaId)} alt="" />
                <figcaption>{figure.name}</figcaption>
              </figure>
            )}
            <Dialog speaker={speaker} className="ds-line ds-line--left">
              {reaction}
              <Subtitle text={said.sub} />
            </Dialog>
          </div>
          {step.answers && (
            <ol className="ds-score-review" aria-label="Dina svar">
              {step.answers.map((r, i) => (
                <li key={i} className={r.right ? 'is-right' : 'is-wrong'}>
                  <span className="ds-score-review__mark" aria-label={r.right ? 'Rätt' : 'Fel'}>
                    {r.right ? '✓' : '✗'}
                  </span>
                  <span>
                    {r.question}
                    {!r.right &&
                      (revealed.includes(i) ? (
                        <em className="ds-score-review__answer">Rätt svar: {r.answer}</em>
                      ) : (
                        <button type="button" className="ds-score-review__reveal" onClick={() => setRevealed([...revealed, i])}>
                          Visa rätt svar
                        </button>
                      ))}
                  </span>
                </li>
              ))}
            </ol>
          )}
          <ActionRow>
            {choices.retry && (
              <button className={`btn ${choices.next ? 'btn--ghost' : 'btn--primary'} btn--big`} disabled={busy} onClick={onRetry}>
                {step.retryButton || 'Försök igen'}
              </button>
            )}
            {choices.next && (
              <button className="btn btn--primary btn--big" disabled={busy} onClick={onNext}>
                {step.button || 'Fortsätt'}
              </button>
            )}
          </ActionRow>
          {choices.retry && <p className="ds-note">Vid nytt försök börjar frågorna och livlinorna om. Resten av äventyret finns kvar.</p>}
        </>
      )}
      {settled && !choices && (
        <>
          <p className="ah-score__verdict">{step.passed ? 'Godkänt! Julklappen är din!' : `Du behöver minst ${step.pass} rätt.`}</p>
          <Paragraphs text={step.resultText ?? ''} />
          {step.passed ? (
            <button className="btn btn--primary btn--big" disabled={busy} onClick={onNext}>
              {step.button || 'Till julklappen'}
            </button>
          ) : (
            <>
              <button className="btn btn--primary btn--big" disabled={busy} onClick={onRetry}>
                {step.retryButton || 'Försök igen'}
              </button>
              <p className="muted small">Alla frågor och livlinor börjar om från början.</p>
            </>
          )}
        </>
      )}
    </>
  );
}

/** Paketets delar (lock, flikar, snöre, rosett). Används också av belöningens vyvariant premium. */
export function GiftParts() {
  return (
    <>
        <span className="ah-gift__light" aria-hidden="true" />
        <span className="ah-gift__box" aria-hidden="true">
          <span className="ah-gift__flap ah-gift__flap--l" />
          <span className="ah-gift__flap ah-gift__flap--r" />
          <span className="ah-gift__string ah-gift__string--v" />
          <span className="ah-gift__string ah-gift__string--h" />
          <span className="ah-gift__tag">Till dig!</span>
        </span>
        <span className="ah-gift__lid" aria-hidden="true">
          <span className="ah-gift__string ah-gift__string--lid" />
        </span>
        <span className="ah-gift__bow" aria-hidden="true">
          <i />
          <i />
        </span>
    </>
  );
}

/** Ett gammaldags paket i brunt papper med rött snöre. Innehållet hämtas först när det öppnas. */
export function Gift({ step, busy, onOpen }: { step: AdventureStepView; busy: boolean; onOpen: () => Promise<unknown> }) {
  const reduced = usePrefersReducedMotion();
  const [phase, setPhase] = useState<'wrapped' | 'snap' | 'open'>('wrapped');
  async function open() {
    if (phase !== 'wrapped' || busy) return;
    setPhase('snap');
    albert.effect('snap');
    await wait(reduced ? 100 : 650);
    setPhase('open');
    sound.effect('riv');
    albert.effect('sparkle');
    await wait(reduced ? 200 : 1500);
    await onOpen();
  }
  return (
    <>
      <StepTitle text={step.title} />
      <Paragraphs text={step.text} />
      <button type="button" className={`ah-gift is-${phase}`} onClick={() => void open()} disabled={busy || phase !== 'wrapped'} aria-label={phase === 'wrapped' ? 'Öppna julklappen' : 'Julklappen öppnas'}>
        <GiftParts />
      </button>
      <p className="ah-gift__hint" aria-live="polite">
        {phase === 'wrapped' ? step.button || 'Klicka på paketet för att öppna det!' : 'Snöret lossnar...'}
      </p>
    </>
  );
}
