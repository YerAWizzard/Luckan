/**
 * Slottets ljud. Allt är egenkomponerat och syntetiseras i webbläsaren, se docs/SOUND-CREDITS.md.
 * Musiken räknas fram en gång till en buffert (utanför huvudtråden) och loopas sedan, så den kostar inget att spela.
 */
export type CastleEffect = 'creak' | 'boo' | 'laugh' | 'rattle' | 'dial' | 'unlock' | 'fanfare' | 'chain' | 'chime';

const RATE = 22050;
const BEAT = 0.62;
const hz = (midi: number) => 440 * 2 ** ((midi - 69) / 12);
const rnd = (a: number, b: number) => a + Math.random() * (b - a);

/** Tretakt i a-moll: [bas + ackord, melodi som midi:slag]. 0 är paus. */
const A: [number[], string][] = [
  [[45, 57, 60, 64], '69:1 76:1 72:1'],
  [[40, 56, 59, 64], '71:1 74:.5 72:.5 71:1'],
  [[45, 57, 60, 64], '69:.5 71:.5 72:1 76:1'],
  [[40, 56, 59, 62], '68:1 71:1 0:1'],
  [[38, 57, 62, 65], '77:1 74:.5 76:.5 77:1'],
  [[45, 57, 60, 64], '76:1 72:.5 74:.5 76:1'],
  [[40, 56, 59, 62], '74:.5 72:.5 71:1 68:1'],
  [[45, 57, 60, 64], '69:2 0:1'],
];
const B: [number[], string][] = [
  [[41, 57, 60, 65], '81:1.5 79:.5 77:1'],
  [[36, 55, 60, 64], '76:2 0:1'],
  [[43, 55, 59, 62], '79:1.5 77:.5 74:1'],
  [[36, 55, 60, 64], '76:1 75:1 76:1'],
  [[38, 57, 62, 65], '77:1 81:1 77:1'],
  [[45, 57, 60, 64], '76:1 72:1 69:1'],
  [[47, 57, 62, 65], '71:.5 72:.5 74:.5 75:.5 74:1'],
  [[40, 56, 59, 62], '76:1 68:1 71:1'],
];
const SONG = [
  ...A.map(([c, m], i) => ({ c, m, whistle: false, busy: i > 3 })),
  ...B.map(([c, m]) => ({ c, m, whistle: true, busy: false })),
  ...A.map(([c, m]) => ({ c, m, whistle: false, busy: true })),
];
const SECONDS = SONG.length * 3 * BEAT;

async function renderMusic(): Promise<AudioBuffer> {
  const tail = 2;
  const ctx = new OfflineAudioContext(1, Math.ceil((SECONDS + tail) * RATE), RATE);
  // Cembalons ton: många övertoner men mjuk topp.
  const pluckWave = ctx.createPeriodicWave(new Float32Array(9), new Float32Array([0, 1, 0.5, 0.45, 0.2, 0.22, 0.08, 0.1, 0.04]));
  const pluck = (note: number, t: number, vol: number, len: number) => {
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.setPeriodicWave(pluckWave);
    o.frequency.value = hz(note);
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(vol, t + 0.008);
    g.gain.exponentialRampToValueAtTime(0.001, t + len);
    o.connect(g).connect(ctx.destination);
    o.start(t);
    o.stop(t + len);
  };
  const whistle = (note: number, t: number, len: number) => {
    const o = ctx.createOscillator();
    const v = ctx.createOscillator();
    const depth = ctx.createGain();
    const g = ctx.createGain();
    o.frequency.setValueAtTime(hz(note) * 0.97, t);
    o.frequency.exponentialRampToValueAtTime(hz(note), t + 0.12);
    v.frequency.value = 5.4;
    depth.gain.value = hz(note) * 0.012;
    v.connect(depth).connect(o.frequency);
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(0.11, t + 0.12);
    g.gain.setValueAtTime(0.11, t + len * 0.75);
    g.gain.linearRampToValueAtTime(0, t + len);
    o.connect(g).connect(ctx.destination);
    for (const x of [o, v]) {
      x.start(t);
      x.stop(t + len);
    }
  };
  SONG.forEach((bar, i) => {
    const t = i * 3 * BEAT;
    pluck(bar.c[0], t, 0.26, 1.5);
    pluck(bar.c[0] + 12, t, 0.07, 0.9);
    for (const beat of [1, 2]) bar.c.slice(1).forEach((n, k) => pluck(n, t + beat * BEAT + k * 0.018, 0.05, 0.4));
    if (bar.busy) [0, 1, 2, 3, 2, 1].forEach((k, n) => pluck(bar.c[k] + (k === 0 ? 24 : 12), t + n * (BEAT / 2), 0.035, 0.5));
    let at = t;
    for (const tok of bar.m.split(' ')) {
      const [note, beats] = tok.split(':').map(Number);
      if (note) {
        pluck(note, at, bar.whistle ? 0.06 : 0.15, 1.1);
        if (bar.whistle) whistle(note, at, beats * BEAT + 0.05);
        else pluck(note + 12, at + 0.01, 0.03, 0.7);
      }
      at += beats * BEAT;
    }
  });
  const long = await ctx.startRendering();
  // Efterklangen från sista takten läggs över den första, så att skarven inte hörs.
  const src = long.getChannelData(0);
  const n = Math.round(SECONDS * RATE);
  const out = ctx.createBuffer(1, n, RATE);
  const data = out.getChannelData(0);
  data.set(src.subarray(0, n));
  for (let i = n; i < src.length; i++) data[i - n] += src[i];
  return out;
}

