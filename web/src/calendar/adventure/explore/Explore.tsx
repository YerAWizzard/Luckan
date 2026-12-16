import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { mediaUrl } from '../../../api';
import type { AdventureAction, AdventureStepView } from '../../../types';
import { Paragraphs } from '../../Paragraphs';
import { effectEnded, playEffect, sound } from '../../sound';
import { voiceUrl } from '../../voice';
import { Conversation } from '../Conversation';
import { ActionRow, ChoiceGrid, Dialog, Message } from '../quiz/QuizParts';
import { StepTitle } from '../StepTitle';
import { splitSub, Subtitle } from '../subtitle';
import { testMark, useTestHandle } from '../testing/TestTools';
import './explore.css';

interface Props {
  step: AdventureStepView;
  busy: boolean;
  last: boolean;
  act: (a: AdventureAction) => Promise<boolean | null>;
  onNext: () => void;
  /** Spelarens namn och avatar ({namn} i platsernas samtal). */
  player?: string;
  playerAvatar?: string;
}

/** Slutfrågan skickas som del 10 (servern, EXPLORE_FINAL i adventure.ts). */
const FINAL = 10;

/** Rader som ska läsas upp: repliker med talare i casten, och berättarrader om narratorVoice. Prefix och taggar tas bort. */
function speakable(text: string | undefined, names: string[], narrator: boolean, player: string): string[] {
  const out: string[] = [];
  for (const raw of (text ?? '').split(/\n\s*\n/)) {
    let p = raw.trim().replaceAll('{namn}', player);
    while (/\s*\[[^\]]*\]\s*$/.test(p)) p = p.replace(/\s*\[[^\]]*\]\s*$/, '');
    const m = /^([^:\n]{1,40}):\s*([\s\S]+)$/.exec(p);
    const talker = !!m && names.includes(m[1].trim());
    const line = talker ? m[2].trim() : p;
    if (line && (talker || narrator)) out.push(line);
  }
  return out;
}

/** Svar och slutrad i visning: stycken utan [ljud]/[vänta]-taggar, med [undertext] för sig och effekternas namn. */
function shownParagraphs(text: string | undefined) {
  return (text ?? '')
    .split(/\n\s*\n/)
    .map((raw) => {
      const cues = [...raw.matchAll(/\[ljud:\s*([a-z0-9-]+)\s*\]/g)].map((m) => m[1]);
      return { ...splitSub(raw.replace(/\s*\[(?:ljud|vänta):[^\]]*\]/g, '').trim()), cues };
    })
    .filter((p) => p.text);
}

/**
 * Utforska (stegtypen explore, generell modul, docs/MODULES.md): stegets bild med 2–10 platser. Ett klick öppnar platsens
 * samtal (samma format som conversation, med stegets cast), spelar dess ljud och lägger ledtråden i listan. Utan labels
 * visas "?" tills platsen besökts. När alla obligatoriska platser är besökta kommer slutfrågan (om den finns); utan fråga är
 * steget klart då. Servern skickar namn, samtal, ljud och ledtråd först för besökta platser. Temat styr färgerna via --explore-*.
 */
