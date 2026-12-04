import { soundLevels } from '../../calendar/soundSettings';
import { sound } from '../../calendar/sound';
import { between } from '../parade/loop';

/**
 * Slädens ljud: korta bjällersekvenser med naturliga pauser, en mjuk vind och ibland ett ”Ho ho ho!”.
 * Allt tonar in när släden kommer och ut när den försvinner. Inspelningarna är oförändrade; bara utvalda delar
 * spelas (se docs/SOUND-CREDITS.md). Följer kalenderns ljudknapp och tystnar vid film, dold flik och medan en lucka öppnas.
 *
 * Ljudelementen och ljudmotorn skapas en gång och återanvänds för alla turer. Tidigare skapades nya element varje
 * tur: första turen kunde då starta innan sidan fått ett klick (motorn stod pausad hela turen), och varje tur fick
 * ladda och söka fram i filerna på nytt, så ljudet uteblev ibland.
 */
interface Clip {
  src: string;
  from: number;
  to: number;
  volume: number;
}
/** Bjällrorna skakas jämnt mellan 16,4 och 23,3 s. Varje sekvens börjar någonstans i den delen. */
const BELLS: Clip = { src: '/julljud/slade-bjallror.mp3', from: 16.4, to: 23.3, volume: 0.32 };
const WIND: Clip = { src: '/julljud/slade-vind.mp3', from: 0.5, to: 12.3, volume: 0.12 };
/** Tredje tagningen: bara ”Ho, ho, ho!”, före ”Merry Christmas”. */
const HOHO: Clip = { src: '/julljud/slade-hohoho.mp3', from: 15.05, to: 16.55, volume: 0.4 };
const HOHO_CHANCE = 0.7;
/** Bjällersekvenser och pauser mellan dem, i sekunder. */
const BURST = [0.9, 2.2];
const GAP = [0.6, 1.8];
/** Mjuk start och slut på varje sekvens. */
const BURST_FADE = 0.18;
/** Hur stor del av färden som in- och uttoningen tar. */
const FADE = 0.28;

class Track {
  readonly el: HTMLAudioElement;
  private gain: GainNode | null = null;

  constructor(
    readonly clip: Clip,
    ctx: AudioContext | null,
  ) {
    this.el = new Audio(clip.src);
    this.el.preload = 'auto';
    if (ctx) {
      this.gain = ctx.createGain();
      this.gain.gain.value = 0;
      ctx.createMediaElementSource(this.el).connect(this.gain).connect(ctx.destination);
    } else this.el.volume = 0;
  }
  /** Volym via GainNode, eftersom iOS inte låter sidan ändra volume på ljudelement. */
  set level(v: number) {
    if (this.gain) this.gain.gain.value = v;
    else this.el.volume = Math.max(0, Math.min(1, v));
  }
  seek(t: number) {
    this.el.currentTime = t;
  }
  play() {
    if (this.el.paused) void this.el.play().catch(() => undefined);
  }
  pause() {
    if (!this.el.paused) this.el.pause();
  }
}

/** Ljudbanken: skapas första gången släden får låta och lever sedan kvar. */
class Bank {
  readonly ctx: AudioContext | null = typeof AudioContext === 'undefined' ? null : new AudioContext();
  readonly bells = new Track(BELLS, this.ctx);
  readonly wind = new Track(WIND, this.ctx);
  readonly ho = new Track(HOHO, this.ctx);

  constructor() {
    // Ljudmotorn får starta först efter ett klick eller tangenttryck på sidan.
    const unlock = () => this.resume();
    window.addEventListener('pointerdown', unlock);
    window.addEventListener('keydown', unlock);
    this.wind.seek(WIND.from);
    this.bells.seek(BELLS.from);
    this.ho.seek(HOHO.from);
  }
  resume() {
    if (this.ctx?.state === 'suspended') void this.ctx.resume().catch(() => undefined);
  }
  silence() {
    this.bells.pause();
    this.wind.pause();
    this.ho.pause();
  }
}

let bank: Bank | null = null;

const ease = (t: number) => t * t * (3 - 2 * t);

/** Ljudet för en tur. */
export class SleighAudio {
  private bank = (bank ??= new Bank());
  private last = performance.now();
  private hoAt = Math.random() < HOHO_CHANCE ? 0.3 + Math.random() * 0.25 : Infinity;
  private hoPlaying = false;
  /** Pågående bjällersekvens: hur länge den varat och hur lång den ska bli. 0 = paus. */
  private burst = 0;
  private burstLength = 0;
  private gap = between([0.1, 0.5]);

  /** p = slädens färd 0–1 över skärmen, hold = fryst (lucka öppnas). */
  update(p: number, hold: boolean) {
    const now = performance.now();
    const dt = Math.min(0.1, (now - this.last) / 1000);
    this.last = now;
    const { bells, wind, ho } = this.bank;
    // Kalenderns ljudeffekt: följer kalenderns inställning och är tyst medan en lucka är öppen.
    const fx = soundLevels.calendarEffects();
    if (hold || sound.quiet || fx === 0) {
      this.bank.silence();
      return;
    }
    this.bank.resume();
    const level = fx * ease(Math.min(1, p / FADE)) * ease(Math.min(1, Math.max(0, 1 - p) / FADE));

    // Vind under hela färden, mycket svagt.
    if (level > 0.001) {
      if (wind.el.currentTime >= WIND.to || wind.el.currentTime < WIND.from) wind.seek(WIND.from);
      wind.level = WIND.volume * level;
      wind.play();
    } else wind.pause();

    // Bjällror i korta sekvenser med pauser emellan.
    if (this.burstLength > 0) {
      this.burst += dt;
      const left = this.burstLength - this.burst;
      if (left <= 0 || level <= 0.001) {
        bells.pause();
        this.burstLength = 0;
        this.gap = between(GAP);
      } else {
        const shape = ease(Math.min(1, this.burst / BURST_FADE, left / BURST_FADE));
        bells.level = BELLS.volume * level * shape;
        bells.play();
      }
    } else if (level > 0.05) {
      this.gap -= dt;
      if (this.gap <= 0) {
        this.burst = 0;
        this.burstLength = between(BURST);
        bells.level = 0;
        bells.seek(between([BELLS.from, BELLS.to - this.burstLength]));
        bells.play();
      }
    }

    // Ett ”Ho ho ho!” vid ungefär 70 % av turerna.
    if (p >= this.hoAt) {
      this.hoAt = Infinity;
      this.hoPlaying = true;
      ho.seek(HOHO.from);
      ho.level = HOHO.volume * fx;
      ho.play();
    }
    if (this.hoPlaying) {
      const left = HOHO.to - ho.el.currentTime;
      if (left <= 0) {
        this.hoPlaying = false;
        ho.pause();
      } else {
        ho.play();
        if (left < 0.15) ho.level = HOHO.volume * fx * (left / 0.15);
      }
    }
  }

  /** Turen är slut: tystna, men behåll ljudbanken till nästa tur. */
  dispose() {
    this.bank.silence();
  }
}
