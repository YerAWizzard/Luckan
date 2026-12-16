import { useEffect, useMemo, useRef, useState } from 'react';
import type { AdventureAction, AdventureStepView, Lifeline, QuizQuestionView, QuizSummary } from '../../../types';
import { usePrefersReducedMotion } from '../../stage';
import { Lottie } from '../../Lottie';
import { pickComment } from './comments';
import { displayOrder } from './engine';
import { ActionRow, ChoiceGrid } from './QuizParts';
import { AudioClip } from './AudioClip';
import type { QuizTheme } from './theme';
import { answerSound } from '../../sound';
import { Conversation } from '../Conversation';
import { Paragraphs } from '../../Paragraphs';
import { StepSpeech } from '../StepSpeech';
import { testMark, useTestHandle } from '../testing/TestTools';

const LETTERS = ['A', 'B', 'C', 'D'];

interface Props {
  step: AdventureStepView;
  theme: QuizTheme;
  quiz: QuizSummary;
  busy: boolean;
  act: (a: AdventureAction, opts?: { deferSound?: boolean }) => Promise<boolean | null>;
  onDone: () => void;
  /** Spelarens namn och avatar i samtalet före Ring en vän (quiz.phoneIntro). */
  player?: string;
  playerAvatar?: string;
}

/**
 * Kunskapsquiz i quizmotorn (quiz/engine.ts) för alla luckor: en fråga i taget, livlinor, låst svar med spänning och
 * sedan facit. Facit, poäng och livlinor avgörs på servern. Med step.shuffle visas alternativen i slumpad, stabil
 * ordning; bokstäverna A–D följer visningsordningen. Temat (quiz/themes.tsx) står för namn, figurer, ljud och pynt; kommentarerna slumpas
 * ur luckans, temats och de globala (quiz/comments.ts).
 */
