import { StepTitle } from '../StepTitle';
import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import type { AdventureStepView } from '../../../types';
import { hogwarts } from './hogwartsAudio';
import { usePrefersReducedMotion } from '../../stage';
import { useSaved } from '../progress/Saved';
import { categoryResult, displayOrder } from '../quiz/engine';
import { ActionRow, ChoiceGrid, Dialog, QuestionIndicator } from '../quiz/QuizParts';

interface Props {
  step: AdventureStepView;
  busy: boolean;
  last: boolean;
  onNext: () => void;
  storageKey: string;
}

/** Ceremonins faser: frågor, hatten funderar, hatten tvekar på gränsen och ropar sedan ut elevhemmet. */
type Phase = 'ask' | 'ponder' | 'verge' | 'reveal';

/** Tider i millisekunder, samma som i hogwarts.css (.hw-ceremony). */
const PONDER = 3600;
const VERGE = 1700;

const PONDER_LINES = ['Hmm … svårt. Mycket svårt.', 'Mod har du gott om, ser jag. Och ett gott huvud också …', 'Var ska jag placera dig?'];
const ASK_LINES = ['Intressant …', 'Aha! Jag anar något …', 'Hmm, nu börjar det klarna …'];

const burst = Array.from({ length: 16 }, (_, i) => ({
  '--a': `${(i * 360) / 16}deg`,
  '--d': `${70 + (i % 4) * 20}px`,
  '--delay': `${0.15 + (i % 5) * 0.06}s`,
}) as CSSProperties);

/** Svävande ljuspartiklar runt hatten. */
const motes = Array.from({ length: 10 }, (_, i) => ({
  left: `${8 + ((i * 37) % 84)}%`,
  top: `${20 + ((i * 53) % 70)}%`,
  '--delay': `${-(i * 0.7)}s`,
  '--time': `${5 + (i % 4)}s`,
}) as CSSProperties);

/** Sant medan figuren säger en replik: längre repliker pratar längre. */
function useTalking(text: string) {
  const [talking, setTalking] = useState(false);
  useEffect(() => {
    setTalking(true);
    const t = window.setTimeout(() => setTalking(false), Math.min(3800, 500 + text.length * 45));
    return () => window.clearTimeout(t);
  }, [text]);
  return talking;
}

/**
 * Sorteringshatten: personlighetsquiz i quizmotorn (quiz/engine.ts) med en sorteringsceremoni. Frågorna visas en i
 * taget med svarsalternativen i slumpad ordning; hatten funderar, tvekar och ropar sedan ut resultatet med
 * elevhemmets vapen. Layouten är densamma för alla frågor. Svaren sparas i webbläsaren.
 */
