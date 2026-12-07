import { useMemo, useState } from 'react';
import { errorText, post } from '../../api';
import type { AdminCalendar } from '../../types';
import { formatDateTime, useLoad } from '../common';

interface Progress {
  today: string;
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
  }[];
}

type Action = 'unlock' | 'lock' | 'open' | 'unopen';

const key = (userId: string, doorId: string) => `${userId}:${doorId}`;
const doorName = (label: string) => (/^\d+$/.test(label) ? `Lucka ${label}` : label);

export function ProgressTab({ data }: { data: AdminCalendar }) {
  const url = `/api/admin/calendars/${data.calendar.id}/progress`;
  const { data: progress, error, reload } = useLoad<Progress>(url);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);
  const doors = data.doors;

  const status = useMemo(() => {
    const m = new Map<string, { opened?: { firstOpenedAt: string; openCount: number }; unlocked: boolean; future: boolean }>();
    for (const r of progress?.recipients ?? []) {
      const opened = new Map(r.openings.map((o) => [o.doorId, o]));
      const unlocks = new Set(r.unlocks);
      for (const d of doors) {
        const future = d.openDate > (progress?.today ?? '');
        m.set(key(r.id, d.id), { opened: opened.get(d.id), unlocked: future && unlocks.has(d.id), future });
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
          <button className="btn btn--small" disabled={none} title="Framtida luckor låses då också upp." onClick={() => apply('open')}>
            ✓ Markera som öppnad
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
        <table className="progress">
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
            {recipients.map((r) => {
              const keys = rowKeys(r.id);
              const rowOn = keys.every((k) => selected.has(k));
              return (
                <tr key={r.id} className={r.active ? '' : 'is-inactive'}>
                  <th scope="row">
                    <button type="button" className={`progress__head ${rowOn ? 'is-selected' : ''}`} title="Markera alla luckor för mottagaren" aria-pressed={rowOn} onClick={() => toggle(keys)}>
                      {r.displayName}
                    </button>
                    {r.testTools && (
                      <small className="progress__test" title="Har Testverktyg (Autofyll, Slutför, Nollställ) i den här kalendern">
                        {' '}
                        testare
                      </small>
                    )}
                  </th>
                  <td>
                    {r.openings.length}/{doors.length}
                  </td>
                  {doors.map((d) => {
                    const k = key(r.id, d.id);
                    const s = status.get(k)!;
                    const locked = s.future && !s.unlocked;
                    const shown = s.opened && !locked;
                    const tested = (r.testedDoors ?? []).includes(d.id);
                    const label = shown
                      ? `Öppnad ${formatDateTime(s.opened!.firstOpenedAt)} (${s.opened!.openCount} ggr)${s.unlocked ? ', upplåst i förväg' : ''}${tested ? ', testad med testverktygen' : ''}`
                      : s.unlocked
                        ? `Upplåst i förväg (öppnas annars ${d.openDate})`
                        : locked
                          ? `Låst till ${d.openDate}`
                          : 'Kan öppnas, inte öppnad';
                    return (
                      <td key={d.id} className={`${shown ? 'is-opened' : ''} ${s.unlocked && !shown ? 'is-unlocked' : ''}`} title={label}>
                        <button
                          type="button"
                          className={`progress__cell ${selected.has(k) ? 'is-selected' : ''}`}
                          aria-pressed={selected.has(k)}
                          aria-label={`${r.displayName}, ${doorName(d.label)}: ${label}`}
                          onClick={() => toggle([k])}
                        >
                          {shown ? (tested ? 'T' : '✓') : s.unlocked ? '🔓' : locked ? '🔒' : ''}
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
        Klicka på rutor för att markera dem, på ett namn för hela raden eller på ett lucknummer för hela kolumnen. Välj sedan vad som ska hända.
        ✓ öppnad · T öppnad och testad med testverktygen (ingen riktig lösning eller vinst) · 🔓 upplåst i förväg · 🔒 låst till sitt datum · tom ruta = kan öppnas. Förhandsgranskning registreras aldrig här.
      </p>
    </div>
  );
}
