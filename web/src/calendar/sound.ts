import { useSyncExternalStore } from 'react';
import { get, mediaUrl } from '../api';
import { castle } from './adventure/greveholm/castleAudio';
import { albert } from './adventure/albert/albertAudio';
import type { AdventureMusic, DoorContent } from '../types';
import { soundLevels } from './soundSettings';

/** Färdiga inspelningar i /julljud. Källor och licenser: docs/SOUND-CREDITS.md. */
const file = (name: string) => `/julljud/${name}.mp3`;
/** Upphovsrättsskyddad musik (egna köpta kopior) ligger i skyddad lagring och kräver inloggning, se CLAUDE.md. */
const own = (name: string) => `/api/protected/hp/${name}.mp3`;
export const CALENDAR_MUSIC = file('bjallerklang');
const DOOR_MUSIC = ['god-jul', 'sockerfen', 'o-tannenbaum', 'bjallerklang'].map(file);
/** Slottet har egen musik, vind och effekter, se castleAudio. */
const CASTLE = 'castle:';
const VOLUME = 0.3;
const DUCK = 0.2;

/**
 * Ljudhanterarens spår: fil och volym per musikval. Alla luckor väljer musik per steg (step.music) eller laddar upp
 * egen musik (step.audioId), och övergångarna tonas mjukt. Spår med own: true är upphovsrättsskyddad musik som inte
 * följer med projektet (Harry Potter-filmmusiken): användaren lägger in sin egen kopia. Saknas filen är det tyst och
 * det syns i konsolen och i admin – ingen annan musik spelas i stället.
 */
interface Track {
  src: string | null;
  volume?: number;
  own?: boolean;
}
const TRACKS: Record<AdventureMusic, Track> = {
  none: { src: null },
  magic: { src: file('sockerfen') },
  sneaky: { src: file('smygande') },
  triumph: { src: file('jubel') },
  circus: { src: file('cirkus'), volume: 0.15 },
  castle: { src: CASTLE },
  accordion: { src: file('bjallerklang') },
  tension: { src: file('o-tannenbaum') },
  waltz: { src: file('kv-blomstervals') },
  oratorio: { src: file('kv-jauchzet'), volume: 0.22 },
  wizard: { src: file('hw-trollkarl') },
  bells: { src: file('hw-klockor'), volume: 0.22 },
  valley: { src: file('hw-dalen') },
  weasel: { src: file('hw-vessla') },
  midnight: { src: '/api/protected/musik/midnatt.mp3', volume: 0.24 },
  dreams: { src: '/api/protected/musik/drommar.mp3', volume: 0.24 },
  journey: { src: '/api/protected/musik/fard.mp3', volume: 0.24 },
  frost: { src: '/api/protected/musik/frostvals.mp3', volume: 0.24 },
  'hp-hedwig': { src: own('hedwig'), volume: 0.22, own: true },
  'hp-sorting': { src: own('sorting'), volume: 0.26, own: true },
  'hp-potions': { src: own('potions'), volume: 0.28, own: true },
  'hp-wondrous': { src: own('wondrous'), volume: 0.22, own: true },
  'hp-christmas': { src: own('christmas'), volume: 0.24, own: true },
};
const volumeOf = (src: string) => Object.values(TRACKS).find((t) => t.src === src)?.volume ?? VOLUME;
const MUTE_KEY = 'adventure-muted';

/** Gemensamma ljudeffekter (web/public/julljud/<namn>.mp3) med etikett för admin, valbara i alla luckor. Se docs/MODULES.md. */
export const EFFECTS = {
  ratt: 'Rätt svar (klassisk)',
  fel: 'Fel svar (klassisk)',
  magi: 'Magi',
  riv: 'Riv',
  'trollstav-ratt': 'Trollstav: lyckad trollformel',
  'trollstav-fel': 'Trollstav: misslyckad trollformel',
} as const;
export type Effect = keyof typeof EFFECTS;
const isEffect = (name: string): name is Effect => name in EFFECTS;
/** Volym per effekt (före ljudinställningen); standard 0.7. Lägre för effekter som spelas över musik. */
const EFFECT_VOLUME: Partial<Record<Effect, number>> = { 'trollstav-ratt': 0.5, 'trollstav-fel': 0.45 };

