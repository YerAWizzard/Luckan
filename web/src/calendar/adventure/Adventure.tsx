import { StepTitle, TitleRender } from './StepTitle';
import { Fragment, useCallback, useEffect, useMemo, useRef, useState, type CSSProperties, type FormEvent, type ReactNode } from 'react';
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
import { adventureTrack, answerSound, effectPulses, effectSeconds, playEffect, sound, type Playback } from '../sound';
import { albert } from './albert/albertAudio';
import { Duo } from './albert/Art';
import { DancingFirs, Quiz } from './quiz/Quiz';
import { quizTheme } from './quiz/themes';
import { Sequence } from './sequence/Sequence';
import { variantOf } from './variants';
import { ActionRow, Dialog, Message, VoucherFooter } from './quiz/QuizParts';
import { Gift, IntroTitle, Score, TyreWipe } from './albert/Show';
import { StepTransition, type ExitKind } from './stage/StepTransition';
import { LogicGrid } from './logic/LogicGrid';
import { SymbolBar, SymbolFound } from './symbols/Symbols';
import { RebusGlyphs } from './RebusGlyphs';
import { StepSpeech } from './StepSpeech';
import { Conversation, ReplayButtonSetting } from './Conversation';
import { voiceUrl } from '../voice';
import { splitSub, Subtitle } from './subtitle';
import { Showcase } from './showcase/Showcase';
import { GreetingCard } from './greeting/Greeting';
import { LiveStage } from './stage/LiveStage';
import { FilmClip } from './stage/FilmClip';
import { PropRow } from './greeting/Prop';
import { SpecialGift } from './greeting/SpecialGift';
import { DeliveryNotice } from './greeting/Notice';
import { LightGarland } from './garland/LightGarland';
import { playerAvatarSrc } from '../playerAvatar';
import { CreditsInfo, stepCredits } from './credits/Credits';
import { SortingHat } from './hogwarts/SortingHat';
import { Potion } from './hogwarts/Potion';
import { Spells } from './hogwarts/Spells';
import { MagicMap } from './hogwarts/MagicMap';
import { HouseBadge, useLegacyHouseSync } from './hogwarts/HouseBadge';
import { Memory } from './memory/Memory';
import { LetterHead, LetterSign, OwlPostGate } from './hogwarts/Letter';
import { HogwartsCard, HogwartsCardSky } from './hogwarts/HogwartsCard';
import { HogsmeadeVoucherArt } from './hogwarts/HogsmeadeVoucher';
import { Dia } from './hogwarts/Diacritics';
import { useAuth } from '../../auth';
import { Snowfall } from '../../components/Snowfall';
import { Choice } from './choice/Choice';
import { Find } from './find/Find';
import { Guess } from './guess/Guess';
import { Explore } from './explore/Explore';
import { Toss } from './toss/Toss';
import { Bins } from './bins/Bins';
import { Stations } from './stations/Stations';
import { Wheel } from './wheel/Wheel';
import { PremiumReward } from './premium/PremiumReward';
import { Melody } from './melody/Melody';
import { Recap } from './recap/Recap';
import { asUnsolved, replayable, RevisitBar, RevisitMenu, savedKey, useSaved, writeSaved, type RevisitMode } from './progress/Saved';
import { TestHandleProvider, TestPanel, testPanelFor, useTestHandle, useTestToolsAllowed, type TestHandle } from './testing/TestTools';

interface Props {
  block: Block;
  calendarId: string;
  preview: boolean;
}

