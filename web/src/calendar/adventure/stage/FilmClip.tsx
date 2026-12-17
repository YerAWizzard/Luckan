import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { mediaUrl } from '../../../api';
import type { AdventureStepView } from '../../../types';
import { usePrefersReducedMotion } from '../../stage';
import { getVolume, setVolume } from '../../audioEngine';
import { effectEnded, playEffect, sound, type Playback } from '../../sound';
import { voiceUrl } from '../../voice';
import { Dialog } from '../quiz/QuizParts';

/**
 * Tidsstyrd filmscen (generell modul, docs/MODULES.md; story.film): en tyst film (muted, playsInline) spelas EN gång i sin
 * helhet i sitt eget bildförhållande (contain, ingen beskärning) och fryser på sista bildrutan. Ljud och textning styrs av
 * filmens faktiska currentTime (cues: ljudeffekt och/eller replik per tidpunkt), inte av timers från start. Repliker
 * ("Namn: text") visas en i taget under filmen och läses upp med inspelad röst om en finns; nästa replik väntar tills
 * den förra talat klart. after = repliker på sista bildrutan. Filmen startar när samtalet ovanför är klart
 * (scenhändelsen samtal-klart) och skickar film-slut när allt spelats. Reducerad rörelse, ett fel eller en film som inte
 * laddar: stillbilderna (stills, byts vid sin tid) och samma tidslinje på en egen klocka. Ett steg som redan är klarat
 * visar sista bildrutan och sista repliken utan ljud (Spela om startar om från noll). Saknas film är allt som förut.
 * Filmen är bildramen (samma kort, ram och hörn som övriga steg, --frame-w); textningen står som en vanlig replik (Dialog) i
 * kortet under, i platshållaren [data-film-sub] som steget ritar (Story). cues kan ha volume (0–1) för diskreta ljud.
 */
type Film = NonNullable<AdventureStepView['film']>;
const LOAD_MS = 8000;

