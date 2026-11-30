import type { AdminCalendar } from '../../types';
import { formatDateTime, useLoad } from '../common';

interface Progress {
  recipients: {
    id: string;
    displayName: string;
    active: boolean;
    openings: { doorId: string; firstOpenedAt: string; openCount: number }[];
    redemptions: { blockId: string; doorId: string; redeemedAt: string }[];
  }[];
}

export function ProgressTab({ data }: { data: AdminCalendar }) {
  const { data: progress, error } = useLoad<Progress>(`/api/admin/calendars/${data.calendar.id}/progress`);
  if (error) return <p className="form-error">{error}</p>;
  if (!progress) return <div className="spinner" />;
  if (!progress.recipients.length) return <p className="muted">Kalendern har inga mottagare ännu.</p>;
  const doors = data.doors;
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
                      {o ? '✓' : ''}
                    </td>
                  );
                })}
                <td>{r.redemptions.length ? r.redemptions.map((x) => doors.find((d) => d.id === x.doorId)?.label).join(', ') : '–'}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
      <p className="muted small">Förhandsgranskning registreras aldrig här. Håll muspekaren över en bock för att se när luckan öppnades.</p>
    </div>
  );
}
