import { useEffect, useMemo, useState } from 'react';
import { useTestHandle } from '../testing/TestTools';
import type { AdventureStepView } from '../../../types';
import { Paragraphs } from '../../Paragraphs';
import { DigitFound } from '../greveholm/Ghosts';
import { castle } from '../greveholm/castleAudio';
import { ClueList, toggled } from '../ClueList';
import { Hints, type Act } from '../Hints';
import { SymbolFound } from '../symbols/Symbols';

interface Props {
  step: AdventureStepView;
  busy: boolean;
  last: boolean;
  act: Act;
  onNext: () => void;
  /** Var markeringarna sparas i webbläsaren, så att de finns kvar om luckan stängs. */
  storageKey: string;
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
export function LogicGrid({ step, busy, last, act, onNext, storageKey }: Props) {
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

  function tap(a: number, b: number, x: number, y: number) {
    if (step.done) return;
    castle.effect('dial');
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

  return (
    <>
      {step.title && <h3>{step.title}</h3>}
      <Paragraphs text={step.text} />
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
          <div key={wrong} className={`logic-grids ${wrong ? 'adventure__shake' : ''}`}>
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
