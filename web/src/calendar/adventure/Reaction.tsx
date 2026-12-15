import { useContext, useEffect, useMemo, useRef, useState } from 'react';
import { mediaUrl } from '../../api';
import type { AdventureStepView } from '../../types';
import { effectEnded, effectSeconds, playEffect, sound, type Playback } from '../sound';
import { voiceUrl } from '../voice';
import { Dialog } from './quiz/QuizParts';
import { ReplayButtonSetting } from './Conversation';
import { SUB, splitSub, Subtitle } from './subtitle';

/**
 * En figur som kommenterar ett spelmoment (generell): avatar + pratbubbla, samma layout som
 * resultatstegets reaktion (.ds-score-reaction). Figuren är stegets första cast-post.
 * Repliken läses upp med inspelad röst (om den finns) när speak är sant; [undertext: …] visas under.
 * mood styr en kort reaktion på avataren (ok = skutt, fail = skak), avstängd vid reducerad rörelse.
 *
 * Sekvens (flera stycken, tom rad emellan): "Namn: replik" för figurerna i cast (avataren följer den som talar),
 * övriga stycken är korta scenanvisningar. Sist i ett stycke: [undertext: …], [ljud: effekt] och [vänta: s]
 * (paus efter stycket, standard 0,5 s). Styckena visas ett i taget i takt med rösterna; onDone anropas när hela
 * sekvensen spelats klart (direkt när speak är falskt, t.ex. vid återbesök, då allt visas på en gång).
 */
type Item = { speaker: string | null; text: string; sub?: string; cues: string[]; wait: number };
const CUE = /\s*\[ljud:\s*([a-z0-9-]+)\]\s*$/;
const WAIT = /\s*\[vänta:\s*([0-9.]+)\]\s*$/;
const DEFAULT_WAIT = 0.5;
const MAX_EFFECT_WAIT = 1.6;

function parse(script: string, names: string[]): Item[] {
  return script
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean)
    .map((raw) => {
      let p = raw;
      let sub: string | undefined;
      const cues: string[] = [];
      let wait = DEFAULT_WAIT;
      for (let found = true; found; ) {
        found = false;
        const s = SUB.exec(p);
        if (s) {
          sub = s[1];
          p = p.replace(SUB, '');
          found = true;
        }
        const c = CUE.exec(p);
        if (c) {
          cues.unshift(c[1]);
          p = p.replace(CUE, '');
          found = true;
        }
        const w = WAIT.exec(p);
        if (w) {
          wait = Math.min(10, Number(w[1]) || 0);
          p = p.replace(WAIT, '');
          found = true;
        }
      }
      const m = /^([^:\n]{1,40}):\s*([\s\S]+)$/.exec(p);
      return m && names.includes(m[1].trim()) ? { speaker: m[1].trim(), text: m[2], sub, cues, wait } : { speaker: null, text: p, sub, cues, wait };
    });
}

const pause = (s: number) => new Promise<void>((r) => window.setTimeout(r, s * 1000));
/** Röstfilen spelas klart; saknas den (eller är ljudet avstängt) räknas en lästid. Ljudet registreras i playing. */
async function say(text: string, playing: Set<Playback>, live: () => boolean) {
  const url = await voiceUrl(text);
  const a = url && live() ? sound.voice(url) : null;
  const reading = 0.9 + text.length * 0.05;
  if (!a) return pause(reading);
  playing.add(a);
  // Ett uppspelningsfel är ingen färdig replik: då får repliken sin lästid i stället.
  let failed = false;
  const began = performance.now();
  a.addEventListener('error', () => (failed = true), { once: true });
  await effectEnded(a);
  if (failed && live()) await pause(Math.max(0, reading - (performance.now() - began) / 1000));
}

export function Reaction({ step, line, mood, speak, delay = 700, onDone }: { step: AdventureStepView; line: string; mood: 'ok' | 'fail'; speak: boolean; delay?: number; onDone?: () => void }) {
  // Namnen som nyckel: stegobjektet (och cast) byts vid varje uppdatering av vyn, och då får sekvensen inte starta om.
  const namesKey = (step.cast ?? []).map((c) => c.name).join('|');
  const items = useMemo(() => parse(line, namesKey ? namesKey.split('|') : []), [line, namesKey]);
  return items.length > 1 || items.some((x) => x.speaker) ? (
    <Sequence step={step} items={items} mood={mood} speak={speak} delay={delay} onDone={onDone} />
  ) : (
    <Single step={step} line={line} mood={mood} speak={speak} delay={delay} onDone={onDone} />
  );
}