class CastleAudio {
  private ctx: AudioContext | null = null;
  private master!: GainNode;
  private musicGain!: GainNode;
  private echo!: GainNode;
  private noise!: AudioBuffer;
  private wanted = false;
  private audible = true;
  private started = false;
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
    if (this.wanted && this.audible && this.ctx?.state !== 'running') void this.ctx?.resume().catch(() => undefined);
  };

  private update() {
    window.clearTimeout(this.timer);
    window.clearTimeout(this.sleep);
    if (this.wanted && this.audible) {
      if (!this.ctx && !this.create()) return;
      void this.ctx!.resume().catch(() => undefined);
      if (!this.started) this.begin();
      this.fade(1, 1.2);
      this.plan();
    } else if (this.ctx) {
      this.fade(0, 0.5);
      this.sleep = window.setTimeout(() => void this.ctx?.suspend().catch(() => undefined), 700);
    }
  }

  private fade(to: number, seconds: number) {
    const g = this.master.gain;
    const t = this.ctx!.currentTime;
    const now = g.value;
    g.cancelScheduledValues(t);
    g.setValueAtTime(now, t);
    g.linearRampToValueAtTime(to, t + seconds);
  }

  private create() {
    if (typeof AudioContext === 'undefined') return false;
    const ctx = new AudioContext();
    this.ctx = ctx;
    this.master = ctx.createGain();
    this.master.gain.value = 0;
    this.master.connect(ctx.destination);
    this.musicGain = ctx.createGain();
    this.musicGain.gain.value = 0;
    this.musicGain.connect(this.master);
    // Stenkorridorens eko, delat av alla effekter.
    this.echo = ctx.createGain();
    const delay = ctx.createDelay(1);
    const feedback = ctx.createGain();
    const damp = ctx.createBiquadFilter();
    delay.delayTime.value = 0.23;
    feedback.gain.value = 0.36;
    damp.frequency.value = 1500;
    this.echo.connect(this.master);
    this.echo.connect(delay).connect(damp).connect(feedback).connect(delay);
    feedback.connect(this.master);
    this.noise = ctx.createBuffer(1, RATE * 3, RATE);
    const d = this.noise.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    for (const e of ['click', 'touchend', 'keydown']) window.addEventListener(e, this.unlock);
    return true;
  }

  private begin() {
    this.started = true;
    const ctx = this.ctx!;
    // Vinden: filtrerat brus som böljar i två olika långsamma vågor.
    const wind = ctx.createBufferSource();
    const band = ctx.createBiquadFilter();
    const vol = ctx.createGain();
    wind.buffer = this.noise;
    wind.loop = true;
    wind.playbackRate.value = 0.8;
    band.type = 'bandpass';
    band.frequency.value = 420;
    band.Q.value = 3;
    vol.gain.value = 0.045;
    const waves: [number, number, AudioParam][] = [
      [0.07, 170, band.frequency],
      [0.11, 0.025, vol.gain],
    ];
    for (const [rate, depth, param] of waves) {
      const lfo = ctx.createOscillator();
      const g = ctx.createGain();
      lfo.frequency.value = rate;
      g.gain.value = depth;
      lfo.connect(g).connect(param);
      lfo.start();
    }
    wind.connect(band).connect(vol).connect(this.master);
    wind.start();
    renderMusic()
      .then((buffer) => {
        const s = ctx.createBufferSource();
        s.buffer = buffer;
        s.loop = true;
        s.connect(this.musicGain);
        s.start();
        this.musicGain.gain.setTargetAtTime(0.42, ctx.currentTime, 1.2);
      })
      .catch(() => undefined);
  }

  /** Slumpmässiga läten. Ofta något stilla, ibland ett utdraget Buuuu eller ett fniss. */
  private plan() {
    this.timer = window.setTimeout(() => {
      const r = Math.random();
      if (r < 0.34) this.effect('boo', 0.6);
      else if (r < 0.58) this.effect('laugh', 0.5);
      else if (r < 0.76) this.effect('creak', 0.3);
      else if (r < 0.9) this.effect('chain', 0.5);
      else this.effect('chime', 0.6);
      this.plan();
    }, rnd(11000, 24000));
  }

  effect(name: CastleEffect, volume = 1) {
    if (!this.ctx || !this.wanted || !this.audible) return;
    const t = this.ctx.currentTime + 0.03;
    switch (name) {
      case 'creak':
        return this.creak(t, volume);
      case 'boo':
        return this.boo(t, volume);
      case 'laugh':
        return this.laugh(t, volume);
      case 'rattle':
        for (let i = 0; i < 5; i++) this.knock(t + i * 0.11, 90 + (i % 2) * 40, volume * 0.5);
        return this.chain(t, volume * 0.5);
      case 'dial':
        return this.hit(t, 1900, 0.04, volume * 0.5);
      case 'unlock':
        this.hit(t, 1500, 0.06, volume * 0.9);
        this.hit(t + 0.22, 900, 0.09, volume);
        this.knock(t + 0.24, 160, volume * 0.6);
        return this.tone(t + 0.24, hz(88), 0.5, volume * 0.06, 'triangle');
      case 'chain':
        return this.chain(t, volume);
      case 'chime':
        this.tone(t, hz(57), 3.2, 0.16 * volume, 'sine');
        this.tone(t, hz(64.2), 3.2, 0.07 * volume, 'sine');
        return this.tone(t, hz(72.4), 3.2, 0.05 * volume, 'sine');
      case 'fanfare':
        return this.fanfare(t, volume);
    }
  }

  /** En röst: sågtand genom vokalens resonanser. */
  private voice(gain: GainNode, f0: OscillatorNode, formants: [number, number, number][]) {
    const ctx = this.ctx!;
    f0.type = 'sawtooth';
    for (const [freq, q, vol] of formants) {
      const b = ctx.createBiquadFilter();
      const g = ctx.createGain();
      b.type = 'bandpass';
      b.frequency.value = freq;
      b.Q.value = q;
      g.gain.value = vol;
      f0.connect(b).connect(g).connect(gain);
    }
    gain.connect(this.echo);
  }

  /** Ett löjligt utdraget "Buuuuuu": stigande ansats och en darrande ton som tappar luften på slutet. */
  private boo(t: number, vol: number) {
    const ctx = this.ctx!;
    const len = rnd(2.4, 3.8);
    const base = Math.random() < 0.5 ? rnd(95, 120) : rnd(165, 200);
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.frequency.setValueAtTime(base * 0.8, t);
    o.frequency.linearRampToValueAtTime(base * 1.25, t + len * 0.3);
    o.frequency.linearRampToValueAtTime(base * 1.12, t + len * 0.75);
    o.frequency.linearRampToValueAtTime(base * 0.7, t + len);
    const v = ctx.createOscillator();
    const depth = ctx.createGain();
    v.frequency.value = rnd(4.5, 6.5);
    depth.gain.setValueAtTime(0, t);
    depth.gain.linearRampToValueAtTime(base * 0.09, t + len);
    v.connect(depth).connect(o.frequency);
    // B:et: stängda läppar, sedan öppnas ljudet.
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(0.05 * vol, t + 0.07);
    g.gain.linearRampToValueAtTime(0.5 * vol, t + 0.2);
    g.gain.setValueAtTime(0.5 * vol, t + len * 0.7);
    g.gain.linearRampToValueAtTime(0, t + len);
    this.voice(g, o, [
      [310, 7, 1],
      [720, 8, 0.45],
      [2300, 9, 0.04],
    ]);
    for (const x of [o, v]) {
      x.start(t);
      x.stop(t + len + 0.1);
    }
  }

  private laugh(t: number, vol: number) {
    const ctx = this.ctx!;
    const deep = Math.random() < 0.5;
    const n = deep ? 6 : 9;
    const gap = deep ? 0.21 : 0.13;
    const base = deep ? 130 : 290;
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    g.gain.setValueAtTime(0, t);
    for (let i = 0; i < n; i++) {
      const at = t + i * gap;
      const top = base * (1.25 - 0.06 * i + (i === n - 1 ? 0.5 : 0));
      o.frequency.setValueAtTime(top, at);
      o.frequency.linearRampToValueAtTime(top * 0.85, at + gap * 0.7);
      g.gain.linearRampToValueAtTime(0.5 * vol, at + gap * 0.25);
      g.gain.linearRampToValueAtTime(0, at + gap * 0.8);
      this.hit(at, deep ? 700 : 1800, gap * 0.3, 0.06 * vol);
    }
    this.voice(
      g,
      o,
      deep
        ? [
            [460, 7, 1],
            [880, 8, 0.6],
            [2500, 9, 0.06],
          ]
        : [
            [320, 6, 0.7],
            [2100, 8, 0.5],
            [2900, 9, 0.2],
          ],
    );
    o.start(t);
    o.stop(t + n * gap + 0.2);
  }

  /** Gångjärn som fastnar och släpper: en låg såg med hackig tonhöjd genom smala filter. */
  private creak(t: number, vol: number) {
    const o = this.ctx!.createOscillator();
    const g = this.ctx!.createGain();
    const len = rnd(1.6, 2.4);
    let f = rnd(28, 40);
    o.frequency.setValueAtTime(f, t);
    g.gain.setValueAtTime(0, t);
    for (let at = 0.07; at < len; at += 0.07) {
      f = Math.max(18, Math.min(95, f + rnd(-9, 12)));
      o.frequency.linearRampToValueAtTime(f, t + at);
      g.gain.linearRampToValueAtTime(rnd(0.15, 0.5) * vol * Math.sin((Math.PI * at) / len), t + at);
    }
    g.gain.linearRampToValueAtTime(0, t + len);
    this.voice(g, o, [
      [640, 14, 1],
      [1150, 18, 0.8],
      [1900, 20, 0.35],
    ]);
    o.start(t);
    o.stop(t + len);
  }

  private hit(t: number, freq: number, len: number, vol: number) {
    const ctx = this.ctx!;
    const s = ctx.createBufferSource();
    const f = ctx.createBiquadFilter();
    const g = ctx.createGain();
    s.buffer = this.noise;
    f.type = 'bandpass';
    f.frequency.value = freq;
    f.Q.value = 9;
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + len * 2);
    s.connect(f).connect(g).connect(this.echo);
    s.start(t, Math.random() * 2, len * 2);
  }

  private knock(t: number, freq: number, vol: number) {
    const o = this.ctx!.createOscillator();
    const g = this.ctx!.createGain();
    o.frequency.setValueAtTime(freq, t);
    o.frequency.exponentialRampToValueAtTime(freq * 0.5, t + 0.12);
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.16);
    o.connect(g).connect(this.master);
    o.start(t);
    o.stop(t + 0.17);
  }

  private chain(t: number, vol: number) {
    for (let i = 0; i < 9; i++) this.hit(t + i * rnd(0.06, 0.1), rnd(2200, 4200), 0.05, vol * rnd(0.12, 0.3));
  }

  private tone(t: number, freq: number, len: number, vol: number, type: OscillatorType) {
    const o = this.ctx!.createOscillator();
    const g = this.ctx!.createGain();
    o.type = type;
    o.frequency.value = freq;
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(vol, t + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0005, t + len);
    o.connect(g).connect(this.echo);
    o.start(t);
    o.stop(t + len);
  }

  private brass(t: number, note: number, len: number, vol: number) {
    const o = this.ctx!.createOscillator();
    const f = this.ctx!.createBiquadFilter();
    const g = this.ctx!.createGain();
    o.type = 'sawtooth';
    o.frequency.value = hz(note);
    f.frequency.setValueAtTime(500, t);
    f.frequency.linearRampToValueAtTime(2200, t + 0.08);
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(vol, t + 0.04);
    g.gain.setValueAtTime(vol, t + len * 0.6);
    g.gain.linearRampToValueAtTime(0, t + len);
    o.connect(f).connect(g).connect(this.echo);
    o.start(t);
    o.stop(t + len);
  }

  private fanfare(t: number, vol: number) {
    [60, 64, 67].forEach((n, i) => this.brass(t + i * 0.2, n, 0.22, 0.09 * vol));
    this.brass(t + 0.6, 72, 0.5, 0.09 * vol);
    this.brass(t + 1, 67, 0.25, 0.09 * vol);
    for (const n of [48, 72, 76, 79]) this.brass(t + 1.2, n, 1.9, 0.07 * vol);
    [84, 88, 91, 96, 100, 103, 108].forEach((n, i) => this.tone(t + 1.2 + i * 0.09, hz(n), 1.4, 0.05 * vol, 'sine'));
  }
}

export const castle = new CastleAudio();