export function adventureTrack(music: AdventureMusic, audioId: string | null) {
  return audioId ? mediaUrl(audioId) : (TRACKS[music]?.src ?? null);
}

/** Spår som inte gick att spela (filen saknas). */
const missing = new Set<string>();
export const missingTracks = () => [...missing];

/** Musik i en vanlig lucka. Har luckan eget ljud eller film är det tyst i bakgrunden. */
export function doorTrack({ door, blocks }: DoorContent) {
  if (blocks.some((b) => b.type === 'youtube' || b.type === 'audio')) return null;
  const n = /^\d+$/.test(door.label) ? Number(door.label) : door.label.length;
  return DOOR_MUSIC[n % DOOR_MUSIC.length];
}

class Sound {
  muted = readMuted();
  private music: HTMLAudioElement | null = null;
  private src: string | null = null;
  private held = false;
  private ducked = false;
  private listeners = new Set<() => void>();

  constructor() {
    // Webbläsare släpper fram ljud först efter ett klick; då startar den väntande musiken.
    albert.setAudible(!this.muted && !document.hidden);
    // Inställningarna (Inställningar i menyn) gäller direkt: volymen ändras och musiken pausas vid Av.
    soundLevels.subscribe(() => {
      if (this.music && this.src) this.music.volume = this.target(this.src);
      if (soundLevels.music() === 0) this.music?.pause();
      else this.resume();
      this.listeners.forEach((l) => l());
    });
    const unlock = () => this.resume();
    window.addEventListener('pointerdown', unlock);
    window.addEventListener('keydown', unlock);
    document.addEventListener('visibilitychange', () => (document.hidden ? this.silence() : this.resume()));
  }

  play(src: string | null) {
    if (src === this.src) return;
    this.src = src;
    this.fadeOut();
    if (src === CASTLE) castle.start();
    else castle.stop();
    if (!src) return;
    if (src === CASTLE) return this.resume();
    this.music = new Audio(src);
    this.music.loop = true;
    // Saknas filen blir det tyst; ingen annan musik spelas i stället.
    this.music.addEventListener('error', () => {
      if (missing.has(src)) return;
      missing.add(src);
      console.warn(`Musiken saknas: ${src}. Lägg in en egen kopia (admin: Egen musik, eller filen i web/public${src}).`);
    });
    // Musiken tonas in mjukt, och den förra tonas ut (fadeOut).
    this.music.volume = 0;
    this.fadeIn(this.music, this.target(src));
    this.resume();
  }

  /** Musikens volym: spårets egen nivå × inställd musikvolym där man är × sänkning medan någon pratar. */
  private target(src: string) {
    return volumeOf(src) * soundLevels.music() * (this.ducked ? DUCK : 1);
  }

  private fadeIn(el: HTMLAudioElement, target: number) {
    let steps = 20;
    const step = target / steps;
    const tick = () => {
      if (this.music !== el) return;
      el.volume = Math.min(target, el.volume + step);
      if (--steps > 0) window.setTimeout(tick, 60);
    };
    window.setTimeout(tick, 60);
  }

  /** Musiken sänks medan någon pratar, t.ex. Sprak i telefonen. */
  duck(on: boolean) {
    if (this.ducked === on) return;
    this.ducked = on;
    // Mjukt, på en halv sekund, så att musiken inte hoppar när någon börjar eller slutar prata.
    const el = this.music;
    if (!el || !this.src) return;
    const from = el.volume;
    const to = this.target(this.src);
    const t0 = performance.now();
    const tick = () => {
      if (this.music !== el || this.ducked !== on) return;
      const k = Math.min(1, (performance.now() - t0) / 500);
      el.volume = from + (to - from) * k;
      if (k < 1) requestAnimationFrame(tick);
    };
    tick();
  }

