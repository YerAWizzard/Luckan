import { useEffect, useRef, useState } from 'react';
import type { AdventureAction, AdventureStepView } from '../../../types';
import { audioContext } from '../../audioEngine';
import { Paragraphs } from '../../Paragraphs';
import { sound } from '../../sound';
import { soundLevels } from '../../soundSettings';
import { useSpeaker } from '../speak';
import { ActionRow, ChoiceGrid, Message, QuestionIndicator } from '../quiz/QuizParts';
import { StepSpeech } from '../StepSpeech';
import { StepTitle } from '../StepTitle';
import { testMark, useTestHandle } from '../testing/TestTools';
import './melody.css';

interface Props {
  step: AdventureStepView;
  busy: boolean;
  last: boolean;
  act: (a: AdventureAction) => Promise<boolean | null>;
  onNext: () => void;
}

type Tone = 'speldosa' | 'orgel' | 'pizzicato';
/** Musiken i steget sänks så här mycket medan melodin spelas. */
const DUCK_LEVEL = 0.15;
const DUCK_KEY = 'melodi';

/** En ton i klangen tone: tid t och längd dur i sekunder (Web Audio i den gemensamma, upplåsta AudioContext). */
function note(ctx: AudioContext, out: AudioNode, tone: Tone, midi: number, t: number, dur: number) {
  const f = 440 * 2 ** ((midi - 69) / 12);
  const parts: [number, number, OscillatorType][] = tone === 'orgel' ? [[1, 1, 'sine'], [2, 0.5, 'sine'], [3, 0.3, 'sine'], [4, 0.15, 'sine']] : tone === 'pizzicato' ? [[1, 1, 'triangle'], [2, 0.25, 'sine']] : [[1, 0.8, 'sine'], [3, 0.28, 'sine'], [5.4, 0.1, 'sine']];
  const gain = ctx.createGain();
  const end = tone === 'orgel' ? t + dur + 0.08 : t + (tone === 'pizzicato' ? 0.3 : 1.2);
  gain.gain.setValueAtTime(0, t);
  if (tone === 'orgel') {
    gain.gain.linearRampToValueAtTime(0.6, t + 0.04);
    gain.gain.setValueAtTime(0.6, t + dur);
    gain.gain.linearRampToValueAtTime(0, end);
  } else {
    gain.gain.linearRampToValueAtTime(1, t + 0.005);
    gain.gain.exponentialRampToValueAtTime(0.0008, end);
  }
  gain.connect(out);
  for (const [mult, vol, type] of parts) {
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type;
    osc.frequency.value = f * mult;
    g.gain.value = vol;
    osc.connect(g).connect(gain);
    osc.start(t);
    osc.stop(end + 0.05);
  }
}

/**
 * Känn igen melodin (stegtypen melody, generell modul, docs/MODULES.md): omgångar där melodin (notes: [midi, slag]) spelas i
 * webbläsaren genom den gemensamma AudioContext i klangen tone (speldosa, orgel, pizzicato). Spröten lyser i takt med
 * tonerna, så att steget går att följa även utan ljud, och musiken i steget sänks medan melodin spelas. Spela igen finns
 * alltid. Fel svar: replik ur wrongLines och en ny chans; hint visas på begäran. Servern prövar svaret (part: index = omgång,
 * svar = alternativ) och skickar facit först när omgången är löst. Temat styr färgerna via --melody-*.
 */
