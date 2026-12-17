import { StepTitle } from '../StepTitle';
import { StepSpeech } from '../StepSpeech';
import { useEffect, useRef, useState } from 'react';
import type { AdventureStepView } from '../../../types';
import { Paragraphs } from '../../Paragraphs';
import { leaveEffect, playEffect, sound } from '../../sound';
import { LiveStage } from '../stage/LiveStage';
import type { Act } from '../Hints';
import { ChoiceGrid } from '../quiz/QuizParts';
import { testMark, useTestHandle } from '../testing/TestTools';

const HOST = 'https://www.youtube-nocookie.com';
const DAILYMOTION = 'https://www.dailymotion.com';
const SVTPLAY = 'https://www.svtplay.se';
/** Spelarens lägen enligt YouTube: 0 slut, 1 spelar, 2 pausad, 3 laddar, 5 köad. */
const QUIET = [1, 3];
const DONE = [0, 2];

interface Props {
  step: AdventureStepView;
  busy: boolean;
  last: boolean;
  onNext: () => void;
  /** Behövs för filmklippets observationsfråga. */
  act?: Act;
  /** Hogwarts: frågan i samma quizkomponenter som Sorteringshatten och tematisk återkoppling. */
  hogwarts?: boolean;
  /** Kompakt startyta som följer skärmhöjden (step-layout.css, punkt 6). Används av nya videosteg. */
  fit?: boolean;
  /** Vyvarianten tv: en gammal tv (step.stage) som slås på, med spela-knappen i rutan. */
  tv?: boolean;
}

/** Spelaren laddas först när man trycker på spela. Filmen visas då i en biograf över hela sidan. */
export function Video({ step, busy, last, onNext, act, hogwarts = false, fit = false, tv = false }: Props) {
  const dm = step.provider === 'dailymotion';
  // SVT Play går inte att bädda in (frame-ancestors bara svt.se): filmen öppnas på svtplay.se i en ny flik.
  const svt = step.provider === 'svtplay';
  const site = svt ? 'SVT Play' : dm ? 'Dailymotion' : 'YouTube';
  const page = svt ? `${SVTPLAY}/video/${step.videoId}` : dm ? `${DAILYMOTION}/video/${step.videoId}` : `https://www.youtube.com/watch?v=${step.videoId}`;
  useOutsideHold(svt);
  const [open, setOpen] = useState(false);
  /** Extraklippet (bonus) spelas i samma biograf, med egen position. */
  const [extra, setExtra] = useState(false);
  const extraAt = useRef(0);
  /** Var filmen stängdes, så att den fortsätter där. */
  const at = useRef(0);
  const card = useFitHeight(fit);
  // afterTalk: filmen visas inte förrän dialogen är klar (StepSpeech onDone). Vid återbesök eller utan uppläst text direkt.
  const waits = !!step.afterTalk && !step.done && !!step.text?.trim() && ((step.cast ?? []).length > 0 || !!step.narratorVoice);
  const [talked, setTalked] = useState(!waits);

  return (
    <>
      <StepTitle text={step.title} />
      <StepSpeech step={step} text={step.text} quiet={open || extra} revisit={!!step.done} onDone={() => setTalked(true)}>
        <Paragraphs text={step.text} />
      </StepSpeech>
      {/* Filmen i en egen sektion, skild från berättelsen och animationen ovanför. */}
      {talked && (<>
      <section ref={card} className={`video-card ${fit ? 'video-card--fit' : ''}`} aria-label="Filmklipp">
        {tv && step.stage ? (
          <TvSet step={step} page={svt ? page : null} site={site} onPlay={() => setOpen(true)} />
        ) : (
        <div className="gh-tv">
          {svt ? (
            <a className="gh-tv__play" href={page} target="_blank" rel="noopener noreferrer" onClick={() => sound.hold(true)}>
              <span aria-hidden="true">▶</span>
              Spela filmen
              <small>Öppnas på SVT Play i en ny flik ↗</small>
            </a>
          ) : (
            <button type="button" className="gh-tv__play" onClick={() => setOpen(true)}>
              <span aria-hidden="true">▶</span>
              Spela filmen
              <small>Filmen visas från {site}</small>
            </button>
          )}
        </div>
        )}
        {!svt && (
          <a className="small-link" href={page} target="_blank" rel="noopener noreferrer">
            Fungerar inte filmen? Öppna den på {site} ↗
          </a>
        )}
      </section>
      {step.bonus && (
        <aside className="video-bonus">
          {step.bonus.kicker && <p className="video-bonus__kicker">{step.bonus.kicker}</p>}
          <button type="button" className="video-bonus__link" onClick={() => setExtra(true)}>
            <span className="video-bonus__icon" aria-hidden="true">▶</span>
            {step.bonus.text || 'Se ett längre klipp'}
          </button>
        </aside>
      )}
      {open && <Cinema step={step} at={at} onClose={() => setOpen(false)} />}
      {extra && step.bonus && (
        <Cinema step={{ ...step, id: `${step.id}-extra`, title: step.bonus.kicker || step.title, videoId: step.bonus.videoId, provider: step.bonus.provider, clipStart: null, clipEnd: null, clipFade: null }} at={extraAt} onClose={() => setExtra(false)} />
      )}
      {step.question && act && (hogwarts ? <HogwartsObservation step={step} busy={busy} act={act} /> : <Observation step={step} busy={busy} act={act} />)}
      {!last && (!step.question || step.done) && (
        <button className="btn btn--primary btn--big gh-next" disabled={busy} onClick={onNext}>
          {step.button || 'Fortsätt'}
        </button>
      )}
      </>)}
    </>
  );
}

