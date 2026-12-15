import { StepTitle } from '../StepTitle';
import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import type { AdventureStepView } from '../../../types';
import { hogwarts } from './hogwartsAudio';
import { usePrefersReducedMotion } from '../../stage';
import { useSaved } from '../progress/Saved';
import { categoryResult, displayOrder } from '../quiz/engine';
import { ActionRow, ChoiceGrid, Dialog, QuestionIndicator } from '../quiz/QuizParts';
import { testMark, useTestHandle } from '../testing/TestTools';

interface Props {
  step: AdventureStepView;
  busy: boolean;
  last: boolean;
  onNext: () => void;
  storageKey: string;
  /**
   * Anropas med svaren när alla frågor är besvarade (även för svar sparade i webbläsaren sedan tidigare), så att
   * elevhemmet kan sparas på servern och användas i senare luckor. Valfri.
   */
  onResult?: (answers: number[]) => void;
}

/** Ceremonins faser: frågor, hatten funderar, hatten tvekar på gränsen och ropar sedan ut elevhemmet. */
type Phase = 'ask' | 'ponder' | 'verge' | 'reveal';

/** Tider i millisekunder utan röst (ljudet av). Med röst följer ceremonin ljudfilernas längd plus BEAT. */
const PONDER = 7200;
const VERGE = 3400;
const BEAT = 500;

/**
 * Hattens repliker. Alla är inspelade med hattens röst (ElevenLabs, server/src/voice/characters.ts) i /julljud/rost;
 * texten måste vara exakt densamma som i inspelningen (filnamnet är textens kontrollsumma). En pool slumpas vid
 * varje tillfälle, utan att samma replik sägs två gånger i rad.
 */
const INTRO = 'Sätt mig på huvudet, så ska vi se var du hör hemma!';
const AGAIN = ['Igen? Nåväl, jag har gott om tid.', 'Tillbaka igen? Låt oss se om jag hade rätt.'];
/** Efter svar 1, 2 och 3 (fler frågor använder den sista poolen). */
const ASK_POOLS = [
  ['Intressant …', 'Ah, ett nytt huvud att utforska …', 'Hmm. Inte illa. Inte illa alls.'],
  ['Aha! Jag anar något …', 'Jag ser mod … men också något mer …', 'Mm-hm. Det här säger mig en hel del.'],
  ['Hmm, nu börjar det klarna …', 'Nu börjar bitarna falla på plats …', 'Ett ögonblick … jag funderar.'],
];
/** Funderingarna under ceremonin: den första slumpas, de två sista är fasta. */
const PONDER_FIRST = ['Låt mig se … låt mig se …', 'Så mycket att välja mellan …'];
const PONDER_REST = ['Mod har du gott om, ser jag. Och ett gott huvud också …', 'Var ska jag placera dig?'];
/**
 * Hattens slutord före avslöjandet, per elevhem. Inspelade med hattens designade röst (ElevenLabs) i
 * /julljud/rost; texten här måste vara exakt densamma som i inspelningen (filnamnet är textens kontrollsumma).
 */
const VERGE_LINES: Record<string, string> = {
  Gryffindor: 'Hmm … svårt. Mycket svårt. Men nu vet jag precis var du hör hemma. Det måste bli …',
  Ravenclaw: 'Aha! Ett skarpt sinne och en stor nyfikenhet. Det måste bli …',
  Hufflepuff: 'Ett varmt hjärta, lojalitet och stor vänlighet. Det måste bli …',
  Slytherin: 'Mycket list, ambition och beslutsamhet. Ja, det råder ingen tvekan. Det måste bli …',
};

/** En slumpad replik ur poolen, aldrig samma som den förra. */
function choose(pool: string[], last: string) {
  const options = pool.filter((l) => l !== last);
  return options[Math.floor(Math.random() * options.length)] ?? pool[0];
}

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

/**
 * Hatten läser upp varje replik (inspelad röst, hogwartsAudio.say). Pratbubblan byter text först när ljudet börjar,
 * så att text och röst hänger ihop; en ny replik väntar tills den förra är slut, så att de aldrig överlappar. Hatten
 * rör sig så länge den talar. Utan röst (ljudet av eller filen saknas) visas texten direkt och hatten pratar lika
 * länge som förut, efter replikens längd. spoken löses när repliken är klar (true om rösten hördes).
 */
function useVoice(text: string) {
  const [shown, setShown] = useState(text);
  const [talking, setTalking] = useState(false);
  const spoken = useRef<Promise<boolean>>(Promise.resolve(false));
  useEffect(() => {
    let alive = true;
    let timer = 0;
    const p = hogwarts
      .say(text, () => {
        if (!alive) return;
        setShown(text);
        setTalking(true);
      })
      .then((r) => {
        if (!alive || r === 'skipped') return false;
        if (r === 'played') {
          setTalking(false);
          return true;
        }
        setShown(text);
        setTalking(true);
        timer = window.setTimeout(() => setTalking(false), Math.min(3800, 500 + text.length * 45));
        return false;
      });
    spoken.current = p;
    return () => {
      alive = false;
      window.clearTimeout(timer);
    };
  }, [text]);
  return { shown, talking, spoken };
}

const wait = (ms: number) => new Promise<void>((r) => window.setTimeout(r, ms));

/**
 * Sorteringshatten: personlighetsquiz i quizmotorn (quiz/engine.ts) med en sorteringsceremoni. Frågorna visas en i
 * taget med svarsalternativen i slumpad ordning; hatten funderar, tvekar och ropar sedan ut resultatet med
 * elevhemmets vapen. Layouten är densamma för alla frågor. Svaren sparas i webbläsaren.
 */