export function SortingHat({ step, busy, last, onNext, storageKey }: Props) {
  const reduced = usePrefersReducedMotion();
  const prompts = step.prompts ?? [];
  const [answers, setAnswers] = useSaved<number[]>(storageKey, []);
  const complete = answers.length >= prompts.length;
  const [phase, setPhase] = useState<Phase>(complete ? 'reveal' : 'ask');
  const [line, setLine] = useState(0);
  const result = complete ? categoryResult(prompts, step.results ?? [], answers) : null;
  const timers = useRef<number[]>([]);

  useEffect(() => () => timers.current.forEach((t) => window.clearTimeout(t)), []);

  function ceremony() {
    const at = (ms: number, f: () => void) => timers.current.push(window.setTimeout(f, reduced ? Math.min(ms, 300) : ms));
    setPhase('ponder');
    setLine(0);
    hogwarts.effect('drumroll');
    PONDER_LINES.forEach((_, i) => i && at((PONDER / PONDER_LINES.length) * i, () => setLine(i)));
    at(PONDER, () => setPhase('verge'));
    at(PONDER + VERGE, () => {
      setPhase('reveal');
      hogwarts.effect('fanfare');
      hogwarts.effect('sparkle', 0.8);
    });
  }

  function pick(option: number) {
    if (phase !== 'ask') return;
    const next = [...answers, option];
    setAnswers(next);
    if (next.length >= prompts.length) ceremony();
  }

  function again() {
    timers.current.forEach((t) => window.clearTimeout(t));
    setAnswers([]);
    setPhase('ask');
  }

  const q = prompts[answers.length];
  const order = useMemo(() => (q ? displayOrder(q.options.length, `${step.id}:${answers.length}:${q.text}`, step.shuffle !== false) : []), [q, step.id, step.shuffle, answers.length]);
  const speech =
    phase === 'ponder'
      ? PONDER_LINES[line]
      : phase === 'verge'
        ? 'Då så. Det blir …'
        : phase === 'reveal' && result
          ? `${result.title.toUpperCase()}!`
          : answers.length === 0
            ? 'Sätt mig på huvudet, så ska vi se var du hör hemma!'
            : ASK_LINES[(answers.length - 1) % ASK_LINES.length];
  const talking = useTalking(speech);
  const house = phase === 'reveal' && result ? result.color : undefined;

  return (
    <div className="hw-sorting ds-stage">
      <header className="hw-sort__head">
        <StepTitle text={step.title} />
        {step.text && <p>{step.text}</p>}
      </header>

      <div className={`hw-ceremony is-${phase} ${talking ? 'is-talking' : ''}`} style={house ? ({ '--house': house } as CSSProperties) : undefined}>
        <div className="hw-ceremony__hat">
          <span className="hw-ceremony__glow" aria-hidden="true" />
          <HatPortrait src={step.hatImage || '/hogwarts/sorteringshatten.jpg'} />
          <span className="hw-ceremony__motes" aria-hidden="true">
            {motes.map((m, i) => (
              <i key={i} style={m} />
            ))}
          </span>
          {phase === 'reveal' && !reduced && burst.map((s, i) => <span key={i} className="hw-hat__spark" style={s} aria-hidden="true" />)}
        </div>
        <Dialog className={`hw-hat__speech ${phase === 'reveal' ? 'is-shout' : ''}`}>{speech}</Dialog>
      </div>

      {phase === 'ask' && q && (
        <div className="hw-sort">
          <QuestionIndicator current={answers.length + 1} total={prompts.length} className="hw-sort__count" />
          <p className="hw-sort__question">{q.text}</p>
          <ChoiceGrid
            onPick={pick}
            choices={order.map((i) => ({ index: i, className: 'hw-option', disabled: busy, content: <span>{q.options[i].text}</span> }))}
          />
        </div>
      )}

      {phase === 'reveal' && result && (
        <>
          <div className="hw-house" style={{ '--house': result.color } as CSSProperties}>
            {result.crest ? <img className="hw-house__crest" src={result.crest} alt={`${result.title}s vapen`} /> : <span className="hw-house__crest hw-house__crest--icon" aria-hidden="true">{result.icon || '★'}</span>}
            <strong>{result.title}</strong>
            {result.text && <p>{result.text}</p>}
          </div>
          <ActionRow>
            {!last && (
              <button className="btn btn--primary btn--big" disabled={busy} onClick={onNext}>
                {step.button || 'Fortsätt'}
              </button>
            )}
            <button type="button" className="btn btn--ghost" onClick={again}>
              ↻ Sortera mig igen
            </button>
          </ActionRow>
        </>
      )}
    </div>
  );
}

/**
 * Sorteringshatten som foto av filmrekvisitan (docs/IMAGE-CREDITS.md), beskuren till hatten i ett mjukt vinjetterat
 * porträtt. Bilden kan bytas per steg (hatImage). Animationen är diskret och följer ceremonins fas: hatten andas,
 * rör sig rytmiskt när den talar, lutar sig när den funderar och darrar lätt innan den bestämmer sig.
 */
function HatPortrait({ src }: { src: string }) {
  return (
    <div className="hw-hatphoto" aria-hidden="true">
      <div className="hw-hatphoto__img" style={{ backgroundImage: `url(${src})` }} />
      <span className="hw-hatphoto__shine" />
    </div>
  );
}
