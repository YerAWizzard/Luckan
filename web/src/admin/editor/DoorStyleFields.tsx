import type { DoorStyle } from '../../types';

export function DoorStyleFields({ value, onChange, inherit }: { value: DoorStyle; onChange: (v: DoorStyle) => void; inherit?: boolean }) {
  const set = (patch: Partial<DoorStyle>) => {
    const next = { ...value, ...patch };
    for (const k of Object.keys(next) as (keyof DoorStyle)[]) if (next[k] === undefined || next[k] === '') delete next[k];
    onChange(next);
  };
  return (
    <div className="style-fields">
      <label className="field">
        <span>Form</span>
        <select value={value.shape ?? ''} onChange={(e) => set({ shape: (e.target.value || undefined) as DoorStyle['shape'] })}>
          {inherit && <option value="">Som kalendern</option>}
          {!inherit && <option value="">Rundad (standard)</option>}
          <option value="rect">Rak</option>
          <option value="rounded">Rundad</option>
          <option value="arch">Valv</option>
          <option value="circle">Rund</option>
        </select>
      </label>
      <label className="field">
        <span>Färg</span>
        <span className="color-row">
          <input type="color" value={value.color ?? '#a4161a'} onChange={(e) => set({ color: e.target.value })} />
          {value.color && (
            <button type="button" className="btn btn--small btn--ghost" onClick={() => set({ color: undefined })}>
              Standard
            </button>
          )}
        </span>
      </label>
      <label className="field">
        <span>Sifferfärg</span>
        <span className="color-row">
          <input type="color" value={value.labelColor ?? '#fff7e6'} onChange={(e) => set({ labelColor: e.target.value })} />
          {value.labelColor && (
            <button type="button" className="btn btn--small btn--ghost" onClick={() => set({ labelColor: undefined })}>
              Standard
            </button>
          )}
        </span>
      </label>
      <label className="field">
        <span>Sifferstorlek</span>
        <select value={value.labelSize ?? ''} onChange={(e) => set({ labelSize: (e.target.value || undefined) as DoorStyle['labelSize'] })}>
          <option value="">{inherit ? 'Som kalendern' : 'Mellan'}</option>
          <option value="s">Liten</option>
          <option value="m">Mellan</option>
          <option value="l">Stor</option>
        </select>
      </label>
    </div>
  );
}
