import { useState } from 'react';
import { StepTitle } from '../StepTitle';
import type { AdventureStepView } from '../../../types';
import { Paragraphs } from '../../Paragraphs';
import type { Act } from '../Hints';
import { ActionRow, ChoiceGrid, Message } from '../quiz/QuizParts';
import { variantOf } from '../variants';
import { testMark, useTestHandle } from '../testing/TestTools';
import './ticket.css';

interface Props {
  step: AdventureStepView;
  busy: boolean;
  last: boolean;
  act: Act;
  onNext: () => void;
}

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
  // Testverktyg: lösningen är { choice: index }. Autofyll markerar valet, Slutför väljer det som ett klick.
  const [testPick, setTestPick] = useState<number | null>(null);
  useTestHandle({
    fill: (s) => setTestPick(typeof s.choice === 'number' ? s.choice : null),
    submit: (s) => (typeof s.choice === 'number' ? act({ type: 'answer', stepId: step.id, answer: String(s.choice) }) : undefined),
  });
  return (
    <>
      <StepTitle text={step.title} />
      <Paragraphs text={step.text} />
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
    </>
  );
}
