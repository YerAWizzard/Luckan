import { useEffect, useRef, useState } from 'react';
import { splitSub, Subtitle } from '../subtitle';
import { StepTitle } from '../StepTitle';
import type { AdventureStepView } from '../../../types';
import { Paragraphs } from '../../Paragraphs';
import type { Act } from '../Hints';
import { ActionRow, ChoiceGrid, Message } from '../quiz/QuizParts';
import { variantOf } from '../variants';
import { effectEnded, sound, type Playback } from '../../sound';
import { voiceUrl } from '../../voice';
import { testMark, useTestHandle } from '../testing/TestTools';
import './ticket.css';

interface Props {
  step: AdventureStepView;
  busy: boolean;
  last: boolean;
  act: Act;
  onNext: () => void;
}

/** Lästid när ingen röst finns (som i Conversation): 1,35 s plus ca 25 tecken per sekund, minst 2 s. */
const readingTime = (text: string) => Math.max(2025, 1350 + text.length * 40.5);
const wait = (ms: number) => new Promise<void>((r) => window.setTimeout(r, ms));
/** Rösten läser stycket utan omgivande citattecken. */
const unquote = (t: string) => t.trim().replace(/^["“”„»«]+\s*/, '').replace(/\s*["“”„»«]+$/, '').trim();

/** Liten stjärna (ren SVG) på biljettens kontrollremsa. */
function Star() {
  return (
    <svg className="tk__star" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path d="M12 2.5l2.9 6.1 6.6.8-4.9 4.6 1.3 6.6L12 17.2 6.1 20.6l1.3-6.6L2.5 9.4l6.6-.8z" fill="currentColor" />
    </svg>
  );
}

/**
 * Val (generell modul, stegtypen choice): mottagaren väljer ett alternativ utan rätt eller fel, t.ex. ett datum.
 * Valet sparas på servern och kan ändras; svaret till det valda visas som ett meddelande. Alternativen har samma
 * utseende som quizets (ChoiceGrid med .ah-option), så temat styr färgerna. Vyvarianten ticket (Biobiljetter) visar
 * dem som biljetter; ett alternativ utan beskrivning (text) är hemligt och har en mörkgrön baksida med frågetecken
 * tills det väljs. Se docs/MODULES.md.
 */
