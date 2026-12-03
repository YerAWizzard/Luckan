import { useState, type CSSProperties } from 'react';
import type { AdventureStepView } from '../../../types';
import { Paragraphs } from '../../Paragraphs';
import { Hints, type Act } from '../Hints';
import { DigitFound } from '../greveholm/Ghosts';
import { SymbolFound } from '../symbols/Symbols';
import { useSaved } from '../progress/Saved';

interface Props {
  step: AdventureStepView;
  busy: boolean;
  last: boolean;
  act: Act;
  onNext: () => void;
  storageKey: string;
}

const bubbles = Array.from({ length: 10 }, (_, i) => ({
  left: `${18 + ((i * 37) % 64)}%`,
  '--delay': `${-(i * 0.45)}s`,
  '--size': `${6 + (i % 4) * 3}px`,
}) as CSSProperties);

const sparks = Array.from({ length: 16 }, (_, i) => ({
  '--a': `${(i * 360) / 16}deg`,
  '--d': `${60 + (i % 3) * 22}px`,
}) as CSSProperties);

/**
 * Trolldrycken (återanvändbar): tryck på ingredienserna i den ordning receptet anger. Kitteln skiftar färg efter
 * det som ligger i den. Brygg för att pröva; varje försök visar hur många ingredienser som låg på rätt plats.
 * Kittelns innehåll sparas i webbläsaren och försöken på servern.
 */
export function Potion({ step, busy, last, act, onNext, storageKey }: Props) {
  const ingredients = step.ingredients ?? [];
  const size = step.size ?? 4;
  const byId = new Map(ingredients.map((i) => [i.id, i]));
  const [pot, setPot] = useSaved<string[]>(storageKey, []);
  const [wrong, setWrong] = useState(0);
  const [splash, setSplash] = useState(0);
  const solution = Array.isArray(step.solution) ? (step.solution as string[]) : null;
  const shown = step.done && solution ? solution : pot;
  const tries = step.tries ?? [];
  const lastColor = byId.get(shown[shown.length - 1] ?? '')?.color;
  const full = pot.length >= size;

  function add(id: string) {
    if (full || step.done) return;
    setPot([...pot, id]);
    setSplash((n) => n + 1);
  }

  async function brew() {
    const ok = await act({ type: 'arrange', stepId: step.id, order: pot });
    if (ok === false) {
      setWrong((w) => w + 1);
      setPot([]);
    }
  }

  return (
    <>
      {step.title && <h3>{step.title}</h3>}
      <Paragraphs text={step.text} />
      {step.recipe && (
        <div className="hw-recipe">
          <span className="hw-recipe__head">📜 Receptet</span>
          <Paragraphs text={step.recipe} />
        </div>
      )}

      <div
        key={`kittel-${wrong}`}
        className={`hw-cauldron ${step.done ? 'is-brewed' : ''} ${wrong && !step.done ? 'is-fizzle' : ''}`}
        style={{ '--brew': step.done ? '#f3d36b' : (lastColor ?? '#4d6b3c') } as CSSProperties}
      >
        <div className="hw-cauldron__fumes" aria-hidden="true">
          {bubbles.map((b, i) => (
            <span key={i} className="hw-bubble" style={b} />
          ))}
        </div>
        {splash > 0 && !step.done && <span key={splash} className="hw-cauldron__splash" aria-hidden="true" />}
        {step.done && sparks.map((s, i) => <span key={i} className="hw-hat__spark" style={s} aria-hidden="true" />)}
        <svg className="hw-cauldron__pot" viewBox="0 0 160 110" aria-hidden="true">
          <path d="M22 30 C22 82 46 104 80 104 C114 104 138 82 138 30 Z" fill="#26221f" stroke="#0e0c0a" strokeWidth="3" />
          <ellipse cx="80" cy="30" rx="62" ry="13" fill="#141210" stroke="#0e0c0a" strokeWidth="3" />
          <ellipse className="hw-cauldron__liquid" cx="80" cy="31" rx="55" ry="9" />
          <path d="M34 60 C40 84 58 96 78 98" stroke="#4a443e" strokeWidth="4" fill="none" strokeLinecap="round" opacity=".7" />
          <path d="M44 102 l-10 8 M116 102 l10 8" stroke="#0e0c0a" strokeWidth="6" strokeLinecap="round" />
        </svg>
        <ol className="hw-cauldron__slots" aria-label="I kitteln">
          {Array.from({ length: size }, (_, i) => {
            const ing = byId.get(shown[i] ?? '');
            return (
              <li key={i} className={ing ? 'is-filled' : ''} style={ing ? ({ '--ing': ing.color } as CSSProperties) : undefined} title={ing?.name}>
                {ing ? ing.icon : i + 1}
              </li>
            );
          })}
        </ol>
      </div>

      {step.done ? (
        <>
          <p className="feedback ok">Drycken glittrar som flytande guld. Perfekt bryggd! ✨</p>
          <DigitFound digit={step.digit} />
          <SymbolFound symbol={step.symbol} />
          {!last && (
            <button className="btn btn--primary btn--big" onClick={onNext}>
              Fortsätt
            </button>
          )}
        </>
      ) : (
        <>
          <div className="hw-shelf" role="group" aria-label="Ingredienser">
            {ingredients.map((ing) => (
              <button key={ing.id} type="button" className="hw-ingredient" style={{ '--ing': ing.color } as CSSProperties} disabled={full} onClick={() => add(ing.id)}>
                <span className="hw-ingredient__icon" aria-hidden="true">
                  {ing.icon || '🧪'}
                </span>
                <span>{ing.name}</span>
              </button>
            ))}
          </div>
          <div className="hw-actions">
            <button type="button" className="btn btn--ghost btn--small" disabled={!pot.length} onClick={() => setPot(pot.slice(0, -1))}>
              ↶ Ångra
            </button>
            <button type="button" className="btn btn--ghost btn--small" disabled={!pot.length} onClick={() => setPot([])}>
              Töm kitteln
            </button>
            <button type="button" className="btn btn--primary" disabled={busy || !full} onClick={() => void brew()}>
              🔥 Brygg!
            </button>
          </div>
          {wrong > 0 && (
            <p key={`fel-${wrong}`} className="feedback no" role="status">
              Pfff! Det pyser och luktar bränd sko. Fel ordning – kitteln är tömd, försök igen.
            </p>
          )}
          {tries.length > 0 && (
            <details className="hw-tries" open={tries.length < 4}>
              <summary>Dina försök ({tries.length})</summary>
              <ol>
                {tries
                  .slice()
                  .reverse()
                  .map((t, i) => (
                    <li key={i}>
                      <span className="hw-tries__order" aria-label={t.order.map((o) => byId.get(o)?.name ?? o).join(', ')}>
                        {t.order.map((o, j) => (
                          <span key={j}>{byId.get(o)?.icon ?? '?'}</span>
                        ))}
                      </span>
                      <span className="hw-tries__hits">
                        {t.hits} av {size} på rätt plats
                      </span>
                    </li>
                  ))}
              </ol>
            </details>
          )}
          <Hints step={step} busy={busy} act={act} />
        </>
      )}
    </>
  );
}