  effect(name: Effect) {
    const level = soundLevels.effects();
    if (this.muted || this.held || level === 0) return;
    const a = new Audio(file(name));
    a.volume = Math.min(1, (EFFECT_VOLUME[name] ?? 0.7) * level);
    void a.play().catch(() => undefined);
  }

  toggle = () => {
    this.muted = !this.muted;
    try {
      localStorage.setItem(MUTE_KEY, this.muted ? '1' : '0');
    } catch {
      /* lagring kan vara avstängd */
    }
    if (this.muted) this.silence();
    else this.resume();
    this.listeners.forEach((l) => l());
  };

  subscribe = (l: () => void) => {
    this.listeners.add(l);
    return () => this.listeners.delete(l);
  };

  /** Sant när inga ljud ska höras: avstängt, film spelas eller dold flik. Används av ljudeffekter som styr sig själva. */
  get quiet() {
    return this.muted || this.held || document.hidden;
  }

  /** Tyst så länge en film spelas. */
  hold(on: boolean) {
    if (this.held === on) return;
    this.held = on;
    if (on) this.silence();
    else this.resume();
  }

  private silence() {
    this.music?.pause();
    castle.setAudible(false);
    albert.setAudible(false);
  }

  private resume() {
    if (this.muted || this.held || document.hidden) {
      albert.setAudible(false);
      return castle.setAudible(false);
    }
    castle.setAudible(true);
    albert.setAudible(true);
    if (this.music?.paused && soundLevels.music() > 0) void this.music.play().catch(() => undefined);
  }

  private fadeOut() {
    const old = this.music;
    this.music = null;
    if (!old) return;
    let steps = 8;
    const step = old.volume / steps;
    const fade = () => {
      old.volume = Math.max(0, old.volume - step);
      if (--steps > 0) window.setTimeout(fade, 50);
      else {
        old.pause();
        old.removeAttribute('src');
        old.load();
      }
    };
    fade();
  }
}

function readMuted() {
  try {
    return localStorage.getItem(MUTE_KEY) === '1';
  } catch {
    return false;
  }
}

export const sound = new Sound();

/** Provlyssning i admin: spelas oavsett ljudknappen. */
export function previewEffect(name: string) {
  if (!isEffect(name)) return;
  const a = new Audio(file(name));
  a.volume = EFFECT_VOLUME[name] ?? 0.7;
  void a.play().catch(() => undefined);
}

/**
 * Svarsljud (den enda hanteraren för ljud vid rätt och fel svar, alla quiz och pussel). Stegets okSound/failSound:
 * '' = globalt standardljud (Admin → Ljud), 'off' = inget, annars ett ljud ur EFFECTS. Standardljuden hämtas en
 * gång per sidladdning, så ändringar i admin gäller alla steg med standardljud.
 */
export type AnswerSounds = { ok: string; fail: string };
let defaults: AnswerSounds = { ok: 'ratt', fail: 'fel' };
let loading: Promise<void> | null = null;
export const loadAnswerSounds = () =>
  (loading ??= get<AnswerSounds>('/api/settings/answer-sounds')
    .then((d) => void (defaults = d))
    .catch(() => undefined));
export const answerSoundDefaults = () => defaults;

export async function answerSound(step: { okSound?: string; failSound?: string }, correct: boolean) {
  await loadAnswerSounds();
  const chosen = (correct ? step.okSound : step.failSound) || (correct ? defaults.ok : defaults.fail);
  if (chosen !== 'off' && isEffect(chosen)) sound.effect(chosen);
}
export const useMuted = () => useSyncExternalStore(sound.subscribe, () => sound.muted);