function Single({ step, line, mood, speak, delay, onDone }: { step: AdventureStepView; line: string; mood: 'ok' | 'fail'; speak: boolean; delay: number; onDone?: () => void }) {
  const figure = step.cast?.[0];
  const said = splitSub(line);
  const done = useRef(onDone);
  done.current = onDone;
  useEffect(() => {
    if (!speak || !said.text) {
      done.current?.();
      return;
    }
    let live = true;
    let spoken: Playback | null = null;
    const t = window.setTimeout(() => {
      void voiceUrl(said.text).then(async (url) => {
        if (!live) return;
        if (url) spoken = sound.voice(url);
        if (spoken) await effectEnded(spoken);
        if (live) done.current?.();
      });
    }, delay);
    return () => {
      live = false;
      window.clearTimeout(t);
      spoken?.pause();
    };
  }, [speak, said.text, delay]);
  if (!said.text) return null;
  return (
    <div className={`ds-score-reaction ds-reaction ds-reaction--${mood}`}>
      {figure?.mediaId && (
        <figure className="ds-avatar ds-avatar--left is-talking" data-figure={figure.name}>
          <img src={mediaUrl(figure.mediaId)} alt="" />
          <figcaption>{figure.name}</figcaption>
        </figure>
      )}
      <Dialog speaker={figure?.name || undefined} className="ds-line ds-line--left">
        {said.text}
        <Subtitle text={said.sub} />
      </Dialog>
    </div>
  );
}

function Sequence({ step, items, mood, speak, delay, onDone }: { step: AdventureStepView; items: Item[]; mood: 'ok' | 'fail'; speak: boolean; delay: number; onDone?: () => void }) {
  const [shown, setShown] = useState(speak ? 0 : items.length);
  /** Antal återuppspelningar (Spela upp dialogen igen); 0 = första gången. */
  const [run, setRun] = useState(0);
  const [finished, setFinished] = useState(!speak);
  const replayMode = useContext(ReplayButtonSetting);
  const done = useRef(onDone);
  done.current = onDone;
  const play = speak || run > 0;
  useEffect(() => {
    if (!play) {
      // Återbesök: hela dialogen direkt, inget ljud.
      setShown(items.length);
      setFinished(true);
      done.current?.();
      return;
    }
    setShown(0);
    setFinished(false);
    let live = true;
    // Bara sekvensens egna ljud stoppas när den avbryts (inte t.ex. stegets rätt-ljud).
    const playing = new Set<Playback>();
    void (async () => {
      await pause(delay / 1000);
      for (let i = 0; i < items.length && live; i++) {
        const it = items[i];
        setShown(i + 1);
        // Berättarröst (stegets narratorVoice): berättaren läser scenanvisningen först, sedan kommer dess ljud (t.ex. smällen).
        const narrated = !it.speaker && !!step.narratorVoice;
        if (narrated) {
          await say(it.text, playing, () => live);
          if (!live) return;
        }
        for (const c of it.cues) {
          const a = playEffect(c);
          if (!a) continue;
          playing.add(a);
          // Långa effekter (t.ex. syrsor i en kort tystnad) får fortsätta under nästa replik.
          await Promise.race([effectEnded(a), pause(Math.min(effectSeconds(c) ?? MAX_EFFECT_WAIT, MAX_EFFECT_WAIT))]);
          if (!live) return;
        }
        if (it.speaker) await say(it.text, playing, () => live);
        else if (!narrated && !it.cues.length) await pause(0.6 + it.text.length * 0.04);
        if (!live) return;
        await pause(it.wait);
      }
      if (!live) return;
      setFinished(true);
      done.current?.();
    })();
    return () => {
      live = false;
      for (const a of playing) a.pause();
    };
  }, [play, run, items, delay]);

  const visible = items.slice(0, shown);
  const talker = [...visible].reverse().find((x) => x.speaker)?.speaker ?? step.cast?.[0]?.name;
  const figure = step.cast?.find((c) => c.name === talker) ?? step.cast?.[0];
  return (
    <div className={`ds-score-reaction ds-reaction ds-reaction--${mood} ds-reaction--sequence`}>
      {figure?.mediaId && (
        <figure key={figure.name} className="ds-avatar ds-avatar--left is-talking" data-figure={figure.name}>
          <img src={mediaUrl(figure.mediaId)} alt="" />
          <figcaption>{figure.name}</figcaption>
        </figure>
      )}
      <div className="ds-reaction__lines" aria-live="polite">
        {visible.map((it, i) =>
          it.speaker ? (
            <Dialog key={i} speaker={it.speaker} className="ds-line ds-line--left">
              {it.text}
              <Subtitle text={it.sub} />
            </Dialog>
          ) : (
            <p key={i} className="ds-reaction__note">
              {it.text}
            </p>
          ),
        )}
        {/* Samma knapp och inställning (luckans replayButton) som i samtalen. */}
        {(replayMode === 'always' ? shown > 0 : replayMode === 'after' && finished) && (
          <button type="button" className="btn btn--ghost btn--small ds-conversation__replay" onClick={() => setRun((r) => r + 1)}>
            <span aria-hidden="true">↻</span> Spela upp dialogen igen
          </button>
        )}
      </div>
    </div>
  );
}
