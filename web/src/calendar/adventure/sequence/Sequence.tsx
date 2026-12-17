import { useEffect, useRef, useState, type CSSProperties } from 'react';
import type { AdventureAction, AdventureStepView } from '../../../types';
import { mediaUrl } from '../../../api';
import { usePrefersReducedMotion } from '../../stage';
import { audioContext } from '../../audioEngine';
import { playEffect, sound, type Playback } from '../../sound';
import { soundLevels } from '../../soundSettings';
import { voiceUrl } from '../../voice';
import { ActionRow, Dialog, Message } from '../quiz/QuizParts';
import { StepSpeech } from '../StepSpeech';
import { useSpeaker } from '../speak';
import { StepTitle } from '../StepTitle';
import { testMark, useTestHandle } from '../testing/TestTools';
import { DanceFloor, PAD_TEMPO } from './DanceFloor';
import './pads.css';

/** Reglagens färger (temat kan byta dem via --seq-c-<n> i CSS) och toner: en pentatonisk skala, låter alltid fint ihop. */
const COLORS = ['#7fe3ff', '#3d7bff', '#f2c25b', '#f4f8ff', '#b48cff', '#5fe0b0'];
const NOTES = [523.25, 587.33, 659.25, 783.99, 880, 1046.5];
/** Uppspelningens takt per omgång (ms per ton): snabbare för varje omgång. */
const TEMPO = [650, 540, 440, 380, 340];
/** Paus efter var tredje ton i uppspelningen (ms). */
const GROUP_PAUSE = 550;
/** Längre följder än så delas i delar om högst PART toner: lyssna och upprepa del för del (svaret är detsamma). */
const SPLIT_OVER = 6;
const PART = 4;
/** Omgångens delar som [från, till] i följden. */
function partsOf(len: number): [number, number][] {
  if (len <= SPLIT_OVER) return [[0, len]];
  const out: [number, number][] = [];
  for (let a = 0; a < len; a += PART) out.push([a, Math.min(len, a + PART)]);
  return out;
}

type Phase = 'intro' | 'listen' | 'play' | 'wrong' | 'between' | 'done';
type Act = (a: AdventureAction) => Promise<boolean | null>;

/**
 * En mjuk, "sonisk" ton: sinus med lätt vibrato och en svag överton, som följer effektvolymen och ljudknappen. Spelas i
 * den gemensamma, upplåsta ljudmotorn: en egen AudioContext skapad utanför klicket förblir tyst på iOS.
 */
function tone(i: number, ms: number, style: 'sonic' | 'klocka' = 'sonic') {
  const level = soundLevels.effects();
  if (sound.muted || level === 0) return;
  const ctx = audioContext();
  if (!ctx) return;
  if (style === 'klocka') return bell(ctx, i, level);
  const t = ctx.currentTime;
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0, t);
  gain.gain.linearRampToValueAtTime(0.22 * level, t + 0.03);
  gain.gain.exponentialRampToValueAtTime(0.001, t + ms / 1000);
  gain.connect(ctx.destination);
  const vibrato = ctx.createOscillator();
  const depth = ctx.createGain();
  vibrato.frequency.value = 6;
  depth.gain.value = 5;
  vibrato.connect(depth);
  for (const [mult, type, vol] of [[1, 'sine', 1], [2, 'triangle', 0.18]] as const) {
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(NOTES[i] * mult * 0.97, t);
    osc.frequency.exponentialRampToValueAtTime(NOTES[i] * mult, t + 0.06);
    depth.connect(osc.frequency);
    g.gain.value = vol;
    osc.connect(g).connect(gain);
    osc.start(t);
    osc.stop(t + ms / 1000 + 0.05);
  }
  vibrato.start(t);
  vibrato.stop(t + ms / 1000 + 0.05);
}

/**
 * Klockspelets klang (toneStyle klocka): kort anslag och klockans oharmoniska deltoner som klingar ut under drygt en
 * sekund, oberoende av takten (en klocka klingar vidare när nästa slås an).
 */