export function Quiz({ step, theme, quiz, busy, act, onDone, player = 'Du', playerAvatar }: Props) {
  const reduced = usePrefersReducedMotion();
  const questions = step.questions ?? [];
  const firstOpen = questions.findIndex((q) => q.picked === null);
  const [at, setAt] = useState(firstOpen < 0 ? questions.length - 1 : firstOpen);
  /** Svaret som är låst men ännu inte avslöjat. */
  const [locked, setLocked] = useState<number | null>(null);
  const [calling, setCalling] = useState(false);
  /** Luckans samtal före Ring en vän (quiz.phoneIntro) spelas, sedan ringer det. */
  const [intro, setIntro] = useState(false);
  const introStep = useMemo(
    () => (quiz.phoneIntro ? ({ id: `${step.id}-ring-en-van`, kind: 'story', title: '', text: quiz.phoneIntro.text, cast: quiz.phoneIntro.cast, done: false } as AdventureStepView) : null),
    [quiz.phoneIntro, step.id],
  );
  const [asked, setAsked] = useState<Lifeline | null>(null);
  const [suspense, setSuspense] = useState('');
  const q = questions[Math.min(at, questions.length - 1)];
  const number = (step.offset ?? 0) + at + 1;
  const answered = q.picked !== null && locked === null;
  const roundDone = questions.length === step.count && questions.every((x) => x.picked !== null);
  const heading = useRef<HTMLHeadingElement>(null);
  /** Testverktyg (Autofyll): rätt alternativ i aktuell fråga markeras. */
  const [testPick, setTestPick] = useState<{ question: string; option: number } | null>(null);

  useEffect(() => {
    heading.current?.focus({ preventScroll: true });
  }, [at]);

  async function pick(option: number) {
    if (busy || locked !== null || q.picked !== null) return;
    setTestPick(null);
    setLocked(option);
    setSuspense(pickComment('suspense', quiz.comments, theme.comments));
    theme.sounds.lock();
    const wait = new Promise((r) => window.setTimeout(r, reduced ? 400 : 1600));
    const [correct] = await Promise.all([act({ type: 'pick', stepId: step.id, questionId: q.id, option }, { deferSound: true }), wait]);
    setLocked(null);
    if (correct === null) return;
    // Svarsljudet (stegets val via den gemensamma hanteraren) spelas när svaret avslöjas; temat lägger bara till pynt.
    void answerSound(step, correct);
    theme.sounds.reveal(correct);
  }

  // Testverktyg: lösningen är { answers: { [frågans id]: rätt alternativ } }. Slutför svarar på aktuell fråga med pick,
  // alltså med spänning, avslöjande, ljud och kommentarer som vanligt.
  const testAnswer = (s: Record<string, unknown>) => {
    const v = (s.answers as Record<string, unknown> | undefined)?.[q.id];
    return typeof v === 'number' ? v : null;
  };
  useTestHandle({
    fill: (s) => {
      const option = testAnswer(s);
      if (option !== null && q.picked === null) setTestPick({ question: q.id, option });
    },
    submit: (s) => {
      const option = testAnswer(s);
      return option === null ? undefined : pick(option);
    },
  });

  async function lifeline(kind: Lifeline) {
    if (busy || locked !== null) return;
    setAsked(kind);
    if (kind === 'fifty') theme.sounds.fifty();
    await act({ type: 'lifeline', stepId: step.id, questionId: q.id, lifeline: kind });
    if (kind === 'phone') (introStep ? setIntro : setCalling)(true);
    if (kind === 'albert') theme.onHint?.();
  }

  const right = q.picked !== null && q.picked === q.correct;
  // Kommentaren slumpas en gång per besvarad fråga.
  const verdict = useMemo(
    () => (q.picked === null ? '' : q.comment || pickComment(right ? 'right' : 'wrong', quiz.comments, theme.comments)),
    [q.id, q.picked],
  );
  const { Hint, Call, Decor } = theme;
  const order = useMemo(() => displayOrder(q.options.length, `${step.id}:${q.id}`, !!step.shuffle), [step.id, q.id, q.options.length, step.shuffle]);
  /** Bokstaven för ett alternativ, efter dess plats på skärmen. */
  const letter = (i: number) => LETTERS[order.indexOf(i)] ?? LETTERS[i];

  const usedHere: Record<Lifeline, boolean> = { fifty: q.removed.length > 0, phone: !!q.phone, albert: !!q.albert };

  return (
    <div className="ah-quiz">
      {Decor && <Decor />}
      {/* Rundans text visas bara med röst (narratorVoice eller cast), före första svaret. */}
      {(step.narratorVoice || !!step.cast?.length) && step.text && at === 0 && q.picked === null && (
        <StepSpeech step={step} text={step.text} quiet={locked !== null || asked !== null}>
          <Paragraphs text={step.text} />
        </StepSpeech>
      )}
      <Ladder quiz={quiz} number={number} prize={theme.prize} />
      <Lifelines info={theme.lifelines} quiz={quiz} usedHere={usedHere} disabled={busy || locked !== null || q.picked !== null} asked={asked} onUse={lifeline} />
      <div key={q.id} className="ah-question">
        <span className="ah-question__number">
          Runda {step.round} · Fråga {number} av {quiz.total}
        </span>
        <h3 ref={heading} tabIndex={-1}>
          {q.question}
        </h3>
        {q.audio && <AudioClip src={q.audio.src} start={q.audio.start} end={q.audio.end} stop={locked !== null} />}
      </div>
      <ChoiceGrid
        className="ah-options"
        onPick={(i) => void pick(i)}
        choices={order.map((i) => {
          const text = q.options[i];
          const state = optionState(q, i, locked);
          return {
            index: i,
            className: `ah-option is-${state} ${testMark(q.picked === null && locked === null && testPick?.question === q.id && testPick.option === i)}`,
            disabled: text === null || q.picked !== null || locked !== null || busy,
            pressed: locked === i || q.picked === i,
            label: text === null ? `Alternativ ${letter(i)} är borttaget` : `${letter(i)}: ${text}${state === 'right' ? ', rätt svar' : state === 'wrong' ? ', fel svar' : ''}`,
            content: (
              <>
                <span className="ah-option__letter">{letter(i)}:</span>
                <span className="ah-option__text">{text ?? ''}</span>
              </>
            ),
          };
        })}
      />
      {locked !== null && (
        <p className="ah-locked" role="status">
          Låst svar: {letter(locked)}... {suspense}
        </p>
      )}
      {q.albert && !answered && <Hint text={q.albert} />}
      {intro && introStep && (
        <div className="ah-phone-intro">
          <Conversation
            key={q.id}
            step={introStep}
            player={player}
            playerAvatar={playerAvatar}
            onDone={() => {
              setIntro(false);
              setCalling(true);
            }}
          />
        </div>
      )}
      {q.phone && !answered && !calling && !intro && (
        <p className="ah-phone-note">
          📞 {theme.friend} sa: <em>{q.phone.at(-1)?.text}</em>{' '}
          <button type="button" className="btn btn--small btn--ghost" onClick={() => setCalling(true)}>
            Spela samtalet igen
          </button>
        </p>
      )}
      {answered && (
        <div className={`ah-verdict ${q.picked === q.correct ? 'is-right' : 'is-wrong'}`} role="status">
          <strong>{right ? 'Rätt svar!' : `Fel – rätt svar var ${letter(q.correct ?? 0)}.`}</strong>
          <p>{verdict}</p>
          <ActionRow>
            {at < questions.length - 1 ? (
              <button type="button" className="btn btn--primary btn--big" onClick={() => setAt(at + 1)}>
                Nästa fråga
              </button>
            ) : (
              roundDone && (
                <button type="button" className="btn btn--primary btn--big" onClick={onDone}>
                  {step.button || 'Vidare'}
                </button>
              )
            )}
          </ActionRow>
        </div>
      )}
      {calling && q.phone && <Call question={q} lines={q.phone} onClose={() => setCalling(false)} />}
    </div>
  );
}

function optionState(q: QuizQuestionView, i: number, locked: number | null) {
  if (locked === i) return 'locked';
  if (q.options[i] === null) return 'gone';
  if (q.correct !== null && locked === null) {
    if (i === q.correct) return 'right';
    if (i === q.picked) return 'wrong';
    return 'dim';
  }
  return 'open';
}

