import { StepTitle, TitleRender } from './StepTitle';
import { useEffect, useMemo, useRef, useState, type FormEvent, type ReactNode } from 'react';
import { errorText, mediaUrl, post, put } from '../../api';
import type { AdventureAction, AdventureStepView, AdventureView, Block } from '../../types';
import { Paragraphs } from '../Paragraphs';
import { formatDate } from '../stage';
import { Chest } from './greveholm/Chest';
import { DigitBar, DigitFound, GhostPair, Haunting } from './greveholm/Ghosts';
import { Hints } from './Hints';
import { Puzzle } from './greveholm/Puzzle';
import { Video } from './greveholm/Video';
import { castle } from './greveholm/castleAudio';
import { Actor, Banner, Confetti, hasActor, Scene } from './Scene';
import { adventureTrack, answerSound, sound } from '../sound';
import { albert } from './albert/albertAudio';
import { Duo } from './albert/Art';
import { DancingFirs, Quiz } from './quiz/Quiz';
import { quizTheme } from './quiz/themes';
import { variantOf } from './variants';
import { Message, VoucherFooter } from './quiz/QuizParts';
import { Gift, IntroTitle, Score, TyreWipe } from './albert/Show';
import { LogicGrid } from './logic/LogicGrid';
import { SymbolBar, SymbolFound } from './symbols/Symbols';
import { RebusGlyphs } from './RebusGlyphs';
import { CreditsInfo, stepCredits } from './credits/Credits';
import { SortingHat } from './hogwarts/SortingHat';
import { Potion } from './hogwarts/Potion';
import { Spells } from './hogwarts/Spells';
import { MagicMap } from './hogwarts/MagicMap';
import { LetterHead, LetterSign, OwlPostGate } from './hogwarts/Letter';
import { HogsmeadeVoucherArt } from './hogwarts/HogsmeadeVoucher';
import { Dia } from './hogwarts/Diacritics';
import { useAuth } from '../../auth';
import { asUnsolved, replayable, RevisitBar, RevisitMenu, savedKey, useSaved, writeSaved, type RevisitMode } from './progress/Saved';

interface Props {
  block: Block;
  calendarId: string;
  preview: boolean;
}

/** Flerstegslucka. Servern avgör vilka steg som finns; vyn visar bara det den har fått. */
const plainTitle = (t: string) => t;
const hogwartsTitle = (t: string) => <Dia text={t} />;