function bell(ctx: AudioContext, i: number, level: number) {
  const t = ctx.currentTime;
  const out = ctx.createGain();
  out.gain.value = 0.2 * level;
  out.connect(ctx.destination);
  for (const [mult, vol, decay] of [[1, 1, 1.4], [2, 0.45, 1], [2.76, 0.3, 0.7], [5.4, 0.14, 0.35], [8.93, 0.06, 0.18]] as const) {
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.value = NOTES[i] * mult;
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(vol, t + 0.005);
    g.gain.exponentialRampToValueAtTime(0.0005, t + decay);
    osc.connect(g).connect(out);
    osc.start(t);
    osc.stop(t + decay + 0.05);
  }
}

/** En "översättning" i parentes som är ordagrant lika med repliken visas inte (t.ex. "Santa: Ho ho! (Ho ho!)"). */
function withoutEcho(line: string) {
  const m = /^(.*?)\s*\(([^()]+)\)$/.exec(line);
  return m && m[1].replace(/^[^:\n]{1,40}:\s*/, '') === m[2] ? m[1] : line;
}

/** Effekt ur stegets val: '' = modulens standard, 'off' = inget. */
const stepEffect = (chosen: string | undefined, fallback: string) => (chosen === 'off' ? undefined : chosen || fallback);

const wait = (ms: number) => new Promise((r) => window.setTimeout(r, ms));

/**
 * Modulen sequence (tonsekvens, docs/MODULES.md): figuren spelar en tonföljd på lysande reglage och spelaren upprepar
 * den. Flera omgångar med längre följder och snabbare takt; vid fel spelas samma omgång igen. När allt är klart
 * skickas svaret till servern och stegets doneAudioId (t.ex. den återskapade sången) börjar spelas.
 * Temat styr utseendet (t.ex. TARDIS-konsolen i tardis.css); layouten är gemensam.
 */
/** Vyn väljs av vyvarianten: dance = dansgolvet (DanceFloor), annars reglage och toner som förut. */
export function Sequence({ dance, ...props }: SequenceProps & { dance?: boolean }) {
  return dance ? <DanceFloor {...props} /> : <ToneSequence {...props} />;
}

type SequenceProps = { step: AdventureStepView; busy: boolean; act: Act; onNext: () => void; last: boolean };

