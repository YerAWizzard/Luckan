import { SoundSettingsDialog, loadSoundSettings } from '../calendar/SoundSettingsDialog';
import { VouchersDialog } from '../calendar/VouchersDialog';
import { useShowTranslations } from '../calendar/translationPref';
import { defaultSoundSettings, soundLevels } from '../calendar/soundSettings';
import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { del, errorText, get, post } from '../api';
import { Modal } from '../admin/common';
import { useAuth } from '../auth';
import { CalendarExperience } from '../calendar/CalendarExperience';
import type { CalendarView, DoorContent, ViewDoor } from '../types';

export function CalendarPage() {
  const { id } = useParams();
  const { me, logout } = useAuth();
  const navigate = useNavigate();
  const [showTranslations, setShowTranslations] = useShowTranslations();
  const [view, setView] = useState<CalendarView | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [menu, setMenu] = useState(false);
  const [settings, setSettings] = useState(false);
  const [vouchers, setVouchers] = useState(false);
  // Stängläget (administratörer): ett klick på en lucka nollställer den efter bekräftelse.
  const [closing, setClosing] = useState(false);
  const [confirmDoor, setConfirmDoor] = useState<ViewDoor | null>(null);
  const [closeNote, setCloseNote] = useState<string | null>(null);
  const [closeError, setCloseError] = useState<string | null>(null);
  const [closeBusy, setCloseBusy] = useState(false);

  function exitClosing() {
    setClosing(false);
    setConfirmDoor(null);
    setCloseNote(null);
  }

  // Esc avslutar stängläget (när bekräftelsen är öppen stänger Esc bara den).
  useEffect(() => {
    if (!closing || confirmDoor) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') exitClosing();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [closing, confirmDoor]);

  async function closeDoor(door: ViewDoor) {
    if (!view) return;
    setCloseBusy(true);
    setCloseError(null);
    try {
      const { blockIds } = await del<{ blockIds: string[] }>(`/api/calendars/${view.calendar.id}/doors/${door.id}/opening`);
      clearSavedProgress(view.calendar.id, blockIds);
      setView(await get<CalendarView>(`/api/calendars/${view.calendar.id}`));
      setConfirmDoor(null);
      setCloseNote(`Lucka ${door.label} är stängd.`);
    } catch (e) {
      setCloseError(errorText(e));
    } finally {
      setCloseBusy(false);
    }
  }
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
      closeMode={
        closing
          ? {
              banner: (
                <div className="close-banner" role="status">
                  <p>
                    <strong>Stängläge:</strong> {closeNote ?? 'klicka på en lucka för att stänga den.'}
                  </p>
                  <button type="button" className="btn btn--ghost close-banner__exit" onClick={exitClosing}>
                    Avsluta
                  </button>
                </div>
              ),
              onPick: (d) => {
                if (d.state !== 'opened') {
                  setCloseNote(`Lucka ${d.label} är inte öppnad. Välj en öppnad lucka.`);
                  return;
                }
                setCloseError(null);
                setConfirmDoor(d);
              },
            }
          : undefined
      }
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
                <button role="menuitemcheckbox" aria-checked={showTranslations} onClick={() => setShowTranslations(!showTranslations)}>
                  Visa svenska översättningar: {showTranslations ? 'på' : 'av'}
                </button>
                {me?.isAdmin && <Link to="/valj" role="menuitem">Administration</Link>}
                {me?.isAdmin && (
                  <button
                    role="menuitem"
                    onClick={() => {
                      setClosing(true);
                      setCloseNote(null);
                      setMenu(false);
                    }}
                  >
                    Stäng lucka
                  </button>
                )}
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
    {confirmDoor && (
      <Modal title="Är du säker?" onClose={() => !closeBusy && setConfirmDoor(null)}>
        <div className="close-confirm">
          <p>
            Lucka {confirmDoor.label} stängs och räknas som oöppnad igen. Dina framsteg i luckan tas bort, så att den kan spelas från början.
          </p>
          {closeError && <p className="form-error">{closeError}</p>}
          <div className="ds-actions">
            <button type="button" className="btn btn--ghost" onClick={() => setConfirmDoor(null)} disabled={closeBusy}>
              Avbryt
            </button>
            <button type="button" className="btn btn--primary" onClick={() => void closeDoor(confirmDoor)} disabled={closeBusy}>
              Stäng lucka
            </button>
          </div>
        </div>
      </Modal>
    )}
    </>
  );
}

/** Tar bort webbläsarens sparade läge (svar, markeringar, lås) för luckans block, se savedKey i adventure/progress/Saved. */
function clearSavedProgress(calendarId: string, blockIds: string[]) {
  try {
    const marks = blockIds.map((id) => `:${calendarId}:${id}:`);
    const keys: string[] = [];
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k && marks.some((m) => k.includes(m))) keys.push(k);
    }
    keys.forEach((k) => localStorage.removeItem(k));
  } catch {
    /* lagring kan vara avstängd */
  }
}
