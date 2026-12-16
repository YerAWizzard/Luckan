import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { mediaUrl } from '../../../api';
import type { AdventureAction, AdventureStepView } from '../../../types';
import { Paragraphs } from '../../Paragraphs';
import { playEffect } from '../../sound';
import { usePrefersReducedMotion } from '../../stage';
import { useSpeaker } from '../speak';
import { ActionRow, Message, QuestionIndicator } from '../quiz/QuizParts';
import { StepSpeech } from '../StepSpeech';
import { StepTitle } from '../StepTitle';
import { testMark, useTestHandle } from '../testing/TestTools';
import './bins.css';

interface Props {
  step: AdventureStepView;
  busy: boolean;
  last: boolean;
  act: (a: AdventureAction) => Promise<boolean | null>;
  onNext: () => void;
}

const wait = (ms: number) => new Promise<void>((r) => window.setTimeout(r, ms));

/**
 * Sortera på band (stegtypen bins, generell modul, docs/MODULES.md): saker kommer en i taget på ett rörligt band (fast
 * blandad ordning, belt) och läggs i rätt låda med klick på lådan (eller genom att dra saken dit). Fel: saken studsar
 * tillbaka, ny chans, ingen tidspress. Servern prövar (part: index = sak, svar = låda); vilken låda en sak hör till,
 * dess replik och ljud skickas först när den är sorterad. Bandets rörelse och ljud ligger på ytan, inte i bilden.
 * Temat styr färgerna via --bins-*.
 */
