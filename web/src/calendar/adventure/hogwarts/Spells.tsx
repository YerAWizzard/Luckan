import { StepTitle } from '../StepTitle';
import { useEffect, useState, type CSSProperties } from 'react';
import type { AdventureStepView, SpellEffect } from '../../../types';
import { Paragraphs } from '../../Paragraphs';
import { Hints, type Act } from '../Hints';
import { DigitFound } from '../greveholm/Ghosts';
import { SymbolFound } from '../symbols/Symbols';
import { hogwarts } from './hogwartsAudio';
import { ActionRow, ChoiceGrid } from '../quiz/QuizParts';

interface Props {
  step: AdventureStepView;
  busy: boolean;
  last: boolean;
  act: Act;
  onNext: () => void;
  /** Alla situationer lösta i övningsläget (servern ändrar inget då). */
  onPracticeDone?: () => void;
}

const FX: Record<SpellEffect, { icon: string; text: string }> = {
  light: { icon: '💡', text: 'Ett varmt ljus tänds i trollstavens spets!' },
  levitate: { icon: '🪶', text: 'Det lyfter och svävar sakta upp i luften!' },
  unlock: { icon: '🔓', text: 'Klick! Låset glider upp.' },
  summon: { icon: '✨', text: 'Det kommer susande rakt i din hand!' },
  disarm: { icon: '🪄', text: 'Trollstaven flyger ur motståndarens hand!' },
  sparkle: { icon: '🌟', text: 'Gnistor regnar över hela rummet!' },
};

const stars = Array.from({ length: 14 }, (_, i) => ({
  '--a': `${(i * 360) / 14}deg`,
  '--d': `${50 + (i % 3) * 20}px`,
  '--delay': `${0.25 + (i % 4) * 0.04}s`,
}) as CSSProperties);

/**
 * Trollformler (återanvändbar): en situation i taget, välj rätt formel. Rätt formel ger ett svep med trollstaven
 * och en effekt som passar formeln; fel formel fräser bara. Lösta situationer sparas på servern.
 */
export function Spells({ step, busy, last, act, onNext, onPracticeDone }: Props) {
  const rounds = step.rounds ?? [];
  const [local, setLocal] = useState<number[]>([]);
  const solved = rounds.map((r, i) => r.correct !== null || local.includes(i));
  const firstOpen = solved.indexOf(false);
  const [at, setAt] = useState(firstOpen === -1 ? 0 : firstOpen);
  const [cast, setCast] = useState<{ round: number; option: number; ok: boolean; n: number } | null>(null);
  const round = rounds[at];
  const allSolved = solved.every(Boolean);

  useEffect(() => {
    if (allSolved && local.length && !step.done) onPracticeDone?.();
  }, [allSolved]); // eslint-disable-line react-hooks/exhaustive-deps

  async function choose(option: number) {
    hogwarts.effect('wand');
    const ok = await act({ type: 'part', stepId: step.id, index: at, answer: String(option) });
    if (ok === null) return;
    setCast({ round: at, option, ok, n: (cast?.n ?? 0) + 1 });
    if (ok) hogwarts.effect('sparkle', 0.7);
    if (ok) setLocal((l) => (l.includes(at) ? l : [...l, at]));
  }

  function next() {
    const after = solved.findIndex((s, i) => !s && i > at);
    const any = solved.indexOf(false);
    setAt(after !== -1 ? after : any !== -1 ? any : Math.min(at + 1, rounds.length - 1));
    setCast(null);
  }

  if (!round) return null;
  const isSolved = solved[at];
  const right = round.correct ?? (cast?.ok && cast.round === at ? cast.option : null);
  const fx = FX[round.effect] ?? FX.sparkle;
  const success = cast?.ok && cast.round === at;

  return (
    <>
      <StepTitle text={step.title} />
      {!step.done && at === 0 && !cast && <Paragraphs text={step.text} />}

      <ol className="hw-dots" aria-label="Situationer">
        {rounds.map((_, i) => (
          <li key={i}>
            <button
              type="button"
              className={`${i === at ? 'is-active' : ''} ${solved[i] ? 'is-done' : ''}`}
              aria-label={`Situation ${i + 1}${solved[i] ? ', löst' : ''}`}
              aria-current={i === at ? 'step' : undefined}
              onClick={() => {
                setAt(i);
                setCast(null);
              }}
            >
              {solved[i] ? '★' : i + 1}
            </button>
          </li>
        ))}
      </ol>

      <div key={`${at}-${cast?.n ?? 0}`} className={`hw-spell ${success ? `is-cast hw-fx--${round.effect}` : ''} ${cast && !cast.ok ? 'is-fizzle adventure__shake' : ''}`}>
        <div className="hw-spell__stage" aria-hidden="true">
          <span className="hw-spell__icon">{round.icon || '❓'}</span>
          {success && <span className="hw-spell__fx">{fx.icon}</span>}
          {success && stars.map((s, i) => <span key={i} className="hw-hat__spark" style={s} />)}
          <svg className="hw-wand" viewBox="0 0 120 20">
            <rect x="4" y="7" width="104" height="6" rx="3" fill="#5a3a22" />
            <rect x="4" y="6" width="30" height="8" rx="3" fill="#3a2414" />
            <circle className="hw-wand__tip" cx="110" cy="10" r="4" />
          </svg>
        </div>
        <p className="hw-spell__situation">{round.situation}</p>
        <ChoiceGrid
          className="hw-spell__options"
          label="Trollformler"
          columns="pair"
          onPick={(i) => void choose(i)}
          choices={round.options.map((o, i) => ({
            index: i,
            className: `hw-option hw-option--spell ${right === i ? 'is-right' : ''} ${cast && !cast.ok && cast.round === at && cast.option === i ? 'is-wrong' : ''}`,
            disabled: busy || isSolved,
            content: <em>{o}</em>,
          }))}
        />
        <p className={`feedback ${success ? 'ok' : cast ? 'no' : ''}`} role="status">
          {success ? fx.text : cast ? 'Fsss … det fräser bara lite i trollstaven. Prova en annan formel!' : isSolved ? 'Den här formeln kan du redan.' : ' '}
        </p>
      </div>

      {allSolved ? (
        <>
          {step.done && <p className="feedback ok">Alla formler sitter! Professor Flitwick applåderar från bokhyllan. 🎉</p>}
          <DigitFound digit={step.digit} />
          <SymbolFound symbol={step.symbol} />
          {!last && step.done && (
            <ActionRow>
              <button className="btn btn--primary btn--big" onClick={onNext}>
                Fortsätt
              </button>
            </ActionRow>
          )}
        </>
      ) : (
        <>
          {isSolved && (
            <ActionRow>
              <button className="btn btn--primary" onClick={next}>
                Nästa situation →
              </button>
            </ActionRow>
          )}
          <Hints step={step} busy={busy} act={act} />
        </>
      )}
    </>
  );
}
