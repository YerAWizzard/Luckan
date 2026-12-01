import { useEffect, useRef, useState } from 'react';
import type { AdventureStepView } from '../../../types';
import { Paragraphs } from '../../Paragraphs';
import { sound } from '../../sound';

const HOST = 'https://www.youtube-nocookie.com';
/** Spelarens lägen enligt YouTube: 0 slut, 1 spelar, 2 pausad, 3 laddar, 5 köad. */
const QUIET = [1, 3];
const DONE = [0, 2];

interface Props {
  step: AdventureStepView;
  busy: boolean;
  last: boolean;
  onNext: () => void;
}

/**
 * YouTube laddas först när man trycker på spela. Spelaren rapporterar sitt läge med postMessage,
 * så inget skript från YouTube behövs och CSP kan vara lika sträng som förut.
 */
export function Video({ step, busy, last, onNext }: Props) {
  const [open, setOpen] = useState(false);
  const frame = useRef<HTMLIFrameElement>(null);

  useEffect(() => {
    if (!open) return;
    sound.hold(true);
    const onMessage = (e: MessageEvent) => {
      if (e.origin !== HOST || e.source !== frame.current?.contentWindow || typeof e.data !== 'string') return;
      let state: unknown;
      try {
        state = JSON.parse(e.data)?.info?.playerState;
      } catch {
        return;
      }
      if (QUIET.includes(state as number)) sound.hold(true);
      if (DONE.includes(state as number)) sound.hold(false);
    };
    window.addEventListener('message', onMessage);
    return () => {
      window.removeEventListener('message', onMessage);
      sound.hold(false);
    };
  }, [open]);

  const listen = () => frame.current?.contentWindow?.postMessage(JSON.stringify({ event: 'listening', id: step.id, channel: 'widget' }), HOST);

  return (
    <>
      {step.title && <h3>{step.title}</h3>}
      <Paragraphs text={step.text} />
      <div className="gh-tv">
        {open ? (
          <iframe
            ref={frame}
            src={`${HOST}/embed/${step.videoId}?rel=0&playsinline=1&autoplay=1&enablejsapi=1&origin=${encodeURIComponent(location.origin)}`}
            title={step.title || 'YouTube-video'}
            allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
            allowFullScreen
            referrerPolicy="strict-origin-when-cross-origin"
            onLoad={listen}
          />
        ) : (
          <button type="button" className="gh-tv__play" onClick={() => setOpen(true)}>
            <span aria-hidden="true">▶</span>
            Spela filmen
            <small>Filmen visas från YouTube</small>
          </button>
        )}
      </div>
      <a className="small-link" href={`https://www.youtube.com/watch?v=${step.videoId}`} target="_blank" rel="noopener noreferrer">
        Fungerar inte filmen? Öppna den på YouTube ↗
      </a>
      {!last && (
        <button className="btn btn--primary btn--big gh-next" disabled={busy} onClick={onNext}>
          {step.button || 'Fortsätt'}
        </button>
      )}
    </>
  );
}
