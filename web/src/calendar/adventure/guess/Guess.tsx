import { useEffect, useRef, useState } from 'react';
import { mediaUrl } from '../../../api';
import type { AdventureAction, AdventureStepView } from '../../../types';
import { Paragraphs } from '../../Paragraphs';
import { playEffect } from '../../sound';
import { useSpeaker } from '../speak';
import { StepSpeech } from '../StepSpeech';
import { ActionRow, Message, QuestionIndicator } from '../quiz/QuizParts';
import { StepTitle } from '../StepTitle';
import { testMark, useTestHandle } from '../testing/TestTools';

interface Props {
  step: AdventureStepView;
  busy: boolean;
  last: boolean;
  act: (a: AdventureAction) => Promise<boolean | null>;
  onNext: () => void;
}

/**
 * Vem är det? (stegtypen guess, generell modul, docs/MODULES.md): ett hemligt kort per omgång. Ledtrådarna visas en i
 * taget och spelaren pekar ut någon av figurerna. Fel val ger figurens egen kommentar och en ledtråd till; rätt val
 * vänder kortet med omgångens ljud och rörelse. Servern har facit (cases[].correct kommer först när omgången är löst).
 * Temat styr färgerna via --guess-*.
 */
export function Guess({ step, busy, last, act, onNext }: Props) {
  const cases = step.cases ?? [];
  const people = step.people ?? [];
  const firstOpen = cases.findIndex((c) => c.correct === null);
  const [at, setAt] = useState(firstOpen < 0 ? Math.max(0, cases.length - 1) : firstOpen);
  const [clues, setClues] = useState(1);
  const [wrong, setWrong] = useState<number[]>([]);
  /** Testverktygens Autofyll: rätt figur markeras. */
  const [mark, setMark] = useState<number | null>(null);
  const now = cases[at];
  const solved = !!now && now.correct !== null;
  /** Sant medan ett svar prövas: omgångens eget ljud spelas när kortet vänds, men inte vid återbesök. */
  const fresh = useRef(false);
  const say = useSpeaker();
  const speaking = useRef<Promise<void>>(Promise.resolve());
  const wasDone = useRef(!!step.done);
  useEffect(() => {
    if (!solved || !fresh.current) return;
    fresh.current = false;
    if (step.narratorVoice) speaking.current = say(now.reply?.trim());
    const t = window.setTimeout(() => now.sound && playEffect(now.sound, { duck: true }), 450);
    return () => window.clearTimeout(t);
  }, [solved]); // eslint-disable-line react-hooks/exhaustive-deps
  const hero = solved ? (people[now.correct!] ?? null) : null;
  const all = cases.every((c) => c.correct !== null);
  const shownClues = solved ? now.clues : (now?.clues ?? []).slice(0, clues);
  const said = !solved && wrong.length ? people[wrong[wrong.length - 1]] : null;

  async function pick(i: number, round = at) {
    if (busy || cases[round]?.correct !== null) return;
    fresh.current = true;
    const ok = await act({ type: 'part', stepId: step.id, index: round, answer: String(i) });
    if (ok !== true) fresh.current = false;
    if (ok === false) {
      setWrong((w) => [...w.filter((x) => x !== i), i]);
      // Ett fel val ger nästa ledtråd på köpet.
      setClues((n) => Math.min(now.clues.length, n + 1));
    }
  }
  function nextCase() {
    const n = cases.findIndex((c, i) => i !== at && c.correct === null);
    if (n < 0) return;
    setAt(n);
    setClues(1);
    setWrong([]);
    setMark(null);
  }
  useTestHandle({
    fill: (s) => {
      setClues(now?.clues.length ?? 1);
      setMark(Array.isArray(s.cases) ? Number(s.cases[at]) : null);
    },
    submit: (s) => (Array.isArray(s.cases) ? pick(Number(s.cases[at])) : undefined),
    submitAll: async (s) => {
      if (!Array.isArray(s.cases)) return;
      for (const [i, c] of cases.entries()) if (c.correct === null) await act({ type: 'part', stepId: step.id, index: i, answer: String(s.cases[i]) });
      // Stannar på sista omgången så att avslutningen och Fortsätt syns.
      setAt(cases.length - 1);
      setClues(1);
      setWrong([]);
      setMark(null);
    },
  });

  if (!now) return null;
  return (
    <>
      <StepTitle text={step.title} />
      {at === 0 && !solved && (
        <StepSpeech step={step} text={step.text} quiet={wrong.length > 0}>
          <Paragraphs text={step.text} />
        </StepSpeech>
      )}
      <QuestionIndicator current={at + 1} total={cases.length} label="Omgång" className="guess-indicator" />
      <div key={at} className={`guess-board ${solved ? 'is-solved' : ''}`}>
        <div className={`guess-card guess-card--${now.motion} ${solved ? 'is-open' : ''}`}>
          {hero ? (
            <>
              <img src={mediaUrl(now.mediaId ?? hero.mediaId ?? '')} alt="" />
              <strong>{hero.name}</strong>
            </>
          ) : (
            <span aria-label="Okänd">?</span>
          )}
        </div>
        <ol className="guess-clues" aria-live="polite" aria-label="Ledtrådar">
          {shownClues.map((c) => (
            <li key={c}>{c}</li>
          ))}
          {!solved && clues < now.clues.length && (
            <li className="guess-clues__more">
              <button type="button" className="btn btn--ghost" disabled={busy} onClick={() => setClues((n) => n + 1)}>
                En ledtråd till
              </button>
            </li>
          )}
        </ol>
      </div>
      {!solved && (
        <div className="guess-people" role="group" aria-label="Vem är det?">
          {people.map((p, i) => (
            <button key={p.name} type="button" className={`guess-person ${wrong.includes(i) ? 'is-wrong' : ''} ${testMark(mark === i)}`} disabled={busy || wrong.includes(i)} onClick={() => void pick(i)}>
              {p.mediaId && <img src={mediaUrl(p.mediaId)} alt="" />}
              <span>{p.name}</span>
            </button>
          ))}
        </div>
      )}
      {said && <Message tone="hint">{said.wrong || 'Nej, inte den här gången. Läs ledtrådarna en gång till!'}</Message>}
      {solved && now.reply && <Message tone="ok">{now.reply}</Message>}
      {solved && all && step.found && (
        <StepSpeech step={step} text={step.found} revisit={wasDone.current} after={() => speaking.current}>
          <p>{step.found}</p>
        </StepSpeech>
      )}
      {solved && (
        <ActionRow>
          {!all ? (
            <button className="btn btn--primary btn--big" disabled={busy} onClick={nextCase}>
              Nästa
            </button>
          ) : (
            !last && (
              <button className="btn btn--primary btn--big" disabled={busy} onClick={onNext}>
                {step.button || 'Fortsätt'}
              </button>
            )
          )}
        </ActionRow>
      )}
    </>
  );
}
