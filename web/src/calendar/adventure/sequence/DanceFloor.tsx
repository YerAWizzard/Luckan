import { useEffect, useMemo, useRef, useState, type CSSProperties, type ReactElement, type SyntheticEvent } from 'react';
import type { AdventureAction, AdventureStepView } from '../../../types';
import { mediaUrl } from '../../../api';
import { usePrefersReducedMotion } from '../../stage';
import { playEffect, sound } from '../../sound';
import { Conversation } from '../Conversation';
import { CastLine, spokenText } from '../castLine';
import { ActionRow } from '../quiz/QuizParts';
import { StepSpeech } from '../StepSpeech';
import { useSpeaker } from '../speak';
import { StepTitle } from '../StepTitle';
import { testMark, useTestHandle } from '../testing/TestTools';
import './dance.css';

/** Standardtakt (ms per steg) för ljudreglage; beatMs på steget ersätter den. */
export const PAD_TEMPO = 1500;
/** Rörelserna efter reglagets ordning när reglaget saknar eget move. */
const MOVES = ['left', 'right', 'clap', 'spin', 'hop', 'bow'] as const;
type Move = (typeof MOVES)[number] | 'stumble' | 'cheer' | 'bravo';
/** Antal fel i samma omgång innan Visa nästa steg kommer. */
const HINT_AFTER = 2;
/** Slutfestens längd (ms) innan afterDialog börjar, och hur länge glädjen sedan lever kvar. */
const PARTY_MS = 3200;

type Phase = 'intro' | 'watch' | 'play' | 'wrong' | 'between' | 'done';
type Act = (a: AdventureAction) => Promise<boolean | null>;
const wait = (ms: number) => new Promise<void>((r) => window.setTimeout(r, ms));
const sequenceAnswer = (s: number[][]) => s.map((q) => q.join('')).join('|');

