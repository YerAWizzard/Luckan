import type { ReactNode } from 'react';
import type { AdventureAction, AdventureStepView } from '../../types';
import { ActionRow } from './quiz/QuizParts';

/** deferSound (valfri): svarsljudet spelas inte (t.ex. testverktygens Slutför alla, som löser tidigare delar tyst). */
export type Act = (a: AdventureAction, opts?: { deferSound?: boolean }) => Promise<boolean | null>;

/**
 * Ledtrådar som kan begäras en i taget (återanvändbar). Servern sparar hur många som visats, så de finns kvar när
 * man byter sida eller stänger luckan. extra: rubrik och numrering för extra ledtrådar utöver dem som visas direkt.
 * primary: stegets huvudknapp, som då hamnar i samma knapprad (ActionRow) som ledtrådsknappen.
 */
export function Hints({ step, busy, act, label, extra = false, primary }: { step: AdventureStepView; busy: boolean; act: Act; label?: string; extra?: boolean; primary?: ReactNode }) {
  const total = step.hintCount ?? 0;
  const shown = step.hints ?? [];
  const left = total - shown.length;
  if (!total) return primary ? <ActionRow>{primary}</ActionRow> : null;
  const hintButton = left > 0 && (
    <button type="button" className="btn btn--ghost" disabled={busy} onClick={() => void act({ type: 'hint', stepId: step.id })}>
      {label ?? 'Ge mig en ledtråd'} ({left} {extra ? (left === 1 ? 'extra ledtråd kvar' : 'extra ledtrådar kvar') : 'kvar'})
    </button>
  );
  return (
    <div className={`hints ${extra ? 'hints--extra' : ''}`}>
      {shown.map((h, i) => (
        <p key={i} className="hint">
          {extra ? <strong className="hint__label">💡 Extra ledtråd {i + 1} av {total}</strong> : '💡 '}
          {extra && <br />}
          {h}
        </p>
      ))}
      {primary ? (
        <ActionRow>
          {primary}
          {hintButton}
        </ActionRow>
      ) : (
        hintButton
      )}
      {left === 0 && extra && <p className="hints__none">Alla extra ledtrådar är visade.</p>}
    </div>
  );
}
