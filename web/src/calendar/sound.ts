import { useSyncExternalStore } from 'react';
import { mediaUrl } from '../api';
import { castle } from './adventure/greveholm/castleAudio';
import { albert } from './adventure/albert/albertAudio';
import type { AdventureMusic, DoorContent } from '../types';

/** Färdiga inspelningar i /julljud. Källor och licenser: docs/SOUND-CREDITS.md. */
const file = (name: string) => `/julljud/${name}.mp3`;
export const CALENDAR_MUSIC = file('bjallerklang');
const DOOR_MUSIC = ['god-jul', 'sockerfen', 'o-tannenbaum', 'bjallerklang'].map(file);
/** Slottet har egen musik, vind och effekter, se castleAudio. */
const CASTLE = 'castle:';
const ADVENTURE_MUSIC: Record<AdventureMusic, string | null> = { none: null, magic: file('sockerfen'), sneaky: file('smygande'), triumph: file('jubel'), circus: file('cirkus'), castle: CASTLE, accordion: file('bjallerklang'), tension: file('o-tannenbaum'), waltz: file('kv-blomstervals'), oratorio: file('kv-jauchzet'), wizard: file('hw-trollkarl'), bells: file('hw-klockor'), valley: file('hw-dalen'), weasel: file('hw-vessla') };
const VOLUME = 0.3;
const DUCK = 0.2;
/** Cirkusmusiken är intensiv och ska ligga lågt i bakgrunden. */
const volumeOf = (src: string) => (src === file('cirkus') ? 0.15 : src === file('kv-jauchzet') || src === file('hw-klockor') ? 0.22 : VOLUME);
const MUTE_KEY = 'adventure-muted';

export type Effect = 'riv' | 'magi' | 'ratt' | 'fel';

export function adventureTrack(music: AdventureMusic, audioId: string | null) {
  return audioId ? mediaUrl(audioId) : ADVENTURE_MUSIC[music];
}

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
    // Musiken tonas in mjukt, och den förra tonas ut (fadeOut).
    this.music.volume = 0;
    this.fadeIn(this.music, volumeOf(src) * (this.ducked ? DUCK : 1));
    this.resume();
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
    if (this.music && this.src) this.music.volume = volumeOf(this.src) * (on ? DUCK : 1);
  }

  effect(name: Effect) {
    if (this.muted || this.held) return;
    const a = new Audio(file(name));
    a.volume = 0.7;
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
    if (this.music?.paused) void this.music.play().catch(() => undefined);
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
export const useMuted = () => useSyncExternalStore(sound.subscribe, () => sound.muted);
