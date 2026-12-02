/**
 * Ljudeffekter och röster i Albert & Herberts jul. Bakgrundsmusiken är riktiga inspelningar och spelas av sound.ts.
 * Telefon, trumvirvel och cymbal är inspelningar (RECORDED); några korta pip och vinstfanfaren skapas med Web Audio.
 * Sprak och Albert spelar inspelade repliker ur /julljud/rost, med webbläsarens talsyntes som reserv.
 */
export type AlbertEffect = 'ring' | 'connect' | 'hangup' | 'beep' | 'compute' | 'glitch' | 'fifty' | 'snap' | 'fanfare' | 'sparkle' | 'drum';

const FX_VOLUME = 0.55;
const midi = (n: number) => 440 * 2 ** ((n - 69) / 12);

/** Inspelade repliker: filnamnet är en kort kontrollsumma av texten (samma som i server/src/scripts/voiceLines.ts). */
const VOICE_DIR = '/julljud/rost/';
export function voiceKey(text: string) {
  let h = 0x811c9dc5;
  for (const c of text.normalize('NFC')) {
    h ^= c.codePointAt(0)!;
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h.toString(16).padStart(8, '0');
}
let clipList: Promise<Set<string>> | null = null;
function voiceClips() {
  clipList ??= fetch(VOICE_DIR + 'index.json')
    .then((r) => (r.ok ? r.json() : []))
    .then((keys: unknown) => new Set(Array.isArray(keys) ? keys.map(String) : []))
    .catch(() => new Set<string>());
  return clipList;
}

/** Riktiga inspelningar från Wikimedia Commons (docs/SOUND-CREDITS.md). Bara en bit av varje spelas. Övriga effekter är korta syntetiska pip. */
interface Recording {
  src: string;
  from: number;
  ms: number;
  volume: number;
}
const RECORDED: Partial<Record<AlbertEffect, Recording>> = {
  ring: { src: '/julljud/ah-ring.mp3', from: 0, ms: 1650, volume: 0.18 },
  connect: { src: '/julljud/ah-connect.mp3', from: 0, ms: 1100, volume: 0.45 },
  compute: { src: '/julljud/ah-connect.mp3', from: 3, ms: 900, volume: 0.35 },
  hangup: { src: '/julljud/ah-busy.mp3', from: 0, ms: 2200, volume: 0.5 },
  drum: { src: '/julljud/ah-drum.mp3', from: 0, ms: 1600, volume: 0.7 },
  fifty: { src: '/julljud/ah-crash.mp3', from: 0, ms: 2000, volume: 0.55 },
};

const wait = (ms: number) => new Promise<void>((r) => window.setTimeout(r, ms));

class AlbertAudio {
  private ctx: AudioContext | null = null;
  private master!: GainNode;
  private music!: GainNode;
  private noise!: AudioBuffer;
  private audible = false;
  private voices: SpeechSynthesisVoice[] = [];
  private clip: HTMLAudioElement | null = null;

  /** Falskt när ljudet är avstängt, fliken dold eller en film spelas. */
  setAudible(on: boolean) {
    if (on === this.audible) return;
    this.audible = on;
    if (!on) this.hush();
    if (this.ctx) this.ramp(this.master.gain, on ? 1 : 0, on ? 0.2 : 0.4);
  }

  private create() {
    if (this.ctx) return true;
    if (typeof AudioContext === 'undefined') return false;
    const ctx = new AudioContext();
    this.ctx = ctx;
    this.master = ctx.createGain();
    this.master.gain.value = 0;
    this.master.connect(ctx.destination);
    this.music = ctx.createGain();
    this.music.gain.value = FX_VOLUME;
    this.music.connect(this.master);
    this.noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const d = this.noise.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    for (const e of ['click', 'touchend', 'keydown']) window.addEventListener(e, this.unlock);
    return true;
  }

  private unlock = () => {
    if (this.audible && this.ctx && this.ctx.state !== 'running') void this.ctx.resume().catch(() => undefined);
  };

  private ramp(param: AudioParam, to: number, seconds: number) {
    const t = this.ctx!.currentTime;
    param.cancelScheduledValues(t);
    param.setValueAtTime(param.value, t);
    param.linearRampToValueAtTime(to, t + seconds);
  }

  private thump(t: number, vol: number) {
    const ctx = this.ctx!;
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.frequency.setValueAtTime(90, t);
    o.frequency.exponentialRampToValueAtTime(42, t + 0.18);
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.25);
    o.connect(g).connect(this.music);
    o.start(t);
    o.stop(t + 0.3);
  }

  private tick(t: number, vol: number, out: AudioNode = this.music) {
    const ctx = this.ctx!;
    const s = ctx.createBufferSource();
    s.buffer = this.noise;
    const f = ctx.createBiquadFilter();
    f.type = 'highpass';
    f.frequency.value = 6000;
    const g = ctx.createGain();
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.05);
    s.connect(f).connect(g).connect(out);
    s.start(t, Math.random() * 0.5, 0.06);
  }

  private tone(freq: number, t: number, len: number, vol: number, type: OscillatorType, out: AudioNode = this.music, to?: number) {
    const ctx = this.ctx!;
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq, t);
    if (to) o.frequency.exponentialRampToValueAtTime(to, t + len);
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(vol, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.001, t + len);
    o.connect(g).connect(out);
    o.start(t);
    o.stop(t + len + 0.05);
  }

  private whoosh(t: number, len: number, vol: number, from: number, to: number) {
    const ctx = this.ctx!;
    const s = ctx.createBufferSource();
    s.buffer = this.noise;
    s.loop = true;
    const f = ctx.createBiquadFilter();
    f.type = 'bandpass';
    f.Q.value = 1.5;
    f.frequency.setValueAtTime(from, t);
    f.frequency.exponentialRampToValueAtTime(to, t + len);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(vol, t + len * 0.4);
    g.gain.linearRampToValueAtTime(0, t + len);
    s.connect(f).connect(g).connect(this.master);
    s.start(t);
    s.stop(t + len + 0.05);
  }

  /** Spelar en bit av en inspelning och tonar ut den. */
  private recording({ src, from, ms, volume }: Recording) {
    const audio = new Audio(src);
    audio.volume = volume;
    audio.currentTime = from;
    void audio.play().catch(() => undefined);
    // Uttoningen börjar 300 ms före slutet. Stängs ljudet av tystnar klippet direkt.
    window.setTimeout(() => {
      const step = window.setInterval(() => {
        if (!this.audible || audio.volume <= 0.05) {
          window.clearInterval(step);
          audio.pause();
        } else audio.volume = Math.max(0, audio.volume - volume / 6);
      }, 50);
    }, Math.max(0, ms - 300));
  }

  effect(name: AlbertEffect) {
    if (!this.audible) return;
    const rec = RECORDED[name];
    if (rec) return this.recording(rec);
    if (!this.create()) return;
    const ctx = this.ctx!;
    void ctx.resume().catch(() => undefined);
    this.ramp(this.master.gain, 1, 0.05);
    const t = ctx.currentTime + 0.02;
    const out = this.master;
    switch (name) {
      case 'ring': {
        // En gammal telefonklocka: två toner som slås snabbt mot varandra.
        for (let i = 0; i < 22; i++) {
          this.tone(1040, t + i * 0.05, 0.045, 0.07, 'square', out);
          this.tone(1390, t + i * 0.05 + 0.025, 0.04, 0.05, 'square', out);
        }
        break;
      }
      case 'connect':
        this.tick(t, 0.5, out);
        [660, 880, 1320].forEach((f, i) => this.tone(f, t + 0.15 + i * 0.09, 0.08, 0.08, 'square', out));
        break;
      case 'hangup':
        for (let i = 0; i < 3; i++) this.tone(425, t + i * 0.36, 0.2, 0.09, 'sine', out);
        break;
      case 'beep':
        for (let i = 0; i < 3; i++) this.tone(500 + Math.random() * 1100, t + i * 0.09, 0.07, 0.06, 'square', out);
        break;
      case 'compute':
        for (let i = 0; i < 26; i++) this.tone(300 + Math.random() * 1800, t + i * 0.065, 0.05, 0.04, i % 2 ? 'square' : 'triangle', out);
        break;
      case 'glitch':
        this.tone(1300, t, 0.6, 0.07, 'sawtooth', out, 70);
        for (let i = 0; i < 6; i++) this.tone(200 + Math.random() * 300, t + 0.1 * i, 0.06, 0.05, 'square', out);
        break;
      case 'fifty':
        this.whoosh(t, 0.5, 0.25, 400, 5000);
        this.tone(140, t + 0.38, 0.35, 0.35, 'sine', out, 50);
        this.tone(140, t + 0.62, 0.35, 0.35, 'sine', out, 50);
        break;
      case 'snap':
        this.tick(t, 0.9, out);
        this.tone(900, t, 0.15, 0.12, 'triangle', out, 220);
        break;
      case 'sparkle':
        [76, 79, 83, 88, 91].forEach((n, i) => this.tone(midi(n), t + i * 0.06, 0.5, 0.05, 'sine', out));
        break;
      case 'drum':
        for (let i = 0; i < 14; i++) this.tick(t + i * 0.07, 0.25 + i * 0.03, out);
        this.thump(t + 1, 0.5);
        break;
      case 'fanfare': {
        const notes: [number, number, number][] = [[67, 0, 0.16], [72, 0.16, 0.16], [76, 0.32, 0.16], [79, 0.48, 0.5], [76, 1.0, 0.16], [79, 1.16, 1.1]];
        for (const [n, at, len] of notes) {
          for (const d of [-6, 6]) {
            const o = ctx.createOscillator();
            const g = ctx.createGain();
            const f = ctx.createBiquadFilter();
            f.type = 'lowpass';
            f.frequency.setValueAtTime(900, t + at);
            f.frequency.linearRampToValueAtTime(3200, t + at + 0.08);
            o.type = 'sawtooth';
            o.frequency.value = midi(n);
            o.detune.value = d;
            g.gain.setValueAtTime(0, t + at);
            g.gain.linearRampToValueAtTime(0.06, t + at + 0.03);
            g.gain.setValueAtTime(0.06, t + at + len - 0.05);
            g.gain.linearRampToValueAtTime(0, t + at + len + 0.08);
            o.connect(f).connect(g).connect(out);
            o.start(t + at);
            o.stop(t + at + len + 0.1);
          }
        }
        break;
      }
    }
  }

  /**
   * Inspelad replik ur /julljud/rost (se docs/SOUND-CREDITS.md), annars webbläsarens talsyntes som reserv.
   * Sprak går genom ett telefon- och plåtfilter. Löftet löses först när repliken är slut, så sista svaret hinns alltid med.
   * Svarar true om en inspelning spelades.
   */
  async speak(text: string, who: 'sprak' | 'albert'): Promise<boolean> {
    if (!this.audible) return false;
    const key = voiceKey(text);
    const clips = await voiceClips();
    if (!clips.has(key)) {
      await this.say(text, who);
      return false;
    }
    if (!this.audible) return false;
    this.hush();
    const audio = new Audio(`${VOICE_DIR}${key}.mp3`);
    this.clip = audio;
    if (who === 'sprak' && this.create()) {
      const ctx = this.ctx!;
      void ctx.resume().catch(() => undefined);
      this.ramp(this.master.gain, 1, 0.2);
      const src = ctx.createMediaElementSource(audio);
      const low = ctx.createBiquadFilter();
      low.type = 'highpass';
      low.frequency.value = 280;
      const high = ctx.createBiquadFilter();
      high.type = 'lowpass';
      high.frequency.value = 3600;
      const dry = ctx.createGain();
      dry.gain.value = 0.75;
      const ring = ctx.createGain();
      ring.gain.value = 0;
      const osc = ctx.createOscillator();
      osc.frequency.value = 42;
      const depth = ctx.createGain();
      depth.gain.value = 0.55;
      osc.connect(depth).connect(ring.gain);
      osc.start();
      src.connect(low).connect(high);
      high.connect(dry).connect(this.master);
      high.connect(ring).connect(this.master);
      const off = () => osc.stop();
      audio.addEventListener('ended', off, { once: true });
      audio.addEventListener('pause', off, { once: true });
    }
    await new Promise<void>((resolve) => {
      const done = () => {
        window.clearTimeout(guard);
        if (this.clip === audio) this.clip = null;
        resolve();
      };
      const guard = window.setTimeout(done, 60_000);
      audio.addEventListener('ended', done, { once: true });
      audio.addEventListener('error', done, { once: true });
      audio.addEventListener('pause', done, { once: true });
      audio.play().catch(() => {
        // Spärrad uppspelning: talsyntesen tar över så att repliken ändå hörs.
        window.clearTimeout(guard);
        void this.say(text, who).then(done);
      });
    });
    return true;
  }

  /** Röst för en replik. Utan svensk röst eller med ljudet av visas bara undertexten. */
  say(text: string, who: 'sprak' | 'albert'): Promise<void> {
    const synth = typeof speechSynthesis === 'undefined' ? null : speechSynthesis;
    if (!synth || !this.audible) return Promise.resolve();
    if (!this.voices.length) this.voices = synth.getVoices();
    const voice = this.voices.find((v) => v.lang.toLowerCase().startsWith('sv'));
    if (!voice) return Promise.resolve();
    return new Promise((resolve) => {
      const u = new SpeechSynthesisUtterance(text);
      u.voice = voice;
      u.lang = voice.lang;
      // Sprak: låg och jämn som en plåtburk. Albert: lite mörkare och långsammare.
      u.pitch = who === 'sprak' ? 0.15 : 0.6;
      u.rate = who === 'sprak' ? 0.92 : 0.88;
      u.volume = 0.9;
      const done = () => {
        window.clearTimeout(guard);
        resolve();
      };
      const guard = window.setTimeout(done, 1500 + text.length * 110);
      u.onend = done;
      u.onerror = done;
      synth.speak(u);
    });
  }

  hush() {
    if (typeof speechSynthesis !== 'undefined') speechSynthesis.cancel();
    this.clip?.pause();
    this.clip = null;
  }

  /** Talsyntesens röster laddas efter en stund i vissa webbläsare. */
  warmUp() {
    if (typeof speechSynthesis === 'undefined') return;
    this.voices = speechSynthesis.getVoices();
    speechSynthesis.addEventListener?.('voiceschanged', () => (this.voices = speechSynthesis.getVoices()));
  }
}

export const albert = new AlbertAudio();
export { wait };
