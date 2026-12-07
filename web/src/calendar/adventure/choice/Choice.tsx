import { StepTitle } from '../StepTitle';
import type { AdventureStepView } from '../../../types';
import { Paragraphs } from '../../Paragraphs';
import type { Act } from '../Hints';
import { ActionRow, ChoiceGrid, Message } from '../quiz/QuizParts';

interface Props {
  step: AdventureStepView;
  busy: boolean;
  last: boolean;
  act: Act;
  onNext: () => void;
}

/**
 * Val (generell modul, stegtypen choice): mottagaren väljer ett alternativ utan rätt eller fel, t.ex. ett datum.
 * Valet sparas på servern och kan ändras; svaret till det valda visas som ett meddelande. Alternativen har samma
 * utseende som quizets (ChoiceGrid med .ah-option), så temat styr färgerna. Se docs/MODULES.md.
 */
export function Choice({ step, busy, last, act, onNext }: Props) {
  const alternatives = step.alternatives ?? [];
  const chosen = step.chosen ?? null;
  const reply = chosen !== null ? alternatives[chosen]?.reply : '';
  return (
    <>
      <StepTitle text={step.title} />
      <Paragraphs text={step.text} />
      {step.question && <p className="ds-question">{step.question}</p>}
      <ChoiceGrid
        className="ah-options"
        label={step.question || 'Alternativ'}
        onPick={(i) => void act({ type: 'answer', stepId: step.id, answer: String(i) })}
        choices={alternatives.map((a, i) => ({
          index: i,
          className: `ah-option ${chosen === i ? 'is-locked' : chosen !== null ? 'is-dim' : ''}`,
          disabled: busy,
          pressed: chosen === i,
          content: <span className="ah-option__text">{a.label}</span>,
        }))}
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
