import { useEffect, useState } from 'react';
import { put } from '../api';
import { EFFECTS, loadAnswerSounds, answerSoundDefaults, previewEffect, type AnswerSounds } from '../calendar/sound';
import { Feedback, useAction, useLoad } from './common';

const effects = Object.entries(EFFECTS);

function EffectSelect({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  return (
    <select value={value} onChange={(e) => onChange(e.target.value)}>
      {effects.map(([k, label]) => (
        <option key={k} value={k}>
          {label}
        </option>
      ))}
    </select>
  );
}

const Listen = ({ name }: { name: string }) => (
  <button type="button" className="btn btn--small btn--ghost" disabled={!name || name === 'off'} onClick={() => previewEffect(name)}>
    Lyssna
  </button>
);

/** Admin → Ljud: globala standardljud vid rätt och fel svar. Steg med "Standard" följer automatiskt med. */
export function SoundsAdmin() {
  const { data, error } = useLoad<AnswerSounds>('/api/settings/answer-sounds');
  const action = useAction();
  const [value, setValue] = useState<AnswerSounds | null>(null);
  useEffect(() => {
    if (data) setValue(data);
  }, [data]);

  return (
    <section>
      <div className="page-head">
        <h1>Ljud</h1>
      </div>
      {value && (
        <form
          className="panel form-grid"
          onSubmit={(e) => {
            e.preventDefault();
            void action.run(() => put('/api/settings/answer-sounds', value), 'Standardljuden är sparade.');
          }}
        >
          <h2 className="span-all">Standardljud för svar i alla quiz och pussel</h2>
          <p className="span-all muted">Används av alla steg där svarsljudet står på Standard. Ett steg kan välja ett eget ljud eller stänga av ljudet.</p>
          <label className="field">
            <span>Rätt svar</span>
            <EffectSelect value={value.ok} onChange={(ok) => setValue({ ...value, ok })} />
          </label>
          <Listen name={value.ok} />
          <label className="field">
            <span>Fel svar</span>
            <EffectSelect value={value.fail} onChange={(fail) => setValue({ ...value, fail })} />
          </label>
          <Listen name={value.fail} />
          <div className="span-all">
            <button className="btn btn--primary" disabled={action.busy}>
              Spara
            </button>
          </div>
        </form>
      )}
      <Feedback error={error ?? action.error} notice={action.notice} />
    </section>
  );
}

/** Ett valfritt ljud ur biblioteket (t.ex. när ett steg visas eller knappen trycks), med provlyssning. */
export function EffectField({ label, empty, value, onChange }: { label: string; empty: string; value: string; onChange: (v: string) => void }) {
  return (
    <div className="field">
      <span>{label}</span>
      <div className="row">
        <select value={value} onChange={(e) => onChange(e.target.value)}>
          <option value="">{empty}</option>
          <option value="off">Avstängt</option>
          {effects.map(([k, l]) => (
            <option key={k} value={k}>
              {l}
            </option>
          ))}
        </select>
        <Listen name={value} />
      </div>
    </div>
  );
}

/** Svarsljud per steg: Standard (globalt), Avstängt eller ett eget ljud ur biblioteket, med provlyssning. */
export function AnswerSoundField({ label, correct, value, onChange }: { label: string; correct: boolean; value: string; onChange: (v: string) => void }) {
  const [defaults, setDefaults] = useState(answerSoundDefaults());
  useEffect(() => {
    void loadAnswerSounds().then(() => setDefaults(answerSoundDefaults()));
  }, []);
  const standard = correct ? defaults.ok : defaults.fail;
  const label0 = EFFECTS[standard as keyof typeof EFFECTS] ?? standard;
  return (
    <div className="field">
      <span>{label}</span>
      <div className="row">
        <select value={value} onChange={(e) => onChange(e.target.value)}>
          <option value="">Standard ({label0})</option>
          <option value="off">Avstängt</option>
          {effects.map(([k, l]) => (
            <option key={k} value={k}>
              Eget: {l}
            </option>
          ))}
        </select>
        <Listen name={value || standard} />
      </div>
    </div>
  );
}
