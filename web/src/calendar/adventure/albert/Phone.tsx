import { useEffect, useRef, useState } from 'react';
import type { PhoneLine, QuizQuestionView } from '../../../types';
import { SprakFigure } from '../greveholm/Art';
import { sound } from '../../sound';
import { albert, wait } from './albertAudio';

type Phase = 'ringing' | 'connecting' | 'talking' | 'done';

/**
 * Ring en vän: Sprak från gårdagens lucka svarar i telefon. Repliken, robotljuden och pauserna kommer från
 * servern; sista repliken är alltid rätt svar. Rösten är inspelade filer (talsyntes bara som reserv), undertexten syns alltid.
 */
export function Phone({ question, lines, onClose }: { question: QuizQuestionView; lines: PhoneLine[]; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [phase, setPhase] = useState<Phase>('ringing');
  const [shown, setShown] = useState(0);
  const [speaking, setSpeaking] = useState(false);
  const close = useRef(onClose);
  close.current = onClose;

  useEffect(() => {
    const d = dialog.current!;
    if (!d.open) d.showModal();
    const shield = (e: KeyboardEvent) => e.stopPropagation();
    window.addEventListener('keydown', shield, true);
    return () => {
      window.removeEventListener('keydown', shield, true);
      d.close();
    };
  }, []);

  useEffect(() => {
    let stopped = false;
    const pause = (ms: number) => (stopped ? Promise.resolve() : wait(ms));
    sound.duck(true);
    (async () => {
      for (let i = 0; i < 2 && !stopped; i++) {
        albert.effect('ring');
        await pause(1700);
      }
      if (stopped) return;
      setPhase('connecting');
      albert.effect('connect');
      await pause(1100);
      if (stopped) return;
      setPhase('talking');
      for (let i = 0; i < lines.length && !stopped; i++) {
        const line = lines[i];
        if (line.sound) {
          albert.effect(line.sound);
          await pause(line.sound === 'compute' ? 900 : 350);
        }
        if (stopped) return;
        setShown(i + 1);
        setSpeaking(true);
        // Undertexten visas när repliken börjar. Utan inspelning står den kvar minst så länge det tar att läsa den.
        const started = Date.now();
        const recorded = await albert.speak(line.text, 'sprak');
        if (!recorded) await pause(Math.max(0, 900 + line.text.length * 45 - (Date.now() - started)));
        setSpeaking(false);
        await pause(line.pause);
      }
      if (stopped) return;
      setPhase('done');
      albert.effect('hangup');
    })();
    return () => {
      stopped = true;
      albert.hush();
      sound.duck(false);
    };
  }, [lines]);

  const current = lines.slice(0, shown);
  return (
    <dialog
      ref={dialog}
      className={`ah-phone ah-phone--${phase}`}
      aria-label="Ring en vän: Sprak"
      onCancel={(e) => {
        e.preventDefault();
        close.current();
      }}
    >
      <div className="ah-phone__card">
        <p className="ah-phone__status" aria-live="polite">
          {phase === 'ringing' && 'Ringer Sprak i tornet på Greveholm...'}
          {phase === 'connecting' && 'Kopplar upp samtalet...'}
          {phase === 'talking' && 'Sprak i luren'}
          {phase === 'done' && 'Sprak har lagt på.'}
        </p>
        <div className={`ah-phone__sprak ${speaking ? 'is-speaking' : ''} ${phase === 'ringing' ? 'is-waiting' : ''}`} aria-hidden="true">
          {phase === 'ringing' ? <span className="ah-phone__ring">☎️</span> : <SprakFigure />}
          <span className="ah-phone__lamps">
            <i />
            <i />
            <i />
          </span>
        </div>
        <p className="ah-phone__question">{question.question}</p>
        <ol className="ah-phone__lines" aria-live="polite">
          {current.map((l, i) => (
            <li key={i} className={i === lines.length - 1 ? 'is-final' : ''}>
              <strong>Sprak:</strong> {l.text}
            </li>
          ))}
        </ol>
        <button type="button" className="btn btn--primary" onClick={() => close.current()}>
          {phase === 'done' ? 'Tack, Sprak!' : 'Lägg på'}
        </button>
      </div>
    </dialog>
  );
}
