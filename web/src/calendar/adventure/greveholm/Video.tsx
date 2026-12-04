import { StepTitle } from '../StepTitle';
import { useEffect, useRef, useState } from 'react';
import type { AdventureStepView } from '../../../types';
import { Paragraphs } from '../../Paragraphs';
import { sound } from '../../sound';
import type { Act } from '../Hints';
import { ChoiceGrid } from '../quiz/QuizParts';

const HOST = 'https://www.youtube-nocookie.com';
const DAILYMOTION = 'https://www.dailymotion.com';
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
}

/** Spelaren laddas först när man trycker på spela. Filmen visas då i en biograf över hela sidan. */
export function Video({ step, busy, last, onNext, act, hogwarts = false, fit = false }: Props) {
  const dm = step.provider === 'dailymotion';
  const site = dm ? 'Dailymotion' : 'YouTube';
  const page = dm ? `${DAILYMOTION}/video/${step.videoId}` : `https://www.youtube.com/watch?v=${step.videoId}`;
  const [open, setOpen] = useState(false);
  /** Var filmen stängdes, så att den fortsätter där. */
  const at = useRef(0);
  const card = useFitHeight(fit);

  return (
    <>
      <StepTitle text={step.title} />
      <Paragraphs text={step.text} />
      {/* Filmen i en egen sektion, skild från berättelsen och animationen ovanför. */}
      <section ref={card} className={`video-card ${fit ? 'video-card--fit' : ''}`} aria-label="Filmklipp">
        <div className="gh-tv">
          <button type="button" className="gh-tv__play" onClick={() => setOpen(true)}>
            <span aria-hidden="true">▶</span>
            Spela filmen
            <small>Filmen visas från {site}</small>
          </button>
        </div>
        <a className="small-link" href={page} target="_blank" rel="noopener noreferrer">
          Fungerar inte filmen? Öppna den på {site} ↗
        </a>
      </section>
      {open && <Cinema step={step} at={at} onClose={() => setOpen(false)} />}
      {step.question && act && (hogwarts ? <HogwartsObservation step={step} busy={busy} act={act} /> : <Observation step={step} busy={busy} act={act} />)}
      {!last && (!step.question || step.done) && (
        <button className="btn btn--primary btn--big gh-next" disabled={busy} onClick={onNext}>
          {step.button || 'Fortsätt'}
        </button>
      )}
    </>
  );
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
function Observation({ step, busy, act }: { step: AdventureStepView; busy: boolean; act: Act }) {
  const [wrong, setWrong] = useState<number[]>([]);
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
            className={`observe__option ${right === i ? 'is-right' : ''} ${wrong.includes(i) ? 'is-wrong' : ''}`}
            disabled={busy || step.done || wrong.includes(i)}
            onClick={async () => {
              if ((await act({ type: 'answer', stepId: step.id, answer: String(i) })) === false) setWrong((w) => [...w, i]);
            }}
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
  const [wrong, setWrong] = useState<number[]>([]);
  const right = step.done ? (step.correct ?? null) : null;
  return (
    <div className="observe hw-sort hw-observe">
      <p className="hw-sort__question ds-question">{step.question}</p>
      <ChoiceGrid
        onPick={async (i) => {
          if ((await act({ type: 'answer', stepId: step.id, answer: String(i) })) === false) setWrong((w) => [...w, i]);
        }}
        choices={(step.options ?? []).map((o, i) => ({
          index: i,
          className: `hw-option ${right === i ? 'is-right' : ''} ${wrong.includes(i) ? 'is-wrong' : ''}`,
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
  const [start] = useState(() => Math.floor(at.current));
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
      if (typeof info?.currentTime === 'number') at.current = info.currentTime;
      const state = info?.playerState as number;
      if (QUIET.includes(state)) sound.hold(true);
      if (DONE.includes(state)) sound.hold(false);
      if (state === 0) {
        at.current = 0;
        close.current();
      }
    };
    window.addEventListener('message', onMessage);
    return () => {
      window.removeEventListener('message', onMessage);
      sound.hold(false);
    };
  }, [at, dm]);

  const listen = () => frame.current?.contentWindow?.postMessage(JSON.stringify({ event: 'listening', id: step.id, channel: 'widget' }), HOST);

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
              : `${HOST}/embed/${step.videoId}?rel=0&playsinline=1&autoplay=1&enablejsapi=1${start > 3 ? `&start=${start}` : ''}&origin=${encodeURIComponent(location.origin)}`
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
