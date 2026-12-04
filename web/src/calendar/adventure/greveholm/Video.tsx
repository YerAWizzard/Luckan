import { StepTitle } from '../StepTitle';
import { useEffect, useRef, useState } from 'react';
import type { AdventureStepView } from '../../../types';
import { Paragraphs } from '../../Paragraphs';
import { sound } from '../../sound';
import type { Act } from '../Hints';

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
}

/** Spelaren laddas först när man trycker på spela. Filmen visas då i en biograf över hela sidan. */
export function Video({ step, busy, last, onNext, act }: Props) {
  const dm = step.provider === 'dailymotion';
  const site = dm ? 'Dailymotion' : 'YouTube';
  const page = dm ? `${DAILYMOTION}/video/${step.videoId}` : `https://www.youtube.com/watch?v=${step.videoId}`;
  const [open, setOpen] = useState(false);
  /** Var filmen stängdes, så att den fortsätter där. */
  const at = useRef(0);

  return (
    <>
      <StepTitle text={step.title} />
      <Paragraphs text={step.text} />
      {/* Filmen i en egen sektion, skild från berättelsen och animationen ovanför. */}
      <section className="video-card" aria-label="Filmklipp">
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
      {step.question && act && <Observation step={step} busy={busy} act={act} />}
      {!last && (!step.question || step.done) && (
        <button className="btn btn--primary btn--big gh-next" disabled={busy} onClick={onNext}>
          {step.button || 'Fortsätt'}
        </button>
      )}
    </>
  );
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
