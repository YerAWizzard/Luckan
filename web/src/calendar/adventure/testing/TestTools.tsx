import { createContext, useContext, useEffect, useRef, useState, type MutableRefObject, type ReactNode } from 'react';
import { errorText, get, post } from '../../../api';
import { createPortal } from 'react-dom';
import { Modal } from '../../../admin/common';
import type { AdventureStepView, AdventureView } from '../../../types';

/**
 * Testverktyg (generellt, alla luckor): Autofyll, Slutför och Nollställ i utmaningarna, för användare med
 * behörigheten Testverktyg i kalendern (Redigera → Mottagare; avstängd som standard, kontrolleras på servern).
 *
 * Servern ger stegets rätta lösning (testSolution i adventure.ts). Varje utmaning registrerar med useTestHandle hur
 * lösningen fylls i (fill) och hur den skickas in genom utmaningens vanliga flöde (submit): samma funktion som när man
 * själv trycker på Svara, Pröva, Öppna osv. Därför spelas animationer, ljud, repliker, rättning och resultat precis
 * som vid en manuell lösning, och inget går vidare automatiskt utöver utmaningens eget beteende.
 *
 * Nya utmaningar: lägg till lösningen i testSolution (servern) och anropa useTestHandle i komponenten.
 */
export type TestSolution = Record<string, unknown>;
export interface TestHandle {
  /** Fyller i lösningen utan att skicka in den. */
  fill: (solution: TestSolution) => void;
  /** Fyller i och skickar in lösningen genom utmaningens vanliga flöde. */
  submit: (solution: TestSolution) => unknown;
  /**
   * Utmaningar i flera delar (trollformlernas situationer, kartans lösenord och plats): löser alla återstående delar.
   * De tidigare delarna löses tyst och den sista skickas in genom det vanliga flödet, med effekt, ljud och avslutning.
   */
  submitAll?: (solution: TestSolution) => unknown;
}

const HandleContext = createContext<MutableRefObject<TestHandle | null> | null>(null);

/** Registrerar utmaningens testhandtag medan den visas. Utan testverktyg (ingen panel) gör den ingenting. */
export function useTestHandle(handle: TestHandle) {
  const slot = useContext(HandleContext);
  const latest = useRef(handle);
  latest.current = handle;
  useEffect(() => {
    if (!slot) return;
    const h: TestHandle = {
      fill: (s) => latest.current.fill(s),
      submit: (s) => latest.current.submit(s),
      submitAll: (s) => (latest.current.submitAll ?? latest.current.submit)(s),
    };
    slot.current = h;
    return () => {
      if (slot.current === h) slot.current = null;
    };
  }, [slot]);
}

export function TestHandleProvider({ slot, children }: { slot: MutableRefObject<TestHandle | null>; children: ReactNode }) {
  return <HandleContext.Provider value={slot}>{children}</HandleContext.Provider>;
}

/** Svaret som Autofyll markerar i utmaningar där man svarar med ett klick (quiz, observationsfråga, trollformler, karta). */
export const testMark = (on: boolean) => (on ? 'is-test-answer' : '');

const allowedCache = new Map<string, Promise<boolean>>();
/** Om den inloggade användaren har testverktyg i kalendern (frågas en gång per kalender och sidladdning). */
export function useTestToolsAllowed(calendarId: string, skip: boolean) {
  const [allowed, setAllowed] = useState(false);
  useEffect(() => {
    if (skip) return;
    let p = allowedCache.get(calendarId);
    if (!p) {
      p = get<{ allowed: boolean }>(`/api/calendars/${calendarId}/test-tools`)
        .then((r) => r.allowed)
        .catch(() => false);
      allowedCache.set(calendarId, p);
    }
    let live = true;
    void p.then((v) => live && setAllowed(v));
    return () => {
      live = false;
    };
  }, [calendarId, skip]);
  return allowed;
}

interface PanelProps {
  step: AdventureStepView;
  calendarId: string;
  blockId: string;
  slot: MutableRefObject<TestHandle | null>;
  busy: boolean;
  /** Utmaningen kan fyllas i just nu (olöst, eller Spela igen). */
  interactive: boolean;
  onReset: (view: AdventureView) => void;
  /** Slutför quiz: servern har besvarat resten av quizet; vyn byts och quizets resultatsteg visas. */
  onJump: (view: AdventureView) => void;
}

interface QuizRange {
  min: number;
  max: number;
  total: number;
}

/** Stegtyper med något att fylla i, och de som kan nollställas (quizresultatet börjar om quizet). */
const FILLABLE = new Set(['rebus', 'puzzle', 'logic', 'chest', 'potion', 'spells', 'map', 'sequence', 'quiz', 'memory', 'guess', 'find', 'explore', 'toss', 'bins', 'melody', 'wheel', 'stations', 'sorting', 'choice']);
export const testPanelFor = (s: AdventureStepView) => FILLABLE.has(s.kind) || (s.kind === 'video' && !!s.question) || s.kind === 'score';

/** Utmaningar i flera delar: Slutför gäller en del, Slutför alla resten av utmaningen. Etiketten för en del per stegtyp. */
const PARTS: Record<string, string> = { spells: 'situation', map: 'del', guess: 'omgång', find: 'fynd', explore: 'plats', toss: 'kast', bins: 'sak', melody: 'låt', stations: 'moment', sorting: 'fråga' };

