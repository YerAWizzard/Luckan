import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { mediaUrl } from '../../../api';
import { effectEnded, sound, type Playback } from '../../sound';
import { voiceUrl } from '../../voice';
import { splitSub } from '../subtitle';
import './showcase.css';

/**
 * Visa en sak i helskärm (belöningens showcase, generell modul): en knapp öppnar bilden stort med glitter och en
 * mjuk gungning, och replikerna ("Namn: text [undertext: …]") spelas en i taget med inspelad röst om den finns.
 * Stängs med knappen, Escape eller ett klick utanför bilden.
 */
type Line = { name: string; text: string; sub: string };
const parse = (lines: string[]): Line[] =>
  lines.map((l) => {
    const m = /^([^:]{1,40}):\s*(.*)$/.exec(l.trim());
    const { text, sub } = splitSub(m ? m[2] : l);
    return { name: m ? m[1] : '', text, sub: sub ?? '' };
  });

export function Showcase({ mediaId, label, lines }: { mediaId: string; label: string; lines: string[] }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" className="btn btn--ghost sc-open" onClick={() => setOpen(true)} aria-haspopup="dialog">
        {label || 'Visa i helskärm'}
      </button>
      {open && <ShowcaseView mediaId={mediaId} lines={parse(lines)} onClose={() => setOpen(false)} />}
    </>
  );
}

function ShowcaseView({ mediaId, lines, onClose }: { mediaId: string; lines: Line[]; onClose: () => void }) {
  const [shown, setShown] = useState(-1);
  useEffect(() => {
    let live = true;
    let playing: Playback | null = null;
    sound.effect('magi');
    void (async () => {
      await new Promise((r) => setTimeout(r, 1200));
      for (let i = 0; i < lines.length && live; i++) {
        setShown(i);
        const url = await voiceUrl(lines[i].text);
        if (!live) return;
        playing = url ? sound.voice(url) : null;
        if (playing) await effectEnded(playing);
        else await new Promise((r) => setTimeout(r, 1400 + lines[i].text.length * 45));
        if (live) await new Promise((r) => setTimeout(r, 450));
      }
    })();
    const key = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', key);
    return () => {
      live = false;
      playing?.pause();
      window.removeEventListener('keydown', key);
    };
  }, [lines, onClose]);
  const line = shown >= 0 ? lines[shown] : null;
  return createPortal(
    <div className="sc-view" role="dialog" aria-modal="true" onClick={onClose}>
      <div className="sc-sparkles" aria-hidden="true">
        {Array.from({ length: 26 }, (_, i) => (
          <i key={i} style={{ left: `${(i * 37) % 100}%`, top: `${(i * 61) % 100}%`, animationDelay: `${(i % 9) * 0.35}s` }} />
        ))}
      </div>
      <img className="sc-image" src={mediaUrl(mediaId)} alt="" onClick={(e) => e.stopPropagation()} />
      <div className="sc-caption" aria-live="polite">
        {line && (
          <p key={shown} className="sc-line">
            {line.name && <b>{line.name}: </b>}
            {line.text}
            {line.sub && <span className="sc-sub">{line.sub}</span>}
          </p>
        )}
      </div>
      <button type="button" className="sc-close" onClick={onClose} aria-label="Stäng">
        ×
      </button>
    </div>,
    document.body,
  );
}
