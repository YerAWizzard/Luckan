import { StepTitle } from '../StepTitle';
import { useState, type CSSProperties } from 'react';
import type { AdventureStepView } from '../../../types';
import { Paragraphs } from '../../Paragraphs';
import { Hints, type Act } from '../Hints';
import { DigitFound } from '../greveholm/Ghosts';
import { SymbolFound } from '../symbols/Symbols';
import { useSaved } from '../progress/Saved';
import { useTestHandle } from '../testing/TestTools';
import { ActionRow } from '../quiz/QuizParts';
import { IngredientArt } from './Ingredients';
import { hogwarts } from './hogwartsAudio';

interface Props {
  step: AdventureStepView;
  busy: boolean;
  last: boolean;
  act: Act;
  onNext: () => void;
  storageKey: string;
}

const bubbles = Array.from({ length: 14 }, (_, i) => ({
  left: `${14 + ((i * 37) % 72)}%`,
  '--delay': `${-(i * 0.37)}s`,
  '--size': `${6 + (i % 4) * 4}px`,
}) as CSSProperties);

const fumes = Array.from({ length: 6 }, (_, i) => ({
  left: `${26 + ((i * 23) % 48)}%`,
  '--delay': `${-(i * 0.9)}s`,
  '--size': `${50 + (i % 3) * 26}px`,
}) as CSSProperties);

const motes = Array.from({ length: 12 }, (_, i) => ({
  left: `${18 + ((i * 41) % 64)}%`,
  '--delay': `${-(i * 0.55)}s`,
  '--drift': `${((i * 29) % 40) - 20}px`,
}) as CSSProperties);

const sparks = Array.from({ length: 18 }, (_, i) => ({
  '--a': `${(i * 360) / 18}deg`,
  '--d': `${70 + (i % 3) * 26}px`,
}) as CSSProperties);

/** Receptet: titel, underrubrik (efter " – "), punktlista och avslutande anteckning, ur luckans recepttext. */
function Recipe({ text }: { text: string }) {
  const lines = text.split('\n').map((l) => l.trim()).filter(Boolean);
  const first = lines[0] && !lines[0].startsWith('•') ? lines.shift()! : '';
  const [title, sub] = first.split(/\s+[–-]\s+/);
  const items = lines.filter((l) => l.startsWith('•')).map((l) => l.replace(/^•\s*/, ''));
  const notes = lines.filter((l) => !l.startsWith('•'));
  return (
    <section className="hw-recipe" aria-label="Receptet">
      <span className="hw-recipe__label">Receptet</span>
      {title && <h4 className="hw-recipe__title">{title.toLocaleLowerCase('sv').replace(/^./, (c) => c.toLocaleUpperCase('sv'))}</h4>}
      {sub && <p className="hw-recipe__sub">{sub}</p>}
      {items.length > 0 && (
        <ul className="hw-recipe__list">
          {items.map((it, i) => (
            <li key={i}>{it}</li>
          ))}
        </ul>
      )}
      {notes.map((n, i) => (
        <p key={i} className="hw-recipe__note">
          {n}
        </p>
      ))}
    </section>
  );
}

/**
 * Trolldrycken (återanvändbar): tryck på ingredienserna i den ordning receptet anger. Varje ingrediens faller ner i
 * kitteln, som skiftar färg, bubblar och ryker. Brygg för att pröva; varje försök visar hur många ingredienser som
 * låg på rätt plats. Kittelns innehåll sparas i webbläsaren och försöken på servern. Knapparna följer
 * designsystemet (ActionRow).
 */