type Role = 'figure' | 'partner' | 'guest' | 'camera';
/** En rörelse som animation (Web Animations: startar om vid varje steg utan att bilden byts ut), per roll i scenen. */
function keyframes(move: Move, role: Role): Keyframe[] {
  const f = (t: string, offset?: number): Keyframe => ({ transform: t, ...(offset === undefined ? {} : { offset }) });
  if (role === 'camera') {
    // Ingen figur: hela bilden rör sig (kameran lutar åt sidorna).
    switch (move) {
      case 'left': return [f('rotate(0) translateX(0)'), f('rotate(-2.6deg) translateX(-2%)'), f('rotate(0) translateX(0)')];
      case 'right': return [f('rotate(0) translateX(0)'), f('rotate(2.6deg) translateX(2%)'), f('rotate(0) translateX(0)')];
      case 'clap': return [f('scale(1)'), f('scale(1.05)'), f('scale(1)')];
      case 'spin': return [f('rotate(0) scale(1)'), f('rotate(5deg) scale(1.08)'), f('rotate(-4deg) scale(1.05)'), f('rotate(0) scale(1)')];
      case 'hop': return [f('translateY(0)'), f('translateY(-3%)'), f('translateY(0)')];
      case 'bow': return [f('translateY(0)'), f('translateY(2.5%) scale(1.03)'), f('translateY(0)')];
      case 'stumble': return [f('rotate(0)'), f('rotate(-3.4deg) translateX(-2%)'), f('rotate(3deg) translateX(2%)'), f('rotate(-1.6deg)'), f('rotate(0)')];
      default: return [f('translateY(0) scale(1)'), f('translateY(-3%) scale(1.04)'), f('translateY(0) scale(1)'), f('translateY(-2%) scale(1.03)'), f('translateY(0) scale(1)')];
    }
  }
  if (role === 'guest') {
    // Åskådaren i kanten följer med i glädje och blir förskräckt vid fel.
    switch (move) {
      case 'left': return [f('rotate(0)'), f('rotate(-5deg) translateX(-3%)'), f('rotate(0)')];
      case 'right': return [f('rotate(0)'), f('rotate(5deg) translateX(3%)'), f('rotate(0)')];
      case 'clap': return [f('scale(1)'), f('scale(1.07,0.94)', 0.3), f('scale(0.97,1.05)', 0.6), f('scale(1)')];
      case 'spin': return [f('translateY(0) rotate(0)'), f('translateY(-7%) rotate(4deg)'), f('translateY(0) rotate(0)')];
      case 'stumble': return [f('translateX(0) rotate(0) scale(1)'), f('translateX(6%) rotate(7deg) scale(1.06)', 0.25), f('translateX(5%) rotate(5deg) scale(1.04)', 0.7), f('translateX(0) rotate(0) scale(1)')];
      case 'bravo': return [f('translateY(0)'), f('translateY(-12%) scale(1.05)', 0.3), f('translateY(0)', 0.6), f('translateY(-8%)', 0.8), f('translateY(0)')];
      case 'cheer': return [f('translateY(0)'), f('translateY(-16%) scale(1.08)', 0.15), f('translateY(0)', 0.3), f('translateY(-14%) scale(1.08)', 0.45), f('translateY(0)', 0.6), f('translateY(-12%) rotate(-4deg)', 0.75), f('translateY(0)')];
      default: return [f('translateY(0)'), f('translateY(-6%)'), f('translateY(0)')];
    }
  }
  // Scrooge och Belle (partnern gör samma steg en aning efter, det ser ut som ett par). Vid fel snubblar Scrooge och Belle backar.
  const ease = role === 'partner' ? 0.6 : 1;
  switch (move) {
    // Sidosteg: minst ca 18 % av golvets bredd (cqw), partnern lite mindre så att hon stannar på golvet.
    case 'left': return [f('translateX(0) rotate(0)'), f(`translateX(${-19 * ease}cqw) translateY(-9%) rotate(-10deg)`, 0.4), f(`translateX(${-19 * ease}cqw) translateY(0) rotate(-6deg)`, 0.65), f('translateX(0) rotate(0)')];
    case 'right': return [f('translateX(0) rotate(0)'), f(`translateX(${19 * ease}cqw) translateY(-9%) rotate(10deg)`, 0.4), f(`translateX(${19 * ease}cqw) translateY(0) rotate(6deg)`, 0.65), f('translateX(0) rotate(0)')];
    case 'clap': return [f('scale(1,1)'), f('scale(1.1,0.86) translateY(3%)', 0.28), f('scale(0.95,1.1)', 0.55), f('scale(1.04,0.95)', 0.8), f('scale(1,1)')];
    case 'spin': return [f('perspective(700px) rotateY(0) translateY(0)'), f('perspective(700px) rotateY(180deg) translateY(-14%) scale(1.08)', 0.5), f('perspective(700px) rotateY(360deg) translateY(0)')];
    case 'hop': return [f('translateY(0)'), f('translateY(-14%)'), f('translateY(0)')];
    case 'bow': return [f('rotate(0) translateY(0)'), f('rotate(14deg) translateY(4%)'), f('rotate(0) translateY(0)')];
    case 'stumble':
      return role === 'partner'
        ? [f('translateX(0) rotate(0)'), f('translateX(-4cqw) translateY(-6%) rotate(-8deg)', 0.25), f('translateX(-3cqw) rotate(-5deg)', 0.7), f('translateX(0) rotate(0)')]
        : [f('rotate(0) translate(0,0)'), f('translateX(-6cqw) rotate(-14deg)', 0.14), f('translateX(6cqw) rotate(16deg)', 0.28), f('translateX(-4cqw) rotate(-12deg)', 0.42), f('translate(-10cqw,10%) rotate(-38deg)', 0.6), f('translate(-10cqw,10%) rotate(-38deg)', 0.78), f('rotate(0) translate(0,0)')];
    case 'bravo': return [f('translateY(0) rotate(0)'), f('translateY(-10%)', 0.3), f('rotate(10deg) translateY(3%)', 0.65), f('translateY(0) rotate(0)')];
    default: return [f('translateY(0) scale(1)'), f('translateY(-14%) scale(1.07)', 0.15), f('translateY(0)', 0.3), f('translateY(-11%) scale(1.05)', 0.45), f('translateY(0)', 0.6), f('perspective(700px) rotateY(360deg) translateY(-8%)', 0.85), f('perspective(700px) rotateY(360deg) translateY(0)')];
  }
}
/** Är bilden redan friställd (genomskinliga hörn, t.ex. en PNG)? Då behövs ingen elliptisk mask. */
function markCutout(e: SyntheticEvent<HTMLImageElement>) {
  const img = e.currentTarget;
  try {
    const c = document.createElement('canvas');
    c.width = 8;
    c.height = 8;
    const g = c.getContext('2d');
    if (!g) return;
    g.drawImage(img, 0, 0, 8, 8);
    const a = g.getImageData(0, 0, 8, 8).data;
    if (a[3] < 20 && a[7 * 4 + 3] < 20) img.classList.add('is-cutout');
  } catch {
    /* annan källa: behåll masken */
  }
}
const DURATION: Record<Move, number> = { left: 640, right: 640, clap: 560, spin: 820, hop: 520, bow: 640, stumble: 1500, cheer: 2200, bravo: 1200 };
const KONFETTI = ['#f1c14b', '#c4553f', '#5c9a7e', '#f3e7c8'];