export function SortingHat({ step, busy, last, onNext, storageKey, onResult }: Props) {
  const reduced = usePrefersReducedMotion();
  const prompts = step.prompts ?? [];
  const [answers, setAnswers] = useSaved<number[]>(storageKey, []);
  const complete = answers.length >= prompts.length;
  const [phase, setPhase] = useState<Phase>(complete ? 'reveal' : 'ask');
  const [line, setLine] = useState(0);
  /** Hattens aktuella kommentar under frågorna och funderingarna under ceremonin (slumpade, se ASK_POOLS). */
  const [comment, setComment] = useState(() => (answers.length ? choose(ASK_POOLS[Math.min(answers.length, ASK_POOLS.length) - 1], '') : INTRO));
  const [ponder, setPonder] = useState<string[]>([PONDER_FIRST[0], ...PONDER_REST]);
  const lastLine = useRef('');
  const result = complete ? categoryResult(prompts, step.results ?? [], answers) : null;
  /** Ökas när ceremonin avbryts (steget lämnas eller sorteras om). */
  const run = useRef(0);
  const reported = useRef('');
  const answerKey = complete ? answers.join(',') : '';
  useEffect(() => {
    if (!answerKey || answerKey === reported.current) return;
    reported.current = answerKey;
    onResult?.(answerKey.split(',').map(Number));
  }, [answerKey]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(
    () => () => {
      run.current++;
      hogwarts.stopVoice();
    },
    [],
  );

  /**
   * Ceremonin följer rösten: med röst varar varje replik så länge ljudfilen plus en kort paus (BEAT), utan röst de
   * fasta tiderna (PONDER, VERGE). Avslöjandet: elevhemmets namn och sedan fanfaren.
   */
  async function ceremony() {
    const token = ++run.current;
    const pause = (ms: number) => wait(reduced ? Math.min(ms, 300) : ms);
    // Rösten startar när repliken har ritats ut; vänta in det innan den följs.
    const said = async (ms: number) => {
      await wait(60);
      const voiced = await spoken.current;
      await pause(voiced ? BEAT : ms);
      return run.current === token;
    };
    const lines = [choose(PONDER_FIRST, lastLine.current), ...PONDER_REST];
    setPonder(lines);
    setPhase('ponder');
    setLine(0);
    for (let i = 0; i < lines.length; i++) {
      if (i) setLine(i);
      if (!(await said(PONDER / lines.length))) return;
    }
    setPhase('verge');
    if (!(await said(VERGE))) return;
    setPhase('reveal');
    if (!(await said(0))) return;
    hogwarts.effect('fanfare');
    hogwarts.effect('sparkle', 0.8);
  }

  function pick(option: number) {
    if (phase !== 'ask') return;
    const next = [...answers, option];
    setAnswers(next);
    if (next.length >= prompts.length) void ceremony();
    else setComment(choose(ASK_POOLS[Math.min(next.length, ASK_POOLS.length) - 1], lastLine.current));
  }

  function again() {
    run.current++;
    hogwarts.stopVoice();
    setAnswers([]);
    setComment(choose(AGAIN, lastLine.current));
    setPhase('ask');
  }

  // Testverktyg: lösningen är { picks: valt alternativ per fråga }. Slutför svarar på aktuell fråga genom pick (som ett klick);
  // Slutför alla svarar på resten och startar ceremonin.
  const [testPick, setTestPick] = useState<number | null>(null);
  useEffect(() => setTestPick(null), [answers.length]);
  const testOption = (s: Record<string, unknown>) => {
    const v = (s.picks as number[] | undefined)?.[answers.length];
    return typeof v === 'number' ? v : null;
  };
  useTestHandle({
    fill: (s) => {
      const o = testOption(s);
      if (o !== null && phase === 'ask') setTestPick(o);
    },
    submit: (s) => {
      const o = testOption(s);
      if (o !== null) pick(o);
    },
    submitAll: (s) => {
      if (phase !== 'ask') return;
      const next = [...answers, ...((s.picks as number[] | undefined) ?? []).slice(answers.length)];
      setAnswers(next);
      if (next.length >= prompts.length) void ceremony();
    },
  });

  const q = prompts[answers.length];
  const order = useMemo(() => (q ? displayOrder(q.options.length, `${step.id}:${answers.length}:${q.text}`, step.shuffle !== false) : []), [q, step.id, step.shuffle, answers.length]);
  const speech =
    phase === 'ponder'
      ? ponder[line]
      : phase === 'verge'
        ? (result && VERGE_LINES[result.title]) || 'Då så. Det blir …'
        : phase === 'reveal' && result
          ? `${result.title.toUpperCase()}!`
          : comment;
  lastLine.current = speech;
  const { shown, talking, spoken } = useVoice(speech);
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
        <Dialog className={`hw-hat__speech ${phase === 'reveal' && shown === speech ? 'is-shout' : ''}`}>{shown}</Dialog>
      </div>

      {phase === 'ask' && q && (
        <div className="hw-sort">
          <QuestionIndicator current={answers.length + 1} total={prompts.length} className="hw-sort__count" />
          <p className="hw-sort__question">{q.text}</p>
          <ChoiceGrid
            onPick={pick}
            choices={order.map((i) => ({ index: i, className: `hw-option ${testMark(testPick === i)}`, disabled: busy, content: <span>{q.options[i].text}</span> }))}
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
