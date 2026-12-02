import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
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
import { Actor, Confetti, Scene } from './Scene';
import { adventureTrack, sound } from '../sound';
import { albert } from './albert/albertAudio';
import { Duo } from './albert/Art';
import { DancingFirs, Quiz } from './quiz/Quiz';
import { quizTheme } from './quiz/themes';
import { Gift, IntroTitle, Score, TyreWipe } from './albert/Show';

interface Props {
  block: Block;
  calendarId: string;
  preview: boolean;
}

/** Flerstegslucka. Servern avgör vilka steg som finns; vyn visar bara det den har fått. */
export function Adventure({ block, calendarId, preview }: Props) {
  const [view, setView] = useState<AdventureView | null>(preview ? null : block.data);
  const [index, setIndex] = useState<number>(preview ? 0 : block.data.current);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const progress = useRef<unknown>(undefined);
  const top = useRef<HTMLDivElement>(null);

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
  }, [step?.id, step?.music, step?.audioId]); // eslint-disable-line react-hooks/exhaustive-deps
  const haunted = view?.theme === 'greveholm';
  const showtime = view?.theme === 'albert';
  useEffect(() => {
    if (showtime) albert.warmUp();
  }, [showtime]);
  // Luckan öppnas: porten knarrar.
  useEffect(() => {
    if (haunted) castle.effect('creak', 0.8);
  }, [haunted]);
  async function act(action: AdventureAction): Promise<boolean | null> {
    if (busy) return null;
    setBusy(true);
    setError(null);
    try {
      const r = preview
        ? await post<{ correct: boolean | null; progress: unknown; adventure: AdventureView }>(previewUrl, { progress: progress.current, action })
        : await post<{ correct: boolean | null; progress?: unknown; adventure: AdventureView }>(`/api/calendars/${calendarId}/blocks/${block.id}/adventure`, action);
      progress.current = r.progress;
      // Quizet spelar sitt eget ljud när svaret avslöjas.
      if (r.correct !== null && step?.kind !== 'chest' && step?.kind !== 'quiz') sound.effect(r.correct ? 'ratt' : 'fel');
      if (haunted && r.correct === false && action.type !== 'part') castle.effect(Math.random() < 0.5 ? 'laugh' : 'boo', 0.8);
      const moved = r.adventure.current !== view?.current;
      setView(r.adventure);
      // En hittad siffra eller en öppnad kista ska hinna synas innan man går vidare.
      const stay = step?.kind === 'chest' || step?.kind === 'quiz' || r.adventure.digits.filter((d) => d !== null).length > (view?.digits ?? []).filter((d) => d !== null).length;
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
    setIndex(i);
    top.current?.closest('.sheet')?.scrollTo({ top: 0 });
    top.current?.focus({ preventScroll: true });
  }

  if (!view || !step) return <section className="adventure">{error ? <p className="form-error">{error}</p> : <div className="spinner" />}</section>;
  const last = index >= view.steps.length - 1;

  return (
    <section className={`adventure ${haunted ? 'adventure--greveholm' : ''} ${showtime ? 'adventure--albert' : ''}`} aria-label={view.title || 'Juläventyr'}>
      <Scene scene={step.scene} mediaId={step.mediaId} />
      {haunted && <Haunting />}
      {step.kind === 'reward' && <Confetti key={step.id} />}
      {showtime && index > 0 && <TyreWipe key={`wipe-${step.id}`} />}
      <div className="adventure__stage" ref={top} tabIndex={-1}>
        {view.digits.length > 0 && step.kind !== 'reward' && <DigitBar digits={view.digits} />}
        {step.figureMediaId ? (
          <img key={`figur-${step.id}`} className={`scene__figure scene__figure--${step.kind}`} src={mediaUrl(step.figureMediaId)} alt="" />
        ) : showtime ? (
          (step.kind === 'story' || step.kind === 'score' || step.kind === 'gift') && <Duo speaker={step.speaker} small={step.kind !== 'story'} />
        ) : (
          haunted ? step.kind !== 'reward' && step.kind !== 'chest' && <GhostPair speaker={step.speaker} small={step.kind !== 'story'} /> : !step.mediaId && <Actor key={step.scene} scene={step.scene} />
        )}
        {step.kind === 'quiz' && <DancingFirs />}
        <div key={step.id} className={`adventure__step adventure__step--${step.kind}`}>
          {showtime && step.kind === 'story' && index === 0 && <IntroTitle />}
          {step.kind === 'quiz' && view.quiz && <Quiz step={step} theme={quizTheme(view.theme)} quiz={view.quiz} busy={busy} act={act} onDone={() => go(view.current)} />}
          {step.kind === 'score' && <Score step={step} busy={busy} onNext={() => void act({ type: 'next', stepId: step.id })} onRetry={() => void act({ type: 'retry', stepId: step.id })} />}
          {step.kind === 'gift' && <Gift step={step} busy={busy} onOpen={() => act({ type: 'next', stepId: step.id })} />}
          {step.kind === 'story' && <Story step={step} busy={busy} last={view.total === index + 1} onNext={() => (last ? void act({ type: 'next', stepId: step.id }) : go(index + 1))} />}
          {step.kind === 'video' && <Video step={step} busy={busy} last={view.total === index + 1} onNext={() => (last ? void act({ type: 'next', stepId: step.id }) : go(index + 1))} />}
          {step.kind === 'puzzle' && <Puzzle step={step} busy={busy} act={act} onNext={() => go(index + 1)} last={view.total === index + 1} />}
          {step.kind === 'chest' && <Chest step={step} digits={view.digits} busy={busy} act={act} onOpened={() => go(Math.min(index + 1, view.total - 1))} last={view.total === index + 1} />}
          {step.kind === 'rebus' && <RebusStep step={step} busy={busy} act={act} onNext={() => go(index + 1)} />}
          {step.kind === 'reward' && (
            <Reward
              step={step}
              onRedeem={async (redeemed) => {
                if (!preview) await put(`/api/calendars/${calendarId}/blocks/${block.id}/redeemed`, { redeemed });
              }}
              next={view.total > index + 1 ? () => (last ? void act({ type: 'next', stepId: step.id }) : go(index + 1)) : null}
            />
          )}
          {error && <p className="form-error">{error}</p>}
          {showtime && step.kind === 'reward' && (
            <p className="ah-photo-credit">
              Foto: Haga Nygata i julbelysning, Andrzej Otrębski,{' '}
              <a href="https://commons.wikimedia.org/wiki/File:Goteborg_Haga_Nygata_noc.jpg" target="_blank" rel="noreferrer">
                CC BY-SA 4.0
              </a>
            </p>
          )}
        </div>
      </div>
      {haunted && index === 0 && (
        <p className="gh-credit">
          Musik: Graveyard Shift av Kevin MacLeod (incompetech.com),{' '}
          <a href="https://creativecommons.org/licenses/by/3.0/" target="_blank" rel="noreferrer">
            CC BY 3.0
          </a>
        </p>
      )}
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
  );
}