export function Adventure({ block, calendarId, preview }: Props) {
  const [view, setView] = useState<AdventureView | null>(preview ? null : block.data);
  const [index, setIndex] = useState<number>(preview ? 0 : block.data.current);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const progress = useRef<unknown>(undefined);
  const top = useRef<HTMLDivElement>(null);
  /** Klarade utmaningar man återvänder till: välj Fortsätt, Visa lösningen eller Spela igen. */
  const [mode, setMode] = useState<RevisitMode | 'play'>('play');
  const [replays, setReplays] = useState(0);
  const [praise, setPraise] = useState(false);
  /** Brevsteg vars uggla redan har flugit in sedan luckan öppnades. Sparas inte, så ugglan kommer varje gång luckan öppnas. */
  const [owlPlayed, setOwlPlayed] = useState<string[]>([]);
  const { me } = useAuth();
  const key = (what: string, stepId: string) => savedKey(what, calendarId, block.id, stepId);

  const previewUrl = `/api/admin/calendars/${calendarId}/preview/blocks/${block.id}/adventure`;
  useEffect(() => {
    if (!preview) return;
    post<{ progress: unknown; adventure: AdventureView }>(previewUrl)
      .then((r) => {
        progress.current = r.progress;
        setView(r.adventure);
      })
      .catch((e) => setError(errorText(e)));
  }, [preview, previewUrl]);

  const step = view?.steps[Math.min(index, view.steps.length - 1)];
  useEffect(() => {
    if (!step) return;
    sound.play(adventureTrack(step.music, step.audioId));
    if (step.kind === 'reward') sound.effect('magi');
    if (step.kind === 'reward' && view?.theme === 'albert') albert.effect('fanfare');
    // Hogwarts: vouchern spelar sin egen diskreta effekt och hattens uppläsning (HogsmeadeVoucherArt).
  }, [step?.id, step?.music, step?.audioId]); // eslint-disable-line react-hooks/exhaustive-deps
  const haunted = view?.theme === 'greveholm';
  const showtime = view?.theme === 'albert';
  const royal = view?.theme === 'royal';
  const hogwarts = view?.theme === 'hogwarts';
  useEffect(() => {
    if (showtime) albert.warmUp();
  }, [showtime]);
  // Luckan öppnas: porten knarrar.
  useEffect(() => {
    if (haunted) castle.effect('creak', 0.8);
  }, [haunted]);
  /** deferSound: steget spelar svarsljudet själv senare via answerSound (t.ex. quizets avslöjande efter spänningen). */
  async function act(action: AdventureAction, opts?: { deferSound?: boolean }): Promise<boolean | null> {
    if (busy) return null;
    setBusy(true);
    setError(null);
    try {
      const r = preview
        ? await post<{ correct: boolean | null; progress: unknown; adventure: AdventureView }>(previewUrl, { progress: progress.current, action })
        : await post<{ correct: boolean | null; progress?: unknown; adventure: AdventureView }>(`/api/calendars/${calendarId}/blocks/${block.id}/adventure`, action);
      progress.current = r.progress;
      // Den gemensamma svarsljudshanteraren: stegets val (standard, eget ljud eller avstängt). Inga undantag per stegtyp.
      const answered = r.adventure.steps.find((s) => s.id === action.stepId);
      if (r.correct !== null && answered && !opts?.deferSound) void answerSound(answered, r.correct);
      if (haunted && r.correct === false && action.type !== 'part') castle.effect(Math.random() < 0.5 ? 'laugh' : 'boo', 0.8);
      const moved = r.adventure.current !== view?.current;
      setView(r.adventure);
      // En hittad siffra eller en öppnad kista ska hinna synas innan man går vidare.
      const found = (v?: AdventureView | null) => (v?.digits ?? []).filter((d) => d !== null).length + (v?.symbols ?? []).filter(Boolean).length;
      const stay = step?.kind === 'chest' || step?.kind === 'quiz' || step?.kind === 'logic' || step?.kind === 'video' || step?.kind === 'potion' || step?.kind === 'spells' || step?.kind === 'map' || found(r.adventure) > found(view);
      if (moved && !stay) go(r.adventure.current);
      return r.correct;
    } catch (err) {
      setError(errorText(err));
      return null;
    } finally {
      setBusy(false);
    }
  }

  function go(i: number) {
    const target = view?.steps[i];
    setMode(target?.done && replayable(target) ? 'menu' : 'play');
    setPraise(false);
    setIndex(i);
    top.current?.closest('.sheet')?.scrollTo({ top: 0 });
    top.current?.focus({ preventScroll: true });
  }

  if (!view || !step) return <section className="adventure">{error ? <Message tone="error">{error}</Message> : <div className="spinner" />}</section>;
  const last = index >= view.steps.length - 1;
  const revisiting = mode !== 'play' && step.done && replayable(step);
  /** I övningsläget visas steget som olöst; ett rätt svar ändrar ingenting på servern. */
  const shown = revisiting && mode === 'replay' ? asUnsolved(step) : step;
  const continueOn = () => go(Math.min(index + 1, view.steps.length - 1));
  const stepAct: typeof act = revisiting
    ? async (a) => {
        const ok = await act(a);
        // Trollformler och kartans lösenord är delsteg; hela utmaningen är klar först när allt är löst.
        if (ok && a.type !== 'hint' && shown.kind !== 'chest' && shown.kind !== 'spells' && !(shown.kind === 'map' && a.type === 'part')) {
          setPraise(true);
          setMode('solution');
        }
        return ok;
      }
    : act;
  const replay = () => {
    // Bara den här utmaningens sparade läge nollställs; klarade steg och andra utmaningar påverkas inte.
    for (const what of ['rebus', 'logic', 'lock', 'potion']) writeSaved(key(what, step.id), undefined);
    setReplays((n) => n + 1);
    setPraise(false);
    setMode('replay');
  };
  const animated = !!step.banner || (!haunted && !showtime && !step.mediaId && !step.figureMediaId && hasActor(step.scene));
  // Symbolraden visas först när det finns något att samla: från första utmaningen eller första hittade symbolen.
  const showSymbols = !!view.symbols?.length && (view.symbols.some(Boolean) || (step.kind !== 'story' && step.kind !== 'video'));

  return (
    <TitleRender.Provider value={hogwarts ? hogwartsTitle : plainTitle}>
    <section className={`adventure ${haunted ? 'adventure--greveholm' : ''} ${showtime ? 'adventure--albert' : ''} ${royal ? 'adventure--royal' : ''} ${hogwarts ? 'adventure--hogwarts' : ''}`} aria-label={view.title || 'Juläventyr'}>
      <Scene scene={step.scene} mediaId={step.mediaId} />
      {haunted && <Haunting />}
      {step.kind === 'reward' && <Confetti key={step.id} />}
      {showtime && index > 0 && <TyreWipe key={`wipe-${step.id}`} />}
      <CreditsInfo key={step.id} credits={stepCredits(step, view.theme, animated)} />
      <div className="adventure__stage" ref={top} tabIndex={-1}>
        {step.kind !== 'reward' && (view.digits.length > 0 || showSymbols) && (
          <div className="adventure__top">
            {view.digits.length > 0 && <DigitBar digits={view.digits} />}
            {showSymbols && <SymbolBar symbols={view.symbols ?? []} />}
          </div>
        )}
        {step.banner ? (
          <Banner key={`banner-${step.id}`} scene={step.scene} mediaId={step.mediaId} name={step.banner} large={step.kind === 'story'} />
        ) : step.figureMediaId ? (
          <img key={`figur-${step.id}`} className={`scene__figure scene__figure--${step.kind}`} src={mediaUrl(step.figureMediaId)} alt="" />
        ) : showtime ? (
          (step.kind === 'story' || step.kind === 'score' || step.kind === 'gift') && <Duo speaker={step.speaker} small={step.kind !== 'story'} />
        ) : (
          haunted ? step.kind !== 'reward' && step.kind !== 'chest' && <GhostPair speaker={step.speaker} small={step.kind !== 'story'} /> : !step.mediaId && <Actor key={step.scene} scene={step.scene} />
        )}
        {step.kind === 'quiz' && <DancingFirs />}
        <OwlPostGate key={`ugglepost-${step.id}`} active={step.look === 'letter' && hogwarts} played={owlPlayed.includes(step.id)} onPlayed={(v) => setOwlPlayed((l) => (v ? [...l, step.id] : l.filter((x) => x !== step.id)))} to={me?.displayName} envelope={step.envelope}>
        <div key={`${step.id}-${mode}-${replays}`} className={`adventure__step adventure__step--${step.kind} ${revisiting ? 'is-revisit' : ''} ${step.banner ? 'has-banner' : ''} ${step.banner && step.kind === 'story' ? 'has-banner--large' : ''} ${step.look && step.look !== 'box' ? `adventure__step--${step.look}` : ''}`}>
          {revisiting && mode === 'menu' ? (
            <RevisitMenu step={step} onContinue={continueOn} onSolution={() => setMode('solution')} onReplay={replay} />
          ) : (
            <>
              {revisiting && <RevisitBar mode={mode as RevisitMode} praise={praise} title={step.title} onMenu={() => setMode('menu')} onContinue={continueOn} />}
              {showtime && step.kind === 'story' && index === 0 && <IntroTitle />}
              {step.look === 'letter' && hogwarts && <LetterHead to={me?.displayName} envelope={step.envelope} />}
              {step.kind === 'sorting' && <SortingHat step={step} busy={busy} last={view.total === index + 1} onNext={() => (step.done ? continueOn() : void act({ type: 'next', stepId: step.id }))} storageKey={key('sorting', step.id)} />}
              {step.kind === 'potion' && <Potion step={shown} busy={busy} act={stepAct} onNext={continueOn} last={view.total === index + 1} storageKey={key('potion', step.id)} />}
              {step.kind === 'spells' && (
                <Spells
                  step={shown}
                  busy={busy}
                  act={stepAct}
                  onNext={continueOn}
                  last={view.total === index + 1}
                  onPracticeDone={() => {
                    setPraise(true);
                    setMode('solution');
                  }}
                />
              )}
              {step.kind === 'map' && <MagicMap step={shown} busy={busy} act={stepAct} onNext={continueOn} last={view.total === index + 1} />}
              {step.kind === 'quiz' && view.quiz && <Quiz step={step} theme={quizTheme(variantOf('quiz', step.variant, view.theme) === 'albert' ? 'albert' : 'standard')} quiz={view.quiz} busy={busy} act={act} onDone={() => go(view.current)} />}
              {step.kind === 'score' && <Score step={step} busy={busy} onNext={() => void act({ type: 'next', stepId: step.id })} onRetry={() => void act({ type: 'retry', stepId: step.id })} />}
              {step.kind === 'gift' && <Gift step={step} busy={busy} onOpen={() => act({ type: 'next', stepId: step.id })} />}
              {step.kind === 'story' && <Story step={step} sign={step.look === 'letter' && hogwarts ? <LetterSign /> : null} render={step.look === 'letter' && hogwarts ? (l) => <Dia text={l} /> : undefined} busy={busy} last={view.total === index + 1} onNext={() => (last ? void act({ type: 'next', stepId: step.id }) : go(index + 1))} />}
              {step.kind === 'video' && <Video step={shown} busy={busy} act={stepAct} hogwarts={variantOf('video', step.variant, view.theme) === 'hogwarts'} fit={variantOf('video', step.variant, view.theme) === 'hogwarts'} last={view.total === index + 1} onNext={() => (last ? void act({ type: 'next', stepId: step.id }) : go(index + 1))} />}
              {step.kind === 'logic' && <LogicGrid step={shown} busy={busy} act={stepAct} onNext={continueOn} last={view.total === index + 1} storageKey={key('logic', step.id)} />}
              {step.kind === 'puzzle' && <Puzzle step={shown} busy={busy} act={stepAct} onNext={continueOn} last={view.total === index + 1} />}
              {step.kind === 'chest' && (
                <Chest
                  step={shown}
                  digits={view.digits}
                  symbols={view.symbols ?? []}
                  busy={busy}
                  act={stepAct}
                  onOpened={mode === 'replay' && revisiting ? () => setMode('solution') : () => go(Math.min(index + 1, view.total - 1))}
                  last={view.total === index + 1}
                  look={variantOf('chest', step.variant, view.theme)}
                  storageKey={key('lock', step.id)}
                />
              )}
              {step.kind === 'rebus' && <RebusStep step={shown} busy={busy} act={stepAct} onNext={continueOn} storageKey={key('rebus', step.id)} />}
              {step.kind === 'reward' && (
                <Reward
                  step={step}
                  art={hogwarts ? <HogsmeadeVoucherArt /> : null}
                  onRedeem={async (redeemed) => {
                    if (!preview) await put(`/api/calendars/${calendarId}/blocks/${block.id}/redeemed`, { redeemed });
                  }}
                  next={view.total > index + 1 ? () => (last ? void act({ type: 'next', stepId: step.id }) : go(index + 1)) : null}
                />
              )}
            </>
          )}
          {error && <Message tone="error">{error}</Message>}
        </div>
        </OwlPostGate>
      </div>
      <nav className="adventure__nav" aria-label="Steg i äventyret">
        {Array.from({ length: view.total }, (_, i) => (
          <button
            key={i}
            disabled={i >= view.steps.length}
            className={`${i === index ? 'is-active' : ''} ${view.steps[i]?.done ? 'is-done' : ''}`}
            aria-current={i === index ? 'step' : undefined}
            aria-label={`Steg ${i + 1}${i >= view.steps.length ? ', låst' : ''}`}
            onClick={() => go(i)}
          />
        ))}
      </nav>
    </section>
    </TitleRender.Provider>
  );
}

