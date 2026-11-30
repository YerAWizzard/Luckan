import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { post } from '../api';
import { STATUS_LABEL, type CalendarStatus, type MediaRef } from '../types';
import { Feedback, StatusBadge, useAction, useLoad } from './common';

interface Row {
  id: string;
  name: string;
  year: number;
  status: CalendarStatus;
  startDate: string;
  endDate: string;
  doorCount: number;
  bonusCount: number;
  assignmentCount: number;
  thumbnail: MediaRef | null;
}

export function CalendarsAdmin() {
  const { data, error, reload } = useLoad<{ calendars: Row[] }>('/api/admin/calendars');
  const navigate = useNavigate();
  const action = useAction();
  const year = new Date().getFullYear();
  const [form, setForm] = useState({ name: `Julkalender ${year}`, year, startDate: `${year}-12-01`, endDate: `${year}-12-25`, timezone: 'Europe/Stockholm' });
  const [showCreate, setShowCreate] = useState(false);

  async function create(e: FormEvent) {
    e.preventDefault();
    let id = '';
    const ok = await action.run(async () => {
      id = (await post<{ id: string }>('/api/admin/calendars', form)).id;
    });
    if (ok) navigate(`/admin/kalender/${id}`);
  }

  return (
    <section>
      <div className="page-head">
        <h1>Kalendrar</h1>
        <button className="btn btn--primary" onClick={() => setShowCreate((s) => !s)}>
          + Ny kalender
        </button>
      </div>

      {showCreate && (
        <form className="panel form-grid" onSubmit={create}>
          <label className="field">
            <span>Namn</span>
            <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
          </label>
          <label className="field">
            <span>Kalenderår</span>
            <input
              type="number"
              value={form.year}
              onChange={(e) => {
                const y = Number(e.target.value);
                setForm({ ...form, year: y, startDate: `${y}-12-01`, endDate: `${y}-12-25` });
              }}
            />
          </label>
          <label className="field">
            <span>Första lucka</span>
            <input type="date" value={form.startDate} onChange={(e) => setForm({ ...form, startDate: e.target.value })} />
          </label>
          <label className="field">
            <span>Sista ordinarie lucka</span>
            <input type="date" value={form.endDate} onChange={(e) => setForm({ ...form, endDate: e.target.value })} />
          </label>
          <label className="field">
            <span>Tidszon</span>
            <input value={form.timezone} onChange={(e) => setForm({ ...form, timezone: e.target.value })} />
          </label>
          <p className="muted span-all">En lucka per dag skapas automatiskt (standard: 25 luckor, 1–25 december). Bonusluckor lägger du till efteråt.</p>
          <div className="span-all row">
            <button className="btn btn--primary" disabled={action.busy}>
              Skapa kalender
            </button>
            <Feedback error={action.error} />
          </div>
        </form>
      )}

      <Feedback error={error ?? (showCreate ? null : action.error)} notice={action.notice} />
      {data?.calendars.length === 0 && <p className="muted">Inga kalendrar ännu. Skapa din första!</p>}
      <div className="cal-list">
        {data?.calendars.map((c) => (
          <article key={c.id} className={`cal-row ${c.status === 'archived' ? 'is-archived' : ''}`}>
            <div className="cal-row__thumb" style={c.thumbnail ? { backgroundImage: `url(${c.thumbnail.url})` } : undefined} />
            <div className="cal-row__info">
              <Link to={`/admin/kalender/${c.id}`} className="cal-row__name">
                {c.name}
              </Link>
              <span className="muted">
                {c.year} · {c.doorCount} luckor{c.bonusCount ? ` (varav ${c.bonusCount} bonus)` : ''} · {c.assignmentCount} tilldelningar
              </span>
            </div>
            <StatusBadge status={c.status} label={STATUS_LABEL[c.status]} />
            <div className="cal-row__actions">
              <Link className="btn btn--small" to={`/admin/kalender/${c.id}`}>
                Redigera
              </Link>
              <Link className="btn btn--small btn--ghost" to={`/admin/kalender/${c.id}/forhandsgranska`}>
                Förhandsgranska
              </Link>
              <button
                className="btn btn--small btn--ghost"
                onClick={() =>
                  action.run(async () => {
                    await post(`/api/admin/calendars/${c.id}/duplicate`, { yearShift: 1, name: c.name.replace(String(c.year), String(c.year + 1)) });
                    await reload();
                  }, 'Kalendern duplicerades till nästa år (som utkast)')
                }
              >
                Duplicera
              </button>
              {c.status !== 'archived' ? (
                <button
                  className="btn btn--small btn--ghost"
                  onClick={() =>
                    confirm(`Arkivera "${c.name}"? Mottagarna ser den inte längre.`) &&
                    action.run(async () => {
                      await post(`/api/admin/calendars/${c.id}/status`, { status: 'archived' });
                      await reload();
                    }, 'Kalendern arkiverades')
                  }
                >
                  Arkivera
                </button>
              ) : (
                <button
                  className="btn btn--small btn--ghost"
                  onClick={() =>
                    action.run(async () => {
                      await post(`/api/admin/calendars/${c.id}/status`, { status: 'draft' });
                      await reload();
                    }, 'Kalendern återställdes som utkast')
                  }
                >
                  Återställ
                </button>
              )}
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