/** Reglagets symbol (enkel UI-ikon i reglagets färg): pil åt sidan, klappande händer, snurrpil, hopp och bugning. */
function PadIcon({ move }: { move: Move }) {
  const paths: Record<string, ReactElement> = {
    left: <path d="M40 24H10M22 12 10 24l12 12" />,
    right: <path d="M8 24h30M26 12l12 12-12 12" />,
    clap: (
      <>
        <ellipse cx="16" cy="31" rx="6" ry="11" transform="rotate(-24 16 31)" />
        <ellipse cx="32" cy="31" rx="6" ry="11" transform="rotate(24 32 31)" />
        <path d="M24 4v7M11 9l5 5M37 9l-5 5" />
      </>
    ),
    spin: <path d="M38 24a14 14 0 1 1-4.1-9.9M34.5 6v9h-9" />,
    hop: <path d="M24 40V10M12 22 24 10l12 12" />,
    bow: <path d="M24 8v30M12 26l12 12 12-12" />,
  };
  return (
    <svg className="dance-pad__icon" viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {paths[move] ?? paths.hop}
    </svg>
  );
}

/**
 * Vyvarianten dance för tonsekvensen (sequence, docs/MODULES.md): stegets bild (mediaId) är ett dansgolv överst (16:9) och
 * varje reglage (pads) är en rörelse. Vid uppspelningen och när spelaren trycker syns rörelsen i scenen (en valfri
 * friställd figur, figureMediaId, dansar; annars rör sig hela bilden), reglagets ljud spelas och knappen lyser. Samma
 * serverlogik och svar som den vanliga tonsekvensen. Fel ger ett komiskt felsteg (omgången spelas om, inget börjar om
 * från början); efter två fel i samma omgång visas Visa nästa steg. Repliker kan skrivas "Namn: text" (namn och
 * porträtt ur cast, rösten slås upp på texten utan namnet). Klart: scenen jublar, sedan spelas afterDialog.
 */