export function Bins({ step, busy, last, act, onNext }: Props) {
  const reduced = usePrefersReducedMotion();
  const speak = useSpeaker();
  /** Svaret som läses upp just nu; slutraden (found) väntar på det. */
  const speaking = useRef<Promise<void>>(Promise.resolve());
  const wasDone = useRef(step.done).current;
  const things = step.things ?? [];
  const bins = step.bins ?? [];
  const belt = step.belt ?? things.map((_, i) => i);
  const got = step.got ?? [];
  const wrongLines = step.wrongLines ?? [];
  const total = things.length;
  /** Saken som just lagts i en låda: den syns kvar på sin väg ner innan nästa sak kommer. */
  const [leaving, setLeaving] = useState<{ i: number; bin: number } | null>(null);
  const [bounce, setBounce] = useState(0);
  /** Senast rätt lagda sak: dess replik står kvar tills nästa sak läggs. */
  const [lastIdx, setLastIdx] = useState<number | null>(null);
  const [note, setNote] = useState('');
  const [marked, setMarked] = useState(false);
  const wrongCount = useRef(0);
  const played = useRef(new Set<number>());
  const next = belt.find((i) => !got.includes(i)) ?? null;
  const onBelt = leaving ? leaving.i : next;
  const all = total > 0 && got.length >= total;
  const thing = onBelt !== null ? things[onBelt] : null;
  const placed = leaving ? things[leaving.i] : null;

  // Bandets ljud när en ny sak kommer, och sakens eget ljud när den lagts rätt.
  useEffect(() => {
    if (step.beltSound && next !== null && !leaving) playEffect(step.beltSound);
  }, [next]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (!leaving || !placed?.sound || played.current.has(leaving.i)) return;
    played.current.add(leaving.i);
    playEffect(placed.sound, { duck: true });
  }, [leaving, placed?.sound]);

  async function put(bin: number, index: number | null = onBelt) {
    if (busy || index === null || leaving || !things[index]) return;
    setNote('');
    const ok = await act({ type: 'part', stepId: step.id, index, answer: String(bin) });
    if (ok === false) {
      const line = wrongLines.length ? wrongLines[wrongCount.current % wrongLines.length] : 'Nej, den hör inte hemma där. Försök igen!';
      wrongCount.current++;
      setBounce((n) => n + 1);
      setNote(line);
      speak(line);
      return;
    }
    if (ok !== true) return;
    setLeaving({ i: index, bin });
    setLastIdx(index);
    setNote('');
    await wait(reduced ? 0 : 750);
    setLeaving(null);
  }
  // Svaret (reply) hör till den sak som just lagts rätt; det läses upp när servern skickat det.
  const reply = lastIdx !== null ? (things[lastIdx]?.reply ?? '') : '';
  useEffect(() => {
    if (reply) speaking.current = speak(reply);
  }, [reply]); // eslint-disable-line react-hooks/exhaustive-deps

  useTestHandle({
    fill: () => setMarked(true),
    // En sak i taget; Slutför alla gör resten.
    submit: async (s) => {
      const list = Array.isArray(s.bins) ? (s.bins as number[]) : [];
      const index = list.findIndex((_, n) => !got.includes(n));
      if (index >= 0) await act({ type: 'part', stepId: step.id, index, answer: String(list[index]) });
    },
    submitAll: async (s) => {
      const list = Array.isArray(s.bins) ? (s.bins as number[]) : [];
      for (const [index, bin] of list.entries()) if (!got.includes(index)) await act({ type: 'part', stepId: step.id, index, answer: String(bin) });
    },
  });

  if (!total) return null;
  return (
    <>
      <StepTitle text={step.title} />
      {!all && (
        <StepSpeech step={step} text={step.text} quiet={got.length > 0 || !!note || !!leaving}>
          <Paragraphs text={step.text} />
        </StepSpeech>
      )}
      {!all && <QuestionIndicator current={Math.min(got.length + 1, total)} total={total} label="Sak" />}
      {/* När allt är sorterat finns inget på bandet: då tas rutan bort i stället för att stå tom. */}
      {!all && (
        <div className={`bins-belt ${thing && !thing.mediaId ? 'bins-belt--text' : ''}`} aria-live="polite">
          <div className="bins-belt__band" aria-hidden="true" />
          {thing && (
            <div
              key={`${onBelt}-${bounce}`}
              className={`bins-item ${leaving ? 'is-in' : ''} ${bounce ? 'is-bounce' : ''} ${testMark(marked)}`}
              style={{ '--bin-x': leaving ? `${((leaving.bin + 0.5) / bins.length) * 100 - 50}%` : '0%' } as CSSProperties}
              draggable={!busy && !leaving}
              onDragStart={(e) => e.dataTransfer.setData('text/plain', String(onBelt))}
              aria-label={`På bandet: ${thing.name}`}
              role="img"
            >
              {thing.mediaId && <img src={mediaUrl(thing.mediaId)} alt="" draggable={false} />}
              <span>{thing.name}</span>
            </div>
          )}
        </div>
      )}
      <div className={`bins-boxes ${[...things, ...bins].some((x) => x.mediaId) ? '' : 'bins-boxes--text'}`} role="group" aria-label="Lådor">
        {bins.map((b, i) => (
          <button
            key={b.name}
            type="button"
            className="bins-box"
            disabled={busy || all || !!leaving}
            onClick={() => void put(i)}
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              const idx = Number(e.dataTransfer.getData('text/plain'));
              if (Number.isInteger(idx)) void put(i, idx);
            }}
          >
            {b.mediaId && <img src={mediaUrl(b.mediaId)} alt="" draggable={false} />}
            <span>{b.name}</span>
          </button>
        ))}
      </div>
      <div className="bins-msg" role="status">
        {note && <Message tone="hint">{note}</Message>}
        {!note && reply && <Message tone="ok">{reply}</Message>}
        {all && step.found && (
          <StepSpeech step={step} text={step.found} revisit={wasDone} after={() => speaking.current}>
            <p>{step.found}</p>
          </StepSpeech>
        )}
      </div>
      {all && !last && (
        <ActionRow>
          <button className="btn btn--primary btn--big" disabled={busy} onClick={onNext}>
            {step.button || 'Fortsätt'}
          </button>
        </ActionRow>
      )}
    </>
  );
}
