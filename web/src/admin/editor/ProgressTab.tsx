import { useMemo, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react';
import { errorText, post } from '../../api';
import type { AdminCalendar } from '../../types';
import { formatDateTime, useLoad } from '../common';

interface Progress {
  today: string;
  /** Luckor med äventyr. Övriga luckor räknas som slutförda när de är öppnade. */
  adventureDoors?: string[];
  recipients: {
    id: string;
    displayName: string;
    active: boolean;
    openings: { doorId: string; firstOpenedAt: string; openCount: number }[];
    unlocks: string[];
    redemptions: { blockId: string; doorId: string; redeemedAt: string }[];
    /** Har Testverktyg i kalendern, och luckor där verktygen har använts (framstegen där är ett test). */
    testTools?: boolean;
    testedDoors?: string[];
    /** Luckor där äventyret är slutfört (belöningssteget nått). */
    completedDoors?: string[];
    /** Luckor med sparade äventyrsframsteg. Finns kvar efter Markera som ej öppnad; Ej öppnad + börja om tar bort dem. */
    startedDoors?: string[];
    /** Administratör: ser kalendern utan tilldelning och kan öppna alla luckor oavsett datum. */
    admin?: boolean;
  }[];
}

type Action = 'unlock' | 'lock' | 'open' | 'complete' | 'unopen';

/**
 * Läget för en ruta: oöppnad (låst, upplåst i förväg eller öppningsbar) eller öppnad, och då slutförd, pågående
 * (luckans datum är i dag eller senare) eller öppnad och ej slutförd (datumet har passerat: varning).
 */
type Phase = 'locked' | 'unlocked' | 'openable' | 'completed' | 'started' | 'unfinished';
/** Sparade framsteg i en oöppnad lucka: påbörjat eller slutfört äventyr. */
type Kept = 'started' | 'completed' | null;
const KEPT_TEXT = {
  started: 'Ej öppnad, men framstegen är sparade: öppnas luckan fortsätter mottagaren där hen var',
  completed: 'Ej öppnad, men äventyret är slutfört och sparat: öppnas luckan visas sista sidan',
};
const PHASE_TEXT: Record<Phase, string> = {
  locked: 'Låst',
  unlocked: 'Upplåst i förväg',
  openable: 'Kan öppnas, inte öppnad',
  completed: 'Slutförd',
  started: 'Öppnad, pågår',
  unfinished: 'Öppnad och ej slutförd',
};

const key = (userId: string, doorId: string) => `${userId}:${doorId}`;
const doorName = (label: string) => (/^\d+$/.test(label) ? `Lucka ${label}` : label);

export function ProgressTab({ data }: { data: AdminCalendar }) {
  const url = `/api/admin/calendars/${data.calendar.id}/progress`;
  const { data: progress, error, reload } = useLoad<Progress>(url);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);
  /** Dragmarkering: rutan man började på (rad, kolumn), om rutorna läggs till eller tas bort, och markeringen före. */
  const drag = useRef<{ r: number; c: number; add: boolean; base: Set<string> } | null>(null);
  /** Senast klickade ruta, för Skift+klick (rektangel från den). */
  const anchor = useRef<{ r: number; c: number } | null>(null);
  const doors = data.doors;

  const status = useMemo(() => {
    const m = new Map<string, { opened?: { firstOpenedAt: string; openCount: number }; unlocked: boolean; future: boolean; phase: Phase; kept: Kept }>();
    const today = progress?.today ?? '';
    const adventures = new Set(progress?.adventureDoors ?? []);
    for (const r of progress?.recipients ?? []) {
      const opened = new Map(r.openings.map((o) => [o.doorId, o]));
      const unlocks = new Set(r.unlocks);
      const completed = new Set(r.completedDoors ?? []);
      const started = new Set(r.startedDoors ?? []);
      for (const d of doors) {
        // Administratörer har ingen datumspärr: framtida luckor är öppningsbara för dem.
        const future = !r.admin && d.openDate > today;
        const unlocked = future && unlocks.has(d.id);
        const o = opened.get(d.id);
        const phase: Phase =
          future && !unlocked
            ? 'locked'
            : !o
              ? unlocked
                ? 'unlocked'
                : 'openable'
              : !adventures.has(d.id) || completed.has(d.id)
                ? 'completed'
                : d.openDate >= today
                  ? 'started'
                  : 'unfinished';
        // Oöppnad (inte låst) men med sparade framsteg: öppnas den fortsätter mottagaren där hen var.
        const kept: Kept = o || phase === 'locked' || !started.has(d.id) ? null : completed.has(d.id) ? 'completed' : 'started';
        m.set(key(r.id, d.id), { opened: o, unlocked, future, phase, kept });
      }
    }
    return m;
  }, [progress, doors]);

  if (error) return <p className="form-error">{error}</p>;
  if (!progress) return <div className="spinner" />;
  if (!progress.recipients.length) return <p className="muted">Kalendern har inga mottagare ännu.</p>;
  const recipients = progress.recipients;

  function toggle(keys: string[]) {
    setMessage(null);
    setSelected((prev) => {
      const next = new Set(prev);
      const allOn = keys.every((k) => next.has(k));
      for (const k of keys) {
        if (allOn) next.delete(k);
        else next.add(k);
      }
      return next;
    });
  }
  const select = (keys: string[]) => {
    setMessage(null);
    setSelected(new Set(keys));
  };
  const rowKeys = (userId: string) => doors.map((d) => key(userId, d.id));
  const colKeys = (doorId: string) => recipients.map((r) => key(r.id, doorId));
  /** Rutorna i rektangeln mellan två rutor (rad- och kolumnindex). */
  const rectKeys = (a: { r: number; c: number }, b: { r: number; c: number }) =>
    recipients
      .slice(Math.min(a.r, b.r), Math.max(a.r, b.r) + 1)
      .flatMap((r) => doors.slice(Math.min(a.c, b.c), Math.max(a.c, b.c) + 1).map((d) => key(r.id, d.id)));
  const withRect = (base: Set<string>, keys: string[], add: boolean) => {
    const next = new Set(base);
    for (const k of keys) {
      if (add) next.add(k);
      else next.delete(k);
    }
    return next;
  };

  /**
   * Klick markerar eller avmarkerar en ruta. Med musen går det att dra över flera rutor: allt i rektangeln från
   * startrutan får startrutans nya läge. Skift+klick markerar rektangeln från den senast klickade rutan.
   */
  function cellDown(e: ReactPointerEvent, r: number, c: number) {
    if (e.button !== 0 || busy) return;
    e.preventDefault(); // ingen textmarkering medan man drar
    setMessage(null);
    const k = key(recipients[r].id, doors[c].id);
    if (e.shiftKey && anchor.current) {
      setSelected((prev) => withRect(prev, rectKeys(anchor.current!, { r, c }), true));
      return;
    }
    const add = !selected.has(k);
    anchor.current = { r, c };
    setSelected(withRect(selected, [k], add));
    if (e.pointerType !== 'mouse') return; // pek: bara klick, så att tabellen fortfarande kan rullas
    drag.current = { r, c, add, base: selected };
    window.addEventListener('pointerup', () => (drag.current = null), { once: true });
  }
  function cellMove(e: ReactPointerEvent) {
    const d = drag.current;
    if (!d) return;
    const el = (document.elementFromPoint(e.clientX, e.clientY) as HTMLElement | null)?.closest<HTMLElement>('[data-cell]');
    if (!el) return;
    const [r, c] = el.dataset.cell!.split(',').map(Number);
    setSelected(withRect(d.base, rectKeys(d, { r, c }), d.add));
  }
  const allKeys = recipients.flatMap((r) => rowKeys(r.id));
  const futureKeys = allKeys.filter((k) => status.get(k)?.future);

  async function apply(action: Action, reset = false) {
    // Markeringen behöver inte vara rektangulär: ett anrop per mottagare med just dennes luckor.
    const byUser = new Map<string, string[]>();
    for (const k of selected) {
      const [userId, doorId] = k.split(':');
      byUser.set(userId, [...(byUser.get(userId) ?? []), doorId]);
    }
    setBusy(true);
    setMessage(null);
    try {
      for (const [userId, doorIds] of byUser) await post(url, { action, userIds: [userId], doorIds, reset });
      await reload();
      setSelected(new Set());
      setMessage({ ok: true, text: `Klart – ${selected.size} ${selected.size === 1 ? 'ruta' : 'rutor'} ändrade.` });
    } catch (e) {
      await reload();
      setMessage({ ok: false, text: errorText(e) });
    } finally {
      setBusy(false);
    }
  }

  const slutforda = (userId: string) => doors.filter((d) => status.get(key(userId, d.id))?.phase === 'completed').length;
  const selectedPeople = new Set([...selected].map((k) => k.split(':')[0])).size;
  const none = selected.size === 0 || busy;

  return (
    <div className="panel">
      <div className="progress__toolbar" role="toolbar" aria-label="Ändra markerade rutor">
        <div className="progress__select">
          <span className="muted small">Markera:</span>
          <button className="btn btn--small btn--ghost" disabled={busy} onClick={() => select(allKeys)}>
            Alla
          </button>
          <button className="btn btn--small btn--ghost" disabled={busy} onClick={() => select(futureKeys)}>
            Alla framtida
          </button>
          <button className="btn btn--small btn--ghost" disabled={busy || !selected.size} onClick={() => select([])}>
            Ingen
          </button>
          {/* Resultatet visas på samma rad som antalet, så att tabellen inte flyttar sig mellan klicken. */}
          <span className={`progress__count ${message ? (message.ok ? 'progress__ok' : 'form-error') : ''}`} aria-live="polite">
            {message
              ? message.text
              : selected.size
                ? `${selected.size} ${selected.size === 1 ? 'ruta' : 'rutor'} markerade (${selectedPeople} mottagare)`
                : 'Inga rutor markerade'}
          </span>
        </div>
        <div className="progress__actions">
          <button className="btn btn--small btn--primary" disabled={none} title="Framtida luckor kan öppnas direkt. Luckor vars datum passerat är redan öppningsbara." onClick={() => apply('unlock')}>
            🔓 Lås upp
          </button>
          <button className="btn btn--small" disabled={none} title="Tar bort förtida upplåsning. Framtida luckor låses till sitt datum och markeras som ej öppnade." onClick={() => apply('lock')}>
            🔒 Lås
          </button>
          <button
            className="btn btn--small"
            disabled={none}
            title="Markerar som öppnad och för äventyret fram till belöningen, så att mottagaren ser den. Befintliga framsteg behålls; ingen inlösen registreras. Framtida luckor låses också upp."
            onClick={() => apply('complete')}
          >
            🎁 Öppna och slutför
          </button>
          <button className="btn btn--small" disabled={none} title="Markerar som öppnad utan att slutföra äventyret. Framtida luckor låses då också upp." onClick={() => apply('open')}>
            ✓ Bara öppna
          </button>
          <button className="btn btn--small" disabled={none} title="Använda presentkort och äventyrsframsteg behålls." onClick={() => apply('unopen')}>
            Markera som ej öppnad
          </button>
          <button className="btn btn--small btn--ghost" disabled={none} title="Tar även bort framsteg i äventyret och markeringen Använt" onClick={() => apply('unopen', true)}>
            Ej öppnad + börja om
          </button>
        </div>
      </div>

      <div className="table-wrap">
        <table className="progress" onPointerMove={cellMove}>
          <thead>
            <tr>
              <th>Mottagare</th>
              <th>Öppnade</th>
              {doors.map((d) => {
                const keys = colKeys(d.id);
                const on = keys.every((k) => selected.has(k));
                return (
                  <th key={d.id} className={`progress__door ${d.openDate === progress.today ? 'is-today' : ''}`}>
                    <button
                      type="button"
                      className={`progress__head ${on ? 'is-selected' : ''}`}
                      title={`${doorName(d.label)} (${d.openDate}) – markera för alla mottagare`}
                      aria-pressed={on}
                      onClick={() => toggle(keys)}
                    >
                      {d.label.length > 3 ? '★' : d.label}
                    </button>
                  </th>
                );
              })}
              <th>Använda presentkort/kuponger</th>
            </tr>
          </thead>
          <tbody>
            {recipients.map((r, ri) => {
              const keys = rowKeys(r.id);
              const rowOn = keys.every((k) => selected.has(k));
              return (
                <tr
                  key={r.id}
                  className={`${r.active ? '' : 'is-inactive'} ${r.admin ? 'is-admin' : ''}`}
                  title={r.admin ? 'Administratör: ser kalendern utan tilldelning och kan öppna alla luckor oavsett datum' : undefined}
                >
                  <th scope="row">
                    <button type="button" className={`progress__head ${rowOn ? 'is-selected' : ''}`} title="Markera alla luckor för mottagaren" aria-pressed={rowOn} onClick={() => toggle(keys)}>
                      {r.displayName}
                    </button>
                    {r.testTools && !r.admin && (
                      <small className="progress__test" title="Har Testverktyg (Autofyll, Slutför, Nollställ) i den här kalendern">
                        testare
                      </small>
                    )}
                  </th>
                  <td title={`${r.openings.length} öppnade, ${slutforda(r.id)} slutförda av ${doors.length} luckor`}>
                    {r.openings.length}/{doors.length}
                  </td>
                  {doors.map((d, ci) => {
                    const k = key(r.id, d.id);
                    const s = status.get(k)!;
                    const shown = !!s.opened && s.phase !== 'locked';
                    const tested = (r.testedDoors ?? []).includes(d.id);
                    const label = shown
                      ? `${PHASE_TEXT[s.phase]}. Öppnad ${formatDateTime(s.opened!.firstOpenedAt)} (${s.opened!.openCount} ggr)${s.unlocked ? ', upplåst i förväg' : ''}${tested ? ', testad med testverktygen' : ''}`
                      : s.phase === 'unlocked'
                        ? `Upplåst i förväg (öppnas annars ${d.openDate})`
                        : s.phase === 'locked'
                          ? `Låst till ${d.openDate}`
                          : PHASE_TEXT.openable;
                    const title = s.kept ? `${label}. ${KEPT_TEXT[s.kept]}` : label;
                    return (
                      <td key={d.id} className={`is-${s.phase} ${s.kept ? 'has-kept' : ''}`} title={title}>
                        <button
                          type="button"
                          className={`progress__cell ${selected.has(k) ? 'is-selected' : ''}`}
                          aria-pressed={selected.has(k)}
                          aria-label={`${r.displayName}, ${doorName(d.label)}: ${title}`}
                          data-cell={`${ri},${ci}`}
                          onPointerDown={(e) => cellDown(e, ri, ci)}
                          // Musen och pek sköts i onPointerDown; klick utan pekare (Enter/mellanslag) växlar rutan.
                          onClick={(e) => e.detail === 0 && toggle([k])}
                        >
                          {shown ? (tested ? 'T' : '✓') : s.phase === 'unlocked' ? '🔓' : s.phase === 'locked' ? '🔒' : ''}
                          {s.kept && <span className="progress__kept">{s.kept === 'completed' ? '✓' : '◐'}</span>}
                          {s.phase === 'unfinished' && (
                            <span className="progress__warn" aria-hidden="true">
                              !
                            </span>
                          )}
                        </button>
                      </td>
                    );
                  })}
                  <td>{r.redemptions.length ? r.redemptions.map((x) => doors.find((d) => d.id === x.doorId)?.label).join(', ') : '–'}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <p className="muted small">
        Klicka på rutor för att markera dem, eller dra över flera rutor (Skift+klick markerar allt från förra rutan). Klicka på ett namn för hela raden eller på ett lucknummer för hela kolumnen. Välj sedan vad som ska hända.
      </p>
      <ul className="progress__legend muted small" aria-label="Förklaring">
        <li>
          <span className="progress__swatch">&nbsp;</span> Oöppnad: tom ruta = kan öppnas, 🔓 upplåst i förväg, 🔒 låst till sitt datum
        </li>
        <li>
          <span className="progress__swatch has-kept">
            <span className="progress__kept">◐</span>
          </span>
          <span className="progress__swatch has-kept">
            <span className="progress__kept">✓</span>
          </span>{' '}
          Ej öppnad men framstegen sparade (påbörjad ◐ / slutförd ✓): öppnas den fortsätter mottagaren där hen var. Ej öppnad + börja om tar bort dem
        </li>
        <li>
          <span className="progress__swatch is-started">✓</span> Öppnad, äventyret pågår (luckans dag har inte passerat)
        </li>
        <li>
          <span className="progress__swatch is-completed">✓</span> Slutförd: belöningen är nådd (luckor utan äventyr när de är öppnade)
        </li>
        <li>
          <span className="progress__swatch is-unfinished">
            ✓<span className="progress__warn">!</span>
          </span>{' '}
          Öppnad och ej slutförd: dagen har passerat utan att äventyret blivit klart
        </li>
        <li>
          <span className="progress__swatch">T</span> testad med testverktygen (ingen riktig lösning eller vinst), i stället för ✓ med samma färg
        </li>
        <li>
          <span className="progress__swatch is-admin">&nbsp;</span> administratör (ingen datumspärr)
        </li>
        <li>Förhandsgranskning registreras aldrig här.</li>
      </ul>
    </div>
  );
}
