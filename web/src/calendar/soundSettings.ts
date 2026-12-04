/**
 * Ljudinställningar per plats: huvudkalendern och inne i en lucka. Varje plats har musik och ljudeffekter med egen
 * av/på och volym (0–100). Av/på behåller vald volym. Ljudhanteraren (sound.ts) och temanas ljud (castleAudio,
 * albertAudio, hogwartsAudio) läser nivåerna här, så att ändringar hörs direkt. Sparas per användare på servern.
 */
export interface SoundProfile {
  music: boolean;
  musicVolume: number;
  effects: boolean;
  effectsVolume: number;
}
export interface SoundSettings {
  calendar: SoundProfile;
  door: SoundProfile;
}
export type SoundPlace = keyof SoundSettings;

const full = (): SoundProfile => ({ music: true, musicVolume: 100, effects: true, effectsVolume: 100 });
export const defaultSoundSettings = (): SoundSettings => ({ calendar: full(), door: full() });

const clamp = (v: unknown, d: number) => (typeof v === 'number' && Number.isFinite(v) ? Math.min(100, Math.max(0, Math.round(v))) : d);
function profile(p: Partial<SoundProfile> | undefined): SoundProfile {
  const d = full();
  return {
    music: typeof p?.music === 'boolean' ? p.music : d.music,
    musicVolume: clamp(p?.musicVolume, d.musicVolume),
    effects: typeof p?.effects === 'boolean' ? p.effects : d.effects,
    effectsVolume: clamp(p?.effectsVolume, d.effectsVolume),
  };
}
/** Tål saknade eller felaktiga värden (t.ex. från en äldre version). */
export function normalizeSoundSettings(s: unknown): SoundSettings {
  const o = (s ?? {}) as Partial<SoundSettings>;
  return { calendar: profile(o.calendar), door: profile(o.door) };
}

let settings = defaultSoundSettings();
let place: SoundPlace = 'calendar';
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());

export const soundLevels = {
  get settings() {
    return settings;
  },
  set(next: SoundSettings) {
    settings = normalizeSoundSettings(next);
    emit();
  },
  get place() {
    return place;
  },
  setPlace(p: SoundPlace) {
    if (p === place) return;
    place = p;
    emit();
  },
  /** Musikens nivå 0–1 där man är just nu. */
  music() {
    const p = settings[place];
    return p.music ? p.musicVolume / 100 : 0;
  },
  /** Ljudeffekternas nivå 0–1 där man är just nu. */
  effects() {
    const p = settings[place];
    return p.effects ? p.effectsVolume / 100 : 0;
  },
  /**
   * Kalenderns egna ljudeffekter (tomten och släden, bjällror, tåget och andra animationer i huvudkalendern). Följer
   * alltid kalenderns inställning och är tysta medan en lucka är öppen.
   */
  calendarEffects() {
    const p = settings.calendar;
    return place === 'calendar' && p.effects ? p.effectsVolume / 100 : 0;
  },
  subscribe(l: () => void) {
    listeners.add(l);
    return () => listeners.delete(l);
  },
};