/** Flerstegslucka. Servern avgör vilka steg som finns; vyn visar bara det den har fått. */
const plainTitle = (t: string) => t;
const EMPTY_STAGE = { actors: [], lights: [], snow: false, lightsShow: '', effects: [], camera: [] } as unknown as NonNullable<AdventureStepView['stage']>;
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
  /** Pågående helskärmsövergång (step.exit): ligger kvar medan steget byts under den. */
  const [shift, setShift] = useState<{ kind: ExitKind; from: string; advance: () => void } | null>(null);
  const [praise, setPraise] = useState(false);
  /**
   * Steget som just löstes (under det här besöket). Steget byggs om när det byter läge (t.ex. Spela igen → Lösningen
   * visas), och då kan det inte själv se att det nyss var olöst; utan detta startade figurens rätt-reaktion i
   * återbesöksläget (allt direkt, inget ljud). Nollställs vid stegbyte och ny omspelning.
   */
  const [solvedNow, setSolvedNow] = useState<string | null>(null);
  /** Brevsteg vars uggla redan har flugit in sedan luckan öppnades. Sparas inte, så ugglan kommer varje gång luckan öppnas. */
  const [owlPlayed, setOwlPlayed] = useState<string[]>([]);
  /** Scenhändelser från samtalet ([scen: namn]), t.ex. att staden vaknar. Nollställs när steget byts. */
  const [cues, setCues] = useState<string[]>([]);
  const onCue = useCallback((name: string) => setCues((c) => (c.includes(name) ? c : [...c, name])), []);
  const { me } = useAuth();
  const key = (what: string, stepId: string) => savedKey(what, calendarId, block.id, stepId);
  /** Testverktyg (behörighet per kalender, kontrolleras även på servern). Aldrig i admins förhandsgranskning. */
  const testTools = useTestToolsAllowed(calendarId, !!preview);
  const testSlot = useRef<TestHandle | null>(null);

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

  // Elevhemmet från sorteringshatten i en tidigare lucka: äldre sorteringar fanns bara i webbläsaren och skickas då
  // till servern en gång; nästa svar från servern har elevhemmet. Bara när luckan använder elevhemmet (house === null).
  useLegacyHouseSync(calendarId, block.id ?? '', !!block.id && !preview && view?.house === null, () => undefined);
  const step = view?.steps[Math.min(index, view.steps.length - 1)];
  useEffect(() => {
    if (!step) return;
    sound.play(adventureTrack(step.music, step.audioId), { start: step.musicStart, volume: (step.musicVolume ?? 100) / 100 });
    if (step.kind === 'reward' && step.variant !== 'hogwarts-card' && step.variant !== 'premium') sound.effect('magi');
    if (step.kind === 'reward' && view?.theme === 'albert') albert.effect('fanfare');
    // Hogwarts: vouchern spelar sin egen diskreta effekt och hattens uppläsning (HogsmeadeVoucherArt).
  }, [step?.id, step?.music, step?.audioId, step?.musicStart, step?.musicVolume]); // eslint-disable-line react-hooks/exhaustive-deps
  // Atmosfärsljudet (brasa, vind) följer steget och tonas mjukt över; tyst när äventyret stängs.
  // [scen: amb-<namn>] i samtalet byter atmosfär mitt i steget (senaste gäller), t.ex. mekanismen medan maskinfilmen visas.
  const cueAmbience = [...cues].reverse().find((c) => c.startsWith('amb-'))?.slice(4);
  useEffect(() => sound.ambience(cueAmbience ?? step?.ambience), [cueAmbience, step?.ambience]);
  useEffect(() => () => sound.ambience(null), []);
  const haunted = view?.theme === 'greveholm';
  const showtime = view?.theme === 'albert';
  const royal = view?.theme === 'royal';
  const hogwarts = view?.theme === 'hogwarts';
  const tardis = view?.theme === 'tardis';
  const liseberg = view?.theme === 'liseberg';
  const shrek = view?.theme === 'shrek';
  const trolltider = view?.theme === 'trolltider';
  const bean = view?.theme === 'bean';
  const homealone = view?.theme === 'homealone';
  const krampus = view?.theme === 'krampus';
  const lucia = view?.theme === 'lucia';
  const kattjul = view?.theme === 'kattjul';
  /** Temana burrow, dickens, cartoon och nightmare (lucka 16–20) har bara en klass och en CSS-fil. standard får klassen för
      layouträttningarna för de nya luckorna (step-layout.css, punkt 7). */
  /** Brevet (look letter) med ugglepost och brevhuvud: Hogwarts och Kråkboet (lucka 16) delar komponenterna. */
  const burrow = view?.theme === 'burrow';
  const letterTheme = hogwarts || burrow;
  const newTheme = view?.theme === 'burrow' || view?.theme === 'dickens' || view?.theme === 'cartoon' || view?.theme === 'nightmare' || view?.theme === 'grinch' || view?.theme === 'standard';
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
      if (r.correct && answered?.done) setSolvedNow(answered.id);
      if (haunted && r.correct === false && action.type !== 'part') castle.effect(Math.random() < 0.5 ? 'laugh' : 'boo', 0.8);
      const moved = r.adventure.current !== view?.current;
      setView(r.adventure);
      // En hittad siffra eller en öppnad kista ska hinna synas innan man går vidare.
      const found = (v?: AdventureView | null) => (v?.digits ?? []).filter((d) => d !== null).length + (v?.symbols ?? []).filter(Boolean).length;
      const stay = step?.kind === 'sequence' || step?.kind === 'chest' || step?.kind === 'quiz' || step?.kind === 'logic' || step?.kind === 'puzzle' || (step?.kind === 'video' && action.type !== 'next') || step?.kind === 'potion' || step?.kind === 'spells' || step?.kind === 'map' || step?.kind === 'memory' || (step?.kind === 'guess' && action.type !== 'next') || found(r.adventure) > found(view);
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
    setSolvedNow(null);
    setIndex(i);
    setCues([]);
    top.current?.closest('.sheet')?.scrollTo({ top: 0 });
    top.current?.focus({ preventScroll: true });
  }

  if (!view || !step) return <section className="adventure">{error ? <Message tone="error">{error}</Message> : <div className="spinner" />}</section>;
  const last = index >= view.steps.length - 1;
  const revisiting = mode !== 'play' && step.done && replayable(step);
  /** I övningsläget visas steget som olöst; ett rätt svar ändrar ingenting på servern. */
  const shown = revisiting && mode === 'replay' ? asUnsolved(step) : step;
  /** Går vidare från steget; med step.exit körs helskärmsövergången först och steget byts när skärmen är täckt. */
  const leave = (advance: () => void) => {
    if (!step.exit) return advance();
    setShift({ kind: step.exit, from: step.id, advance });
  };
  const continueOn = () => leave(() => go(Math.min(index + 1, view.steps.length - 1)));
  const stepAct: typeof act = revisiting
    ? async (a, opts) => {
        const ok = await act(a, opts);
        // Trollformler och kartans lösenord är delsteg; hela utmaningen är klar först när allt är löst.
        if (ok && a.type !== 'hint' && shown.kind !== 'chest' && shown.kind !== 'spells' && !(shown.kind === 'map' && a.type === 'part') && !(shown.kind === 'rebus' && a.type === 'part')) {
          setPraise(true);
          setMode('solution');
        }
        return ok;
      }
    : act;
  /** Testverktygens Nollställ: servern har gjort steget olöst; det sparade läget i webbläsaren töms och steget byggs om. */
  const testReset = (v: AdventureView) => {
    for (const what of ['rebus', 'logic', 'lock', 'potion', 'puzzle', 'sorting', 'memory', 'memory:drag']) writeSaved(key(what, step.id), undefined);
    setView(v);
    setReplays((n) => n + 1);
    setPraise(false);
    setSolvedNow(null);
    setMode('play');
  };
  /** Testverktygens Slutför quiz: servern har besvarat resten av quizet; quizets resultatsteg (nu aktuellt) visas. */
  const testJump = (v: AdventureView) => {
    setView(v);
    setReplays((n) => n + 1);
    go(v.current);
  };
  const replay = () => {
    // Bara den här utmaningens sparade läge nollställs; klarade steg och andra utmaningar påverkas inte.
    for (const what of ['rebus', 'logic', 'lock', 'potion', 'puzzle', 'memory', 'memory:drag']) writeSaved(key(what, step.id), undefined);
    setReplays((n) => n + 1);
    setPraise(false);
    setSolvedNow(null);
    setMode('replay');
  };
  // Vyvariant för berättelsen: figuren (egen bild) materialiseras med blinkande sken och ett skak, sedan kommer texten.
  // dematerialize är samma sak baklänges: figuren tonar bort (t.ex. TARDIS som reser vidare).
  const storyView = step.kind === 'story' ? variantOf('story', step.variant, view.theme) : null;
  const vanish = !!step.figureMediaId && storyView === 'dematerialize';
  const materialize = step.kind === 'story' && !!step.figureMediaId && (storyView === 'materialize' || vanish);
  // Ingången gate: förra stegets bakgrund (t.ex. en port) delar sig och glider isär mot den nya.
  const gateFrom = step.kind === 'story' && step.entrance === 'gate' ? view.steps[index - 1]?.mediaId : null;
  // Ingången portal: kameran åker in genom figuren (t.ex. TARDIS-dörren) till stegets bakgrundsbild.
  const portal = step.kind === 'story' && step.entrance === 'portal';
  const arrival = materialize ? step.enterSound || (vanish ? 'tardis-avfard' : 'materialisering') : step.enterSound;
  // Animationen och texten väntar lika länge som ljudet (EFFECT_SECONDS), så att de går i takt.
  const arrivalStyle = materialize ? ({ '--materialize-s': `${effectSeconds(arrival ?? '') ?? 2.8}s` } as CSSProperties) : undefined;
  /** Kråkboet (lucka 16): berättarsteg med bild men utan levande scen får bilden som banderoll över kortet, med samma bredd och ram som övriga steg. */
  const bannerStage = step.stage ?? (burrow && step.kind === 'story' && step.mediaId ? EMPTY_STAGE : null);
  /** Banderoll med levande scen: berättelsesteg och valsteg (choice) med stage. */
  const stageBanner = (step.kind === 'story' || step.kind === 'choice') && !!bannerStage;
  const animated = !!step.banner || (!haunted && !showtime && !step.mediaId && !step.figureMediaId && hasActor(step.scene));
  // Symbolraden visas först när det finns något att samla: från första utmaningen eller första hittade symbolen.
  const showSymbols = !!view.symbols?.length && (view.symbols.some(Boolean) || (step.kind !== 'story' && step.kind !== 'video'));

  return (
    <TitleRender.Provider value={hogwarts ? hogwartsTitle : plainTitle}>
    <ReplayButtonSetting.Provider value={view.replayButton ?? 'after'}>
    <section className={`adventure ${haunted ? 'adventure--greveholm' : ''} ${showtime ? 'adventure--albert' : ''} ${royal ? 'adventure--royal' : ''} ${hogwarts ? 'adventure--hogwarts' : ''} ${tardis ? 'adventure--tardis' : ''} ${liseberg ? 'adventure--liseberg' : ''} ${shrek ? 'adventure--shrek' : ''} ${trolltider ? 'adventure--trolltider' : ''} ${bean ? 'adventure--bean' : ''} ${homealone ? 'adventure--homealone' : ''} ${krampus ? 'adventure--krampus' : ''} ${lucia ? 'adventure--lucia' : ''} ${kattjul ? 'adventure--kattjul' : ''} ${newTheme ? `adventure--${view.theme}` : ''} ${portal ? 'is-portal' : ''} ${cues.map((c) => `adventure--cue-${c}`).join(' ')}`} data-step={step.id} aria-label={view.title || 'Juläventyr'}>
      <Scene key={portal ? `portal-${step.id}` : 'scen'} scene={step.scene} mediaId={step.backdropMediaId ?? step.mediaId} awaken={step.kind === 'story' ? step.awaken : null} frost={step.kind === 'story' ? step.frost : null} cues={cues} />
      {gateFrom && <GateOpening key={`port-${step.id}`} src={mediaUrl(gateFrom)} />}
      {haunted && <Haunting />}
      {shift && <StepTransition kind={shift.kind} onSwap={shift.advance} onDone={() => setShift(null)} />}
      {trolltider && <Snowfall count={46} />}
      {step.kind === 'reward' && (variantOf('reward', step.variant, view.theme) === 'hogwarts-card' ? <HogwartsCardSky key={step.id} /> : step.variant !== 'premium' && step.confetti !== false && <Confetti key={step.id} />)}
      {showtime && index > 0 && <TyreWipe key={`wipe-${step.id}`} />}
      <CreditsInfo key={`info-${step.id}`} credits={stepCredits(step, view.theme, animated)} />
      <div className="adventure__stage" ref={top} tabIndex={-1}>
        {step.kind !== 'reward' && (view.digits.length > 0 || showSymbols) && (
          <div className="adventure__top">
            {view.digits.length > 0 && <DigitBar digits={view.digits} />}
            {showSymbols && <SymbolBar symbols={view.symbols ?? []} />}
          </div>
        )}
        {step.kind === 'story' && step.film ? (
          <FilmClip key={`film-${step.id}-${replays}`} film={step.film} cues={cues} done={!!step.done} onCue={onCue} />
        ) : stageBanner && bannerStage ? (
          <LiveStage key={`stage-${step.id}-${replays}`} className="live-stage--banner" image={step.mediaId} stage={bannerStage} cues={cues} />
        ) : step.banner ? (
          <Banner key={`banner-${step.id}`} scene={step.scene} mediaId={step.mediaId} name={step.banner} large={step.kind === 'story'} />
        ) : step.figureMediaId && materialize ? (
          <MaterializeFigure key={`figur-${step.id}`} src={mediaUrl(step.figureMediaId)} style={arrivalStyle} pulses={vanish ? undefined : effectPulses(arrival ?? '')} seconds={effectSeconds(arrival ?? '') ?? 2.8} leaving={vanish} />
        ) : step.figureMediaId && portal ? (
          <img key={`portal-${step.id}`} className="scene__figure scene__figure--portal" src={mediaUrl(step.figureMediaId)} alt="" />
        ) : step.figureMediaId && ((step.kind === 'puzzle' && variantOf('puzzle', step.variant, view.theme) === 'house') || (step.kind === 'map' && variantOf('map', step.variant, view.theme) === 'route') || (step.kind === 'sequence' && variantOf('sequence', step.variant, view.theme) === 'dance')) ? null : step.figureMediaId && !(step.kind === 'reward' && step.cast?.length) ? (
          <img key={`figur-${step.id}`} className={`scene__figure scene__figure--${step.kind}`} src={mediaUrl(step.figureMediaId)} alt="" />
        ) : showtime ? (
          (step.kind === 'story' || step.kind === 'score' || step.kind === 'gift') && <Duo speaker={step.speaker} small={step.kind !== 'story'} />
        ) : (
          haunted ? step.kind !== 'reward' && step.kind !== 'chest' && <GhostPair speaker={step.speaker} small={step.kind !== 'story'} /> : !step.mediaId && <Actor key={step.scene} scene={step.scene} />
        )}
        {arrival && arrival !== 'off' && <EnterSound key={`ljud-${step.id}`} name={arrival} />}
        {step.kind === 'quiz' && step.firs !== false && <DancingFirs />}
        <OwlPostGate key={`ugglepost-${step.id}`} active={step.look === 'letter' && letterTheme} brand={burrow ? 'burrow' : 'hogwarts'} played={owlPlayed.includes(step.id)} onPlayed={(v) => setOwlPlayed((l) => (v ? [...l, step.id] : l.filter((x) => x !== step.id)))} to={me?.displayName} envelope={step.envelope}>
        <TestHandleProvider slot={testSlot}>
        <div key={`${step.id}-${mode}-${replays}`} className={`adventure__step adventure__step--${step.kind} ${revisiting ? 'is-revisit' : ''} ${step.banner || stageBanner || (step.kind === 'story' && step.film) ? 'has-banner' : ''} ${(step.banner || bannerStage) && step.kind === 'story' ? 'has-banner--large' : ''} ${materialize ? 'is-after-materialize' : ''} ${portal ? 'is-after-portal' : ''} ${gateFrom ? 'is-after-gate' : ''} ${step.look && step.look !== 'box' ? `adventure__step--${step.look}` : ''}`} style={arrivalStyle}>
          {step.kind === 'story' && step.garland && <LightGarland config={step.garland} on={!/\[scen:\s*slinga\]/.test(step.text) || cues.includes('slinga')} />}
          {revisiting && mode === 'menu' ? (
            <RevisitMenu step={step} onContinue={continueOn} onSolution={() => setMode('solution')} onReplay={replay} />
          ) : (
            <>
              {revisiting && <RevisitBar mode={mode as RevisitMode} praise={praise} title={step.title} onMenu={() => setMode('menu')} onContinue={continueOn} />}
              {showtime && step.kind === 'story' && index === 0 && <IntroTitle />}
              {step.look === 'letter' && letterTheme && <LetterHead to={me?.displayName} envelope={step.envelope} brand={burrow ? 'burrow' : 'hogwarts'} />}
              {step.kind === 'sorting' && (
                <SortingHat
                  step={step}
                  busy={busy}
                  last={view.total === index + 1}
                  onNext={() => (step.done ? continueOn() : void act({ type: 'next', stepId: step.id }))}
                  storageKey={key('sorting', step.id)}
                  // Svaren sparas tyst på servern (elevhemmet i senare luckor). Påverkar inte stegets flöde.
                  onResult={(answers) => {
                    if (!preview && !step.saved) void post(`/api/calendars/${calendarId}/blocks/${block.id}/adventure`, { type: 'answer', stepId: step.id, answer: answers.join(',') }).catch(() => undefined);
                  }}
                />
              )}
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
              {step.kind === 'map' && <MagicMap step={shown} busy={busy} act={stepAct} onNext={continueOn} last={view.total === index + 1} variant={variantOf('map', step.variant, view.theme)} storageKey={key('map', step.id)} />}
              {step.kind === 'memory' && <Memory step={shown} busy={busy} act={stepAct} onNext={continueOn} last={view.total === index + 1} storageKey={key('memory', step.id)} />}
              {step.kind === 'quiz' && view.quiz && <Quiz step={step} theme={quizTheme(variantOf('quiz', step.variant, view.theme) === 'albert' ? 'albert' : view.theme === 'albert' ? 'standard' : view.theme)} quiz={view.quiz} busy={busy} act={act} onDone={() => go(view.current)} player={me?.displayName ?? 'Du'} playerAvatar={playerAvatarSrc(me?.playerGender)} />}
              {step.kind === 'score' && <Score step={step} busy={busy} onNext={() => (step.done ? continueOn() : void act({ type: 'next', stepId: step.id }))} onRetry={() => void act({ type: 'retry', stepId: step.id })} />}
              {step.kind === 'sequence' && <Sequence step={shown} busy={busy} act={stepAct} onNext={continueOn} last={view.total === index + 1} dance={variantOf('sequence', step.variant, view.theme) === 'dance'} />}
              {step.kind === 'choice' && <Choice step={step} busy={busy} act={act} last={view.total === index + 1} onNext={() => (step.done ? continueOn() : void act({ type: 'next', stepId: step.id }))} />}
              {step.kind === 'guess' && <Guess step={step} busy={busy} act={act} last={view.total === index + 1} onNext={() => (step.done ? continueOn() : void act({ type: 'next', stepId: step.id }))} />}
              {step.kind === 'find' && <Find step={step} busy={busy} act={act} last={view.total === index + 1} onNext={() => (step.done ? continueOn() : void act({ type: 'next', stepId: step.id }))} />}
              {step.kind === 'explore' && <Explore player={me?.displayName ?? 'Du'} playerAvatar={playerAvatarSrc(me?.playerGender)} step={step}busy={busy} act={act} last={view.total === index + 1} onNext={() => (step.done ? continueOn() : void act({ type: 'next', stepId: step.id }))} />}
              {step.kind === 'toss' && <Toss step={step} busy={busy} act={act} last={view.total === index + 1} onNext={() => (step.done ? continueOn() : void act({ type: 'next', stepId: step.id }))} />}
              {step.kind === 'wheel' && <Wheel step={step} busy={busy} act={act} last={view.total === index + 1} onNext={() => (step.done ? continueOn() : void act({ type: 'next', stepId: step.id }))} />}
              {step.kind === 'stations' && <Stations step={step} busy={busy} act={act} last={view.total === index + 1} onNext={() => (step.done ? continueOn() : leave(() => void act({ type: 'next', stepId: step.id })))} />}
              {step.kind === 'bins' && <Bins step={step} busy={busy} act={act} last={view.total === index + 1} onNext={() => (step.done ? continueOn() : void act({ type: 'next', stepId: step.id }))} />}
              {step.kind === 'melody' && <Melody step={step} busy={busy} act={act} last={view.total === index + 1} onNext={() => (step.done ? continueOn() : void act({ type: 'next', stepId: step.id }))} />}
              {step.kind === 'recap' && <Recap key={step.id} step={step} busy={busy} last={view.total === index + 1} onNext={() => (step.done ? continueOn() : void act({ type: 'next', stepId: step.id }))} />}
              {step.kind === 'gift' && <Gift step={step} busy={busy} onOpen={async () => (last ? act({ type: 'next', stepId: step.id }) : go(index + 1))} />}
              {step.kind === 'story' && step.house && view.house !== undefined && <HouseBadge house={view.house} />}
              {step.kind === 'story' && <Story step={step} narrate={materialize && step.narratorVoice && !step.cast?.length ? (effectSeconds(arrival ?? '') ?? 2.8) * 1000 : null} delay={portal ? PORTAL_MS : gateFrom ? GATE_MS : shift && shift.from !== step.id ? SHIFT_MS : 0} cues={cues} conversation={variantOf('story', step.variant, view.theme) === 'conversation'} player={me?.displayName ?? 'Du'} playerAvatar={playerAvatarSrc(me?.playerGender)} onCue={onCue} onReset={() => setCues([])} sign={step.look === 'letter' && hogwarts ? <LetterSign /> : null} render={step.look === 'letter' && hogwarts ? (l) => <Dia text={l} /> : undefined} busy={busy} last={view.total === index + 1} onNext={() => (last ? void act({ type: 'next', stepId: step.id }) : go(index + 1))} />}
              {step.kind === 'video' && <Video step={shown} busy={busy} act={stepAct} hogwarts={variantOf('video', step.variant, view.theme) === 'hogwarts'} tv={variantOf('video', step.variant, view.theme) === 'tv'} fit={!!step.fit || variantOf('video', step.variant, view.theme) === 'hogwarts'} last={view.total === index + 1} onNext={() => (last ? void act({ type: 'next', stepId: step.id }) : go(index + 1))} />}
              {step.kind === 'logic' && <LogicGrid step={shown} floorplan={variantOf('logic', step.variant, view.theme) === 'floorplan'} busy={busy} act={stepAct} onNext={continueOn} last={view.total === index + 1} storageKey={key('logic', step.id)} />}
              {step.kind === 'puzzle' && <Puzzle step={shown} solvedNow={solvedNow === step.id} busy={busy} act={stepAct} onNext={continueOn} last={view.total === index + 1} look={variantOf('puzzle', step.variant, view.theme)} storageKey={key('puzzle', step.id)} />}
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
              {step.kind === 'rebus' && <RebusStep step={shown} practice={revisiting && mode === 'replay' ? step : undefined} busy={busy} act={stepAct} onNext={continueOn} storageKey={key('rebus', step.id)} />}
              {step.kind === 'reward' && variantOf('reward', step.variant, view.theme) === 'hogwarts-card' && (
                <HogwartsCard key={step.id} step={step} storageKey={key('kort', step.id)} next={view.total > index + 1 ? () => (last ? void act({ type: 'next', stepId: step.id }) : go(index + 1)) : null} />
              )}
              {step.kind === 'reward' && variantOf('reward', step.variant, view.theme) === 'premium' && (
                <PremiumReward key={step.id} step={step} storageKey={key('paket', step.id)} next={view.total > index + 1 ? () => (last ? void act({ type: 'next', stepId: step.id }) : go(index + 1)) : null}>
                  <Reward
                    // Paketets bild hör till paketvyn; vouchern har sin egen bild (eller biljettfotot).
                    step={{ ...step, giftMediaId: step.premium?.voucherImageId ?? step.premium?.ticketMediaId ?? null }}
                    onRedeem={async (redeemed) => {
                      if (!preview) await put(`/api/calendars/${calendarId}/blocks/${block.id}/redeemed`, { redeemed });
                    }}
                    next={null}
                  />
                </PremiumReward>
              )}
              {step.kind === 'reward' && !['hogwarts-card', 'premium'].includes(variantOf('reward', step.variant, view.theme)) && (
                <Reward
                  step={step}
                  player={me?.displayName ?? 'Du'}
                  playerAvatar={playerAvatarSrc(me?.playerGender)}
                  // Hogsmeade-avslöjandet (lucka 5:s gåva, med hattens uppläsning av den) hör bara till en riktig gåva,
                  // inte till julhälsningar utan inlösen (lucka 10), som annars fick lucka 5:s bild och replik ovanpå sin egen.
                  art={hogwarts && step.redeemable !== false ? <HogsmeadeVoucherArt /> : null}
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
        </TestHandleProvider>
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
      {testTools && block.id && testPanelFor(step) && (
        <TestPanel
          key={`test-${step.id}`}
          step={step}
          calendarId={calendarId}
          blockId={block.id}
          slot={testSlot}
          busy={busy}
          interactive={(!step.done || mode === 'replay') && !(revisiting && mode === 'menu')}
          onReset={testReset}
          onJump={testJump}
        />
      )}
    </section>
    </ReplayButtonSetting.Provider>
    </TitleRender.Provider>
  );
}

/**
 * Figuren i vyvarianten materialize. Har ljudet uppmätta pulser (EFFECT_PULSES) tonar figuren och lyktan in i takt med
 * dem: starkare för varje puls, svagare mellan, helt synlig vid sista pulsen. Annars används CSS-animationen.
 */
function MaterializeFigure({ src, style, pulses, seconds, leaving = false }: { src: string; style?: CSSProperties; pulses?: number[]; seconds: number; leaving?: boolean }) {
  const fig = useRef<HTMLSpanElement>(null);
  const lamp = useRef<HTMLElement>(null);
  useEffect(() => {
    if (!pulses?.length || !fig.current || !lamp.current || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const at = (t: number) => Math.min(1, t / seconds);
    const glow = (g: number) => `drop-shadow(0 0 ${Math.round(4 + g * 32)}px rgba(160, 210, 255, ${0.3 + g * 0.7}))`;
    const frames: Keyframe[] = [{ offset: 0, opacity: 0, filter: glow(0) }];
    const beacon: Keyframe[] = [{ offset: 0, opacity: 0.2 }];
    pulses.forEach((t, i) => {
      const level = (i + 1) / pulses.length;
      const prev = i ? pulses[i - 1] : 0;
      if (i) {
        frames.push({ offset: at((prev + t) / 2), opacity: Math.max(0.08, level * 0.35), filter: glow(0.1) });
        beacon.push({ offset: at((prev + t) / 2), opacity: 0.2 });
      }
      frames.push({ offset: at(t), opacity: 0.35 + level * 0.65, filter: glow(1) });
      beacon.push({ offset: at(t), opacity: 1 });
    });
    frames.push({ offset: 1, opacity: 1, filter: glow(0.45) });
    beacon.push({ offset: 1, opacity: 0.85 });
    const a = fig.current.animate(frames, { duration: seconds * 1000, fill: 'both' });
    const b = lamp.current.animate(beacon, { duration: seconds * 1000, fill: 'both' });
    return () => {
      a.cancel();
      b.cancel();
    };
  }, [pulses, seconds]);
  return (
    <span ref={fig} className={`scene__figure scene__figure--materialize ${pulses?.length ? 'is-pulsed' : ''} ${leaving ? 'is-leaving' : ''}`} style={style}>
      <img src={src} alt="" />
      <i ref={lamp} className="scene__beacon" aria-hidden="true" />
    </span>
  );
}

/** Ingången gate: förra stegets bakgrund (porten) spricker och glider isär i två halvor, sedan kommer rutan (is-after-gate). */
function GateOpening({ src }: { src: string }) {
  return (
    <div className="gate-open" aria-hidden="true">
      <span className="gate-open__half gate-open__half--l" style={{ backgroundImage: `url(${src})` }} />
      <span className="gate-open__half gate-open__half--r" style={{ backgroundImage: `url(${src})` }} />
    </div>
  );
}

/** Ingången portal: rutan kommer efter kameraåkningen och en stunds tittande (samma tid som is-after-portal i adventure.css). */
const PORTAL_MS = 5200;
/** Efter en helskärmsövergång börjar det nya stegets samtal när bilden har trätt fram. */
const SHIFT_MS = 2800;
/** Ingången gate: samtalet börjar när porten har glidit isär (samma tid som is-after-gate i adventure.css). */
const GATE_MS = 3600;

/** Stegets ljud när det visas (gemensamma ljudbiblioteket), en gång. materialize har materialisering som standard. */
function EnterSound({ name }: { name: string }) {
  useEffect(() => {
    playEffect(name);
  }, [name]);
  return null;
}

function Story({ cues = [], step, sign, render, busy, last, onNext, conversation = false, player = 'Du', playerAvatar, delay = 0, onCue, onReset, narrate = null }: { cues?: string[]; narrate?: number | null; onCue?: (name: string) => void; onReset?: () => void; playerAvatar?: string; delay?: number; step: AdventureStepView; sign?: ReactNode; render?: (line: string) => ReactNode; busy: boolean; last: boolean; onNext: () => void; conversation?: boolean; player?: string }) {
  const [declined, setDeclined] = useState(false);
  // I samtalsvarianten kommer knapparna först när alla repliker visats.
  const [ready, setReady] = useState(!conversation);
  // Filmscenen (story.film) startar när samtalet är klart och håller knappen tills den spelats klart (FilmClip).
  const onTalked = useCallback(() => {
    setReady(true);
    if (step.film) onCue?.('samtal-klart');
  }, [step.film, onCue]);
  const next = (
    <button
      className="btn btn--primary btn--big"
      disabled={busy}
      onClick={() => {
        playEffect(step.leaveSound, { duck: true });
        onNext();
      }}
    >
      {step.button || 'Fortsätt'}
    </button>
  );
  return (
    <>
      {step.speaker && <span className="adventure__speaker">{step.speaker}</span>}
      <StepTitle text={step.title} />
      {conversation ? <Conversation step={step} player={player} playerAvatar={playerAvatar} onDone={onTalked} delay={delay} declined={declined} onRestart={() => {
            setDeclined(false);
            // Spela upp igen: scenhändelserna ([scen: …], t.ex. ljuset och ljusslingan) återställs och spelas om.
            onReset?.();
          }} onCue={onCue} /> : narrate !== null ? (
        // Berättarröst i vyvarianten materialize: uppläsningen börjar när figuren har materialiserats.
        <StepSpeech step={step} text={step.text} revisit={step.done} quiet={declined} after={() => new Promise<void>((r) => window.setTimeout(r, narrate))}>
          <Paragraphs text={step.text} render={render} />
        </StepSpeech>
      ) : <Paragraphs text={step.text} render={render} />}
      {step.film && <div data-film-sub />}
      {sign}
      {declined && step.declineText && !conversation && (narrate !== null ? (
        <StepSpeech step={step} text={step.declineText}>
          <Dialog className="ds-line ds-line--left">{step.declineText}</Dialog>
        </StepSpeech>
      ) : <Dialog className="ds-line ds-line--left">{step.declineText}</Dialog>)}
      {ready && !last && (!step.film || cues.includes('film-slut')) &&
        (step.declineButton ? (
          <ActionRow>
            {next}
            <button type="button" className="btn btn--ghost btn--big" disabled={busy || declined}
              onClick={() => {
                setDeclined(true);
                // I samtal fortsätter dialogen med nej-svaret; knapparna kommer tillbaka när den är klar.
                if (conversation) setReady(false);
              }}
            >
              {step.declineButton}
            </button>
          </ActionRow>
        ) : (
          next
        ))}
    </>
  );
}

/**
 * practice: den klarade versionen av steget när man spelar igen (Spela igen). Då visas bilderna olösta och de som löses
 * i den här omgången hålls lokalt, ledtrådarna börjar om från noll och den avklarade statusen på servern ändras inte.
 */
function RebusStep({ step, practice, busy, act, onNext, storageKey }: { step: AdventureStepView; practice?: AdventureStepView; busy: boolean; act: (a: AdventureAction) => Promise<boolean | null>; onNext: () => void; storageKey: string }) {
  const [round, setRound] = useState<number[]>([]);
  const [roundHints, setRoundHints] = useState(0);
  const parts = (step.parts ?? []).map((p, i) => (practice && round.includes(i) ? (practice.parts?.[i] ?? p) : p));
  const hintStep = practice ? { ...step, hintCount: practice.hintCount, hints: (practice.hints ?? []).slice(0, roundHints) } : step;
  const hintAct: typeof act = practice
    ? async (a) => {
        if (a.type !== 'hint') return act(a);
        // Ledtrådar som redan visats tidigare behöver inte begäras igen; annars hämtas nästa från servern.
        if ((practice.hints?.length ?? 0) > roundHints) {
          setRoundHints((n) => n + 1);
          return true;
        }
        const ok = await act(a);
        if (ok !== false) setRoundHints((n) => n + 1);
        return ok;
      }
    : act;
  /** Det man skrivit finns kvar om man går till ett annat steg eller stänger luckan. */
  const [answer, setAnswer] = useSaved(storageKey, '');
  const [wrong, setWrong] = useState(0);
  /** Testverktygens Autofyll för bildledtrådarna (värde per bild; n gör att samma värde kan fyllas i igen). */
  const [clueFill, setClueFill] = useState<{ values: string[]; n: number } | null>(null);

  async function send(text: string) {
    if ((await act({ type: 'answer', stepId: step.id, answer: text })) === false) setWrong((w) => w + 1);
  }
  async function submit(e: FormEvent) {
    e.preventDefault();
    await send(answer);
  }
  /** En bildledtråd prövas (samma väg för knappen ✓ och testverktygen). */
  async function checkPart(i: number, a: string) {
    const ok = await act({ type: 'part', stepId: step.id, index: i, answer: a });
    if (ok && practice) setRound((r) => (r.includes(i) ? r : [...r, i]));
    return ok;
  }
  useTestHandle({
    fill: (s) => {
      setClueFill({ values: (s.parts as string[]) ?? [], n: (clueFill?.n ?? 0) + 1 });
      setAnswer(String(s.answer ?? ''));
    },
    submit: async (s) => {
      // Som när man själv löser bilderna en i taget och sedan svarar: varje bild prövas, sedan hela lösningen.
      const values = (s.parts as string[]) ?? [];
      setClueFill({ values, n: (clueFill?.n ?? 0) + 1 });
      for (const [i, p] of parts.entries()) if (!p.letter && values[i]) await checkPart(i, values[i]);
      setAnswer(String(s.answer ?? ''));
      await send(String(s.answer ?? ''));
    },
  });
  /** Med afterText visas texten, bokstäverna och svarsfältet först när alla bildledtrådar är lösta. */
  const reveal = !!step.afterText?.trim() && parts.length > 0;
  const showRest = !reveal || !!step.done || parts.every((p) => p.letter);

  return (
    <>
      <StepTitle text={step.title} />
      {/* Berättarröst (narratorVoice): texten läses upp; tystnar när man börjat lösa. */}
      <StepSpeech step={step} text={step.text} revisit={!!step.done} quiet={wrong > 0 || parts.some((p) => !!p.letter)}>
        <Paragraphs text={step.text} />
      </StepSpeech>
      {!!step.glyphs?.length && <RebusGlyphs glyphs={step.glyphs} />}
      {parts.length > 0 && (
        <ol className="clues">
          {parts.map((p, i) => (
            <Clue
              key={i}
              part={p}
              number={i + 1}
              fill={clueFill ? { value: clueFill.values[i] ?? '', n: clueFill.n } : null}
              check={(a) => checkPart(i, a)}
            />
          ))}
        </ol>
      )}
      {showRest && (
        <RevealWrap reveal={reveal}>
          {reveal && <Paragraphs text={step.afterText ?? ''} />}
          {parts.length > 0 && (
            <div className="letters" aria-label="Bokstäver du har hittat">
              {parts.map((p, i) => (
                <span key={i} className={p.letter ? 'is-found' : ''}>
                  {p.letter ?? '?'}
                </span>
              ))}
            </div>
          )}
          {!step.done && (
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
            </>
          )}
        </RevealWrap>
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
        <Hints step={hintStep} busy={busy} act={hintAct} />
      )}
    </>
  );
}

/** Tonar in det som döljs tills rebusens alla bilder är lösta; utan afterText ändras ingenting i layouten. */
function RevealWrap({ reveal, children }: { reveal: boolean; children: ReactNode }) {
  return reveal ? <div className="rebus__reveal">{children}</div> : <>{children}</>;
}

function Clue({ part, number, check, fill }: { part: NonNullable<AdventureStepView['parts']>[number]; number: number; check: (answer: string) => Promise<boolean | null>; fill?: { value: string; n: number } | null }) {
  const [value, setValue] = useState('');
  // Testverktygens Autofyll skriver in bildens svar (skickas inte in).
  useEffect(() => {
    if (fill) setValue(fill.value);
  }, [fill?.n]); // eslint-disable-line react-hooks/exhaustive-deps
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

function Reward({ step, art, onRedeem, next, player = 'Du', playerAvatar }: { step: AdventureStepView; art?: ReactNode; onRedeem: (v: boolean) => Promise<void>; next: (() => void) | null; player?: string; playerAvatar?: string }) {
  const [redeemed, setRedeemed] = useState(!!step.redeemed);
  /** Belöning med figurer (cast): texten spelas som dialog, och knappen vidare visas när dialogen är klar. */
  // Med premium.reveal tillhör casten paketöppningens repliker: kortets text visas då som vanlig text.
  const talk = step.kind === 'reward' && !!step.cast?.length && !step.premium?.reveal;
  const [talked, setTalked] = useState(!talk || !!step.done);
  const [error, setError] = useState<string | null>(null);
  /** Julklappsrutan visas bara när den har innehåll; då flyttar presentbilden in i rutan. */
  const gift = step.gift?.title || step.gift?.text ? step.gift : null;
  // Figurens replik på kortet läses upp (inspelad röst, om den finns) en stund efter att kortet visats.
  const quote = splitSub(step.quote?.text ?? '');
  const quoteText = quote.text;
  useEffect(() => {
    if (!quoteText) return;
    let live = true;
    let spoken: Playback | null = null;
    const t = window.setTimeout(() => {
      void voiceUrl(quoteText).then((url) => {
        if (live && url) spoken = sound.voice(url);
      });
    }, 1600);
    return () => {
      live = false;
      window.clearTimeout(t);
      spoken?.pause();
    };
  }, [quoteText]);
  return (
    <>
      <article className={`voucher ${art ? 'voucher--art' : ''} ${redeemed ? 'is-redeemed' : ''}`}>
        {art}
        {step.giftMediaId && !gift && !step.greeting ? <img className="voucher__image" src={mediaUrl(step.giftMediaId)} alt="" /> : null}
        {step.premium?.reveal && step.cast?.[0]?.mediaId && <img className="pv-face" src={mediaUrl(step.cast[0].mediaId)} alt={step.cast[0].name} />}
        {step.kicker && <span className="voucher__kicker"><KickerText text={step.kicker} /></span>}
        <StepTitle text={step.title} />
        {/* Belöning med dialog: figuren (t.ex. en gåva) står i kortet, så att den syns medan dialogen spelas. */}
        {talk && step.figureMediaId && <img className="voucher__figure" src={mediaUrl(step.figureMediaId)} alt="" />}
        {talk && step.figureMediaId && step.showcase && <Showcase mediaId={step.figureMediaId} label={step.showcase.label} lines={step.showcase.lines} />}
        {step.subtitle && <p className="voucher__subtitle">{step.subtitle}</p>}
        {step.value && <p className="voucher__value">{step.value}</p>}
        {talk ? <Conversation step={step} player={player} playerAvatar={playerAvatar} onDone={() => setTalked(true)} /> : <Paragraphs text={step.text} />}
        {/* Julhälsning utan julklappsruta: kortet och knappen står direkt under texten, utan ram runt. */}
        {!gift && step.giftMediaId && step.greeting && (
          step.prop ? (
            <PropRow prop={step.prop} extra={step.special ? <SpecialGift special={step.special} step={step} /> : undefined}>
              <GreetingCard greeting={step.greeting} imageId={step.giftMediaId} alt={step.greeting.title || step.title} />
            </PropRow>
          ) : (
            <GreetingCard greeting={step.greeting} imageId={step.giftMediaId} alt={step.greeting.title || step.title} />
          )
        )}
        {gift && (
          <section className="voucher__gift">
            {step.giftMediaId && step.greeting ? (
              <GreetingCard greeting={step.greeting} imageId={step.giftMediaId} alt={gift.title} />
            ) : (
              step.giftMediaId && <img className="voucher__gift-image" src={mediaUrl(step.giftMediaId)} alt={gift.title} />
            )}
            {gift.label && <span className="voucher__gift-label">{gift.label}</span>}
            {gift.title && <p className="voucher__gift-title">{gift.title}</p>}
            {/* Webbadresser i texten blir länkar i ny flik; visas med värdnamnet så att de inte spränger kortet. */}
            {gift.text && <p className="voucher__gift-text">{gift.text.split(/(https:\/\/\S+)/).map((part, i) => (i % 2 ? <a key={i} className="ds-link" href={part} target="_blank" rel="noreferrer">{new URL(part).hostname.replace(/^www\./, '')}</a> : part))}</p>}
          </section>
        )}
        {step.quote?.text && (
          <figure className="voucher__quote">
            {step.quote.mediaId && <img className="voucher__quote-face" src={mediaUrl(step.quote.mediaId)} alt="" />}
            <blockquote>
              <p>”{quoteText}”</p>
              <Subtitle text={quote.sub} />
              {step.quote.name && <figcaption>{step.quote.name}</figcaption>}
            </blockquote>
          </figure>
        )}
        {step.notice && <DeliveryNotice notice={step.notice} />}
        {step.code && <code className="voucher__code">{step.code}</code>}
        {/* Anger avslutningsraden redan giltigheten (t.ex. lucka 4: "Giltig 12–13 december 2026") upprepas den inte. */}
        {step.validUntil && !/^\s*giltig/i.test(step.footer ?? '') && (
          <p className="voucher__valid">
            Giltig t.o.m. {formatDate(step.validUntil)} {step.validUntil.slice(0, 4)}
          </p>
        )}
        {step.closing && <p className="voucher__closing">{step.closing}</p>}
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
      {next && talked && (
        <button className="btn btn--primary btn--big" onClick={next}>
          {step.button || 'Fortsätt'}
        </button>
      )}
    </>
  );
}

/** Överrad "TYP · LUCKA N": på smal skärm ligger delarna på egna rader utan avskiljare, så att ingen punkt blir kvar ensam (CSS: .voucher__kicker-dot). */
function KickerText({ text }: { text: string }) {
  const parts = text.replace(/(lucka) /i, '$1\u00a0').split(/\s·\s/);
  return (
    <>
      {parts.map((part, i) => (
        <Fragment key={i}>
          {i > 0 && <span className="voucher__kicker-dot"> · </span>}
          <span className="voucher__kicker-part">{part}</span>
        </Fragment>
      ))}
    </>
  );
}
