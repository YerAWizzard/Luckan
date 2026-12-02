import { useState, type FormEvent } from 'react';
import { patch } from '../../api';
import type { AdminCalendar, Theme } from '../../types';
import { Feedback, MediaField, useAction } from '../common';
import { DoorStyleFields } from './DoorStyleFields';
import { ParadeFields } from './ParadeFields';

export function SettingsTab({ data, reload }: { data: AdminCalendar; reload: () => Promise<void> }) {
  const c = data.calendar;
  const [form, setForm] = useState({
    name: c.name,
    description: c.description,
    year: c.year,
    startDate: c.startDate,
    endDate: c.endDate,
    timezone: c.timezone,
    bgDesktopMediaId: c.bgDesktopMediaId,
    bgMobileMediaId: c.bgMobileMediaId,
    defaultFrontMediaId: c.defaultFrontMediaId,
    defaultBackMediaId: c.defaultBackMediaId,
    theme: c.theme as Theme,
  });
  const action = useAction();
  const set = <K extends keyof typeof form>(k: K, v: (typeof form)[K]) => setForm((f) => ({ ...f, [k]: v }));

  async function save(e?: FormEvent) {
    e?.preventDefault();
    await action.run(async () => {
      await patch(`/api/admin/calendars/${c.id}`, form);
      await reload();
    }, 'Sparat');
  }

  return (
    <form className="editor-grid" onSubmit={save}>
      <div className="panel form-grid">
        <h2 className="span-all">Grunduppgifter</h2>
        <label className="field span-all">
          <span>Namn</span>
          <input value={form.name} onChange={(e) => set('name', e.target.value)} required />
        </label>
        <label className="field span-all">
          <span>Beskrivning</span>
          <textarea rows={2} value={form.description} onChange={(e) => set('description', e.target.value)} />
        </label>
        <label className="field">
          <span>Kalenderår</span>
          <input type="number" value={form.year} onChange={(e) => set('year', Number(e.target.value))} />
        </label>
        <label className="field">
          <span>Tidszon</span>
          <input value={form.timezone} onChange={(e) => set('timezone', e.target.value)} />
        </label>
        <label className="field">
          <span>Startdatum</span>
          <input type="date" value={form.startDate} onChange={(e) => set('startDate', e.target.value)} />
        </label>
        <label className="field">
          <span>Slutdatum</span>
          <input type="date" value={form.endDate} onChange={(e) => set('endDate', e.target.value)} />
        </label>
        <p className="muted span-all">
          Perioden är kalenderns ordinarie period. Varje lucka har ett eget öppningsdatum som ändras under ”Luckor &amp; innehåll”.
        </p>

        <h2 className="span-all">Utseende</h2>
        <label className="field">
          <span>Bakgrund utan bild</span>
          <select value={form.theme.backdrop ?? 'night'} onChange={(e) => set('theme', { ...form.theme, backdrop: e.target.value as Theme['backdrop'] })}>
            <option value="night">Stjärnklar natt</option>
            <option value="snow">Snövit</option>
            <option value="forest">Granskog</option>
            <option value="warm">Varmt röd</option>
            <option value="drawn">Tecknad</option>
          </select>
        </label>
        <div className="span-all">
          <span className="media-field__label">Standardutseende för luckor</span>
          <DoorStyleFields value={form.theme.doorStyle ?? {}} onChange={(doorStyle) => set('theme', { ...form.theme, doorStyle })} />
        </div>
        <ParadeFields value={form.theme.parade ?? {}} onChange={(parade) => set('theme', { ...form.theme, parade })} />
      </div>

      <div className="panel">
        <h2>Bilder</h2>
        <MediaField
          label="A. Kalenderns huvudbild – desktop"
          value={form.bgDesktopMediaId}
          onChange={(v) => set('bgDesktopMediaId', v)}
          defaultCategory="kalenderbild"
          help="Liggande bild, t.ex. 1920×1200. Luckornas positioner behålls när bilden byts."
        />
        <MediaField
          label="A. Kalenderns huvudbild – mobil"
          value={form.bgMobileMediaId}
          onChange={(v) => set('bgMobileMediaId', v)}
          defaultCategory="kalenderbild"
          help="Stående bild, t.ex. 1080×1920. Utan mobilbild visas desktopbilden även på mobil."
        />
        <MediaField
          label="B. Standardframsida för luckor"
          value={form.defaultFrontMediaId}
          onChange={(v) => set('defaultFrontMediaId', v)}
          defaultCategory="luckframsida"
          help="Används på luckor som saknar egen framsida."
        />
        <MediaField
          label="C. Standardbild bakom luckan"
          value={form.defaultBackMediaId}
          onChange={(v) => set('defaultBackMediaId', v)}
          defaultCategory="bakom lucka"
          help="Visas när en lucka utan egen bild öppnas."
        />
      </div>

      <div className="sticky-save">
        <button className="btn btn--primary" disabled={action.busy}>
          {action.busy ? 'Sparar…' : 'Spara inställningar'}
        </button>
        <Feedback error={action.error} notice={action.notice} />
      </div>
    </form>
  );
}