export function Melody({ step, busy, last, act, onNext }: Props) {
  const tunes = step.tunes ?? [];
  const tone = step.tone ?? 'speldosa';
  const firstOpen = tunes.findIndex((r) => r.correct === null);
  const [at, setAt] = useState(firstOpen < 0 ? Math.max(0, tunes.length - 1) : firstOpen);
  const [lit, setLit] = useState<number | null>(null);
  const [playing, setPlaying] = useState(false);
  const [wrong, setWrong] = useState<number[]>([]);
  const [note_, setNote] = useState('');
  const [hint, setHint] = useState(false);
  const [mark, setMark] = useState<number | null>(null);
  const speak = useSpeaker();
  const wrongCount = useRef(0);
  /** Svaret som läses upp just nu; slutraden (found) väntar på det. */
  const speaking = useRef<Promise<void>>(Promise.resolve());
  const wasDone = useRef(step.done).current;
  const run = useRef(0);
  const timers = useRef<number[]>([]);
  const now = tunes[at];
  const solved = !!now && now.correct !== null;
  const all = tunes.length > 0 && tunes.every((r) => r.correct !== null);

  function stop() {
    run.current++;
    for (const t of timers.current) window.clearTimeout(t);
    timers.current = [];
    sound.duck(false, DUCK_LEVEL, DUCK_KEY);
    setLit(null);
    setPlaying(false);
  }
  useEffect(() => stop, []); // eslint-disable-line react-hooks/exhaustive-deps

  function play() {
    if (!now) return;
    stop();
    const id = run.current;
    setPlaying(true);
    sound.duck(true, DUCK_LEVEL, DUCK_KEY);
    const beat = 60 / now.tempo;
    const ctx = audioContext();
    const level = soundLevels.effects();
    const audible = ctx && !sound.muted && level > 0;
    const out = audible ? ctx.createGain() : null;
    if (out && ctx) {
      out.gain.value = 0.22 * level;
      out.connect(ctx.destination);
    }
    const t0 = (ctx?.currentTime ?? 0) + 0.15;
    let at_ = 0;
    now.notes.forEach(([midi, beats], i) => {
      const dur = beats * beat;
      if (ctx && out) note(ctx, out, tone, midi, t0 + at_, dur);
      timers.current.push(
        window.setTimeout(() => run.current === id && setLit(i), (0.15 + at_) * 1000),
        window.setTimeout(() => run.current === id && setLit((x) => (x === i ? null : x)), (0.15 + at_ + dur * 0.85) * 1000),
      );
      at_ += dur;
    });
    timers.current.push(window.setTimeout(() => run.current === id && stop(), (0.4 + at_) * 1000));
  }

  async function pick(i: number, round = at) {
    if (busy || tunes[round]?.correct !== null) return;
    setMark(null);
    const ok = await act({ type: 'part', stepId: step.id, index: round, answer: String(i) });
    if (ok === false) {
      const lines = step.wrongLines ?? [];
      const line = lines.length ? lines[wrongCount.current % lines.length] : 'Nej, lyssna en gång till!';
      wrongCount.current++;
      setWrong((w) => [...w.filter((x) => x !== i), i]);
      setNote(line);
      speak(line);
    } else if (ok === true) {
      setNote('');
      stop();
    }
  }
  // Rätt svar: omgångens replik läses upp när servern skickat den.
  useEffect(() => {
    if (solved && now?.reply) speaking.current = speak(now.reply);
  }, [solved]); // eslint-disable-line react-hooks/exhaustive-deps
  function nextRound() {
    const n = tunes.findIndex((r, i) => i !== at && r.correct === null);
    if (n < 0) return;
    stop();
    setAt(n);
    setWrong([]);
    setNote('');
    setHint(false);
  }
  useTestHandle({
    fill: (s) => setMark(Array.isArray(s.rounds) ? Number(s.rounds[at]) : null),
    submit: (s) => (Array.isArray(s.rounds) ? pick(Number(s.rounds[at])) : undefined),
    submitAll: async (s) => {
      if (!Array.isArray(s.rounds)) return;
      const open = [...tunes.entries()].filter(([, r]) => r.correct === null);
      for (const [n, [i]] of open.entries()) {
        // Den sista omgången visas, så att räknaren och slutläget stämmer.
        if (n === open.length - 1) setAt(i);
        await act({ type: 'part', stepId: step.id, index: i, answer: String(s.rounds[i]) });
      }
    },
  });

  if (!now) return null;
  const pitches = now.notes.map(([m]) => m);
  const lo = Math.min(...pitches);
  const hi = Math.max(...pitches);
  return (
    <>
      <StepTitle text={step.title} />
      {at === 0 && !solved && (
        <StepSpeech step={step} text={step.text} quiet={playing || !!note_}>
          <Paragraphs text={step.text} />
        </StepSpeech>
      )}
      <QuestionIndicator current={at + 1} total={tunes.length} label="Melodi" />
      <div key={at} className={`melody-stage ${playing ? 'is-playing' : ''}`}>
        <div className="melody-bars" aria-hidden="true">
          {now.notes.map(([m, beats], i) => (
            <span key={i} className={`melody-bar ${lit === i ? 'is-lit' : ''}`} style={{ flexGrow: beats, height: `${hi === lo ? 60 : 30 + ((m - lo) / (hi - lo)) * 60}%` }} />
          ))}
        </div>
        <button type="button" className="btn btn--ghost btn--big" onClick={play}>
          {playing ? 'Spelar …' : 'Spela melodin'}
        </button>
      </div>
      {!solved && (
        <ChoiceGrid
          choices={now.options.map((o, i) => ({ index: i, content: o, disabled: busy || wrong.includes(i), className: `ah-option ${wrong.includes(i) ? 'is-wrong' : ''} ${testMark(mark === i)}` }))}
          onPick={(i) => void pick(i)}
          label="Vilken melodi är det?"
        />
      )}
      <div className="melody-msg">
        {note_ && !solved && <Message tone="hint">{note_}</Message>}
        {hint && !solved && now.hint && <Message tone="hint">{now.hint}</Message>}
        {solved && now.reply && <Message tone="ok">{now.reply}</Message>}
        {solved && all && step.found && (
          <StepSpeech step={step} text={step.found} revisit={wasDone} after={() => speaking.current}>
            <p>{step.found}</p>
          </StepSpeech>
        )}
      </div>
      <ActionRow>
        {!solved && now.hint && !hint && (
          <button type="button" className="btn btn--ghost btn--big" disabled={busy} onClick={() => setHint(true)}>
            Ledtråd
          </button>
        )}
        {solved && !all && (
          <button type="button" className="btn btn--primary btn--big" disabled={busy} onClick={nextRound}>
            Nästa melodi
          </button>
        )}
        {solved && all && !last && (
          <button type="button" className="btn btn--primary btn--big" disabled={busy} onClick={onNext}>
            {step.button || 'Fortsätt'}
          </button>
        )}
      </ActionRow>
    </>
  );
}
