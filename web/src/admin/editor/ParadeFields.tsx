import { useState } from 'react';
import { ACTS } from '../../components/parade/acts';
import { Parade } from '../../components/parade/Parade';
import type { ParadeActId, ParadeSettings } from '../../types';

/** Inställningar för animationerna längst ner i kalendern. Byggs från registret i components/parade/acts.ts. */
export function ParadeFields({ value, onChange }: { value: ParadeSettings; onChange: (v: ParadeSettings) => void }) {
  const [preview, setPreview] = useState<ParadeActId | null>(null);
  const mode = value.mode ?? 'mixed';
  const mixed = mode === 'mixed';
  const enabledCount = ACTS.filter((a) => value.enabled?.[a.id] !== false).length;

  return (
    <div className="span-all form-grid">
      <label className="field">
        <span>Animationer längst ner</span>
        <select value={mode} onChange={(e) => onChange({ ...value, mode: e.target.value as ParadeSettings['mode'] })}>
          <option value="mixed">Blandat (standard)</option>
          {ACTS.map((a) => (
            <option key={a.id} value={a.id}>
              Endast {a.label.toLowerCase()}
            </option>
          ))}
          <option value="off">Avstängt</option>
        </select>
      </label>
      <label className="field">
        <span>Hur ofta</span>
        <select
          value={value.frequency ?? 'normal'}
          disabled={mode === 'off'}
          onChange={(e) => onChange({ ...value, frequency: e.target.value as ParadeSettings['frequency'] })}
        >
          <option value="rare">Sällan</option>
          <option value="normal">Normalt</option>
          <option value="often">Ofta</option>
        </select>
      </label>

      <div className="span-all">
        <span className="media-field__label">I blandat läge</span>
        {ACTS.map((a) => (
          <div key={a.id} className="check check--row parade-act-row">
            <label className="check">
              <input
                type="checkbox"
                disabled={!mixed}
                checked={value.enabled?.[a.id] !== false}
                onChange={(e) => onChange({ ...value, enabled: { ...value.enabled, [a.id]: e.target.checked } })}
              />
              <span>
                {a.label} <small className="muted">– {a.description}</small>
              </span>
            </label>
            <button type="button" className="btn btn--small btn--ghost" onClick={() => setPreview(preview === a.id ? null : a.id)}>
              {preview === a.id ? 'Stäng' : 'Förhandsvisa'}
            </button>
          </div>
        ))}
        {mixed && enabledCount === 0 && <p className="muted">Ingen animation är vald, så inga animationer visas.</p>}
        <p className="muted">
          En animation visas åt gången, med slumpade pauser och aldrig samma två gånger i rad. Besökare som valt reducerad rörelse ser en stillastående
          figur.
        </p>
        {preview && (
          <div className="parade-preview">
            <Parade preview={preview} audible />
          </div>
        )}
      </div>
    </div>
  );
}