export function Choice({ step, busy, last, act, onNext }: Props) {
  const alternatives = step.alternatives ?? [];
  const chosen = step.chosen ?? null;
  const reply = chosen !== null ? alternatives[chosen]?.reply : '';
  const ticket = variantOf('choice', step.variant, 'standard') === 'ticket';

  // Uppläsningsläge (narratorVoice): stycke för stycke i takt med rösten; frågan och alternativen först efteråt.
  const paras = step.narratorVoice ? step.text.split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean) : [];
  const [shown, setShown] = useState(0);
  const [ready, setReady] = useState(false);
  const [skipped, setSkipped] = useState(false);
  const [run, setRun] = useState(0);
  const cur = useRef<Playback | null>(null);
  /** Avbryter en pågående uppläsning av texten (t.ex. Spela upp igen) och visar allt, så att svaret kan talas. */
  const stopRead = useRef<() => void>(() => {});
  const revealed = !step.narratorVoice || chosen !== null || step.done || skipped || ready;
  // Testverktyg: lösningen är { choice: index }. Autofyll markerar valet, Slutför väljer det som ett klick.
  // I uppläsningsläget hoppar båda över uppläsningen så att alternativen syns.
  const [testPick, setTestPick] = useState<number | null>(null);
  useTestHandle({
    fill: (s) => {
      setSkipped(true);
      setTestPick(typeof s.choice === 'number' ? s.choice : null);
    },
    submit: (s) => {
      setSkipped(true);
      return typeof s.choice === 'number' ? act({ type: 'answer', stepId: step.id, answer: String(s.choice) }) : undefined;
    },
  });
  useEffect(() => {
    if (!step.narratorVoice || (revealed && run === 0)) return;
    let cancelled = false;
    stopRead.current = () => {
      cancelled = true;
      cur.current?.pause();
      sound.duck(false, 0.45, 'dialog');
      setShown(paras.length);
      setReady(true);
    };
    // Lyssna igen: texten byggs upp från början i takt med rösten.
    if (run > 0) {
      setShown(0);
      setReady(false);
    }
    sound.duck(true, 0.45, 'dialog', 500);
    void (async () => {
      for (let i = 0; i < paras.length; i++) {
        setShown((n) => Math.max(n, i + 1));
        const text = unquote(splitSub(paras[i]).text);
        const url = await voiceUrl(text);
        if (cancelled) return;
        const a = url ? sound.voice(url) : null;
        if (a) {
          cur.current = a;
          await effectEnded(a);
        } else await wait(readingTime(text));
        if (cancelled) return;
        await wait(500);
        if (cancelled) return;
      }
      setReady(true);
    })();
    return () => {
      cancelled = true;
      cur.current?.pause();
      sound.duck(false, 0.45, 'dialog');
    };
  }, [run, revealed]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => () => sound.duck(false, 0.45, 'dialog'), []);
  // Svaret på valet läses upp (inte vid återbesök). "Namn: text" slås upp utan namnet, berättarsvar bara med narratorVoice.
  const first = useRef(chosen);
  const touched = useRef(false);
  useEffect(() => {
    if (chosen !== first.current) touched.current = true;
    if (!touched.current || chosen === null || !reply) return;
    const spoken = reply.trim().match(/^\p{Lu}[^:\n."]{0,39}:\s*([\s\S]+)$/u)?.[1] ?? (step.narratorVoice ? reply.trim() : '');
    if (!spoken) return;
    stopRead.current();
    let cancelled = false;
    let a: Playback | null = null;
    void voiceUrl(spoken).then((url) => {
      if (url && !cancelled) a = sound.voice(url);
    });
    return () => {
      cancelled = true;
      a?.pause();
    };
  }, [chosen, step.id]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <>
      <StepTitle text={step.title} />
      {step.narratorVoice ? (
        (revealed && !ready && run === 0 ? paras : paras.slice(0, run > 0 && !ready ? shown : Math.max(shown, ready || revealed ? paras.length : 0))).map((p, i) => {
          const { text, sub } = splitSub(p);
          return (
            <p key={i}>
              {text}
              <Subtitle text={sub} />
            </p>
          );
        })
      ) : (
        <Paragraphs
          text={step.text}
          render={(l) => {
            const { text, sub } = splitSub(l);
            return (
              <>
                {text}
                <Subtitle text={sub} />
              </>
            );
          }}
        />
      )}
      {!revealed ? null : (
        <>
      {step.question && <p className="ds-question">{step.question}</p>}
      <ChoiceGrid
        className={ticket ? 'ah-options tk-grid' : 'ah-options'}
        label={step.question || 'Alternativ'}
        columns={ticket ? 1 : 'auto'}
        onPick={(i) => void act({ type: 'answer', stepId: step.id, answer: String(i) })}
        choices={alternatives.map((a, i) => {
          const state = `${chosen === i ? 'is-locked' : chosen !== null ? 'is-dim' : ''} ${testMark(testPick === i && chosen !== i)}`;
          if (!ticket) {
            return { index: i, className: `ah-option ${state}`, disabled: busy, pressed: chosen === i, content: <span className="ah-option__text">{a.label}</span> };
          }
          const secret = !a.text && chosen !== i;
          return {
            index: i,
            className: `tk ${secret ? 'tk--secret' : ''} ${chosen === i ? 'is-locked is-torn' : state}`,
            disabled: busy,
            pressed: chosen === i,
            content: (
              <>
                <span className="tk__main">
                  {secret ? <span className="tk__mark" aria-hidden="true">?</span> : null}
                  <span className="tk__label">{a.label}</span>
                  {a.text && !secret ? <span className="tk__text">{a.text}</span> : null}
                </span>
                <span className="tk__stub" aria-hidden="true">
                  <Star />
                </span>
              </>
            ),
          };
        })}
      />
      {chosen !== null && reply && <Message tone="ok">{reply}</Message>}
      {chosen !== null && !last && (
        <ActionRow>
          <button className="btn btn--primary btn--big" disabled={busy} onClick={onNext}>
            {step.button || 'Fortsätt'}
          </button>
        </ActionRow>
      )}
      {step.narratorVoice && paras.length > 0 && (
        <ActionRow>
          <button className="btn btn--ghost btn--small" onClick={() => setRun((r) => r + 1)}>
            {step.replayLabel || 'Spela upp igen'}
          </button>
        </ActionRow>
      )}
        </>
      )}
    </>
  );
}