/** Frågestegen: en plats per fråga, poäng och gränsen för godkänt. */
function Ladder({ quiz, number, prize = 'julklappen' }: { quiz: QuizSummary; number: number; prize?: string }) {
  return (
    <div className="ah-ladder" role="status" aria-label={`Fråga ${number} av ${quiz.total}. ${quiz.score} rätt hittills. Minst ${quiz.pass ?? quiz.total} rätt behövs.`}>
      <span className="ah-ladder__score" aria-hidden="true">
        <b>{quiz.score}</b> rätt
      </span>
      <ol aria-hidden="true">
        {Array.from({ length: quiz.total }, (_, i) => (
          <li key={i} className={`${i + 1 === number ? 'is-now' : ''} ${quiz.pass === i + 1 ? 'is-pass' : ''}`}>
            {i + 1}
          </li>
        ))}
      </ol>
      {quiz.pass && (
        <span className="ah-ladder__pass" aria-hidden="true">
          Minst {quiz.pass} rätt för {prize}
        </span>
      )}
    </div>
  );
}

function Lifelines({ info, quiz, usedHere, disabled, asked, onUse }: { info: QuizTheme['lifelines']; quiz: QuizSummary; usedHere: Record<Lifeline, boolean>; disabled: boolean; asked: Lifeline | null; onUse: (l: Lifeline) => void }) {
  return (
    <div className="ah-lifelines" role="group" aria-label="Livlinor">
      {(Object.keys(info) as Lifeline[]).map((l) => {
        const { left, total } = quiz.lifelines[l];
        if (!total) return null;
        const off = disabled || left === 0 || usedHere[l];
        return (
          <button key={l} type="button" className={`ah-lifeline ah-lifeline--${l} ${left === 0 ? 'is-empty' : ''} ${asked === l && usedHere[l] ? 'is-fresh' : ''}`} disabled={off} onClick={() => onUse(l)} aria-label={`${l === 'fifty' ? '50/50' : info[l].label}, ${left} av ${total} kvar`}>
            <span className="ah-lifeline__icon" aria-hidden="true">
              {info[l].icon}
            </span>
            <span className="ah-lifeline__label">{info[l].label}</span>
            <span className="ah-lifeline__left" aria-hidden="true">
              {left}/{total}
            </span>
          </button>
        );
      })}
    </div>
  );
}

const BULBS = ['#e0402f', '#f2c14e', '#3fcf72', '#ff8fb1', '#7fd3ff'];

/** Julpynt i frågesportsrutan: en ljusslinga upptill och snö. Kan användas av alla teman. */
/** Ljusslingan överst i quizrutan, i temats färger. */
function Garland({ colors, wire }: { colors: string[]; wire: string }) {
  return (
    <>
      <svg className="ah-xmas__lights" viewBox="0 0 1000 60" preserveAspectRatio="none">
        <path d="M0 8 Q 62 46 125 10 T 250 10 T 375 10 T 500 10 T 625 10 T 750 10 T 875 10 T 1000 8" fill="none" stroke={wire} strokeWidth="3" />
      </svg>
      <div className="ah-xmas__bulbs">
        {Array.from({ length: 16 }, (_, i) => (
          <i key={i} style={{ background: colors[i % colors.length], color: colors[i % colors.length], animationDelay: `${(i % 4) * 0.45}s`, left: `${((i + 0.5) / 16) * 100}%`, top: `${2 + Math.abs(Math.sin(((i + 0.5) / 16) * Math.PI * 8)) * 18}px` }} />
        ))}
      </div>
    </>
  );
}

export function ChristmasDecor() {
  return (
    <div className="ah-xmas" aria-hidden="true">
      <Garland colors={BULBS} wire="#1d2a17" />
      <span className="ah-xmas__snow" />
    </div>
  );
}

/** Doctor Who (tema tardis): kallt cyan, vitt och diskret guld i slingan, livligare snö i två lager och ett svagt pulserande sken. */
const TARDIS_BULBS = ['#f4f8ff', '#7fe3ff', '#f2c25b', '#7fe3ff'];
export function TardisDecor() {
  return (
    <div className="ah-xmas ah-xmas--tardis" aria-hidden="true">
      <span className="ah-xmas__glow" />
      <Garland colors={TARDIS_BULBS} wire="#0a1f44" />
      <span className="ah-xmas__snow" />
      <span className="ah-xmas__snow ah-xmas__snow--near" />
    </div>
  );
}

/** Två dansande granar (kalenderns egen animation gran.json) på var sida om frågesportsrutan. Kan användas av alla teman. */
export function DancingFirs() {
  return (
    <div className="ah-firs" aria-hidden="true">
      <Lottie name="gran" className="ah-firs__fir ah-firs__fir--left" delay={400} />
      <Lottie name="gran" className="ah-firs__fir ah-firs__fir--right" delay={700} />
    </div>
  );
}
