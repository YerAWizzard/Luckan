import { post } from '../../api';
import type { SecretConfig, SecretConfigLine } from '../../types';
import { Feedback, formatDateTime, MediaField, useAction, useLoad } from '../common';
import { EffectField } from '../SoundsAdmin';
import { MUSIC } from './AdventureForm';
import { Text } from './fields';

function LineFields({ label, lines, onChange, sets }: { sets?: boolean; label: string; lines: SecretConfigLine[]; onChange: (l: SecretConfigLine[]) => void }) {
  return (
    <fieldset className="adv-step span-all">
      <legend>{label}</legend>
      {lines.map((l, i) => {
        const patch = (p: Partial<SecretConfigLine>) => onChange(lines.map((x, j) => (j === i ? { ...x, ...p } : x)));
        return (
          <div key={i} className="form-grid">
            <Text label={`Replik ${i + 1}: vem talar`} value={l.speaker ?? ''} onChange={(speaker) => patch({ speaker })} />
            <Text label="Text" value={l.text} onChange={(text) => patch({ text })} />
            <MediaField label="Bild på den som talar" value={l.mediaId} onChange={(mediaId) => patch({ mediaId })} defaultCategory="figurer" />
            <label className="field">
              <span>Sida</span>
              <select value={l.side ?? 'left'} onChange={(e) => patch({ side: e.target.value as 'left' | 'right' })}>
                <option value="left">Vänster</option>
                <option value="right">Höger</option>
              </select>
            </label>
            <Text label="Röstfil (adress som börjar med /, tomt = inspelning för texten)" value={l.voice ?? ''} onChange={(voice) => patch({ voice })} />
            <EffectField label="Ljud när repliken visas" empty="Inget" value={l.sound ?? ''} onChange={(sound) => patch({ sound })} />
            {sets && (
              <label className="field">
                <span>Uppsättning (A och B visas växelvis)</span>
                <select value={l.set ?? ''} onChange={(e) => patch({ set: (e.target.value || undefined) as 'A' | 'B' | undefined })}>
                  <option value="">Alltid</option>
                  <option value="A">A</option>
                  <option value="B">B</option>
                </select>
              </label>
            )}
            <button type="button" className="btn btn--small btn--ghost" onClick={() => onChange(lines.filter((_, j) => j !== i))}>
              Ta bort replik {i + 1}
            </button>
          </div>
        );
      })}
      <button type="button" className="btn btn--small" onClick={() => onChange([...lines, { speaker: '', text: '' }])}>
        + Replik
      </button>
    </fieldset>
  );
}