/** Så länge brusar teven innan bilden kommer (ljudet tv-pa tonar ut just då). */
const TV_NOISE_MS = 4400;

/** Vyvarianten tv: scenen med teven. Den slås på med knaster (scenhändelsen teve) och får sedan bild (bild). */
function TvSet({ step, page, site, onPlay }: { step: AdventureStepView; page: string | null; site: string; onPlay: () => void }) {
  const [cues, setCues] = useState<string[]>([]);
  useEffect(() => {
    let noise: HTMLAudioElement | null = null;
    const on = window.setTimeout(() => {
      noise = playEffect('tv-pa', { duck: true });
      setCues(['teve']);
    }, 700);
    const picture = window.setTimeout(() => setCues(['teve', 'bild']), 700 + TV_NOISE_MS);
    return () => {
      window.clearTimeout(on);
      window.clearTimeout(picture);
      leaveEffect('tv-pa', noise);
    };
  }, []);
  const at = step.playAt ?? { x: 50, y: 50 };
  const label = page ? 'Spela filmen (öppnas på SVT Play i en ny flik)' : `Spela filmen (visas från ${site})`;
  const common = { className: 'tv-set__play', style: { left: `${at.x}%`, top: `${at.y}%` }, 'aria-label': label };
  return (
    <>
      <div className="tv-set">
        <LiveStage className="live-stage--tv" image={step.mediaId} stage={step.stage!} cues={cues} />
        {page ? (
          <a {...common} href={page} target="_blank" rel="noopener noreferrer" onClick={() => sound.hold(true)}>
            <span aria-hidden="true">▶</span>
          </a>
        ) : (
          <button type="button" {...common} onClick={onPlay}>
            <span aria-hidden="true">▶</span>
          </button>
        )}
      </div>
      <p className="tv-set__note">{page ? 'Tryck på teven. Filmen öppnas på SVT Play i en ny flik ↗' : `Tryck på teven. Filmen visas från ${site}`}</p>
    </>
  );
}

/**
 * Film som öppnas i en annan flik (SVT Play): bakgrundsljudet är tyst medan man är borta och kommer tillbaka
 * när luckan syns igen.
 */
function useOutsideHold(on: boolean) {
  useEffect(() => {
    if (!on) return;
    const back = () => {
      if (document.visibilityState === 'visible') sound.hold(false);
    };
    document.addEventListener('visibilitychange', back);
    window.addEventListener('focus', back);
    return () => {
      document.removeEventListener('visibilitychange', back);
      window.removeEventListener('focus', back);
      sound.hold(false);
    };
  }, [on]);
}

/**
 * Gemensam höjdanpassning för videosteg (fit): startytan får den höjd som blir över när stegets övriga innehåll,
 * stegnavigeringen och plats för återkoppling och knappen vidare (om de inte visas än) är avdragna. Den växer upp
 * till 380 px på desktop (180 px på mobil) och krymper ner till 180 px (140 px) när texten tar mer plats; texten
 * krymper aldrig. Räcker höjden ändå inte blir det scroll, som sista utväg. Mäts om när steget eller fönstret ändras.
 */
function useFitHeight(on: boolean) {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const card = ref.current;
    const step = card?.closest<HTMLElement>('.adventure__step');
    const tv = card?.querySelector<HTMLElement>('.gh-tv');
    if (!on || !card || !step || !tv) return;
    const measure = () => {
      const desktop = window.innerWidth >= 768;
      const stage = step.closest<HTMLElement>('.adventure__stage');
      const nav = step.closest('.adventure')?.querySelector<HTMLElement>('.adventure__nav');
      const css = (el: Element | null | undefined, p: string) => (el ? parseFloat(getComputedStyle(el).getPropertyValue(p)) || 0 : 0);
      const chrome = css(stage, 'padding-top') + css(stage, 'padding-bottom') + (nav ? nav.offsetHeight + css(nav, 'margin-top') : 0);
      const em = css(step, 'font-size');
      // Plats för återkopplingen och knappen vidare, så att inget hoppar när frågan besvaras.
      const reserve = (step.querySelector('.observe') && !step.querySelector('.observe .feedback') ? em * 2.6 : 0) + (step.querySelector('.observe') && !step.querySelector('.gh-next') ? em * 4.4 : 0);
      const others = step.offsetHeight - tv.offsetHeight;
      const free = window.innerHeight - chrome - others - reserve;
      const [min, max] = desktop ? [180, 380] : [140, 180];
      card.style.setProperty('--video-h', `${Math.round(Math.max(min, Math.min(max, free)))}px`);
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(step);
    window.addEventListener('resize', measure);
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', measure);
    };
  }, [on]);
  return ref;
}

