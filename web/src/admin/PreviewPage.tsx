import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { errorText, get } from '../api';
import { CalendarExperience } from '../calendar/CalendarExperience';
import type { AdminUser, CalendarView, DoorContent } from '../types';
import { useLoad } from './common';

/** Förhandsgranskning: alla luckor kan öppnas, inget registreras i mottagarnas historik. */
export function PreviewPage() {
  const { id } = useParams();
  const [asUser, setAsUser] = useState('');
  const [view, setView] = useState<CalendarView | null>(null);
  const [error, setError] = useState<string | null>(null);
  const users = useLoad<{ users: AdminUser[] }>('/api/admin/users');

  useEffect(() => {
    document.documentElement.classList.add('no-scroll');
    return () => document.documentElement.classList.remove('no-scroll');
  }, []);
  useEffect(() => {
    get<CalendarView>(`/api/admin/calendars/${id}/preview${asUser ? `?asUser=${encodeURIComponent(asUser)}` : ''}`)
      .then(setView)
      .catch((e) => setError(errorText(e)));
  }, [id, asUser]);

  if (error) return <div className="center-screen dark">{error}</div>;
  if (!view) return <div className="center-screen dark"><div className="spinner" /></div>;

  const read = (d: { id: string }) => get<DoorContent>(`/api/admin/calendars/${id}/preview/doors/${d.id}`);
  return (
    <CalendarExperience
      view={view}
      mode="preview"
      open={read}
      read={read}
      toolbar={() => (
        <>
          <div className="bar__title">
            <strong>Förhandsgranskning: {view.calendar.name}</strong>
            <span>Alla luckor kan öppnas · inget registreras</span>
          </div>
          <div className="bar__actions">
            <select className="bar__select" value={asUser} onChange={(e) => setAsUser(e.target.value)} aria-label="Visa låsstatus som">
              <option value="">Låsstatus: utan historik</option>
              {users.data?.users.map((u) => (
                <option key={u.id} value={u.id}>
                  Som {u.displayName}
                </option>
              ))}
            </select>
            <Link className="bar__btn" to={`/admin/kalender/${id}`}>
              Stäng
            </Link>
          </div>
        </>
      )}
    />
  );
}
