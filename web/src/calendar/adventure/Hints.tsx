import type { AdventureAction, AdventureStepView } from '../../types';

export type Act = (a: AdventureAction) => Promise<boolean | null>;

export function Hints({ step, busy, act }: { step: AdventureStepView; busy: boolean; act: Act }) {
  const left = (step.hintCount ?? 0) - (step.hints?.length ?? 0);
  if (!step.hintCount) return null;
  return (
    <div className="hints">
      {(step.hints ?? []).map((h, i) => (
        <p key={i} className="hint">
          💡 {h}
        </p>
      ))}
      {left > 0 && (
        <button type="button" className="btn btn--ghost" disabled={busy} onClick={() => void act({ type: 'hint', stepId: step.id })}>
          Ge mig en ledtråd ({left} kvar)
        </button>
      )}
    </div>
  );
}
