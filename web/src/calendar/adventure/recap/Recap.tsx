import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { mediaUrl } from '../../../api';
import type { AdventureStepView, RecapSlide } from '../../../types';
import { Paragraphs } from '../../Paragraphs';
import { adventureTrack, sound, useMuted } from '../../sound';
import { ActionRow } from '../quiz/QuizParts';
import { StepTitle } from '../StepTitle';
import './recap.css';

/** Hur länge ett rubrikkort mellan två grupper visas. */
const CARD_S = 2.6;

/** Rutan med modulens egna fält: title = titelkort utan bild, countdown = dagar kvar till target. Saknas type = bild. */
export type Slide = RecapSlide & { type?: 'image' | 'title' | 'countdown'; target?: string; after?: string };

type Frame = { card: string; slide?: undefined } | { card?: undefined; slide: Slide };

/** Hela dagar från i dag (webbläsarens datum) till target; null om target inte är ett datum. */
function daysLeft(target = '') {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(target);
  if (!m) return null;
  const now = new Date();
  return Math.round((Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3])) - Date.UTC(now.getFullYear(), now.getMonth(), now.getDate())) / 86400000);
}

/** Titelkort och nedräkningskort: bara text. */
function TextCard({ slide }: { slide: Slide }) {
  const days = slide.type === 'countdown' ? daysLeft(slide.target) : null;
  const done = days !== null && days <= 0;
  return (
    <div className="recap__frame recap__card">
      {slide.date && <span className="recap__date">{slide.date}</span>}
      {slide.title && <strong>{slide.title}</strong>}
      {slide.type === 'countdown' && <b className={days === null || done ? 'recap__word' : 'recap__days'}>{done ? slide.after || 'Nu är det dags!' : (days ?? (slide.target || '?'))}</b>}
      {!done && slide.caption && <span className="recap__sub">{slide.caption}</span>}
      {!slide.mediaId && <span className="recap__sub">Bild läggs in i admin</span>}
    </div>
  );
}

