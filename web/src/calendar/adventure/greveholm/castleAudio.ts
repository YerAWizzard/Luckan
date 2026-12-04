import { soundLevels } from '../../soundSettings';
/**
 * Slottets ljud: färdiga inspelningar i /julljud, källor och licenser i docs/SOUND-CREDITS.md.
 * Musik och vind strömmas. Effekterna är korta och avkodas en gång, så att rätt läte kan klippas ut ur varje fil.
 */
export type CastleEffect = 'creak' | 'lid' | 'boo' | 'laugh' | 'rattle' | 'dial' | 'unlock' | 'fanfare' | 'tick';

const FILES = ['roster', 'spoke', 'wooo', 'gubbskratt', 'fniss', 'port', 'klocka', 'kistlock', 'skatt', 'fanfar'] as const;
type File = (typeof FILES)[number];
const url = (name: string) => `/julljud/gh-${name}.mp3`;

/** Ett läte: fil, start och längd i sekunder, volym och hur långt in det ska höras. */
interface Clip {
  file: File;
  from: number;
  len: number;
  vol: number;
  at?: number;
}
const clip = (file: File, from: number, len: number, vol: number, at = 0): Clip => ({ file, from, len, vol, at });

/** Varje effekt har ett eller flera alternativ; ett väljs på måfå. */
const CLIPS: Record<CastleEffect, Clip[][]> = {
  creak: [[clip('port', 0, 5, 2)]],
  lid: [[clip('port', 4, 3.6, 2.2)]],
  boo: [
    [clip('roster', 0.5, 2.5, 0.65)],
    [clip('roster', 4, 2.6, 0.65)],
    [clip('roster', 7.5, 3.6, 0.65)],
    [clip('roster', 12.2, 3.4, 0.55)],
    [clip('roster', 16.2, 4.6, 0.55)],
    [clip('spoke', 0.2, 2.6, 1)],
    [clip('wooo', 0, 3.27, 0.3)],
  ],
  laugh: [[clip('gubbskratt', 0, 2.8, 0.8)], [clip('fniss', 0, 1, 0.6)]],
  rattle: [[clip('kistlock', 1, 1.6, 1.4), clip('kistlock', 3, 0.3, 0.9, 0.5)]],
  dial: [[clip('kistlock', 3, 0.22, 0.5)]],
  unlock: [[clip('kistlock', 3, 0.3, 1), clip('kistlock', 4.4, 0.5, 1, 0.4)]],
  fanfare: [[clip('skatt', 0, 3.6, 0.7), clip('fanfar', 0, 3, 0.8, 0.6)]],
  tick: [[clip('klocka', 1, 7, 0.7)]],
};

const MUSIC_VOLUME = 0.16;
const WIND_VOLUME = 0.1;
/** Låten tonar ut på slutet; nästa varv börjar strax före så att musiken aldrig tystnar. */
const MUSIC_OVERLAP = 6.5;

const rnd = (a: number, b: number) => a + Math.random() * (b - a);

interface Stream {
  el: HTMLAudioElement;
  gain: GainNode;
}

class CastleAudio {
  private ctx: AudioContext | null = null;
  private master!: GainNode;
  private bus!: GainNode;
  private fx!: GainNode;
  private buffers = new Map<File, Promise<AudioBuffer | null>>();
  private tracks: Stream[] = [];
  private playing = 0;
  private wind!: Stream;
  private last = -1;
  private wanted = false;
  private audible = true;
  private timer = 0;
  private sleep = 0;

  start() {
    this.wanted = true;
    this.update();
  }

  stop() {
    this.wanted = false;
    this.update();
  }

  /** Falskt när ljudet är avstängt, fliken dold eller en film spelas. */
  setAudible(on: boolean) {
    if (on === this.audible) return;
    this.audible = on;
    this.update();
  }

  /** Webbläsaren släpper fram ljud först vid ett klick. */
  private unlock = () => {
    if (!this.wanted || !this.audible || !this.ctx) return;
    if (this.ctx.state !== 'running') void this.ctx.resume().catch(() => undefined);
    this.resumeStreams();
  };

  private update() {
    window.clearTimeout(this.timer);
    window.clearTimeout(this.sleep);
    if (this.wanted && this.audible) {
      if (!this.ctx && !this.create()) return;
      void this.ctx!.resume().catch(() => undefined);
      this.resumeStreams();
      this.fade(this.master, 1, 1.5);
      this.plan();
    } else if (this.ctx) {
      this.fade(this.master, 0, 0.5);
      this.sleep = window.setTimeout(() => {
        for (const s of [...this.tracks, this.wind]) s.el.pause();
        void this.ctx?.suspend().catch(() => undefined);
      }, 700);
    }
  }

  private resumeStreams() {
    for (const s of [this.tracks[this.playing], this.wind]) if (s.el.paused) void s.el.play().catch(() => undefined);
  }