function ToneSequence({ step, busy, act, onNext, last }: SequenceProps) {
  const reduced = usePrefersReducedMotion();
  const sequences = step.sequences ?? [];
  const style = step.toneStyle ?? 'sonic';
  /** Ljudreglage (toneStyle ljud): varje reglage spelar en effekt och visar bild eller etikett som studsar vid anslag. */
  const pads = style === 'ljud' ? (step.pads ?? []) : [];
  const count = pads.length || Math.min(step.tones ?? 5, NOTES.length);
  const lines = step.lines ?? { intro: '', rounds: [], wrong: '', done: '' };
  /** Med röst på stegets text kommer figurens första replik först när texten är uppläst. */
  const voicedText = !!step.text?.trim() && (!!step.narratorVoice || !!step.cast?.length);
  const speak = useSpeaker();
  /** Anslag på reglage i: effekten ur EFFECTS (ljudreglage) eller den syntetiska tonen. */
  const ping = (i: number, ms: number) => {
    if (style !== 'ljud') return tone(i, ms, style);
    const effect = pads[i]?.sound;
    if (effect && effect !== 'off') playEffect(effect, { duck: true });
  };
  const [phase, setPhase] = useState<Phase>(step.done ? 'done' : 'intro');
  const [round, setRound] = useState(step.done ? sequences.length : 0);
  const [typed, setTyped] = useState(0);
  const [part, setPart] = useState(0);
  const [lit, setLit] = useState<number | null>(null);
  /** Testverktyg (Autofyll): nästa rätta reglage markeras. */
  const [testKey, setTestKey] = useState<number | null>(null);
  const [said, setSaid] = useState(step.done ? lines.done : lines.intro);
  const run = useRef(0);
  const spoken = useRef<Playback | null>(null);
  /** Pågående replik: tonerna börjar aldrig förrän den är klar. */
  const talking = useRef<Promise<void>>(Promise.resolve());

  /** Figurens replik med inspelad röst (om en finns). Löftet blir klart när rösten har talat färdigt. */
  const say = (text: string): Promise<void> => {
    setSaid(text);
    spoken.current?.pause();
    spoken.current = null;
    if (!text) return (talking.current = Promise.resolve());
    return (talking.current = voiceUrl(text).then((url) => {
      const a = url ? sound.voice(url) : null;
      spoken.current = a;
      if (!a) return;
      return new Promise<void>((done) => {
        for (const ev of ['ended', 'error', 'pause']) a.addEventListener(ev, () => done(), { once: true });
      });
    }));
  };
  useEffect(() => {
    if (!step.done && lines.intro && !voicedText) void say(lines.intro);
    return () => {
      run.current++;
      spoken.current?.pause();
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  /** TARDIS spelar omgångens följd (eller en del av den): reglagen lyser i takt med tonerna. */
  async function listen(r: number, g = 0) {
    const id = ++run.current;
    setPhase('listen');
    setTyped(0);
    setPart(g);
    const ms = style === 'ljud' ? PAD_TEMPO : TEMPO[Math.min(r, TEMPO.length - 1)];
    await talking.current;
    if (run.current !== id) return;
    await wait(700);
    const [from, to] = partsOf(sequences[r].length)[g];
    const seq = sequences[r].slice(from, to);
    for (const [n, i] of seq.entries()) {
      if (run.current !== id) return;
      setLit(i);
      ping(i, ms * 0.8);
      await wait(ms * 0.75);
      setLit(null);
      await wait(ms * 0.3);
      // En liten paus efter var tredje ton gör längre följder lättare att komma ihåg.
      if ((n + 1) % 3 === 0 && n + 1 < seq.length) await wait(GROUP_PAUSE);
    }
    if (run.current === id) setPhase('play');
  }

  async function press(i: number) {
    if (phase !== 'play') return;
    const seq = sequences[round];
    const parts = partsOf(seq.length);
    const [from, to] = parts[part];
    ping(i, 420);
    setLit(i);
    window.setTimeout(() => setLit((x) => (x === i ? null : x)), 260);
    setTestKey(null);
    if (seq[from + typed] !== i) {
      // Fel ton: konsolen flimrar och samma del spelas igen.
      const id = ++run.current;
      setPhase('wrong');
      playEffect(stepEffect(step.wrongSound, 'trott-pip'), { duck: true });
      // Tonerna spelas igen först när Doktorn talat klart (och minst lika länge som förut utan röst).
      if (step.narratorVoice && !lines.wrong) talking.current = speak(step.wrongText);
      await Promise.all([lines.wrong || !step.narratorVoice ? say(lines.wrong) : talking.current, wait(2600)]);
      if (run.current === id) void listen(round, part);
      return;
    }
    if (from + typed + 1 < to) return setTyped(typed + 1);
    if (part + 1 < parts.length) {
      // Delen klar: nästa del av samma omgång spelas upp.
      const id = ++run.current;
      setPhase('between');
      await wait(900);
      if (run.current === id) void listen(round, part + 1);
      return;
    }
    if (round + 1 < sequences.length) {
      const id = ++run.current;
      setPhase('between');
      setRound(round + 1);
      const spokenDone = say(lines.rounds[round] ?? '');
      playEffect(stepEffect(step.roundSound, 'tardis-spakar'), { duck: true });
      await Promise.all([spokenDone, wait(2600)]);
      if (run.current === id) void listen(round + 1);
      return;
    }
    await finish();
  }

  /** Alla omgångar klara: servern bekräftar, figuren säger sin sista replik och sedan börjar sången. */
  async function finish() {
    const id = run.current;
    setTestKey(null);
    setRound(sequences.length);
    setPhase('done');
    const ok = await act({ type: 'answer', stepId: step.id, answer: sequences.map((q) => q.join('')).join('|') });
    await say(lines.done);
    if (ok && step.doneAudioId && run.current === id) sound.play(mediaUrl(step.doneAudioId));
  }

  useTestHandle({
    // Autofyll markerar nästa rätta ton (när det är spelarens tur); Slutför avbryter uppspelningen och avslutar som
    // när sista tonen trycks rätt.
    fill: () => {
      if (phase !== 'play') return;
      const [from] = partsOf(sequences[round].length)[part];
      setTestKey(sequences[round][from + typed] ?? null);
    },
    submit: () => {
      run.current++;
      return finish();
    },
  });

  /** Spela igen efter att det är löst: bara här i vyn, framstegen ändras inte. */
  const again = () => {
    setRound(0);
    void listen(0);
  };

  const playing = phase === 'play';
  return (
    <>
      <StepTitle text={step.title} />
      {step.text && (
        <StepSpeech step={step} text={step.text} quiet={phase !== 'intro'} revisit={!!step.done} onDone={() => lines.intro && void say(lines.intro)}>
          <p>{step.text}</p>
        </StepSpeech>
      )}
      <div className={`seq is-${phase} ${reduced ? 'is-still' : ''}`} style={{ '--seq-n': count } as CSSProperties}>
        <div className="seq__rounds" aria-label={`Omgång ${Math.min(round + 1, sequences.length)} av ${sequences.length}`}>
          {sequences.map((_, i) => (
            <span key={i} className={i < round ? 'is-done' : i === round && phase !== 'done' ? 'is-now' : ''} />
          ))}
        </div>
        {style === 'ljud' ? (
          <div className="seq-pads" role="group" aria-label="Reglage" style={{ '--seq-n': count, '--seq-cols': count === 4 ? 4 : Math.min(count, 3), '--seq-cols-sm': count === 4 ? 2 : Math.min(count, 3) } as CSSProperties}>
            {pads.map((p, i) => (
              <button
                key={i}
                type="button"
                className={`seq-pad ${lit === i ? 'is-lit' : ''} ${testMark(playing && testKey === i)}`}
                style={{ '--seq-c': `var(--seq-c-${i}, ${COLORS[i]})` } as CSSProperties}
                disabled={!playing || busy}
                aria-label={p.label || `Reglage ${i + 1}`}
                onClick={() => void press(i)}
              >
                {p.mediaId && <img src={mediaUrl(p.mediaId)} alt="" draggable={false} />}
                {p.label && <span>{p.label}</span>}
              </button>
            ))}
          </div>
        ) : (
        <div className="seq__console" role="group" aria-label="Reglage">
          <span className="seq__core" aria-hidden="true" />
          {Array.from({ length: count }, (_, i) => (
            <button
              key={i}
              type="button"
              className={`seq__key ${lit === i ? 'is-lit' : ''} ${testMark(playing && testKey === i)}`}
              style={{ '--seq-c': `var(--seq-c-${i}, ${COLORS[i]})`, '--seq-a': `${-90 + (360 / count) * i}deg` } as CSSProperties}
              disabled={!playing || busy}
              aria-label={`Ton ${i + 1}`}
              onClick={() => void press(i)}
            />
          ))}
        </div>
        )}
        <p className="seq__status" role="status">
          {phase === 'intro' ? 'Tryck på Lyssna när du är redo.' : phase === 'listen' ? 'Lyssna och titta …' : phase === 'play' ? `Din tur: ${typed} av ${(partsOf(sequences[round]?.length ?? 0)[part] ?? [0, 0]).reduce((a, b) => b - a)} toner${partsOf(sequences[round]?.length ?? 0).length > 1 ? ` (del ${part + 1} av ${partsOf(sequences[round].length).length})` : ''}` : phase === 'done' ? 'Alla tre bitarna sitter!' : ' '}
        </p>
      </div>
      {said && <Dialog speaker={step.speaker || undefined} className="ds-line ds-line--left">{withoutEcho(said)}</Dialog>}
      {phase === 'wrong' && <Message tone="warning">{step.wrongText || 'Frekvensen slog fel – försök igen!'}</Message>}
      <ActionRow>
        {phase === 'intro' && (
          <button type="button" className="btn btn--primary btn--big" onClick={() => void listen(0)}>
            Lyssna
          </button>
        )}
        {playing && (
          <button type="button" className="btn btn--ghost btn--big" onClick={() => void listen(round, part)}>
            Lyssna igen
          </button>
        )}
        {phase === 'done' && (
          <>
            {!last && (
              <button type="button" className="btn btn--primary btn--big" disabled={busy} onClick={onNext}>
                {step.button || 'Fortsätt'}
              </button>
            )}
            <button type="button" className="btn btn--ghost btn--big" onClick={again}>
              Spela igen
            </button>
          </>
        )}
      </ActionRow>
    </>
  );
}