function Story({ step, busy, last, onNext }: { step: AdventureStepView; busy: boolean; last: boolean; onNext: () => void }) {
  return (
    <>
      {step.speaker && <span className="adventure__speaker">{step.speaker}</span>}
      {step.title && <h3>{step.title}</h3>}
      <Paragraphs text={step.text} />
      {!last && (
        <button className="btn btn--primary btn--big" disabled={busy} onClick={onNext}>
          {step.button || 'Fortsätt'}
        </button>
      )}
    </>
  );
}

function RebusStep({ step, busy, act, onNext }: { step: AdventureStepView; busy: boolean; act: (a: AdventureAction) => Promise<boolean | null>; onNext: () => void }) {
  const parts = step.parts ?? [];
  const [answer, setAnswer] = useState('');
  const [wrong, setWrong] = useState(0);

  async function submit(e: FormEvent) {
    e.preventDefault();
    if ((await act({ type: 'answer', stepId: step.id, answer })) === false) setWrong((w) => w + 1);
  }

  return (
    <>
      {step.title && <h3>{step.title}</h3>}
      <Paragraphs text={step.text} />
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
            Löst: <strong>{step.solution}</strong> 🎉
          </p>
          <DigitFound digit={step.digit} />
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

function Reward({ step, onRedeem, next }: { step: AdventureStepView; onRedeem: (v: boolean) => Promise<void>; next: (() => void) | null }) {
  const [redeemed, setRedeemed] = useState(!!step.redeemed);
  const [error, setError] = useState<string | null>(null);
  return (
    <>
      <article className={`voucher ${redeemed ? 'is-redeemed' : ''}`}>
        {step.giftMediaId ? <img className="voucher__image" src={mediaUrl(step.giftMediaId)} alt="" /> : null}
        {step.kicker && <span className="voucher__kicker">{step.kicker}</span>}
        <h3>{step.title}</h3>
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
        <label className="check adventure__check">
          <input
            type="checkbox"
            checked={redeemed}
            onChange={async () => {
              setError(null);
              try {
                await onRedeem(!redeemed);
                setRedeemed(!redeemed);
              } catch (e) {
                setError(errorText(e));
              }
            }}
          />
          <span>Markera som använt</span>
        </label>
      )}
      {error && <p className="form-error">{error}</p>}
      {next && (
        <button className="btn btn--primary btn--big" onClick={next}>
          Fortsätt
        </button>
      )}
    </>
  );
}
