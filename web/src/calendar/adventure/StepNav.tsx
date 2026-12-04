import type { ReactNode } from 'react';
import { StepTitle } from './StepTitle';

/**
 * Gemensam navigeringsrad för ett steg (återanvändbar): Tillbaka till vänster, stegets rubrik centrerad oberoende av
 * knapparna och Fortsätt till höger. Knapparna är lika stora och följer designsystemets sekundära och primära
 * knapptyp. På smala skärmar hamnar knapparna på en egen rad under rubriken. status läses bara upp för skärmläsare.
 */
export function StepNav({ title, onBack, onNext, backLabel = '‹ Tillbaka', nextLabel = 'Fortsätt ›', status }: { title?: string | null; onBack: () => void; onNext: () => void; backLabel?: ReactNode; nextLabel?: ReactNode; status?: string }) {
  return (
    <div className="step-nav">
      {status && (
        <span className="step-nav__status" role="status">
          {status}
        </span>
      )}
      <button type="button" className="btn btn--ghost step-nav__back" onClick={onBack}>
        {backLabel}
      </button>
      <div className="step-nav__title">
        <StepTitle text={title} />
      </div>
      <button type="button" className="btn btn--primary step-nav__next" onClick={onNext}>
        {nextLabel}
      </button>
    </div>
  );
}