/** Årsåterblick: bildspel med övertoning, långsam inzoomning, rubrikkort mellan grupper och videoklipp. */
export function Recap({ step, busy, last, onNext }: { step: AdventureStepView; busy: boolean; last: boolean; onNext: () => void }) {
  const frames = useMemo(() => {
    let group = '';
    return ((step.slides ?? []) as Slide[]).flatMap((slide): Frame[] => {
      const card = slide.group && slide.group !== group ? [{ card: slide.group }] : [];
      group = slide.group || group;
      return [...card, { slide }];
    });
  }, [step.slides]);
  const [i, setI] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [ended, setEnded] = useState(!frames.length);
  const [run, setRun] = useState(0);
  const muted = useMuted();
  const video = useRef<HTMLVideoElement>(null);
  const frame = frames[i];
  const slide = frame?.slide;
  const seconds = !slide ? CARD_S : slide.seconds || (slide.video ? 0 : (step.seconds ?? 6));
  /** Kvarvarande tid för den visade rutan, så att Pausa inte börjar om den. */
  const left = useRef(0);
  const active = playing && !ended;

  const show = (next: number) => {
    if (next >= frames.length) {
      setEnded(true);
      return;
    }
    setEnded(false);
    setI(Math.max(0, next));
    setRun((r) => r + 1);
  };

  useEffect(() => {
    left.current = seconds * 1000;
  }, [run, seconds]);
  useEffect(() => {
    if (!active || !seconds) return;
    const started = Date.now();
    const t = window.setTimeout(() => show(i + 1), left.current);
    return () => {
      window.clearTimeout(t);
      left.current = Math.max(0, left.current - (Date.now() - started));
    };
  }, [active, run, seconds]); // eslint-disable-line react-hooks/exhaustive-deps

  // Videon följer Spela/Pausa. Spärrar webbläsaren ljudet spelas den tyst.
  useEffect(() => {
    const v = video.current;
    if (!v) return;
    if (!active) {
      v.pause();
      return;
    }
    void v.play().catch(() => {
      v.muted = true;
      void v.play().catch(() => undefined);
    });
  }, [active, run]);
  const loud = active && !!slide?.video && slide.videoSound && !muted;
  useEffect(() => {
    if (!loud) return;
    sound.duck(true, 0.2, 'recap');
    return () => sound.duck(false, 0.2, 'recap');
  }, [loud]);

  // Flera musikspår: de delar rutorna jämnt mellan sig; sound.play tonar över. Fördröjningen gör att spåret vinner
  // över stegets musik, som startas efter att den här komponenten monterats.
  const tracks = step.tracks ?? [];
  const passed = frames.slice(0, i + 1).filter((f) => f.slide).length;
  const track = tracks.length ? tracks[Math.min(tracks.length - 1, Math.floor((Math.max(0, passed - 1) * tracks.length) / Math.max(1, step.slides?.length ?? 1)))] : null;
  useEffect(() => {
    if (!track) return;
    const t = window.setTimeout(() => sound.play(adventureTrack(track, null), { volume: (step.musicVolume ?? 100) / 100 }), 0);
    return () => window.clearTimeout(t);
  }, [track, step.musicVolume]);

  // Bara de närmaste bilderna laddas i förväg.
  useEffect(() => {
    for (const f of frames.slice(i + 1, i + 4)) if (f.slide?.mediaId) new Image().src = mediaUrl(f.slide.mediaId);
  }, [frames, i]);

  const total = step.slides?.length ?? 0;

  return (
    <>
      <StepTitle text={step.title} />
      <Paragraphs text={step.text} />
      <div className={`recap ${active ? '' : 'is-paused'}`}>
        <div className="recap__screen">
          {!frame && <div className="recap__missing">Inga bilder ännu</div>}
          {/* Förra rutan ligger kvar under den nya under övertoningen. */}
          {frames.map((f, n) => {
            if (n !== i && n !== i - 1) return null;
            const current = n === i;
            const s = f.slide;
            if (!s) return <div key={`${n}-${current ? run : 'old'}`} className="recap__frame recap__card">{f.card}</div>;
            if (s.type === 'title' || s.type === 'countdown') return <TextCard key={n} slide={s} />;
            const focus = { '--fx': `${s.focusX}%`, '--fy': `${s.focusY}%`, '--recap-s': `${s.seconds || step.seconds || 6}s` } as CSSProperties;
            return (
              <figure key={n} className={`recap__frame recap__frame--${s.fit} ${n % 2 ? 'is-alt' : ''}`} style={focus} aria-hidden={!current}>
                {s.video && current ? (
                  <video key={run} ref={video} src={s.video} playsInline muted={muted || !s.videoSound} preload="auto" onEnded={() => !s.seconds && show(n + 1)} onError={() => !s.seconds && window.setTimeout(() => show(n + 1), 2000)} />
                ) : s.mediaId ? (
                  <>
                    {s.fit === 'contain' && <img className="recap__blur" src={mediaUrl(s.mediaId)} alt="" />}
                    <img className="recap__image" src={mediaUrl(s.mediaId)} alt={s.title || s.caption} />
                  </>
                ) : (
                  <div className="recap__missing">
                    {s.group && <strong>{s.group}</strong>}
                    <span>{s.video ? 'Videoklipp' : 'Bild läggs in i admin'}</span>
                  </div>
                )}
                {(s.date || s.title || s.caption) && (
                  <figcaption className="recap__caption">
                    {s.date && <span className="recap__date">{s.date}</span>}
                    {s.title && <strong>{s.title}</strong>}
                    {s.caption && <span>{s.caption}</span>}
                  </figcaption>
                )}
              </figure>
            );
          })}
        </div>
        {total > 0 && (
          <div className="recap__progress" role="progressbar" aria-label="Återblickens förlopp" aria-valuemin={0} aria-valuemax={total} aria-valuenow={ended ? total : passed}>
            <i style={{ width: `${((ended ? total : passed) / total) * 100}%` }} />
          </div>
        )}
      </div>
      {total > 0 && (
        <ActionRow>
          <button type="button" className="btn btn--ghost" disabled={i === 0} onClick={() => show(i - 1)}>
            Föregående
          </button>
          <button
            type="button"
            className="btn btn--ghost"
            onClick={() => {
              if (!ended) return setPlaying((p) => !p);
              setPlaying(true);
              show(0);
            }}
          >
            {ended ? 'Se igen' : playing ? 'Pausa' : 'Spela'}
          </button>
          <button type="button" className="btn btn--ghost" disabled={ended} onClick={() => show(i + 1)}>
            Nästa
          </button>
        </ActionRow>
      )}
      {!last && (
        <button type="button" className={`btn btn--big ${ended ? 'btn--primary' : 'btn--ghost'}`} disabled={busy} onClick={onNext}>
          {step.button || 'Fortsätt'}
        </button>
      )}
    </>
  );
}
