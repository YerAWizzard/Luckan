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
  const [leaving, setLeaving] = useState<{ i: number; bin: number; dx: number } | null>(null);
  /** Fel låda: saken åker ner mot lådan och tillbaka upp på bandet. */
  /** Rätt-repliken läses: nästa sak väntar utanför bandet. */
  const [waiting, setWaiting] = useState(false);
  const [back, setBack] = useState<{ bin: number; dx: number } | null>(null);
  const beltRef = useRef<HTMLDivElement>(null);
  const bandRef = useRef<HTMLDivElement>(null);
  const itemRef = useRef<HTMLDivElement>(null);
  const rollerRefs = useRef<(HTMLImageElement | null)[]>([]);
  /** Sakens läge (px från mitten) och om pendlingen står still medan den läggs i en låda. */
  const xRef = useRef(0);
  const hold = useRef(false);
  const { beltMediaId, rollerMediaId } = step;
  /** Senast rätt lagda sak: dess replik står kvar tills nästa sak läggs. */
  const [lastIdx, setLastIdx] = useState<number | null>(null);
  const [note, setNote] = useState('');
  const [marked, setMarked] = useState(false);
  const wrongCount = useRef(0);
  const played = useRef(new Set<number>());
  const next = belt.find((i) => !got.includes(i)) ?? null;
  const onBelt = leaving ? leaving.i : next;
  const all = total > 0 && got.length >= total;
  const thing = onBelt !== null && !waiting ? things[onBelt] : null;
  const allRef = useRef(false);
  allRef.current = all;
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

  // Bandet pendlar lugnt: sakens läge x, bandtexturens förskjutning och rullarnas vinkel kommer från samma x, så de
  // rör sig åt samma håll i samma fart. Vid vändning får saken en liten studs. Ingen rörelse vid reducerad rörelse.
  useEffect(() => {
    if (reduced) return;
    let raf = 0;
    let last = performance.now();
    let phase = 0;
    let prevSign = 1;
    let turnAt = -1e9;
    const frame = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const belt = beltRef.current;
      const item = itemRef.current;
      if (belt && !hold.current) {
        phase += (dt * 2 * Math.PI) / 8;
        const half = belt.clientWidth / 2 - (item?.offsetWidth ?? 120) / 2 - 16;
        xRef.current = Math.round(Math.max(0, half) * 0.85 * Math.sin(phase) * 10) / 10;
        const sign = Math.cos(phase) >= 0 ? 1 : -1;
        if (sign !== prevSign) turnAt = now;
        prevSign = sign;
      }
      const x = xRef.current;
      if (belt) {
        if (bandRef.current) bandRef.current.style.backgroundPositionX = `${x}px`;
        const r = (rollerRefs.current[0]?.offsetHeight || 32) / 2;
        for (const el of rollerRefs.current) if (el) el.style.rotate = `${((x / r) * 180) / Math.PI}deg`;
        const u = (now - turnAt) / 450;
        const hop = !hold.current && u >= 0 && u < 1 ? -9 * Math.sin(Math.PI * u) * (1 - u) : 0;
        if (item) item.style.transform = `translate(calc(-50% + ${x}px), ${Math.round(hop * 10) / 10}px)`;
      }
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [reduced]);

  async function put(bin: number, index: number | null = onBelt) {
    if (busy || index === null || waiting || leaving || back || !things[index]) return;
    hold.current = true;
    setNote('');
    setLastIdx(null);
    const width = beltRef.current?.clientWidth ?? 0;
    const dx = Math.round(((bin + 0.5) / bins.length - 0.5) * width - xRef.current);
    const ok = await act({ type: 'part', stepId: step.id, index, answer: String(bin) });
    if (ok === false) {
      const line = wrongLines.length ? wrongLines[wrongCount.current % wrongLines.length] : 'Nej, den hör inte hemma där. Försök igen!';
      wrongCount.current++;
      setBack({ bin, dx });
      setNote(line);
      speak(line);
      await wait(reduced ? 0 : 900);
      setBack(null);
      hold.current = false;
      return;
    }
    if (ok !== true) {
      hold.current = false;
      return;
    }
    setLeaving({ i: index, bin, dx });
    setLastIdx(index);
    setNote('');
    await wait(reduced ? 0 : 750);
    const started = Date.now();
    const line = things[index]?.reply ?? '';
    const readMs = Math.min(3500, 900 + line.length * 35);
    if (allRef.current) {
      setLeaving(null);
      hold.current = false;
      return;
    }
    // Nästa sak kommer först när repliken är uppläst (högst 3,5 s, tyst läge = lästid); då rensas repliken.
    setLeaving(null);
    setWaiting(true);
    await Promise.race([speaking.current, wait(3500)]);
    await wait(Math.max(0, readMs - (Date.now() - started)));
    setLastIdx(null);
    setWaiting(false);
    hold.current = false;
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
        <StepSpeech step={step} text={step.text} quiet={got.length > 0 || !!note || !!leaving || waiting}>
          <Paragraphs text={step.text} />
        </StepSpeech>
      )}
      {!all && <QuestionIndicator current={Math.min(got.length + 1, total)} total={total} label="Sak" />}
      {/* När allt är sorterat finns inget på bandet: då tas rutan bort i stället för att stå tom. */}
      {!all && (
        <div ref={beltRef} className={`bins-belt ${thing && !thing.mediaId ? 'bins-belt--text' : ''}`} aria-live="polite">
          <div
            ref={bandRef}
            className="bins-belt__band"
            style={beltMediaId ? { backgroundImage: `url(${mediaUrl(beltMediaId)})` } : undefined}
            data-textured={beltMediaId ? '' : undefined}
            aria-hidden="true"
          />
          {rollerMediaId && (
            <div className="bins-belt__rollers" aria-hidden="true">
              {[0, 1, 2, 3].map((n) => (
                <img key={n} ref={(el) => void (rollerRefs.current[n] = el)} src={mediaUrl(rollerMediaId)} alt="" draggable={false} />
              ))}
            </div>
          )}
          {thing && (
            <div
              ref={itemRef}
              key={onBelt}
              className={`bins-item ${leaving ? 'is-in' : ''} ${back ? 'is-back' : ''} ${testMark(marked)}`}
              style={{ '--bin-x': `${(leaving ?? back)?.dx ?? 0}px` } as CSSProperties}
              draggable={!busy && !leaving && !back}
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
            className={`bins-box ${leaving?.bin === i ? 'is-hit' : ''} ${back?.bin === i ? 'is-nope' : ''}`}
            disabled={busy || all || !!leaving || !!back}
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