/** Observationsfråga om filmklippet (återanvändbar). Svaret finns i klippet; servern rättar. */
/**
 * Observationsfrågans svar (båda vyerna): ett klick på ett alternativ prövas på servern och fel alternativ markeras.
 * Testverktygen markerar rätt alternativ (Autofyll) eller svarar med det på samma sätt som ett klick (Slutför).
 */
function useObservation(step: AdventureStepView, act: Act) {
  const [wrong, setWrong] = useState<number[]>([]);
  const [testPick, setTestPick] = useState<number | null>(null);
  const answer = async (i: number) => {
    setTestPick(null);
    if ((await act({ type: 'answer', stepId: step.id, answer: String(i) })) === false) setWrong((w) => [...w, i]);
  };
  useTestHandle({
    fill: (s) => typeof s.correct === 'number' && setTestPick(s.correct),
    submit: (s) => (typeof s.correct === 'number' ? answer(s.correct) : undefined),
  });
  const mark = (i: number) => testMark(!step.done && testPick === i);
  return { wrong, answer, mark };
}

function Observation({ step, busy, act }: { step: AdventureStepView; busy: boolean; act: Act }) {
  const { wrong, answer, mark } = useObservation(step, act);
  const right = step.done ? (step.correct ?? null) : null;
  return (
    <div className="observe">
      <p className="observe__question">
        <span aria-hidden="true">🔎 </span>
        {step.question}
      </p>
      <div className="observe__options">
        {(step.options ?? []).map((o, i) => (
          <button
            key={i}
            type="button"
            className={`observe__option ${right === i ? 'is-right' : ''} ${wrong.includes(i) ? 'is-wrong' : ''} ${mark(i)}`}
            disabled={busy || step.done || wrong.includes(i)}
            onClick={() => void answer(i)}
          >
            {o}
          </button>
        ))}
      </div>
      {step.done ? (
        <p className="feedback ok" role="status">
          Precis så! 🎉
        </p>
      ) : (
        wrong.length > 0 && (
          <p key={wrong.length} className="feedback no adventure__shake" role="status">
            Inte riktigt. Titta på klippet en gång till!
          </p>
        )
      )}
    </div>
  );
}

/**
 * Observationsfrågan i Hogwarts: samma quizkomponenter, typografi och svarsknappar som Sorteringshatten (ChoiceGrid,
 * hw-option). Fråga, svar och återkoppling ligger i en sammanhållen ruta.
 */
function HogwartsObservation({ step, busy, act }: { step: AdventureStepView; busy: boolean; act: Act }) {
  const { wrong, answer, mark } = useObservation(step, act);
  const right = step.done ? (step.correct ?? null) : null;
  return (
    <div className="observe hw-sort hw-observe">
      <p className="hw-sort__question ds-question">{step.question}</p>
      <ChoiceGrid
        onPick={(i) => void answer(i)}
        choices={(step.options ?? []).map((o, i) => ({
          index: i,
          className: `hw-option ${right === i ? 'is-right' : ''} ${wrong.includes(i) ? 'is-wrong' : ''} ${mark(i)}`,
          disabled: busy || step.done || wrong.includes(i),
          content: <span>{o}</span>,
        }))}
      />
      {step.done ? (
        <p className="feedback ok ds-message--inline hw-observe__feedback" role="status">
          Helt rätt! 10 poäng till ditt elevhem.
        </p>
      ) : (
        wrong.length > 0 && (
          <p key={wrong.length} className="feedback no ds-message--inline hw-observe__feedback adventure__shake" role="status">
            Inte riktigt. Titta på klippet en gång till!
          </p>
        )
      )}
    </div>
  );
}

/**
 * En dialog i webbläsarens översta lager, fri från luckans ramar. Spelaren rapporterar sitt läge
 * med postMessage, så inget skript från YouTube behövs och CSP kan vara lika sträng som förut.
 * Stående telefon: filmen ligger på tvären så att den fyller skärmen, och går att vrida rätt.
 */
