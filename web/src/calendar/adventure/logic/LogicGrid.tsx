import { useEffect, useMemo, useState, type CSSProperties, type ReactNode } from 'react';
import { useTestHandle } from '../testing/TestTools';
import type { AdventureStepView } from '../../../types';
import { Paragraphs } from '../../Paragraphs';
import { DigitFound } from '../greveholm/Ghosts';
import { castle } from '../greveholm/castleAudio';
import { ClueList, toggled } from '../ClueList';
import { Hints, type Act } from '../Hints';
import { SymbolFound } from '../symbols/Symbols';
import { ActionRow, Message } from '../quiz/QuizParts';
import { playEffect } from '../../sound';
import { StepSpeech } from '../StepSpeech';

interface Props {
  step: AdventureStepView;
  busy: boolean;
  last: boolean;
  act: Act;
  onNext: () => void;
  /** Var markeringarna sparas i webbläsaren, så att de finns kvar om luckan stängs. */
  storageKey: string;
  /**
   * Vyvarianten floorplan (variants.ts): samma pussel och facit, men lösningen byggs på en planritning där sakerna i
   * de andra kategorierna placeras i första kategorins rum. Rutnätet med ✓ och ✗ finns kvar som anteckningar.
   */
  floorplan?: boolean;
}

/** 1 = uteslutet (✗), 2 = stämmer (✓). Tom ruta saknas i tabellen. */
type Mark = 1 | 2;
type Marks = Record<string, Mark>;
const cell = (a: number, b: number, x: number, y: number) => `${a}:${b}:${x}:${y}`;

/** Alla par av kategorier: första mot de andra, sedan de andra mot varandra (sista först, som i ett klassiskt rutnät). */
function tablesOf(count: number) {
  const out: [number, number][] = [];
  for (let b = 1; b < count; b++) out.push([0, b]);
  for (let a = count - 1; a >= 1; a--) for (let b = 1; b < a; b++) out.push([a, b]);
  return out;
}

function load(key: string): { marks: Marks; used: number[] } {
  try {
    const v = JSON.parse(localStorage.getItem(key) ?? 'null');
    if (v && typeof v === 'object') return { marks: v.marks ?? {}, used: Array.isArray(v.used) ? v.used : [] };
  } catch {
    /* trasig eller avstängd lagring */
  }
  return { marks: {}, used: [] };
}

/**
 * Logikrutnät (återanvändbart): 2–4 kategorier med lika många saker. Tryck i en ruta för ✗, igen för ✓ och en tredje gång för tom.
 * Ett ✓ utesluter automatiskt resten av raden och kolumnen (ljusare ✗). Lösningen läses från ✓ mellan första kategorin
 * och de andra, eller väljs i listorna under. Servern avgör om den stämmer.
 */
