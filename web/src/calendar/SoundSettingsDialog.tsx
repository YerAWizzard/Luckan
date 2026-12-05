import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { get, put } from '../api';
import { Modal } from '../admin/common';
import { useAuth } from '../auth';
import { PLAYER_AVATARS } from './playerAvatar';
import type { PlayerGender } from '../types';
import { defaultSoundSettings, normalizeSoundSettings, soundLevels, type SoundPlace, type SoundProfile, type SoundSettings } from './soundSettings';

/** Hämtar användarens sparade ljudinställningar (vid inloggning eller när kalendern öppnas). */
export async function loadSoundSettings() {
  try {
    const { settings } = await get<{ settings: unknown }>('/api/auth/sound-settings');
    soundLevels.set(normalizeSoundSettings(settings));
  } catch {
    soundLevels.set(defaultSoundSettings());
  }
}

const SECTIONS: { place: SoundPlace; title: string; text: string }[] = [
  { place: 'calendar', title: 'Kalenderns bakgrundsljud', text: 'När du är i huvudkalendern.' },
  { place: 'door', title: 'Luckans innehåll', text: 'När du är inne i en lucka.' },
];

/** Inställningar i menyn: musik och ljudeffekter för kalendern och luckorna. Ändringar hörs direkt och sparas per användare. */
export function SoundSettingsDialog({ onClose }: { onClose: () => void }) {
  const settings = useSyncExternalStore(soundLevels.subscribe, () => soundLevels.settings);
  const timer = useRef<number>(0);

  function save(next: SoundSettings) {
    soundLevels.set(next);
    window.clearTimeout(timer.current);
    // Sparas strax efter sista ändringen, så att ett draget reglage inte ger ett anrop per steg.
    timer.current = window.setTimeout(() => void put('/api/auth/sound-settings', next).catch(() => undefined), 400);
  }
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const change = (place: SoundPlace, patch: Partial<SoundProfile>) => save({ ...settings, [place]: { ...settings[place], ...patch } });

  return (
    <Modal title="Inställningar" onClose={onClose}>
      <div className="ds-settings">
        {SECTIONS.map(({ place, title, text }) => {
          const p = settings[place];
          return (
            <section key={place} className="ds-settings__section" aria-labelledby={`ljud-${place}`}>
              <h3 id={`ljud-${place}`}>{title}</h3>
              <p className="ds-settings__hint">{text}</p>
              <SoundRow label="Musik" on={p.music} volume={p.musicVolume} onToggle={(music) => change(place, { music })} onVolume={(musicVolume) => change(place, { musicVolume })} />
              <SoundRow label="Ljudeffekter" on={p.effects} volume={p.effectsVolume} onToggle={(effects) => change(place, { effects })} onVolume={(effectsVolume) => change(place, { effectsVolume })} />
            </section>
          );
        })}
        <PlayerSection />
        <div className="ds-actions">
          <button type="button" className="btn btn--ghost" onClick={() => save(defaultSoundSettings())}>
            Återställ standardinställningar
          </button>
          <button type="button" className="btn btn--primary" onClick={onClose}>
            Klar
          </button>
        </div>
      </div>
    </Modal>
  );
}

/** Din figur i äventyren: Man eller Kvinna. Sparas på kontot och styr spelaravataren i dialogerna. */
function PlayerSection() {
  const { me, refresh } = useAuth();
  const [busy, setBusy] = useState(false);
  const current = me?.playerGender || '';
  async function choose(playerGender: PlayerGender) {
    setBusy(true);
    try {
      await put('/api/auth/player', { playerGender });
      await refresh();
    } catch {
      /* valet behålls som tidigare */
    } finally {
      setBusy(false);
    }
  }
  return (
    <section className="ds-settings__section" aria-labelledby="spelarfigur">
      <h3 id="spelarfigur">Din figur i äventyren</h3>
      <p className="ds-settings__hint">Visas som du i luckornas dialoger.</p>
      <div className="ds-settings__avatars" role="radiogroup" aria-label="Din figur">
        {(Object.entries(PLAYER_AVATARS) as [Exclude<PlayerGender, ''>, { label: string; src: string }][]).map(([value, a]) => (
          <button key={value} type="button" role="radio" aria-checked={current === value} disabled={busy} className={`ds-settings__avatar ${current === value ? 'is-selected' : ''}`} onClick={() => void choose(value)}>
            <img src={a.src} alt="" />
            <span>{a.label}</span>
          </button>
        ))}
      </div>
    </section>
  );
}

function SoundRow({ label, on, volume, onToggle, onVolume }: { label: string; on: boolean; volume: number; onToggle: (on: boolean) => void; onVolume: (v: number) => void }) {
  return (
    <div className={`ds-settings__row ${on ? '' : 'is-off'}`}>
      <label className="ds-switch">
        <input type="checkbox" role="switch" checked={on} onChange={(e) => onToggle(e.target.checked)} />
        <span className="ds-switch__track" aria-hidden="true" />
        <span className="ds-switch__label">{label}</span>
      </label>
      <label className="ds-slider">
        <span className="visually-hidden">{label}: volym</span>
        <input type="range" min={0} max={100} step={1} value={volume} onChange={(e) => onVolume(Number(e.target.value))} style={{ '--v': `${volume}%` } as React.CSSProperties} />
        <output className="ds-slider__value">{volume} %</output>
      </label>
    </div>
  );
}
