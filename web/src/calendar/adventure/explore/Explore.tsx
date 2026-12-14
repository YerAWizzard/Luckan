import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { mediaUrl } from '../../../api';
import type { AdventureAction, AdventureStepView } from '../../../types';
import { Paragraphs } from '../../Paragraphs';
import { playEffect } from '../../sound';
import { Conversation } from '../Conversation';
import { ActionRow, ChoiceGrid, Message } from '../quiz/QuizParts';
import { StepTitle } from '../StepTitle';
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
  const [active, setActive] = useState<{ i: number; heard: boolean; run: number } | null>(null);
  const [wrong, setWrong] = useState<number | null>(null);
  const [mark, setMark] = useState<number | null>(null);
  const heard = useRef(new Set<number>(got));
  const played = useRef(new Set<number>());
  const spot = active ? spots[active.i] : null;

  // Platsens ljud spelas första gången den öppnas (när servern skickat det).
  useEffect(() => {
    if (!active || !spot?.sound || active.heard || played.current.has(active.i)) return;
    played.current.add(active.i);
    playEffect(spot.sound, { duck: true });
  }, [active, spot?.sound]); // eslint-disable-line react-hooks/exhaustive-deps

  async function open(i: number) {
    if (!spots[i]) return;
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
      {!ready && <Paragraphs text={step.text} />}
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
          <Conversation key={`${active.i}-${active.run}`} step={{ ...step, text: spot.text, declineText: '', done: active.heard }} player={player} playerAvatar={playerAvatar} onDone={() => undefined} />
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
          {fq.correct !== null && fq.right && <Message tone="ok">{fq.right}</Message>}
        </div>
      )}
      {ready && step.found && <p>{step.found}</p>}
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