export function Potion({ step, busy, last, act, onNext, storageKey }: Props) {
  const ingredients = step.ingredients ?? [];
  const size = step.size ?? 4;
  const byId = new Map(ingredients.map((i) => [i.id, i]));
  const [pot, setPot] = useSaved<string[]>(storageKey, []);
  const [wrong, setWrong] = useState(0);
  const [drop, setDrop] = useState<{ id: string; n: number } | null>(null);
  const solution = Array.isArray(step.solution) ? (step.solution as string[]) : null;
  const shown = step.done && solution ? solution : pot;
  const tries = step.tries ?? [];
  const lastColor = byId.get(shown[shown.length - 1] ?? '')?.color;
  const full = pot.length >= size;

  function add(id: string) {
    if (full || step.done) return;
    setPot([...pot, id]);
    setDrop({ id, n: (drop?.n ?? 0) + 1 });
    hogwarts.effect('sparkle', 0.35);
  }

  // Testverktygen: ingredienserna läggs i kitteln i rätt ordning (Autofyll) och bryggs som med knappen (Slutför).
  useTestHandle({
    fill: (s) => setPot(s.order as string[]),
    submit: async (s) => {
      setPot(s.order as string[]);
      await brew(s.order as string[]);
    },
  });

  async function brew(order: string[] = pot) {
    hogwarts.effect('wand');
    const ok = await act({ type: 'arrange', stepId: step.id, order });
    if (ok === false) {
      setWrong((w) => w + 1);
      setPot([]);
    } else if (ok) {
      hogwarts.effect('celesta');
      hogwarts.effect('sparkle', 0.8);
    }
  }

  return (
    <>
      <StepTitle text={step.title} />
      <Paragraphs text={step.text} />
      {/* Receptet till vänster och kitteln till höger på desktop; ingredienserna under, över hela bredden. */}
      <div className={`hw-brew ${step.recipe ? 'has-recipe' : ''}`}>
      {step.recipe && <Recipe text={step.recipe} />}

      <div
        key={`kittel-${wrong}`}
        className={`hw-cauldron ${step.done ? 'is-brewed' : ''} ${wrong && !step.done ? 'is-fizzle' : ''}`}
        style={{ '--brew': step.done ? '#f3d36b' : (lastColor ?? '#4d6b3c') } as CSSProperties}
      >
        <div className="hw-cauldron__air" aria-hidden="true">
          {fumes.map((f, i) => (
            <span key={`f${i}`} className="hw-fume" style={f} />
          ))}
          {motes.map((m, i) => (
            <span key={`m${i}`} className="hw-mist" style={m} />
          ))}
          {bubbles.map((b, i) => (
            <span key={`b${i}`} className="hw-bubble" style={b} />
          ))}
        </div>
        {drop && !step.done && (
          <span key={drop.n} className="hw-ingredient__drop" aria-hidden="true">
            <IngredientArt id={drop.id} icon={byId.get(drop.id)?.icon} />
          </span>
        )}
        {drop && !step.done && <span key={`splash-${drop.n}`} className="hw-cauldron__splash" aria-hidden="true" />}
        {step.done && sparks.map((s, i) => <span key={i} className="hw-hat__spark" style={s} aria-hidden="true" />)}
        <CauldronArt />
        <ol className="hw-cauldron__slots" aria-label="I kitteln">
          {Array.from({ length: size }, (_, i) => {
            const ing = byId.get(shown[i] ?? '');
            return (
              <li key={i} className={ing ? 'is-filled' : ''} style={ing ? ({ '--ing': ing.color } as CSSProperties) : undefined} title={ing?.name}>
                {ing ? <IngredientArt id={ing.id} icon={ing.icon} /> : i + 1}
              </li>
            );
          })}
        </ol>
      </div>
      </div>

      {step.done ? (
        <>
          <p className="feedback ok">Drycken glittrar som flytande guld. Perfekt bryggd! ✨</p>
          <DigitFound digit={step.digit} />
          <SymbolFound symbol={step.symbol} />
          {!last && (
            <ActionRow>
              <button className="btn btn--primary btn--big" onClick={onNext}>
                Fortsätt
              </button>
            </ActionRow>
          )}
        </>
      ) : (
        <>
          <div className="hw-shelf" role="group" aria-label="Ingredienser">
            {ingredients.map((ing) => (
              <button key={ing.id} type="button" className="hw-ingredient" style={{ '--ing': ing.color } as CSSProperties} disabled={full} onClick={() => add(ing.id)}>
                <IngredientArt id={ing.id} icon={ing.icon} className="hw-ingredient__art" />
                <span className="hw-ingredient__name">{ing.name}</span>
              </button>
            ))}
          </div>
          <ActionRow>
            <button type="button" className="btn btn--ghost" disabled={!pot.length} onClick={() => setPot(pot.slice(0, -1))}>
              ↶ Ångra
            </button>
            <button type="button" className="btn btn--ghost" disabled={!pot.length} onClick={() => setPot([])}>
              Töm kitteln
            </button>
            <button type="button" className="btn btn--primary" disabled={busy || !full} onClick={() => void brew()}>
              Brygg!
            </button>
          </ActionRow>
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
                          <IngredientArt key={j} id={o} icon={byId.get(o)?.icon ?? '?'} />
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

/** Järnkitteln på tre ben över en sprakande eld, med drycken i kittelns färg (--brew). Egen teckning. */
function CauldronArt() {
  return (
    <svg className="hw-cauldron__pot" viewBox="0 0 240 200" aria-hidden="true">
      <defs>
        <radialGradient id="hw-iron" cx=".35" cy=".3" r=".85">
          <stop offset="0" stopColor="#5a544e" />
          <stop offset=".45" stopColor="#2c2825" />
          <stop offset="1" stopColor="#0b0a09" />
        </radialGradient>
        <radialGradient id="hw-liquid" cx=".5" cy=".5" r=".6">
          <stop offset="0" stopColor="#fff" stopOpacity=".45" />
          <stop offset=".5" stopColor="#fff" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="hw-flame" cx=".5" cy=".85" r=".8">
          <stop offset="0" stopColor="#fff6c0" />
          <stop offset=".35" stopColor="#ffb52e" />
          <stop offset=".75" stopColor="#e2481a" />
          <stop offset="1" stopColor="#e2481a" stopOpacity="0" />
        </radialGradient>
      </defs>
      {/* eldens sken på golvet */}
      <ellipse cx="120" cy="190" rx="90" ry="10" fill="#ff9a3c" opacity=".25" className="hw-fire__glow" />
      {/* ved */}
      <path d="M70 188 L170 176 M74 176 L166 190" stroke="#3a2212" strokeWidth="9" strokeLinecap="round" />
      {/* lågor */}
      <g className="hw-fire">
        <path className="hw-flame hw-flame--1" d="M96 186 C88 170 98 160 100 146 C108 158 112 168 108 186 Z" fill="url(#hw-flame)" />
        <path className="hw-flame hw-flame--2" d="M112 188 C104 166 118 152 120 134 C130 152 136 168 128 188 Z" fill="url(#hw-flame)" />
        <path className="hw-flame hw-flame--3" d="M130 186 C126 170 136 160 140 148 C146 160 148 172 142 186 Z" fill="url(#hw-flame)" />
      </g>
      {/* ben */}
      <path d="M58 140 l-12 40 M182 140 l12 40 M120 160 v18" stroke="#0e0c0a" strokeWidth="7" strokeLinecap="round" />
      {/* öron och hank */}
      <path d="M26 58 C10 58 10 78 26 80 M214 58 C230 58 230 78 214 80" stroke="#1a1714" strokeWidth="6" fill="none" strokeLinecap="round" />
      {/* kitteln */}
      <path d="M24 52 C18 112 56 164 120 164 C184 164 222 112 216 52 Z" fill="url(#hw-iron)" stroke="#060505" strokeWidth="3" />
      <path d="M40 80 C46 120 72 146 104 154" stroke="#77706a" strokeWidth="5" fill="none" strokeLinecap="round" opacity=".45" />
      <path d="M28 70 C80 82 160 82 212 70" stroke="#060505" strokeWidth="2" fill="none" opacity=".6" />
      {/* kanten och drycken */}
      <ellipse cx="120" cy="52" rx="100" ry="20" fill="#16130f" stroke="#060505" strokeWidth="3" />
      <ellipse cx="120" cy="52" rx="100" ry="20" fill="none" stroke="#6c655e" strokeWidth="1.5" opacity=".6" transform="translate(0 -2)" />
      <ellipse className="hw-cauldron__liquid" cx="120" cy="54" rx="88" ry="14" />
      <ellipse className="hw-cauldron__swirl" cx="120" cy="54" rx="70" ry="9" fill="url(#hw-liquid)" />
    </svg>
  );
}
