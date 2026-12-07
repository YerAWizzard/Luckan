import { useEffect, useState, type Dispatch, type SetStateAction } from 'react';
import type { AdventureStepView } from '../../../types';
import { StepNav } from '../StepNav';

/**
 * Sparade framsteg i webbläsaren (återanvändbart för alla flerstegsluckor).
 * Servern minns vad som är klart, vilka symboler som hittats och vilka ledtrådar som använts. Här sparas det som
 * bara finns i webbläsaren: inskrivna svar, markeringar, val i listor och lägen på lås, så att man kan stänga luckan
 * eller gå tillbaka och fortsätta där man var.
 */
export function readSaved<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw === null ? fallback : (JSON.parse(raw) as T);
  } catch {
    return fallback;
  }
}

export function writeSaved(key: string, value: unknown) {
  try {
    if (value === undefined) localStorage.removeItem(key);
    else localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* lagring kan vara avstängd eller full */
  }
}

/** Som useState, men värdet finns kvar när luckan stängs och öppnas igen. Tom nyckel = vanligt useState, inget sparas. */
export function useSaved<T>(key: string, fallback: T): [T, Dispatch<SetStateAction<T>>] {
  const [value, setValue] = useState<T>(() => (key ? readSaved(key, fallback) : fallback));
  useEffect(() => {
    if (key) writeSaved(key, value);
  }, [key, value]);
  return [value, setValue];
}

/** Nyckel för ett stegs sparade läge, t.ex. savedKey('lock', …). */
export const savedKey = (what: string, calendarId: string, blockId: string | undefined, stepId: string) => `${what}:${calendarId}:${blockId ?? 'x'}:${stepId}`;

/** Utmaningar man kan spela igen när de är klarade. */
export const replayable = (s: AdventureStepView) => s.kind === 'rebus' || s.kind === 'puzzle' || s.kind === 'logic' || s.kind === 'chest' || s.kind === 'potion' || s.kind === 'spells' || s.kind === 'map' || (s.kind === 'video' && !!s.question);

/** Steget som om det vore olöst: för "Spela igen". Inget facit följer med. */
export function asUnsolved(s: AdventureStepView): AdventureStepView {
  return {
    ...s,
    done: false,
    solution: null,
    order: null,
    correct: null,
    digit: null,
    symbol: null,
    tries: s.tries ? [] : s.tries,
    found: s.found ? '' : s.found,
    rounds: s.rounds?.map((r) => ({ ...r, correct: null })),
    // Rebusens bilder: svar och bokstav döljs, så att alla delar ska lösas igen.
    parts: s.parts?.map((p) => ({ ...p, answer: null, letter: null })),
  };
}

export type RevisitMode = 'menu' | 'solution' | 'replay';

/** Valen när man kommer tillbaka till en klarad utmaning. */
export function RevisitMenu({ step, onContinue, onSolution, onReplay }: { step: AdventureStepView; onContinue: () => void; onSolution: () => void; onReplay: () => void }) {
  return (
    <div className="revisit">
      {step.title && <h3>{step.title}</h3>}
      <p className="revisit__done">✓ Den här utmaningen har du redan klarat.</p>
      <div className="ds-actions revisit__actions">
        <button type="button" className="btn btn--primary" onClick={onContinue}>
          Fortsätt
        </button>
        <button type="button" className="btn btn--ghost" onClick={onSolution}>
          Visa lösningen
        </button>
        <button type="button" className="btn btn--ghost" onClick={onReplay}>
          ↻ Spela igen
        </button>
      </div>
      <p className="revisit__note">Spela igen nollställer bara den här utmaningen. Det du redan klarat finns kvar.</p>
    </div>
  );
}

/** Raden överst när man tittar på lösningen eller spelar igen: den gemensamma navigeringsraden (StepNav). */
export function RevisitBar({ mode, praise, title, onMenu, onContinue }: { mode: RevisitMode; praise: boolean; title?: string | null; onMenu: () => void; onContinue: () => void }) {
  return <StepNav title={title} onBack={onMenu} onNext={onContinue} status={praise ? 'Rätt igen!' : mode === 'replay' ? 'Spela igen – det du klarat finns kvar' : 'Lösningen visas'} />;
}