function Cinema({ step, at, onClose }: { step: AdventureStepView; at: { current: number }; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const frame = useRef<HTMLIFrameElement>(null);
  // Utsnitt (clipStart/clipEnd): filmen börjar tidigast vid clipStart; ett avbrutet klipp fortsätter där det var.
  const [start] = useState(() => Math.max(Math.floor(at.current), step.clipStart ?? 0));
  const end = step.clipEnd && step.clipEnd > start ? `&end=${step.clipEnd}` : '';
  const [upright, setUpright] = useState(false);
  const close = useRef(onClose);
  close.current = onClose;

  useEffect(() => {
    const d = dialog.current!;
    if (!d.open) d.showModal();
    // Luckan under ska varken få Escape eller Tab, var fokus än ligger.
    const shield = (e: KeyboardEvent) => e.stopPropagation();
    window.addEventListener('keydown', shield, true);
    return () => {
      window.removeEventListener('keydown', shield, true);
      d.close();
    };
  }, []);

  const dm = step.provider === 'dailymotion';
  /**
   * Uttoning (clipFade): de sista sekunderna före clipEnd sänks filmens volym stegvis mot noll med spelarens
   * setVolume (postMessage, inget skript från YouTube). Spolar man tillbaka får filmen full volym igen.
   */
  const faded = useRef(false);
  const fade = (t: number) => {
    const span = step.clipFade ?? 0;
    const stop = step.clipEnd ?? 0;
    if (!span || !stop) return;
    const left = stop - t;
    if (left > span && !faded.current) return;
    faded.current = left <= span;
    const volume = Math.round(100 * Math.max(0, Math.min(1, left / span)) ** 1.5);
    setVolume(volume);
  };
  const setVolume = (volume: number) => frame.current?.contentWindow?.postMessage(JSON.stringify({ event: 'command', func: 'setVolume', args: [volume] }), HOST);
  /** YouTube kan spara spelarens volym: efter en uttoning återställs den, så att nästa film inte blir tyst. */
  const restore = () => {
    if (!faded.current) return;
    faded.current = false;
    setVolume(100);
  };
  useEffect(() => {
    sound.hold(true);
    // Dailymotion berättar inte när filmen pausas, så bakgrundsljudet är tyst tills biografen stängs.
    if (dm) return () => sound.hold(false);
    const onMessage = (e: MessageEvent) => {
      if (e.origin !== HOST || e.source !== frame.current?.contentWindow || typeof e.data !== 'string') return;
      let info: { playerState?: number; currentTime?: number } | undefined;
      try {
        info = JSON.parse(e.data)?.info;
      } catch {
        return;
      }
      if (typeof info?.currentTime === 'number') {
        at.current = info.currentTime;
        fade(info.currentTime);
      }
      const state = info?.playerState as number;
      if (QUIET.includes(state)) sound.hold(true);
      if (DONE.includes(state)) sound.hold(false);
      if (state === 0) {
        at.current = 0;
        if (faded.current) {
          restore();
          window.setTimeout(() => close.current(), 150);
        } else close.current();
      }
    };
    window.addEventListener('message', onMessage);
    return () => {
      window.removeEventListener('message', onMessage);
      restore();
      sound.hold(false);
    };
  }, [at, dm]);

  const listen = () => {
    frame.current?.contentWindow?.postMessage(JSON.stringify({ event: 'listening', id: step.id, channel: 'widget' }), HOST);
    // Med uttoning börjar klippet alltid på full volym (även om en tidigare uttoning sparats i spelaren).
    if (step.clipFade && step.clipEnd) setVolume(100);
  };

  return (
    <dialog
      ref={dialog}
      className={`gh-cinema ${upright ? 'is-upright' : ''}`}
      aria-label={step.title || 'Film'}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => {
        e.stopPropagation();
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="gh-cinema__bar">
        <button type="button" className="gh-cinema__turn" onClick={() => setUpright((u) => !u)}>
          <span aria-hidden="true">⟳</span> {upright ? 'Större' : 'Vrid'}
        </button>
        <button type="button" onClick={onClose} aria-label="Stäng filmen">
          <span aria-hidden="true">✕</span> Stäng
        </button>
      </div>
      <div className="gh-cinema__screen">
        <iframe
          ref={frame}
          src={
            dm
              ? `${DAILYMOTION}/embed/video/${step.videoId}?autoplay=1&queue-enable=false&ui-start-screen-info=0`
              : `${HOST}/embed/${step.videoId}?rel=0&playsinline=1&autoplay=1&enablejsapi=1${start > 3 || step.clipStart ? `&start=${start}` : ''}${end}&origin=${encodeURIComponent(location.origin)}`
          }
          title={step.title || 'Film'}
          allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
          allowFullScreen
          referrerPolicy="strict-origin-when-cross-origin"
          onLoad={dm ? undefined : listen}
        />
      </div>
    </dialog>
  );
}