/** Luckans hemliga konfiguration (doors.style.secret). Sparas med knappen Spara lucka. */
export function SecretFields({ value, onChange }: { value: SecretConfig | null; onChange: (v: SecretConfig | null) => void }) {
  const set = (p: Partial<SecretConfig>) => value && onChange({ ...value, ...p });
  const surprise = value?.surprise ?? {};
  const countdown = value?.countdown ?? {};
  return (
    <div className="span-all">
      <label className="check">
        <input type="checkbox" checked={!!value} onChange={(e) => onChange(e.target.checked ? { afterDoor: '', delay: 10, notBefore: '10:00', minHoursAfterOpen: 2 } : null)} />
        <span>Hemlig bonuslucka (syns först efter en överraskning)</span>
      </label>
      {value && (
        <div className="form-grid">
          <Text label="Avslöjas när lucka (namn/nummer) är slutförd" value={value.afterDoor} onChange={(afterDoor) => set({ afterDoor })} />
          <Text type="number" label="Fördröjning efter slutförandet (sekunder)" value={String(value.delay ?? 10)} onChange={(v) => set({ delay: Math.max(0, Number(v) || 0) })} />
          <Text type="time" label="Kan öppnas tidigast kl. (på luckans datum)" value={value.notBefore ?? '00:00'} onChange={(notBefore) => set({ notBefore: notBefore || '00:00' })} />
          <Text type="number" label="Och minst så många timmar efter att luckan ovan öppnades" value={String(value.minHoursAfterOpen ?? 0)} onChange={(v) => set({ minHoursAfterOpen: Math.max(0, Number(v) || 0) })} />
          <MediaField label="Överraskningen: bild som flyger över kalendern (tom = ljussken)" value={surprise.flyerMediaId} onChange={(flyerMediaId) => set({ surprise: { ...surprise, flyerMediaId } })} />
          <EffectField label="Ljud under flygningen" empty="Inget" value={surprise.sound ?? ''} onChange={(sound) => set({ surprise: { ...surprise, sound } })} />
          <EffectField label="Ljud när luckan visar sig" empty="Inget" value={surprise.arriveSound ?? ''} onChange={(arriveSound) => set({ surprise: { ...surprise, arriveSound } })} />
          <label className="field">
            <span>Musik under överraskningen</span>
            <select value={surprise.music ?? ''} onChange={(e) => set({ surprise: { ...surprise, music: e.target.value } })}>
              <option value="">Kalenderns musik</option>
              {Object.entries(MUSIC).map(([v, l]) => (
                <option key={v} value={v}>
                  {l}
                </option>
              ))}
            </select>
          </label>
          <MediaField label="Figur vid replikerna, t.ex. Max (tom = ingen)" value={surprise.petMediaId} onChange={(petMediaId) => set({ surprise: { ...surprise, petMediaId } })} defaultCategory="figurer" />
          <Text label="Överraskningens slutknapp" value={surprise.button ?? ''} onChange={(button) => set({ surprise: { ...surprise, button } })} placeholder="Titta på kalendern" />
          <LineFields label="Överraskningens repliker" lines={surprise.lines ?? []} onChange={(lines) => set({ surprise: { ...surprise, lines } })} />
          <Text label="Nedräkningens rubrik (för tidigt klick)" value={countdown.title ?? ''} onChange={(title) => set({ countdown: { ...countdown, title } })} />
          <LineFields sets label="Nedräkningens repliker" lines={countdown.lines ?? []} onChange={(lines) => set({ countdown: { ...countdown, lines } })} />
        </div>
      )}
    </div>
  );
}

/** Status per användare för en sparad hemlig lucka: återställ överraskningen eller ta bort väntetiden. */
export function SecretStatus({ calId, doorId }: { calId: string; doorId: string }) {
  const url = `/api/admin/calendars/${calId}/doors/${doorId}/secret`;
  const { data, error, reload } = useLoad<{ users: { id: string; name: string; completedAt?: string; seen?: string; bypass?: boolean }[] }>(url);
  const action = useAction();
  const run = (userId: string, what: 'reset' | 'bypass') =>
    action.run(async () => {
      await post(url, { userId, action: what });
      await reload();
    }, what === 'reset' ? 'Överraskningen är återställd' : 'Väntetiden är borttagen');
  return (
    <div className="panel">
      <h3>Den hemliga luckan per användare</h3>
      <Feedback error={error ?? action.error} notice={action.notice} />
      {data?.users.map((u) => (
        <div key={u.id} className="row row--between row--wrap">
          <span>
            {u.name}: {u.seen ? `visad ${formatDateTime(u.seen)}` : u.completedAt ? 'väntar på överraskningen' : 'inte avslöjad'}
            {u.bypass ? ' · utan väntetid' : ''}
          </span>
          <span>
            <button type="button" className="btn btn--small btn--ghost" disabled={action.busy} onClick={() => run(u.id, 'reset')}>
              Återställ
            </button>{' '}
            <button type="button" className="btn btn--small" disabled={action.busy || u.bypass} onClick={() => run(u.id, 'bypass')}>
              Kringgå väntetid
            </button>
          </span>
        </div>
      ))}
    </div>
  );
}