/** Den diskreta testpanelen under steget, avskild från spelets egna knappar. */
export function TestPanel({ step, calendarId, blockId, slot, busy, interactive, onReset, onJump }: PanelProps) {
  const [working, setWorking] = useState(false);
  const [note, setNote] = useState<{ ok: boolean; text: string } | null>(null);
  /** Slutför quiz: popupen som frågar hur många rätt quizet ska sluta med. */
  const [quizRange, setQuizRange] = useState<QuizRange | null>(null);
  const [quizRight, setQuizRight] = useState(0);
  const url = `/api/calendars/${calendarId}/blocks/${blockId}/adventure/test`;
  const fillable = step.kind !== 'score';
  const quiz = step.kind === 'quiz';

  async function askQuiz() {
    setWorking(true);
    setNote(null);
    try {
      const r = await post<{ quiz?: QuizRange }>(url, { stepId: step.id, op: 'solution' });
      if (!r.quiz) throw new Error('Quizet hittades inte');
      setQuizRight(r.quiz.max);
      setQuizRange(r.quiz);
    } catch (e) {
      setNote({ ok: false, text: errorText(e) });
    } finally {
      setWorking(false);
    }
  }

  async function finishQuiz() {
    setWorking(true);
    try {
      const r = await post<{ adventure: AdventureView }>(url, { stepId: step.id, op: 'finishQuiz', correct: quizRight });
      setQuizRange(null);
      onJump(r.adventure);
    } catch (e) {
      setNote({ ok: false, text: errorText(e) });
      setQuizRange(null);
    } finally {
      setWorking(false);
    }
  }

  const part = PARTS[step.kind];

  async function run(op: 'fill' | 'submit' | 'all' | 'reset') {
    setWorking(true);
    setNote(null);
    try {
      if (op === 'reset') {
        const r = await post<{ adventure: AdventureView }>(url, { stepId: step.id, op: 'reset' });
        onReset(r.adventure);
        setNote({ ok: true, text: 'Nollställd' });
        return;
      }
      const handle = slot.current;
      if (!handle) {
        setNote({ ok: false, text: 'Utmaningen kan inte fyllas i just nu' });
        return;
      }
      const r = await post<{ solution: TestSolution | null }>(url, { stepId: step.id, op: 'solution' });
      if (!r.solution) {
        setNote({ ok: false, text: 'Ingen lösning att fylla i' });
        return;
      }
      if (op === 'fill') {
        handle.fill(r.solution);
        setNote({ ok: true, text: 'Ifyllt' });
      } else if (op === 'all' && handle.submitAll) {
        await handle.submitAll(r.solution);
      } else {
        setWorking(false);
        await handle.submit(r.solution);
      }
    } catch (e) {
      setNote({ ok: false, text: errorText(e) });
    } finally {
      setWorking(false);
    }
  }

  const off = working || busy;
  return (
    <aside className="test-tools" aria-label="Testverktyg">
      <span className="test-tools__label">Testverktyg</span>
      {fillable && (
        <>
          <button type="button" className="test-tools__btn" disabled={off || !interactive} title="Fyll i rätt lösning utan att skicka in den" onClick={() => void run('fill')}>
            Autofyll
          </button>
          <button type="button" className="test-tools__btn" disabled={off || !interactive} title={quiz ? 'Svara rätt på den här frågan på vanligt sätt' : 'Fyll i rätt lösning och skicka in den på vanligt sätt'} onClick={() => void run('submit')}>
            {quiz ? 'Slutför fråga' : part ? `Slutför ${part}` : 'Slutför'}
          </button>
          {part && (
            <button type="button" className="test-tools__btn" disabled={off || !interactive} title="Lös alla återstående delar; den sista skickas in på vanligt sätt" onClick={() => void run('all')}>
              Slutför alla
            </button>
          )}
        </>
      )}
      {quiz && (
        <button type="button" className="test-tools__btn" disabled={off} title="Besvara resten av quizet och gå till resultatet" onClick={() => void askQuiz()}>
          Slutför quiz
        </button>
      )}
      <button type="button" className="test-tools__btn" disabled={off} title="Återställ utmaningen så att den kan testas igen (bara dina framsteg)" onClick={() => void run('reset')}>
        Nollställ
      </button>
      {note && <span className={`test-tools__note ${note.ok ? '' : 'is-error'}`}>{note.text}</span>}
      {quizRange &&
        createPortal(
        <Modal title="Slutför quiz" onClose={() => setQuizRange(null)}>
          <div className="test-quiz">
            <p>Hur många rätt av {quizRange.total} ska quizet sluta med?</p>
            {quizRange.min > 0 || quizRange.max < quizRange.total ? (
              <p className="muted small">
                Besvarade frågor behålls: {quizRange.min} rätt hittills och {quizRange.max - quizRange.min} obesvarade frågor kvar.
              </p>
            ) : null}
            <div className="test-quiz__counts" role="radiogroup" aria-label="Antal rätt">
              {Array.from({ length: quizRange.max - quizRange.min + 1 }, (_, i) => quizRange.min + i).map((n) => (
                <button key={n} type="button" role="radio" aria-checked={quizRight === n} className={`test-quiz__count ${quizRight === n ? 'is-on' : ''}`} onClick={() => setQuizRight(n)}>
                  {n}
                </button>
              ))}
            </div>
            <div className="test-quiz__actions">
              <button type="button" className="btn btn--ghost" onClick={() => setQuizRange(null)}>
                Avbryt
              </button>
              <button type="button" className="btn btn--primary" disabled={working} onClick={() => void finishQuiz()}>
                Slutför quiz
              </button>
            </div>
          </div>
        </Modal>,
          document.body,
        )}
    </aside>
  );
}