function Story({ step, sign, render, busy, last, onNext }: { step: AdventureStepView; sign?: ReactNode; render?: (line: string) => ReactNode; busy: boolean; last: boolean; onNext: () => void }) {
  return (
    <>
      {step.speaker && <span className="adventure__speaker">{step.speaker}</span>}
      <StepTitle text={step.title} />
      <Paragraphs text={step.text} render={render} />
      {sign}
      {!last && (
        <button className="btn btn--primary btn--big" disabled={busy} onClick={onNext}>
          {step.button || 'Fortsätt'}
        </button>
      )}
    </>
  );
}

function RebusStep({ step, busy, act, onNext, storageKey }: { step: AdventureStepView; busy: boolean; act: (a: AdventureAction) => Promise<boolean | null>; onNext: () => void; storageKey: string }) {
  const parts = step.parts ?? [];
  /** Det man skrivit finns kvar om man går till ett annat steg eller stänger luckan. */
  const [answer, setAnswer] = useSaved(storageKey, '');
  const [wrong, setWrong] = useState(0);

  async function submit(e: FormEvent) {
    e.preventDefault();
    if ((await act({ type: 'answer', stepId: step.id, answer })) === false) setWrong((w) => w + 1);
  }

  return (
    <>
      <StepTitle text={step.title} />
      <Paragraphs text={step.text} />
      {!!step.glyphs?.length && <RebusGlyphs glyphs={step.glyphs} />}
      {parts.length > 0 && (
        <ol className="clues">
          {parts.map((p, i) => (
            <Clue key={i} part={p} number={i + 1} check={(a) => act({ type: 'part', stepId: step.id, index: i, answer: a })} />
          ))}
        </ol>
      )}
      {parts.length > 0 && (
        <div className="letters" aria-label="Bokstäver du har hittat">
          {parts.map((p, i) => (
            <span key={i} className={p.letter ? 'is-found' : ''}>
              {p.letter ?? '?'}
            </span>
          ))}
        </div>
      )}
      {step.done ? (
        <>
          <p className="feedback ok">
            Löst: <strong>{String(step.solution ?? '')}</strong> 🎉
          </p>
          <DigitFound digit={step.digit} />
          <SymbolFound symbol={step.symbol} />
          <button className="btn btn--primary btn--big" onClick={onNext}>
            Fortsätt
          </button>
        </>
      ) : (
        <>
          <form className="rebus__form" onSubmit={submit}>
            <input value={answer} onChange={(e) => setAnswer(e.target.value)} placeholder="Lösningen på hela gåtan" aria-label="Lösningen på hela gåtan" autoComplete="off" maxLength={200} />
            <button className="btn btn--primary" disabled={busy || !answer.trim()}>
              Svara
            </button>
          </form>
          {wrong > 0 && (
            <p key={wrong} className="feedback no adventure__shake" role="status">
              Inte riktigt – försök igen!
            </p>
          )}
          <Hints step={step} busy={busy} act={act} />
        </>
      )}
    </>
  );
}