export function LogicGrid({ step, busy, last, act, onNext, storageKey, floorplan = false }: Props) {
  const categories = useMemo(() => step.categories ?? [], [step.categories]);
  const n = categories[0]?.items.length ?? 0;
  const tables = useMemo(() => tablesOf(categories.length), [categories.length]);
  const [state, setState] = useState(() => load(storageKey));
  const [wrong, setWrong] = useState(0);
  const { marks, used } = state;

  useEffect(() => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(state));
    } catch {
      /* lagring kan vara avstängd */
    }
  }, [state, storageKey]);

  const at = (a: number, b: number, x: number, y: number): Mark | undefined => marks[cell(a, b, x, y)];
  /** Uteslutet av ett ✓ någon annanstans i samma rad eller kolumn. */
  const implied = (a: number, b: number, x: number, y: number) => {
    for (let k = 0; k < n; k++) {
      if (k !== y && at(a, b, x, k) === 2) return true;
      if (k !== x && at(a, b, k, y) === 2) return true;
    }
    return false;
  };

  /** Ljudet när man markerar: Greveholms klick i standardvyn, en penna på planritningen. */
  const tick = () => (floorplan ? playEffect('penna') : castle.effect('dial'));

  function tap(a: number, b: number, x: number, y: number) {
    if (step.done) return;
    tick();
    const key = cell(a, b, x, y);
    const next = { ...marks };
    const now = marks[key];
    if (!now) next[key] = 1;
    else if (now === 1) next[key] = 2;
    else delete next[key];
    setState({ ...state, marks: next });
  }

  /** Väljer i listan: sätter ✓ i rutnätet och tar bort andra ✓ på samma rad. */
  function choose(b: number, x: number, y: number | null) {
    const next = { ...marks };
    for (let k = 0; k < n; k++) if (next[cell(0, b, x, k)] === 2) delete next[cell(0, b, x, k)];
    if (y !== null) next[cell(0, b, x, y)] = 2;
    setState({ ...state, marks: next });
  }

  const toggleClue = (i: number) => setState({ ...state, used: toggled(used, i) });

  /** Det som står som ✓ för varje rad, eller null. */
  const chosen = (b: number, x: number) => {
    const ys = Array.from({ length: n }, (_, y) => y).filter((y) => at(0, b, x, y) === 2);
    return ys.length === 1 ? ys[0] : null;
  };
  const rows = Array.from({ length: n }, (_, x) => categories.slice(1).map((_, k) => chosen(k + 1, x)));
  const complete = rows.every((r) => r.every((y) => y !== null)) && categories.slice(1).every((_, k) => new Set(rows.map((r) => r[k])).size === n);

  async function check(answer = rows.map((r) => r.map((y, k) => categories[k + 1].items[y ?? 0]))) {
    if ((await act({ type: 'logic', stepId: step.id, rows: answer })) === false) setWrong((w) => w + 1);
  }
  /** Testverktygen: facit (en rad per sak i första kategorin) blir ✓ i rutnätet, som om man valt dem själv. */
  const fillRows = (solution: string[][]) => {
    const next: Marks = {};
    solution.forEach((row, x) =>
      row.forEach((item, k) => {
        const y = categories[k + 1]?.items.indexOf(item) ?? -1;
        if (y >= 0) next[cell(0, k + 1, x, y)] = 2;
      }),
    );
    setState({ ...state, marks: next });
  };
  useTestHandle({
    fill: (s) => fillRows(s.rows as string[][]),
    submit: async (s) => {
      fillRows(s.rows as string[][]);
      await check(s.rows as string[][]);
    },
  });

  const solution = Array.isArray(step.solution) ? (step.solution as string[][]) : null;

  const grids = (
    <div key={wrong} className={`logic-grids ${wrong && !floorplan ? 'adventure__shake' : ''}`}>
      {tables.map(([a, b]) => (
        <table key={`${a}-${b}`} className="logic-grid">
          <caption>
            {categories[a].name} × {categories[b].name}
          </caption>
          <thead>
            <tr>
              <td />
              {categories[b].items.map((it) => (
                <th key={it} scope="col">
                  <span>{it}</span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {categories[a].items.map((row, x) => (
              <tr key={row}>
                <th scope="row">{row}</th>
                {categories[b].items.map((col, y) => {
                  const m = at(a, b, x, y);
                  const auto = !m && implied(a, b, x, y);
                  const label = m === 2 ? 'stämmer' : m === 1 ? 'stämmer inte' : auto ? 'utesluten' : 'tom';
                  return (
                    <td key={col}>
                      <button
                        type="button"
                        className={`logic-cell ${m === 2 ? 'is-yes' : m === 1 ? 'is-no' : auto ? 'is-auto' : ''}`}
                        onClick={() => tap(a, b, x, y)}
                        aria-label={`${row} och ${col}: ${label}`}
                      >
                        {m === 2 ? '✓' : m === 1 || auto ? '✗' : ''}
                      </button>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      ))}
    </div>
  );

  if (floorplan)
    return (
      <FloorPlan
        step={step}
        busy={busy}
        last={last}
        act={act}
        onNext={onNext}
        categories={categories}
        rows={rows}
        complete={complete}
        solution={solution}
        wrong={wrong}
        used={used}
        hasMarks={!!Object.keys(marks).length}
        grids={grids}
        place={(b, x, y) => {
          tick();
          // En sak kan bara ligga på ett ställe: den flyttas från det rum där den låg.
          const next = { ...marks };
          for (let k = 0; k < n; k++) {
            if (y !== null && k !== x && next[cell(0, b, k, y)] === 2) delete next[cell(0, b, k, y)];
            if (next[cell(0, b, x, k)] === 2) delete next[cell(0, b, x, k)];
          }
          if (y !== null) next[cell(0, b, x, y)] = 2;
          setState({ ...state, marks: next });
        }}
        toggleClue={toggleClue}
        check={check}
        reset={() => setState({ marks: {}, used: [] })}
      />
    );

  return (
    <>
      {step.title && <h3>{step.title}</h3>}
      <StepSpeech step={step} text={step.text} revisit={!!step.done} quiet={!!step.done}>
        <Paragraphs text={step.text} />
      </StepSpeech>
      <ClueList clues={step.clues ?? []} used={used} onToggle={toggleClue} disabled={step.done} />
      {!step.done && <p className="logic-help">Tryck en gång för ✗ (stämmer inte), två gånger för ✓ (stämmer). Ett ✓ stryker resten av raden och kolumnen åt dig. Tryck på en ledtråd för att bocka av den.</p>}

      {solution ? (
        <table className="logic-answer is-solved">
          <thead>
            <tr>
              {categories.map((c) => (
                <th key={c.name}>{c.name}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {categories[0].items.map((item, x) => (
              <tr key={item}>
                <th>{item}</th>
                {solution[x].map((v, k) => (
                  <td key={k}>{v}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <>
          {grids}
          <table className="logic-answer">
            <caption>Din lösning</caption>
            <thead>
              <tr>
                {categories.map((c) => (
                  <th key={c.name}>{c.name}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {categories[0].items.map((item, x) => (
                <tr key={item}>
                  <th>{item}</th>
                  {categories.slice(1).map((c, k) => (
                    <td key={c.name}>
                      <select value={rows[x][k] ?? ''} onChange={(e) => choose(k + 1, x, e.target.value === '' ? null : Number(e.target.value))} aria-label={`${c.name} för ${item}`}>
                        <option value="">?</option>
                        {c.items.map((it, y) => (
                          <option key={it} value={y}>
                            {it}
                          </option>
                        ))}
                      </select>
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </>
      )}

      {step.done ? (
        <>
          <p className="feedback ok">Alldeles riktigt! 🎉</p>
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
          <div className="ds-actions logic-actions">
            <button className="btn btn--primary btn--big" disabled={busy || !complete} onClick={() => void check()}>
              Pröva lösningen
            </button>
            <button type="button" className="btn btn--ghost" disabled={!Object.keys(marks).length} onClick={() => confirm('Tömma rutnätet och börja om?') && setState({ marks: {}, used: [] })}>
              Börja om
            </button>
          </div>
          {!complete && <p className={`logic-help ${Object.keys(marks).length ? '' : 'logic-help--start'}`}>{Object.keys(marks).length ? 'Fyll i en sak per ruta i din lösning, varje sak bara en gång.' : 'Börja med en ledtråd som säger säkert vad som inte stämmer.'}</p>}
          {wrong > 0 && (
            <p key={`fel-${wrong}`} className="feedback no" role="status">
              Något stämmer inte riktigt. Läs ledtrådarna en gång till!
            </p>
          )}
          <Hints step={step} busy={busy} act={act} label="Jag behöver en ledtråd" extra />
        </>
      )}
    </>
  );
}

type Category = { name: string; items: string[] };

/**
 * Planritningen (vyvarianten floorplan): ett rum per sak i första kategorin. Välj en sak i förrådet under ritningen
 * och tryck på ett rum för att placera den där; tryck på en placerad sak för att ta bort den. Samma tillstånd och
 * samma svar till servern som rutnätet (✓ mellan första kategorin och de andra).
 */
function FloorPlan({ step, busy, last, act, onNext, categories, rows, complete, solution, wrong, used, hasMarks, grids, place, toggleClue, check, reset }: {
  step: AdventureStepView;
  busy: boolean;
  last: boolean;
  act: Act;
  onNext: () => void;
  categories: Category[];
  rows: (number | null)[][];
  complete: boolean;
  solution: string[][] | null;
  wrong: number;
  used: number[];
  hasMarks: boolean;
  grids: ReactNode;
  place: (b: number, x: number, y: number | null) => void;
  toggleClue: (i: number) => void;
  check: () => Promise<void>;
  reset: () => void;
}) {
  /** Vald sak i förrådet: kategori (1 …) och sak. */
  const [held, setHeld] = useState<{ b: number; y: number } | null>(null);
  /** Senast placerade plats, för den lilla studsen. */
  const [dropped, setDropped] = useState('');
  const rooms = categories[0]?.items ?? [];
  const placedAt = (b: number, y: number) => rows.findIndex((r) => r[b - 1] === y);

  const drop = (b: number, x: number) => {
    if (step.done) return;
    if (held && held.b === b) {
      place(b, x, held.y);
      setDropped(`${b}:${x}:${held.y}`);
      setHeld(null);
    } else if (!held && rows[x][b - 1] !== null) place(b, x, null);
  };

  return (
    <div className="lg-floorplan">
      {step.title && <h3>{step.title}</h3>}
      <Paragraphs text={step.text} />
      {!!step.clues?.length && (
        <ol className="logic-clues lg-notes-list">
          {step.clues.map((c, i) => (
            <li key={i}>
              <button type="button" className={used.includes(i) ? 'is-used' : ''} aria-pressed={used.includes(i)} onClick={() => toggleClue(i)} disabled={step.done}>
                {c}
              </button>
            </li>
          ))}
        </ol>
      )}

      <div key={wrong} className={`lg-plan ${wrong ? 'is-wrong' : ''} ${step.done ? 'is-solved' : ''}`} style={{ '--lg-rooms': rooms.length } as CSSProperties} role="group" aria-label="Planritning">
        {rooms.map((room, x) => (
          <section key={room} className={`lg-room lg-room--${x}`} aria-label={room}>
            <p className="lg-room__name">{room}</p>
            {categories.slice(1).map((c, k) => {
              const b = k + 1;
              const y = solution ? c.items.indexOf(solution[x][k]) : rows[x][k];
              const value = y !== null && y >= 0 ? c.items[y] : null;
              const ready = !!held && held.b === b;
              return (
                <button
                  key={c.name}
                  type="button"
                  className={`lg-slot ${value ? 'is-filled' : ''} ${ready ? 'is-ready' : ''} ${dropped === `${b}:${x}:${y}` ? 'is-dropped' : ''}`}
                  onClick={() => drop(b, x)}
                  disabled={!!step.done || busy}
                  aria-label={`${room}, ${c.name}: ${value ?? 'tom'}${ready ? `. Placera ${c.items[held!.y]} här` : value ? '. Tryck för att ta bort' : ''}`}
                >
                  <span className="lg-slot__label">{c.name}</span>
                  <span className="lg-slot__value">{value ?? '?'}</span>
                </button>
              );
            })}
          </section>
        ))}
      </div>

      {!step.done && (
        <div className="lg-tray" aria-label="Att placera">
          {categories.slice(1).map((c, k) => (
            <div key={c.name} className="lg-tray__row" role="group" aria-label={c.name}>
              <span className="lg-tray__label">{c.name}</span>
              <div className="lg-tray__items">
                {c.items.map((it, y) => {
                  const on = held?.b === k + 1 && held.y === y;
                  return (
                    <button key={it} type="button" className={`lg-chip ${on ? 'is-held' : ''} ${placedAt(k + 1, y) >= 0 ? 'is-placed' : ''}`} aria-pressed={on} onClick={() => setHeld(on ? null : { b: k + 1, y })}>
                      {it}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
          <p className="logic-help">{held ? `Tryck på ett rum för att placera ${categories[held.b].items[held.y]}.` : 'Välj något ovan och tryck sedan på ett rum. Tryck på något som redan ligger i ett rum för att ta bort det.'}</p>
        </div>
      )}

      {step.done ? (
        <>
          <Message tone="ok">Alla fällor står på rätt plats!</Message>
          <DigitFound digit={step.digit} />
          <SymbolFound symbol={step.symbol} />
          {!last && (
            <ActionRow>
              <button className="btn btn--primary btn--big" onClick={onNext}>
                {step.button || 'Fortsätt'}
              </button>
            </ActionRow>
          )}
        </>
      ) : (
        <>
          {wrong > 0 && (
            <Message key={`fel-${wrong}`} tone="error">
              Något står på fel plats. Läs anteckningarna en gång till!
            </Message>
          )}
          <ActionRow className="logic-actions">
            <button className="btn btn--primary btn--big" disabled={busy || !complete} onClick={() => void check()}>
              Pröva planen
            </button>
            <button type="button" className="btn btn--ghost btn--big" disabled={!hasMarks} onClick={() => confirm('Rensa planritningen och anteckningarna och börja om?') && reset()}>
              Börja om
            </button>
          </ActionRow>
          <details className="lg-notes">
            <summary>Anteckningsrutnät med ✓ och ✗</summary>
            <p className="logic-help">Tryck en gång för ✗, två gånger för ✓. Ett ✓ mellan {categories[0]?.name.toLowerCase()} och något annat placerar det också på ritningen.</p>
            {grids}
          </details>
          <Hints step={step} busy={busy} act={act} label="Jag behöver en ledtråd" extra />
        </>
      )}
    </div>
  );
}
