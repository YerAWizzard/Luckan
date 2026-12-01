import { useEffect, useRef, useState } from 'react';
import { errorText, put } from '../../api';
import type { AdminCalendar } from '../../types';
import { formatDateTime, useLoad } from '../common';

interface Progress {
  today: string;
  recipients: {
    id: string;
    displayName: string;
    active: boolean;
    openings: { doorId: string; firstOpenedAt: string; openCount: number }[];
    redemptions: { blockId: string; doorId: string; redeemedAt: string }[];
  }[];
}

export function ProgressTab({ data }: { data: AdminCalendar }) {
  const { data: progress, error, reload } = useLoad<Progress>(`/api/admin/calendars/${data.calendar.id}/progress`);
  const [picked, setPicked] = useState<{ userId: string; doorId: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const panel = useRef<HTMLDivElement>(null);
  useEffect(() => panel.current?.focus(), [picked]);

  async function save(opened: boolean, reset = false) {
    if (!picked) return;
    setBusy(true);
    setSaveError(null);
    try {
      await put(`/api/admin/calendars/${data.calendar.id}/progress/${picked.userId}/${picked.doorId}`, { opened, reset });
      await reload();
      setPicked(null);
    } catch (e) {
      setSaveError(errorText(e));
    } finally {
      setBusy(false);
    }
  }

  if (error) return <p className="form-error">{error}</p>;
  if (!progress) return <div className="spinner" />;
  if (!progress.recipients.length) return <p className="muted">Kalendern har inga mottagare ännu.</p>;
  const doors = data.doors;
  const person = progress.recipients.find((r) => r.id === picked?.userId);
  const door = doors.find((d) => d.id === picked?.doorId);
  const opening = person?.openings.find((o) => o.doorId === picked?.doorId);
  return (
    <div className="panel table-wrap">
      <table className="progress">
        <thead>
          <tr>
            <th>Mottagare</th>
            <th>Öppnade</th>
            {doors.map((d) => (
              <th key={d.id} title={d.label} className="progress__door">
                {d.label.length > 3 ? '★' : d.label}
              </th>
            ))}
            <th>Använda presentkort/kuponger</th>
          </tr>
        </thead>
        <tbody>
          {progress.recipients.map((r) => {
            const opened = new Map(r.openings.map((o) => [o.doorId, o]));
            return (
              <tr key={r.id} className={r.active ? '' : 'is-inactive'}>
                <th scope="row">{r.displayName}</th>
                <td>
                  {r.openings.length}/{doors.length}
                </td>
                {doors.map((d) => {
                  const o = opened.get(d.id);
                  return (
                    <td key={d.id} className={o ? 'is-opened' : ''} title={o ? `Öppnad ${formatDateTime(o.firstOpenedAt)} (${o.openCount} ggr)` : 'Inte öppnad'}>
                      <button
                        type="button"
                        className={`progress__cell ${picked?.userId === r.id && picked.doorId === d.id ? 'is-picked' : ''}`}
                        aria-label={`${r.displayName}, ${d.label}: ${o ? 'öppnad' : 'inte öppnad'}. Ändra`}
                        onClick={() => {
                          setSaveError(null);
                          setPicked({ userId: r.id, doorId: d.id });
                        }}
                      >
                        {o ? '✓' : d.openDate > progress.today ? '🔒' : ''}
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
      {person && door && (
        <div className="progress__edit" ref={panel} tabIndex={-1} role="group" aria-label="Ändra öppnad status">
          <strong>
            {person.displayName} – {/^\d+$/.test(door.label) ? `Lucka ${door.label}` : door.label}
          </strong>
          {opening ? (
            <>
              <span>Öppnad {formatDateTime(opening.firstOpenedAt)}.</span>
              <button className="btn btn--small btn--primary" disabled={busy} onClick={() => save(false)}>
                Markera som ej öppnad
              </button>
              <button className="btn btn--small" disabled={busy} title="Tar även bort framsteg i äventyret och markeringen Använt" onClick={() => save(false, true)}>
                Ej öppnad och börja om från början
              </button>
            </>
          ) : door.openDate > progress.today ? (
            <span>🔒 Luckan öppnas {door.openDate} och kan inte markeras som öppnad i förväg.</span>
          ) : (
            <button className="btn btn--small btn--primary" disabled={busy} onClick={() => save(true)}>
              Markera som öppnad
            </button>
          )}
          <button className="btn btn--small btn--ghost" disabled={busy} onClick={() => setPicked(null)}>
            Avbryt
          </button>
          {saveError && <span className="form-error">{saveError}</span>}
        </div>
      )}
      <p className="muted small">Klicka på en ruta för att ändra status. Förhandsgranskning registreras aldrig här. Håll muspekaren över en bock för att se när luckan öppnades.</p>
    </div>
  );
}