function Clue({ part, number, check }: { part: NonNullable<AdventureStepView['parts']>[number]; number: number; check: (answer: string) => Promise<boolean | null> }) {
  const [value, setValue] = useState('');
  const [wrong, setWrong] = useState(0);
  const word = useMemo(() => {
    if (!part.answer) return null;
    let n = 0;
    return [...part.answer.toLocaleUpperCase('sv-SE')].map((c) => ({ c, hit: /[\p{L}\p{N}]/u.test(c) && ++n === part.pick }));
  }, [part.answer, part.pick]);
  return (
    <li className={`clue ${word ? 'is-solved' : ''}`}>
      <span className="clue__picture">{part.picture}</span>
      {part.caption && <span className="clue__caption">{part.caption}</span>}
      {word ? (
        <strong className="clue__word">
          {word.map((l, i) => (
            <span key={i} className={l.hit ? 'is-hit' : ''}>
              {l.c}
            </span>
          ))}
        </strong>
      ) : (
        <form
          key={wrong}
          className={wrong ? 'adventure__shake' : ''}
          onSubmit={async (e) => {
            e.preventDefault();
            if (value.trim() && (await check(value)) === false) setWrong((w) => w + 1);
          }}
        >
          <input value={value} onChange={(e) => setValue(e.target.value)} placeholder="Vad är det?" autoFocus={wrong > 0} aria-label={`Svar på bild ${number}`} autoComplete="off" maxLength={100} />
          <button className="btn btn--small" aria-label={`Kontrollera bild ${number}`}>
            ✓
          </button>
        </form>
      )}
      <small>
        Bokstav nr {part.pick}
      </small>
    </li>
  );
}