export function Explore({ step, busy, last, act, onNext, player = '', playerAvatar }: Props) {
  const spots = step.spots ?? [];
  const got = step.got ?? [];
  const fq = step.finalQ ?? null;
  const required = spots.map((o, i) => (o.required ? i : -1)).filter((i) => i >= 0);
  const seen = required.filter((i) => got.includes(i)).length;
  const visitedAll = seen >= required.length;
  const solved = !fq || fq.correct !== null;
  const ready = visitedAll && solved;
  /** Öppen plats; heard = samtalet har redan hörts (visas då direkt). */
  const [active, setActive] = useState<{ i: number; heard: boolean; run: number; finished?: boolean } | null>(null);
  const [wrong, setWrong] = useState<number | null>(null);
  const [mark, setMark] = useState<number | null>(null);
  const heard = useRef(new Set<number>(got));
  const played = useRef(new Set<number>());
  const spot = active ? spots[active.i] : null;
  /** Platsens samtal pågår (nytt besök): ledtråd, svar och found väntar tills det är hört. */
  const talking = !!active && !active.heard && !!spot?.text && !active.finished;
  const names = (step.cast ?? []).map((c) => c.name);

  /** Uppläsning av stegets egna texter (intro, ledtråd, svar, found): en i taget, ny uppläsning avbryter den förra. */
  const talk = useRef({ id: 0, current: null as { pause: () => void } | null });
  const say = (...texts: (string | undefined)[]) => {
    const id = ++talk.current.id;
    talk.current.current?.pause();
    talk.current.current = null;
    const lines = texts.flatMap((t) => speakable(t, names, !!step.narratorVoice, player));
    void (async () => {
      for (const line of lines) {
        const url = await voiceUrl(line);
        if (talk.current.id !== id) return;
        const a = url ? sound.voice(url) : null;
        talk.current.current = a;
        // Saknas rösten räknas lästid, så att raderna inte rusar förbi varandra.
        if (a) await effectEnded(a);
        else await new Promise((r) => window.setTimeout(r, Math.max(1500, 40 * line.length)));
        if (talk.current.id !== id) return;
      }
    })();
  };
  const sayRef = useRef(say);
  sayRef.current = say;
  useEffect(
    () => () => {
      talk.current.id++;
      talk.current.current?.pause();
    },
    [],
  );
  /** Sant när spelaren själv har öppnat en plats eller svarat (inget läses upp vid återbesök). */
  const acted = useRef(false);
  const saidRight = useRef(false);
  const saidFound = useRef(false);
  // Introtexten läses upp när steget visas första gången (om något ska läsas).
  useEffect(() => {
    if (!ready) sayRef.current(step.text);
  }, [step.id]); // eslint-disable-line react-hooks/exhaustive-deps

  // Platsens ljud spelas första gången den öppnas (när servern skickat det).
  useEffect(() => {
    if (!active || !spot?.sound || active.heard || played.current.has(active.i)) return;
    played.current.add(active.i);
    playEffect(spot.sound, { duck: true });
  }, [active, spot?.sound]); // eslint-disable-line react-hooks/exhaustive-deps

  // Ledtråden läses upp när platsen saknar samtal; annars när samtalet är hört (onDone nedan). Därefter svar och found.
  const clue = spot?.clue;
  const saidClues = useRef(new Set<number>());
  useEffect(() => {
    if (talking || !acted.current) return;
    const out: string[] = [];
    if (active && !active.heard && clue && !saidClues.current.has(active.i)) {
      saidClues.current.add(active.i);
      out.push(clue);
    }
    if (fq && fq.correct !== null && !saidRight.current) {
      saidRight.current = true;
      if (fq.right) out.push(fq.right);
    }
    if (ready && !saidFound.current) {
      saidFound.current = true;
      if (step.found) out.push(step.found);
      for (const p of shownParagraphs(step.found)) for (const c of p.cues) playEffect(c, { duck: true });
    }
    if (out.length) sayRef.current(...out);
  }, [talking, active, clue, ready, fq?.correct]); // eslint-disable-line react-hooks/exhaustive-deps

  async function open(i: number) {
    if (!spots[i]) return;
    // Klicket är användargesten: tysta förra platsens röst (och uppläsningen) direkt.
    talk.current.id++;
    talk.current.current?.pause();
    if (names.length || step.narratorVoice) sound.stopEffects();
    acted.current = true;
    setWrong(null);
    setMark(null);
    if (!got.includes(i)) {
      if (busy) return;
      const ok = await act({ type: 'part', stepId: step.id, index: i, answer: String(i) });
      if (ok !== true) return;
    }
    setActive((a) => ({ i, heard: heard.current.has(i), run: (a?.run ?? 0) + 1 }));
    heard.current.add(i);
  }
  async function answer(option: number) {
    if (busy || !fq || fq.correct !== null) return;
    const ok = await act({ type: 'part', stepId: step.id, index: FINAL, answer: String(option) });
    setWrong(ok === false ? option : null);
    if (ok !== null) acted.current = true;
    if (ok === false) say(fq.wrong || 'Nej, tänk efter en gång till.');
  }
  useTestHandle({
    fill: () => setMark(spots.findIndex((_, n) => !got.includes(n))),
    // En plats i taget; när alla är besökta slutfrågan. Slutför alla gör resten.
    submit: async (s) => {
      const i = spots.findIndex((_, n) => !got.includes(n));
      if (i >= 0) await act({ type: 'part', stepId: step.id, index: i, answer: String(i) });
      else if (typeof s.final === 'number') await act({ type: 'part', stepId: step.id, index: FINAL, answer: String(s.final) });
    },
    submitAll: async (s) => {
      for (const i of spots.keys()) if (!got.includes(i)) await act({ type: 'part', stepId: step.id, index: i, answer: String(i) });
      if (typeof s.final === 'number') await act({ type: 'part', stepId: step.id, index: FINAL, answer: String(s.final) });
    },
  });

  if (!spots.length) return null;
  const clues = spots.flatMap((o, i) => (got.includes(i) && o.clue ? [o.clue] : []));
  return (
    <>
      <StepTitle text={step.title} />
      {!ready && <Paragraphs text={step.text.replace(/\s*\[(?:ljud|vänta)[^\]]*\]/g, '')} />}
      <div className="explore-scene">
        {step.mediaId && <img className="explore-bg" src={mediaUrl(step.mediaId)} alt="" draggable={false} />}
        {spots.map((o, i) => {
          const seenIt = got.includes(i);
          const label = o.name || `Plats ${i + 1}`;
          return (
            <button
              key={o.id}
              type="button"
              className={`explore-pin ${seenIt ? 'is-seen' : ''} ${active?.i === i ? 'is-open' : ''} ${testMark(mark === i)}`}
              style={{ left: `${o.x}%`, top: `${o.y}%`, '--pin-x': `${o.x}%`, '--pin-y': `${o.y}%` } as CSSProperties}
              aria-label={seenIt ? `${label} (besökt)` : label}
              aria-pressed={active?.i === i}
              onClick={() => void open(i)}
            >
              {o.mediaId ? <img src={mediaUrl(o.mediaId)} alt="" draggable={false} /> : <span className="explore-pin__mark">{seenIt ? '✓' : '?'}</span>}
              {o.name && <span className="explore-pin__name">{o.name}</span>}
            </button>
          );
        })}
      </div>
      <p className="explore-count" role="status" aria-label={`${seen} av ${required.length} besökta`}>
        {seen} av {required.length}
      </p>
      {active && spot?.text && (
        <div className="explore-talk">
          <Conversation key={`${active.i}-${active.run}`} step={{ ...step, text: spot.text, declineText: '', done: active.heard }} player={player} playerAvatar={playerAvatar} onDone={() => setActive((a) => (a && a.i === active.i && a.run === active.run ? { ...a, finished: true } : a))} />
        </div>
      )}
      {clues.length > 0 && (
        <ol className="explore-clues" aria-label="Ledtrådar">
          {clues.map((c) => (
            <li key={c}>{c}</li>
          ))}
        </ol>
      )}
      {fq && (
        <div className="explore-final">
          <p className="ds-question">{fq.question}</p>
          <ChoiceGrid
            choices={fq.options.map((o, i) => ({ index: i, content: o, disabled: busy || fq.correct !== null, pressed: fq.correct === i, className: `ah-option ${wrong === i ? 'is-wrong' : fq.correct === i ? 'is-right' : ''}` }))}
            onPick={(i) => void answer(i)}
            label="Svarsalternativ"
          />
          {wrong !== null && fq.correct === null && <Message tone="hint">{fq.wrong || 'Nej, tänk efter en gång till.'}</Message>}
          {fq.correct !== null && fq.right && <Message tone="ok">{shownParagraphs(fq.right).map((p, i) => <span key={i}>{p.text}<Subtitle text={p.sub} /></span>)}</Message>}
        </div>
      )}
      {ready &&
        shownParagraphs(step.found).map((p, i) => {
          const m = /^([^:\n]{1,40}):\s*([\s\S]+)$/.exec(p.text);
          return m && names.includes(m[1].trim()) ? (
            <Dialog key={i} speaker={m[1].trim()} className="ds-line ds-line--left">
              {m[2]}
              <Subtitle text={p.sub} />
            </Dialog>
          ) : (
            <p key={i}>
              {p.text}
              <Subtitle text={p.sub} />
            </p>
          );
        })}
      {ready && !last && (
        <ActionRow>
          <button className="btn btn--primary btn--big" disabled={busy} onClick={onNext}>
            {step.button || 'Fortsätt'}
          </button>
        </ActionRow>
      )}
    </>
  );
}