  private fade(node: GainNode, to: number, seconds: number) {
    const t = this.ctx!.currentTime;
    const now = node.gain.value;
    node.gain.cancelScheduledValues(t);
    node.gain.setValueAtTime(now, t);
    node.gain.linearRampToValueAtTime(to, t + seconds);
  }

  private create() {
    if (typeof AudioContext === 'undefined') return false;
    const ctx = new AudioContext();
    this.ctx = ctx;
    this.master = ctx.createGain();
    this.master.gain.value = 0;
    this.master.connect(ctx.destination);
    // Inställningarna: vind och musik följer musikvolymen, effekterna effektvolymen (soundSettings.ts).
    this.bus = ctx.createGain();
    this.fx = ctx.createGain();
    this.bus.connect(this.master);
    this.fx.connect(this.master);
    const levels = () => {
      this.bus.gain.value = soundLevels.music();
      this.fx.gain.value = soundLevels.effects();
    };
    levels();
    soundLevels.subscribe(levels);
    // Volymen styrs av ljudgrafen, eftersom iOS bortser från volymen på själva ljudelementet.
    const stream = (name: string, volume: number): Stream => {
      const el = new Audio(url(name));
      const gain = ctx.createGain();
      gain.gain.value = volume;
      ctx.createMediaElementSource(el).connect(gain).connect(this.bus);
      return { el, gain };
    };
    this.wind = stream('vind', WIND_VOLUME);
    this.wind.el.loop = true;
    this.tracks = [stream('musik', MUSIC_VOLUME), stream('musik', 0)];
    this.tracks[1].el.preload = 'none';
    this.tracks.forEach((s, i) => s.el.addEventListener('timeupdate', () => this.loopMusic(i)));
    for (const s of this.tracks) s.el.addEventListener('ended', () => this.resumeMusicIfSilent());
    for (const f of FILES) void this.load(f);
    for (const e of ['click', 'touchend', 'keydown']) window.addEventListener(e, this.unlock);
    return true;
  }

  private loopMusic(i: number) {
    const { el, gain } = this.tracks[i];
    if (i !== this.playing || !el.duration || el.currentTime < el.duration - MUSIC_OVERLAP) return;
    this.playing = 1 - i;
    const next = this.tracks[this.playing];
    next.el.currentTime = 0;
    void next.el.play().catch(() => undefined);
    this.fade(gain, 0, MUSIC_OVERLAP - 1);
    this.fade(next.gain, MUSIC_VOLUME, 3);
  }

  /** Skyddsnät om övergången inte fick starta. */
  private resumeMusicIfSilent() {
    if (this.wanted && this.audible) this.resumeStreams();
  }

  private load(file: File) {
    let p = this.buffers.get(file);
    if (!p) {
      p = fetch(url(file))
        .then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(new Error(String(r.status)))))
        .then((b) => this.ctx!.decodeAudioData(b))
        .catch(() => {
          this.buffers.delete(file);
          return null;
        });
      this.buffers.set(file, p);
    }
    return p;
  }

  /** Slumpmässiga läten. Ofta ett Buuuu, ibland ett fniss, en dörr eller klockan i hallen. */
  private plan() {
    this.timer = window.setTimeout(() => {
      const r = Math.random();
      if (r < 0.42) this.effect('boo', 0.6);
      else if (r < 0.64) this.effect('laugh', 0.5);
      else if (r < 0.82) this.effect('creak', 0.5);
      else this.effect('tick', 0.8);
      this.plan();
    }, rnd(11000, 24000));
  }

  effect(name: CastleEffect, volume = 1) {
    if (!this.ctx || !this.wanted || !this.audible) return;
    const choices = CLIPS[name];
    let i = Math.floor(Math.random() * choices.length);
    // Samma Buuuu två gånger i rad låter som en slinga.
    if (name === 'boo') {
      if (i === this.last) i = (i + 1) % choices.length;
      this.last = i;
    }
    const asked = performance.now();
    for (const c of choices[i]) {
      void this.load(c.file).then((buffer) => {
        // Ett läte som kommer för sent hör inte ihop med det man ser.
        if (buffer && this.wanted && this.audible && performance.now() - asked < 2500) this.sound(buffer, c, volume);
      });
    }
  }

  private sound(buffer: AudioBuffer, c: Clip, volume: number) {
    const ctx = this.ctx!;
    const t = ctx.currentTime + 0.02 + (c.at ?? 0);
    const len = Math.min(c.len, buffer.duration - c.from);
    const edge = Math.min(0.04, len / 4);
    const tail = Math.min(0.35, len / 3);
    const s = ctx.createBufferSource();
    const g = ctx.createGain();
    s.buffer = buffer;
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(c.vol * volume, t + edge);
    g.gain.setValueAtTime(c.vol * volume, t + len - tail);
    g.gain.linearRampToValueAtTime(0, t + len);
    s.connect(g).connect(this.fx);
    s.start(t, c.from, len);
  }
}

export const castle = new CastleAudio();