const split = (row: string) => {
  const m = /^([A-ZÅÄÖ][^:\n."]{0,39}):\s*([\s\S]+)$/.exec(row.trim());
  return m ? { speaker: m[1], text: m[2] } : { speaker: '', text: row.trim() };
};
const reading = (text: string) => Math.max(1600, 900 + text.length * 45);

export function FilmClip({ film, cues, done, onCue }: { film: Film; cues: string[]; done: boolean; onCue: (name: string) => void }) {
  const reduced = usePrefersReducedMotion();
  const [failed, setFailed] = useState(false);
  const still = reduced || failed;
  const video = useRef<HTMLVideoElement | null>(null);
  const [sub, setSub] = useState<{ speaker: string; text: string } | null>(null);
  const [now, setNow] = useState(0);
  // Platshållaren i kortet under filmen (Story ritar den efter samtalet); hittas när kortet monterats.
  const [slot, setSlot] = useState<Element | null>(null);
  useEffect(() => {
    const el = document.querySelector('[data-film-sub]');
    if (el !== slot) setSlot(el);
  });
  const [phase, setPhase] = useState<'idle' | 'playing' | 'ended'>(done ? 'ended' : 'idle');
  const [run, setRun] = useState(0);
  // Startar när samtalet är klart; ett redan klarat steg bara vid Spela om (cues nollställs först).
  const armed = cues.includes('samtal-klart');
  const wasArmed = useRef(false);
  const replayed = useRef(false);
  useEffect(() => {
    if (wasArmed.current && !armed) replayed.current = true;
    wasArmed.current = armed;
  }, [armed]);
  const go = armed && (!done || replayed.current);
  /** Spela om: effektens städning stoppar film, röster och ljud; nytt run startar allt från noll. */
  const replay = () => {
    replayed.current = true;
    setSub(null);
    setNow(0);
    setPhase('idle');
    setRun((r) => r + 1);
  };

  useEffect(() => {
    if (!go) {
      if (!armed && replayed.current) {
        setPhase('idle');
        setSub(null);
        setNow(0);
        setRun((r) => r + 1);
      }
      if (done && !replayed.current) {
        // Sista repliken (efter filmen, annars den sista i tidslinjen) står kvar som textning på sista bildrutan.
        const last = film.after[film.after.length - 1] ?? [...film.cues].reverse().find((c) => c.line)?.line;
        if (last) setSub(split(last));
        onCue('film-slut');
      }
      return;
    }
    let dead = false;
    const timers = new Set<number>();
    const playing: Playback[] = [];
    const wait = (ms: number) => new Promise<void>((r) => timers.add(window.setTimeout(r, ms)));
    const fired = new Set<number>();
    let chain: Promise<void> = Promise.resolve();
    /** En replik: visas och läses upp när den förra är klar (rösten snabbas aldrig upp). */
    const say = (row: string) => {
      chain = chain.then(async () => {
        if (dead) return;
        const l = split(row);
        setSub(l);
        const url = await voiceUrl(l.text);
        const p = !dead && url ? sound.voice(url) : null;
        if (p) {
          playing.push(p);
          await effectEnded(p);
        } else if (!dead) await wait(reading(l.text));
        await wait(250);
      });
    };
    let t0 = 0;
    let paused = 0;
    const v = video.current;
    const useVideo = !still && !!v;
    const clock = () => (useVideo && v ? v.currentTime : (performance.now() - t0) / 1000);
    let raf = 0;
    let finished = false;
    let started = false;
    const finish = () => {
      if (finished) return;
      finished = true;
      for (const l of film.after) say(l);
      void chain.then(() => {
        if (dead) return;
        setPhase('ended');
        onCue('film-slut');
      });
    };
    const tick = () => {
      if (dead) return;
      const t = clock();
      setNow(t);
      film.cues.forEach((c, i) => {
        if (fired.has(i) || t < c.t) return;
        fired.add(i);
        if (c.sound) {
          const a = playEffect(c.sound, { duck: !c.volume || c.volume >= 0.7, volume: c.volume || 1 });
          if (a) {
            // Valfri nivå per cue (0–1): multipliceras med effektens standardvolym; saknas = oförändrad.
            if (c.volume !== undefined) setVolume(a, getVolume(a) * Math.min(1, Math.max(0, c.volume)));
            playing.push(a);
          }
        }
        // Ljudet och dess textning (t.ex. ett jamande) hör ihop: raden visas direkt. Övriga repliker köas efter rösten.
        if (c.line && c.sound) setSub(split(c.line));
        else if (c.line) say(c.line);
      });
      const over = useVideo && v ? v.ended || t >= film.seconds - 0.03 : t >= film.seconds;
      if (over) finish();
      else raf = requestAnimationFrame(tick);
    };
    setPhase('playing');
    setSub(null);
    const start = async () => {
      if (useVideo && v) {
        v.currentTime = 0;
        const ready = await Promise.race([
          new Promise<boolean>((r) => (v.readyState >= 3 ? r(true) : v.addEventListener('canplay', () => r(true), { once: true }))),
          wait(LOAD_MS).then(() => false),
        ]);
        if (dead) return;
        const ok = ready && (await v.play().then(() => true, () => false));
        if (dead) return;
        if (!ok) {
          setFailed(true);
          return;
        }
      } else t0 = performance.now();
      started = true;
      raf = requestAnimationFrame(tick);
    };
    void start();
    // Flikbyte: filmen (och klockan) står still tills man är tillbaka, så ljud och text hänger ihop.
    const visibility = () => {
      if (document.hidden) {
        cancelAnimationFrame(raf);
        if (useVideo && v) v.pause();
        else paused = performance.now();
        for (const p of playing) p.pause();
      } else if (started && !finished && !dead) {
        if (useVideo && v) void v.play().catch(() => undefined);
        else if (paused) t0 += performance.now() - paused;
        paused = 0;
        raf = requestAnimationFrame(tick);
      }
    };
    document.addEventListener('visibilitychange', visibility);
    return () => {
      dead = true;
      cancelAnimationFrame(raf);
      document.removeEventListener('visibilitychange', visibility);
      for (const id of timers) window.clearTimeout(id);
      for (const p of playing) p.pause();
      if (v) v.pause();
    };
  }, [go, run, still]); // eslint-disable-line react-hooks/exhaustive-deps

  const stillId = [...film.stills].reverse().find((s) => s.t <= now)?.mediaId ?? film.stills[0]?.mediaId ?? null;
  const last = film.stills[film.stills.length - 1]?.mediaId ?? null;
  const frame = phase === 'ended' && !go ? last : stillId;
  return (
    <div className="film-clip" data-phase={phase}>
      <div className="film-clip__frame">
        {still || (phase === 'ended' && !go) ? (
          frame && <img src={mediaUrl(frame)} alt="" draggable={false} />
        ) : (
          <video
            key={run}
            ref={(el) => {
              video.current = el;
              if (el) {
                el.defaultMuted = true;
                el.muted = true;
              }
            }}
            src={`${mediaUrl(film.mediaId)}#t=0.001`}
            muted
            playsInline
            preload="auto"
            disablePictureInPicture
            tabIndex={-1}
            onError={() => setFailed(true)}
          />
        )}
      </div>
      {slot && createPortal(
        <div className="film-clip__sub" aria-live="polite">
          {sub && (
            <Dialog speaker={sub.speaker || undefined} className="ds-line ds-line--left">
              {sub.text}
            </Dialog>
          )}
          {/* Spela om hela scenen (film, ljud och röster från noll) när den är slut; samma knapp och stil som under vanliga dialoger. */}
          {phase === 'ended' && (
            <button type="button" className="btn btn--ghost btn--small ds-conversation__replay" onClick={replay}>
              <span aria-hidden="true">↻</span> Spela upp scenen igen
            </button>
          )}
        </div>,
        slot,
      )}
    </div>
  );
}
