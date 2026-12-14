import { useEffect, useState, type FormEvent } from 'react';
import { del, patch, post, put } from '../../api';
import { formatDate } from '../../calendar/stage';
import type { AdminCalendar, AdminDoor, DoorStyle } from '../../types';
import { Feedback, MediaField, useAction } from '../common';
import { BlockEditor } from './BlockEditor';
import { DoorStyleFields } from './DoorStyleFields';
import { SecretFields, SecretStatus } from './SecretFields';

export function DoorsTab({ data, reload }: { data: AdminCalendar; reload: () => Promise<void> }) {
  const [selectedId, setSelectedId] = useState<string | null>(data.doors[0]?.id ?? null);
  const action = useAction();
  const [bonus, setBonus] = useState({ label: '', openDate: data.calendar.endDate });
  const calId = data.calendar.id;
  const doors = data.doors;
  const selected = doors.find((d) => d.id === selectedId) ?? null;

  async function move(index: number, dir: -1 | 1) {
    const ids = doors.map((d) => d.id);
    const j = index + dir;
    if (j < 0 || j >= ids.length) return;
    [ids[index], ids[j]] = [ids[j], ids[index]];
    await action.run(async () => {
      await put(`/api/admin/calendars/${calId}/doors-order`, { doorIds: ids });
      await reload();
    });
  }

  async function addBonus(e: FormEvent) {
    e.preventDefault();
    await action.run(async () => {
      const { id } = await post<{ id: string }>(`/api/admin/calendars/${calId}/doors`, { ...bonus, isBonus: true });
      await reload();
      setSelectedId(id);
      setBonus({ label: '', openDate: bonus.openDate });
    }, 'Bonusluckan är tillagd – placera den under ”Placera luckor”');
  }

  return (
    <div className="doors-tab">
      <aside className="panel doors-list">
        <div className="row row--between">
          <h2>Luckornas ordning</h2>
          <button
            className="btn btn--small btn--ghost"
            onClick={() =>
              action.run(async () => {
                await post(`/api/admin/calendars/${calId}/doors-sort-by-date`);
                await reload();
              }, 'Sorterat efter datum')
            }
          >
            Sortera efter datum
          </button>
        </div>
        <p className="muted small">Ordningen styr listan och tangentbordsordningen. Varje lucka går att öppna från sitt datum.</p>
        <ol className="door-seq">
          {doors.map((d, i) => (
            <li key={d.id} className={d.id === selectedId ? 'is-selected' : ''}>
              <button className="door-seq__main" onClick={() => setSelectedId(d.id)}>
                <span className="door-seq__num">{i + 1}</span>
                <span className="door-seq__label">
                  {d.label} {d.isBonus && <span className="badge badge--bonus">Bonus</span>}
                </span>
                <span className="door-seq__date">{formatDate(d.openDate)}</span>
                <span className="door-seq__count" title="Antal innehållsblock">
                  {d.blocks.length ? `${d.blocks.length} ▤` : '–'}
                </span>
              </button>
              <span className="door-seq__move">
                <button className="icon-btn" onClick={() => move(i, -1)} disabled={i === 0 || action.busy} aria-label={`Flytta ${d.label} upp`}>
                  ↑
                </button>
                <button className="icon-btn" onClick={() => move(i, 1)} disabled={i === doors.length - 1 || action.busy} aria-label={`Flytta ${d.label} ned`}>
                  ↓
                </button>
              </span>
            </li>
          ))}
        </ol>
        <form className="bonus-form" onSubmit={addBonus}>
          <h3>Lägg till bonuslucka</h3>
          <label className="field">
            <span>Namn</span>
            <input value={bonus.label} onChange={(e) => setBonus({ ...bonus, label: e.target.value })} placeholder="t.ex. Nyårsafton" required maxLength={40} />
          </label>
          <label className="field">
            <span>Datum</span>
            <input type="date" value={bonus.openDate} onChange={(e) => setBonus({ ...bonus, openDate: e.target.value })} required />
          </label>
          <button className="btn btn--small" disabled={action.busy}>
            + Lägg till
          </button>
        </form>
        <Feedback error={action.error} notice={action.notice} />
      </aside>

      <div className="doors-detail">
        {selected ? <DoorDetail key={selected.id} calId={calId} door={selected} defaults={data.calendar.theme.doorStyle} reload={reload} onDeleted={() => setSelectedId(null)} /> : <p className="muted">Välj en lucka.</p>}
      </div>
    </div>
  );
}

