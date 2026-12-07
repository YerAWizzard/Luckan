import { SoundSettingsDialog, loadSoundSettings } from '../calendar/SoundSettingsDialog';
import { VouchersDialog } from '../calendar/VouchersDialog';
import { defaultSoundSettings, soundLevels } from '../calendar/soundSettings';
import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { errorText, get, post } from '../api';
import { useAuth } from '../auth';
import { CalendarExperience } from '../calendar/CalendarExperience';
import type { CalendarView, DoorContent } from '../types';

export function CalendarPage() {
  const { id } = useParams();
  const { me, logout } = useAuth();
  const navigate = useNavigate();
  const [view, setView] = useState<CalendarView | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [menu, setMenu] = useState(false);
  const [settings, setSettings] = useState(false);
  const [vouchers, setVouchers] = useState(false);
  // Användarens sparade ljudinställningar gäller från start.
  useEffect(() => {
    if (me) void loadSoundSettings();
  }, [me?.id]);

  useEffect(() => {
    document.documentElement.classList.add('no-scroll');
    return () => document.documentElement.classList.remove('no-scroll');
  }, []);

  useEffect(() => {
    setView(null);
    get<CalendarView>(`/api/calendars/${id}`)
      .then(setView)
      .catch((e) => setError(errorText(e)));
  }, [id]);

  // En öppen kalender (t.ex. installerad PWA) ska få dagens lucka även när datumet byts.
  useEffect(() => {
    let active = true;
    const check = () => {
      if (document.visibilityState !== 'visible') return;
      get<CalendarView>(`/api/calendars/${id}`)
        .then((next) => {
          if (active) setView((v) => (v && v.today !== next.today ? next : v));
        })
        .catch(() => undefined);
    };
    const timer = setInterval(check, 60_000);
    document.addEventListener('visibilitychange', check);
    return () => {
      active = false;
      clearInterval(timer);
      document.removeEventListener('visibilitychange', check);
    };
  }, [id]);

  if (error)
    return (
      <div className="center-screen dark">
        <p>{error}</p>
        <Link className="btn btn--ghost-light" to="/kalendrar">
          Till mina kalendrar
        </Link>
      </div>
    );
  if (!view)
    return (
      <div className="center-screen dark">
        <div className="spinner" aria-label="Laddar kalendern" />
      </div>
    );

  return (
    <>
    <CalendarExperience
      view={view}
      mode="live"
      open={(d) => post<DoorContent>(`/api/calendars/${view.calendar.id}/doors/${d.id}/open`)}
      read={(d) => get<DoorContent>(`/api/calendars/${view.calendar.id}/doors/${d.id}`)}
      toolbar={(doors) => (
        <>
          <div className="bar__title">
            <strong>{view.calendar.name}</strong>
            <span>
              {doors.filter((d) => d.state === 'opened').length}/{doors.length} öppnade
            </span>
          </div>
          <div className="bar__actions">
            <button className="bar__btn" onClick={() => setMenu((m) => !m)} aria-expanded={menu} aria-label="Meny">
              ☰
            </button>
            {menu && (
              <div className="bar__menu" role="menu">
                <span className="bar__menu-user">{me?.displayName}</span>
                <Link to="/kalendrar" role="menuitem">Mina kalendrar</Link>
                <button
                  role="menuitem"
                  onClick={() => {
                    setVouchers(true);
                    setMenu(false);
                  }}
                >
                  Mina vouchers
                </button>
                {me?.isAdmin && <Link to="/valj" role="menuitem">Administration</Link>}
                <button
                  role="menuitem"
                  onClick={() => {
                    if (document.fullscreenElement) void document.exitFullscreen();
                    else void document.documentElement.requestFullscreen?.().catch(() => undefined);
                    setMenu(false);
                  }}
                >
                  Helskärm
                </button>
                <button
                  role="menuitem"
                  onClick={() => {
                    setSettings(true);
                    setMenu(false);
                  }}
                >
                  Inställningar
                </button>
                <button
                  role="menuitem"
                  onClick={async () => {
                    await logout();
                    soundLevels.set(defaultSoundSettings());
                    navigate('/');
                  }}
                >
                  Logga ut
                </button>
              </div>
            )}
          </div>
        </>
      )}
    />
    {settings && <SoundSettingsDialog onClose={() => setSettings(false)} />}
    {vouchers && <VouchersDialog calendarId={view.calendar.id} onClose={() => setVouchers(false)} />}
    </>
  );
}
