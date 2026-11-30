import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { post } from '../api';
import { STATUS_LABEL, type AdminCalendar } from '../types';
import { Feedback, StatusBadge, useAction, useLoad } from './common';
import { SettingsTab } from './editor/SettingsTab';
import { LayoutEditor } from './editor/LayoutEditor';
import { DoorsTab } from './editor/DoorsTab';
import { AssignTab } from './editor/AssignTab';
import { ProgressTab } from './editor/ProgressTab';

const TABS = [
  { id: 'settings', label: 'Inställningar & bilder' },
  { id: 'layout', label: 'Placera luckor' },
  { id: 'doors', label: 'Luckor & innehåll' },
  { id: 'assign', label: 'Mottagare' },
  { id: 'progress', label: 'Öppningsstatus' },
] as const;
type Tab = (typeof TABS)[number]['id'];

export function CalendarEditor() {
  const { id } = useParams();
  const { data, error, reload } = useLoad<AdminCalendar>(`/api/admin/calendars/${id}`);
  const [tab, setTab] = useState<Tab>('settings');
  const action = useAction();

  if (error) return <p className="form-error">{error}</p>;
  if (!data) return <div className="spinner" />;
  const cal = data.calendar;

  const setStatus = (status: string, msg: string) =>
    action.run(async () => {
      await post(`/api/admin/calendars/${cal.id}/status`, { status });
      await reload();
    }, msg);

  return (
    <section>
      <div className="page-head">
        <div>
          <Link to="/admin" className="small-link">
            ← Alla kalendrar
          </Link>
          <h1>
            {cal.name} <StatusBadge status={cal.status} label={STATUS_LABEL[cal.status]} />
          </h1>
        </div>
        <div className="row row--wrap">
          <Link className="btn btn--ghost" to={`/admin/kalender/${cal.id}/forhandsgranska`}>
            Förhandsgranska
          </Link>
          {cal.status === 'published' ? (
            <button className="btn" onClick={() => setStatus('unpublished', 'Kalendern är avpublicerad')} disabled={action.busy}>
              Avpublicera
            </button>
          ) : (
            <button
              className="btn btn--primary"
              disabled={action.busy}
              onClick={() => {
                if (!data.assignments.userIds.length && !data.assignments.groupIds.length && !confirm('Kalendern har inga mottagare ännu. Publicera ändå?')) return;
                void setStatus('published', 'Kalendern är publicerad');
              }}
            >
              Publicera
            </button>
          )}
        </div>
      </div>
      <Feedback error={action.error} notice={action.notice} />

      <div className="tabs" role="tablist">
        {TABS.map((t) => (
          <button key={t.id} role="tab" aria-selected={tab === t.id} className={tab === t.id ? 'is-active' : ''} onClick={() => setTab(t.id)}>
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'settings' && <SettingsTab data={data} reload={reload} />}
      {tab === 'layout' && <LayoutEditor data={data} reload={reload} />}
      {tab === 'doors' && <DoorsTab data={data} reload={reload} />}
      {tab === 'assign' && <AssignTab data={data} reload={reload} />}
      {tab === 'progress' && <ProgressTab data={data} />}
    </section>
  );
}
