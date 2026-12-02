import { sound } from '../../calendar/sound';

/**
 * Slädens ljud: bjällror och vind som tonar in och ut med slädens läge, och ibland ett ”Ho ho ho!”.
 * Inspelningarna är oförändrade; bara utvalda delar spelas (se docs/SOUND-CREDITS.md).
 * Följer kalenderns ljudknapp, tystnar vid film, dold flik och medan en lucka öppnas.
 */
interface Clip {
  src: string;
  from: number;
  to: number;
  volume: number;
}
const BELLS: Clip = { src: '/julljud/slade-bjallror.mp3', from: 16.4, to: 23.3, volume: 0.3 };
const WIND: Clip = { src: '/julljud/slade-vind.mp3', from: 0.5, to: 12.3, volume: 0.12 };
/** Tredje tagningen: bara ”Ho, ho, ho!”, före ”Merry Christmas”. */
const HOHO: Clip = { src: '/julljud/slade-hohoho.mp3', from: 15.05, to: 16.55, volume: 0.4 };
const HOHO_CHANCE = 0.7;
/** Hur stor del av färden som in- och uttoningen tar. */
const FADE = 0.28;

let shared: AudioContext | null = null;
/** Gemensam ljudmotor för alla turer. Volym via GainNode, eftersom iOS inte låter sidan ändra volume på ljudelement. */
function context(): AudioContext | null {
  if (!shared && typeof AudioContext !== 'undefined') shared = new AudioContext();
  if (shared?.state === 'suspended') void shared.resume().catch(() => undefined);
  return shared;
}

class Track {
  readonly el: HTMLAudioElement;
  private gain: GainNode | null = null;
  private started = false;
  constructor(readonly clip: Clip) {
    this.el = new Audio(clip.src);
    this.el.preload = 'auto';
    const ctx = context();
    if (ctx) {
      this.gain = ctx.createGain();
      this.gain.gain.value = 0;
      ctx.createMediaElementSource(this.el).connect(this.gain).connect(ctx.destination);
    } else this.el.volume = 0;
  }
  set level(v: number) {
    if (this.gain) this.gain.gain.value = v;
    else this.el.volume = v;
  }
  play() {
    if (!this.started) {
      this.started = true;
      this.el.currentTime = this.clip.from;
    }
    if (this.el.paused) void this.el.play().catch(() => undefined);
  }
  pause() {
    if (!this.el.paused) this.el.pause();
  }
  dispose() {
    this.el.pause();
    this.gain?.disconnect();
    this.el.removeAttribute('src');
    this.el.load();
  }
}

const ease = (t: number) => t * t * (3 - 2 * t);

export class SleighAudio {
  private bells = new Track(BELLS);
  private wind = new Track(WIND);
  private ho = new Track(HOHO);
  private hoAt = Math.random() < HOHO_CHANCE ? 0.3 + Math.random() * 0.25 : Infinity;
  private hoPlaying = false;

  /** p = slädens färd 0–1 över skärmen, hold = fryst (lucka öppnas). */
  update(p: number, hold: boolean) {
    if (hold || sound.quiet) {
      this.bells.pause();
      this.wind.pause();
      this.ho.pause();
      return;
    }
    const level = ease(Math.min(1, p / FADE)) * ease(Math.min(1, Math.max(0, 1 - p) / FADE));
    for (const t of [this.bells, this.wind]) {
      if (level <= 0.001) {
        t.pause();
        continue;
      }
      t.level = t.clip.volume * level;
      t.play();
      // Den valda delen går runt så länge släden syns.
      if (t.el.currentTime >= t.clip.to) t.el.currentTime = t.clip.from;
    }
    if (p >= this.hoAt) {
      this.hoAt = Infinity;
      this.hoPlaying = true;
      this.ho.level = HOHO.volume;
      this.ho.play();
    }
    if (this.hoPlaying) {
      const left = HOHO.to - this.ho.el.currentTime;
      if (left <= 0) {
        this.hoPlaying = false;
        this.ho.pause();
      } else {
        if (this.ho.el.paused) this.ho.play();
        if (left < 0.15) this.ho.level = HOHO.volume * (left / 0.15);
      }
    }
  }

  dispose() {
    this.bells.dispose();
    this.wind.dispose();
    this.ho.dispose();
  }
}