function Reward({ step, art, onRedeem, next }: { step: AdventureStepView; art?: ReactNode; onRedeem: (v: boolean) => Promise<void>; next: (() => void) | null }) {
  const [redeemed, setRedeemed] = useState(!!step.redeemed);
  const [error, setError] = useState<string | null>(null);
  return (
    <>
      <article className={`voucher ${art ? 'voucher--art' : ''} ${redeemed ? 'is-redeemed' : ''}`}>
        {art}
        {step.giftMediaId ? <img className="voucher__image" src={mediaUrl(step.giftMediaId)} alt="" /> : null}
        {step.kicker && <span className="voucher__kicker">{step.kicker}</span>}
        <StepTitle text={step.title} />
        {step.value && <p className="voucher__value">{step.value}</p>}
        <Paragraphs text={step.text} />
        {step.code && <code className="voucher__code">{step.code}</code>}
        {step.validUntil && (
          <p className="voucher__valid">
            Giltig t.o.m. {formatDate(step.validUntil)} {step.validUntil.slice(0, 4)}
          </p>
        )}
        {step.footer && <p className="voucher__footer">{step.footer}</p>}
        {redeemed && <span className="stamp">Använt</span>}
      </article>
      {step.redeemable !== false && (
        <VoucherFooter
          className="adventure__check"
          checked={redeemed}
          onToggle={async () => {
            setError(null);
            try {
              await onRedeem(!redeemed);
              setRedeemed(!redeemed);
            } catch (e) {
              setError(errorText(e));
            }
          }}
        />
      )}
      {error && <Message tone="error">{error}</Message>}
      {next && (
        <button className="btn btn--primary btn--big" onClick={next}>
          Fortsätt
        </button>
      )}
    </>
  );
}