export function DanceFloor({ step, busy, act, onNext, last }: { step: AdventureStepView; busy: boolean; act: Act; onNext: () => void; last: boolean }) {
  const reduced = usePrefersReducedMotion();
  const sequences = step.sequences ?? [];
  const pads = step.pads ?? [];
  const lines = step.lines ?? { intro: '', rounds: [], wrong: '', done: '' };
  const beat = step.beatMs || PAD_TEMPO;
  const figure = step.figureMediaId ?? null;
  const partner = step.partnerMediaId ?? null;
  const guest = step.guestMediaId ?? null;
  const voicedText = !!step.text?.trim() && (!!step.narratorVoice || !!step.cast?.length);
  const speak = useSpeaker();
  const [phase, setPhase] = useState<Phase>(step.done ? 'done' : 'intro');
  const [round, setRound] = useState(step.done ? sequences.length : 0);
  const [typed, setTyped] = useState(0);
  const [lit, setLit] = useState<number | null>(null);
  const [move, setMove] = useState<{ kind: Move; key: number } | null>(null);
  const [said, setSaid] = useState(step.done ? lines.done : lines.intro);
  const [misses, setMisses] = useState(0);
  /** Stämningen i salen (fel = rött-bärnstensfärgat sken, bra = gyllene) och hur reglaget svarade. */
  const [mood, setMood] = useState<{ kind: 'bad' | 'good'; key: number } | null>(null);
  const [verdict, setVerdict] = useState<{ i: number; kind: 'ok' | 'bad' } | null>(null);
  /** Slutfesten pågår (glädjen i salen). */
  const [party, setParty] = useState(false);
  const [hint, setHint] = useState<number | null>(null);
  /** Testverktyg (Autofyll): nästa rätta rörelse markeras. */
  const [testKey, setTestKey] = useState<number | null>(null);
  /** Sista repliken är uppläst, så att afterDialog kan börja. */
  const [doneSpoken, setDoneSpoken] = useState(!!step.done);
  const [talked, setTalked] = useState(!!step.done);
  const run = useRef(0);
  const moveKey = useRef(0);
  const wrongs = useRef(0);
  const talking = useRef<Promise<void>>(Promise.resolve());
  const wasDone = useRef(!!step.done);
  const camRef = useRef<HTMLDivElement>(null);
  const figRef = useRef<HTMLDivElement>(null);
  const partRef = useRef<HTMLDivElement>(null);
  const guestRef = useRef<HTMLDivElement>(null);

  /** Figurens replik ("Namn: text") med inspelad röst om en finns; löftet blir klart när rösten talat färdigt. */
  const say = (line: string): Promise<void> => {
    setSaid(line);
    return (talking.current = speak(spokenText(line)));
  };
  useEffect(() => {
    if (!step.done && lines.intro && !voicedText) void say(lines.intro);
    return () => {
      run.current++;
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const moveOf = (i: number): Move => pads[i]?.move || MOVES[i % MOVES.length];
  /** En rörelse: scenen rör sig, reglagets ljud spelas och knappen lyser. Ljudet sänker inte musiken, takten ska höras. */
  const perform = (i: number) => {
    setLit(i);
    setMove({ kind: moveOf(i), key: ++moveKey.current });
    const effect = pads[i]?.sound;
    if (effect && effect !== 'off') playEffect(effect);
  };
  const stumble = () => {
    setMove({ kind: 'stumble', key: ++moveKey.current });
    setMood({ kind: 'bad', key: moveKey.current });
  };
  const flashPad = (i: number, kind: 'ok' | 'bad') => {
    setVerdict({ i, kind });
    window.setTimeout(() => setVerdict((v) => (v?.i === i && v.kind === kind ? null : v)), kind === 'bad' ? 950 : 560);
  };

  // Rörelsen startas om vid varje steg (ingen animation vid reducerad rörelse).
  useEffect(() => {
    if (!move || reduced) return;
    const go = (el: HTMLElement | null, role: Role, delay = 0) =>
      el?.animate(keyframes(move.kind, role), { duration: DURATION[move.kind], easing: 'ease-in-out', delay });
    if (figure) {
      go(figRef.current, 'figure');
      go(partRef.current, 'partner', move.kind === 'stumble' ? 120 : 90);
      go(guestRef.current, 'guest', 60);
    } else go(camRef.current, 'camera');
  }, [move?.key]); // eslint-disable-line react-hooks/exhaustive-deps

  /** Uppspelningen av omgångens följd i musikens takt. */
  async function listen(r: number) {
    const id = ++run.current;
    setPhase('watch');
    setTyped(0);
    setHint(null);
    await talking.current;
    if (run.current !== id) return;
    await wait(700);
    for (const i of sequences[r]) {
      if (run.current !== id) return;
      perform(i);
      await wait(beat * 0.7);
      setLit(null);
      await wait(beat * 0.3);
    }
    if (run.current === id) setPhase('play');
  }

  async function press(i: number) {
    if (phase !== 'play' || busy) return;
    perform(i);
    setLit(null);
    setTestKey(null);
    setHint(null);
    const seq = sequences[round];
    if (seq[typed] !== i) {
      // Felsteg: scenen vinglar, replik i tur och ordning, samma omgång spelas om.
      const id = ++run.current;
      setPhase('wrong');
      setMisses((n) => n + 1);
      stumble();
      flashPad(i, 'bad');
      if (step.wrongSound && step.wrongSound !== 'off') playEffect(step.wrongSound, { duck: true });
      const list = lines.wrongs ?? [];
      const line = list.length ? list[wrongs.current % list.length] : lines.wrong || step.wrongText || '';
      wrongs.current++;
      await Promise.all([say(line), wait(1800)]);
      if (run.current === id) setMood(null);
      if (run.current === id) void listen(round);
      return;
    }
    flashPad(i, 'ok');
    if (typed + 1 < seq.length) return setTyped(typed + 1);
    if (round + 1 < sequences.length) {
      const id = ++run.current;
      setPhase('between');
      setRound(round + 1);
      setMisses(0);
      setMove({ kind: 'bravo', key: ++moveKey.current });
      setMood({ kind: 'good', key: moveKey.current });
      const spoken = say(lines.rounds[round] ?? '');
      if (step.roundSound && step.roundSound !== 'off') playEffect(step.roundSound, { duck: true });
      await Promise.all([spoken, wait(1800)]);
      if (run.current === id) setMood(null);
      if (run.current === id) void listen(round + 1);
      return;
    }
    await finish();
  }

  /** Allt klart: servern bekräftar, scenen jublar, sista repliken sägs och sedan kan afterDialog börja. */
  async function finish() {
    const id = run.current;
    setTestKey(null);
    setHint(null);
    setRound(sequences.length);
    setPhase('done');
    setMove({ kind: 'cheer', key: ++moveKey.current });
    setMood({ kind: 'good', key: moveKey.current });
    setParty(true);
    if (step.roundSound && step.roundSound !== 'off') playEffect(step.roundSound, { duck: true });
    const ok = await act({ type: 'answer', stepId: step.id, answer: sequenceAnswer(sequences) });
    await Promise.all([say(lines.done), wait(reduced ? 600 : PARTY_MS)]);
    if (ok && step.doneAudioId && run.current === id) sound.play(mediaUrl(step.doneAudioId));
    setDoneSpoken(true);
    window.setTimeout(() => {
      setParty(false);
      setMood(null);
    }, 2400);
  }

  useTestHandle({
    fill: () => {
      if (phase === 'play') setTestKey(sequences[round]?.[typed] ?? null);
    },
    submit: () => {
      run.current++;
      return finish();
    },
  });

  const after = !!step.afterDialog?.trim();
  const afterStep = useMemo(
    () => ({ ...step, text: step.afterDialog ?? '', declineText: '', cast: step.afterCast ?? [], done: wasDone.current }),
    [step.afterDialog, step.afterCast, step.narratorVoice], // eslint-disable-line react-hooks/exhaustive-deps
  );
  const playing = phase === 'play';
  const finished = phase === 'done' && doneSpoken;
  const ready = !after || talked;
  const cheering = phase === 'done' && party;
  const nextKey = sequences[round]?.[typed] ?? null;
  return (
    <>
      <StepTitle text={step.title} />
      {step.text && (
        <StepSpeech step={step} text={step.text} quiet={phase !== 'intro'} revisit={!!step.done} onDone={() => lines.intro && void say(lines.intro)}>
          <p>{step.text}</p>
        </StepSpeech>
      )}
      <div className={`dance ${figure ? 'has-figure' : 'no-figure'} ${reduced ? 'is-still' : ''} ${cheering ? 'is-cheering' : ''} ${phase === 'wrong' ? 'is-stumbling' : ''}`} data-move={move?.kind ?? ''} style={{ '--seq-n': pads.length, '--beat': `${beat}ms` } as CSSProperties}>
        <div className="dance__floor">
          <div ref={camRef} className="dance__cam">
            {step.mediaId && <img className="dance__bg" src={mediaUrl(step.mediaId)} alt="" draggable={false} />}
            <span className="dance__glow" aria-hidden="true" />
            {figure && guest && (
              <div ref={guestRef} className="dance__dancer dance__dancer--guest">
                <div className="dance__sway">
                  <img src={mediaUrl(guest)} alt="" draggable={false} onLoad={markCutout} />
                </div>
              </div>
            )}
            {figure && partner && (
              <div ref={partRef} className="dance__dancer dance__dancer--partner">
                <div className="dance__sway">
                  <img src={mediaUrl(partner)} alt="" draggable={false} onLoad={markCutout} />
                </div>
              </div>
            )}
            {figure && (
              <div ref={figRef} className="dance__dancer dance__dancer--figure">
                <div className="dance__sway">
                  <img src={mediaUrl(figure)} alt="" draggable={false} onLoad={markCutout} />
                </div>
              </div>
            )}
            <span className="dance__sparks" aria-hidden="true">
              {Array.from({ length: 12 }, (_, n) => (
                <i key={n} style={{ '--x': `${(n * 29 + 7) % 100}%`, '--d': `${(n * 410) % 4800}ms`, '--s': `${0.5 + ((n * 7) % 6) / 6}` } as CSSProperties} />
              ))}
            </span>
          </div>
          <span className="dance__vignette" aria-hidden="true" />
          {mood && <span key={`m${mood.key}`} className={`dance__mood dance__mood--${mood.kind}`} aria-hidden="true" />}
          {move && (move.kind === 'clap' || move.kind === 'cheer' || move.kind === 'bravo' || move.kind === 'hop') && (
            <span key={`g${move.key}`} className={`dance__confetti ${move.kind === 'cheer' ? 'is-big' : ''}`} aria-hidden="true">
              {Array.from({ length: move.kind === 'cheer' ? 46 : move.kind === 'bravo' ? 22 : 12 }, (_, n) => (
                <i key={n} style={{ '--x': `${(n * 37 + 11) % 100}%`, '--d': `${(n * 53) % 420}ms`, '--s': `${0.7 + ((n * 17) % 10) / 12}`, '--c': KONFETTI[n % KONFETTI.length], '--r': `${(n * 97) % 360}deg` } as CSSProperties} />
              ))}
            </span>
          )}
          {move?.kind === 'clap' && (
            <span key={`c${move.key}`} className="dance__clap" aria-hidden="true">
              <b />
              {Array.from({ length: 10 }, (_, n) => (
                <i key={n} style={{ '--a': `${n * 36}deg` } as CSSProperties} />
              ))}
            </span>
          )}
          {move?.kind === 'spin' && <span key={`s${move.key}`} className="dance__swirl" aria-hidden="true" />}
          <div className="dance__line">{said && <CastLine line={said} cast={step.cast} fallbackSpeaker={step.speaker} />}</div>
          <div className="dance__hud">
            <div className="dance__rounds" aria-label={`Omgång ${Math.min(round + 1, sequences.length)} av ${sequences.length}`}>
              {sequences.map((_, i) => (
                <span key={i} className={i < round ? 'is-done' : i === round && phase !== 'done' ? 'is-now' : ''} />
              ))}
            </div>
            <p className="dance__status" role="status">
              {phase === 'watch' ? 'Titta och följ med …' : playing ? `Din tur: ${typed} av ${sequences[round]?.length ?? 0} steg` : ' '}
            </p>
          </div>
        </div>
        <div className="dance__pads" role="group" aria-label="Danssteg">
          {pads.map((p, i) => (
            <button
              key={i}
              type="button"
              className={`dance-pad dance-pad--${moveOf(i)} ${lit === i ? 'is-lit' : ''} ${verdict?.i === i ? `is-${verdict.kind === 'ok' ? 'right' : 'bad'}` : ''} ${playing ? '' : 'is-wait'} ${testMark((playing && testKey === i) || (playing && hint === i))}`}
              aria-disabled={!playing || busy}
              aria-label={p.label || `Danssteg ${i + 1}`}
              onClick={() => void press(i)}
            >
              {p.mediaId ? <img className="dance-pad__img" src={mediaUrl(p.mediaId)} alt="" draggable={false} /> : <PadIcon move={moveOf(i)} />}
              {p.label && <span className="dance-pad__label">{p.label}</span>}
            </button>
          ))}
        </div>
      </div>
      {finished && after && <Conversation step={afterStep} player="" onDone={() => setTalked(true)} />}
      <ActionRow>
        {phase === 'intro' && (
          <button type="button" className="btn btn--primary btn--big" onClick={() => void listen(0)}>
            Titta först
          </button>
        )}
        {playing && (
          <button type="button" className="btn btn--ghost btn--big" onClick={() => void listen(round)}>
            Titta igen
          </button>
        )}
        {playing && misses >= HINT_AFTER && (
          <button type="button" className="btn btn--ghost btn--big" onClick={() => setHint(nextKey)}>
            Visa nästa steg
          </button>
        )}
        {finished && ready && !last && (
          <button type="button" className="btn btn--primary btn--big" disabled={busy} onClick={onNext}>
            {step.button || 'Fortsätt'}
          </button>
        )}
      </ActionRow>
    </>
  );
}