function DoorDetail({
  calId,
  door,
  defaults,
  reload,
  onDeleted,
}: {
  calId: string;
  door: AdminDoor;
  defaults?: DoorStyle;
  reload: () => Promise<void>;
  onDeleted: () => void;
}) {
  const [form, setForm] = useState({
    label: door.label,
    openDate: door.openDate,
    isBonus: door.isBonus,
    frontMediaId: door.frontMediaId,
    backMediaId: door.backMediaId,
    style: door.style,
  });
  const action = useAction();
  useEffect(() => {
    setForm({ label: door.label, openDate: door.openDate, isBonus: door.isBonus, frontMediaId: door.frontMediaId, backMediaId: door.backMediaId, style: door.style });
  }, [door]);

  async function save(e?: FormEvent) {
    e?.preventDefault();
    await action.run(async () => {
      await patch(`/api/admin/calendars/${calId}/doors/${door.id}`, form);
      await reload();
    }, 'Luckan är sparad');
  }

  return (
    <>
      <form className="panel" onSubmit={save}>
        <div className="row row--between">
          <h2>Lucka {door.label}</h2>
          <button
            type="button"
            className="btn btn--small btn--danger"
            onClick={() =>
              confirm(`Ta bort lucka ${door.label} och allt dess innehåll? Detta kan inte ångras.`) &&
              action.run(async () => {
                await del(`/api/admin/calendars/${calId}/doors/${door.id}`);
                onDeleted();
                await reload();
              })
            }
          >
            Ta bort lucka
          </button>
        </div>
        <div className="form-grid">
          <label className="field">
            <span>Namn / nummer på luckan</span>
            <input value={form.label} onChange={(e) => setForm({ ...form, label: e.target.value })} maxLength={40} required />
          </label>
          <label className="field">
            <span>Öppningsdatum</span>
            <input type="date" value={form.openDate} onChange={(e) => setForm({ ...form, openDate: e.target.value })} required />
          </label>
          <label className="check span-all">
            <input type="checkbox" checked={form.isBonus} onChange={(e) => setForm({ ...form, isBonus: e.target.checked })} />
            <span>Bonuslucka</span>
          </label>
          <MediaField
            label="B. Framsida (syns innan luckan öppnas)"
            value={form.frontMediaId}
            onChange={(v) => setForm({ ...form, frontMediaId: v })}
            defaultCategory="luckframsida"
            help="Tom = kalenderns standardframsida. Luckans nummer visas alltid."
          />
          <MediaField
            label="C. Bild bakom luckan"
            value={form.backMediaId}
            onChange={(v) => setForm({ ...form, backMediaId: v })}
            defaultCategory="bakom lucka"
            help="Tom = kalenderns standardbild bakom luckor."
          />
          <div className="span-all">
            <span className="media-field__label">Utseende (endast denna lucka)</span>
            <DoorStyleFields value={form.style} onChange={(style) => setForm({ ...form, style: { ...style, secret: form.style.secret } })} inherit />
            {defaults && Object.keys(defaults).length > 0 && <small className="muted">Tomma fält ärver kalenderns standardutseende.</small>}
          </div>
          <SecretFields value={form.style.secret ?? null} onChange={(secret) => setForm({ ...form, style: { ...form.style, secret } })} />
        </div>
        <div className="row">
          <button className="btn btn--primary" disabled={action.busy}>
            Spara lucka
          </button>
          <Feedback error={action.error} notice={action.notice} />
        </div>
      </form>
      {door.style.secret && <SecretStatus calId={calId} doorId={door.id} />}
      <BlockEditor key={door.id} calId={calId} door={door} reload={reload} />
    </>
  );
}
