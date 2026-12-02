import { between } from '../parade/loop';
import { SMOKE_ROOM } from '../trainDriver';
import { Glitter } from './glitter';
import type { SleighAudio } from './sleighAudio';

/** Slädens mått i SVG-enheter. tail = medarnas bakända, där glittret kommer ut. sack = säckens öppning, där paket kan ramla ur. */
/**
 * Slädens mått i SVG-enheter. left = där släden börjar (den förstorade släden sticker ut till vänster om ritytan).
 * tail = medarnas bakända, där glittret kommer ut. sack = säckens öppning, där paket kan ramla ur.
 */
export const SLEIGH = { W: 560, H: 150, left: -45, tailX: -26, tailY: 136, hoofX: 470, hoofY: 92, sackX: 30, sackY: -14 };
/** Paketens SVG är GIFT_BOX enheter i fyrkant. De visas lika stora som paketen i säcken (släde 1,22 × säck 1,5). */
export const GIFT_BOX = 22;
const GIFT_SCALE = 1.8;
/** Slädens höjd i förhållande till körfältet: 20 % större på dator, mindre på smala skärmar där remsan är hög i förhållande till bredden. Samma värden som i sleigh.css. */
const scaleFor = (width: number) => (width < 640 ? 0.75 : 1.32);

/** Allt som går att skruva på. Farter i körfältshöjder per sekund. */
const TUNE = {
  /** Ungefär 17 % snabbare än första versionen. */
  speed: [2.0, 2.45],
  /** Mobil: lite långsammare, så att släden hinns se på en smal skärm. */
  narrowSpeed: 0.8,
  narrow: 640,
  /** Grundhöjd över rälsen och hur högt bågen når, i körfältshöjder. */
  base: 0.12,
  lift: [0.25, 0.45],
  bob: 0.06,
  bobHz: 0.8,
  maxTilt: 7,
  glitterPerSecond: 60,
  /** Chans att paket ramlar ur under en tur, och var på färden det kan hända. */
  dropChance: 0.4,
  secondDropChance: 0.35,
  dropAt: [0.2, 0.62],
  /** Tyngdkraft i körfältshöjder per sekund². */
  gravity: 3.4,
};

interface Falling {
  el: SVGElement;
  x: number;
  /** Mitten, mätt nedåt från körfältets underkant (negativt = ovanför). */
  y: number;
  vx: number;
  vy: number;
  rot: number;
  spin: number;
  age: number;
}

/** Flyger släden en gång över remsan i en mjuk båge, lämnar glitter efter sig och tappar ibland ett paket. */
export class SleighDriver {
  private x: number | null = null;
  private y = 0;
  private p = 0;
  private t = 0;
  private done = false;
  private exited = false;
  private scale = 0;
  private speed = between(TUNE.speed);
  private lift = between(TUNE.lift);
  private spark = 0;
  private glitterTime = 0;
  private glitter = new Glitter();
  private run: HTMLElement;
  private canvas: HTMLCanvasElement;
  private spare: SVGElement[];
  private falling: Falling[] = [];
  /** Färdpunkter (0–1) där ett paket ramlar ur. Oftast inga. */
  private drops: number[] = [];

  constructor(
    root: HTMLElement,
    private onExit: () => void,
    private audio: SleighAudio | null,
  ) {
    this.run = root.querySelector<HTMLElement>('.sleigh__run')!;
    this.canvas = root.querySelector<HTMLCanvasElement>('.sleigh__glitter')!;
    this.spare = [...root.querySelectorAll<SVGElement>('.sleigh__gift')].sort(() => Math.random() - 0.5);
    if (Math.random() < TUNE.dropChance) {
      const first = between(TUNE.dropAt);
      this.drops.push(first);
      if (Math.random() < TUNE.secondDropChance) this.drops.push(first + between([0.05, 0.12]));
    }
  }

  /** Fryst medan en lucka öppnas: bara ljudet behöver veta det. */
  hold() {
    this.audio?.update(this.p, true);
  }

  /** En bildruta. width/height är körfältets mått i px. */
  frame(width: number, height: number, dt: number) {
    if (!width || !height || this.exited) return;
    const scale = scaleFor(width);
    if (scale !== this.scale) {
      this.scale = scale;
      this.run.style.height = `${scale * 100}%`;
    }
    const k = (height * scale) / SLEIGH.H;
    const span = SLEIGH.W * k;
    if (this.x === null) this.x = -span;
    this.t += dt;

    const v = this.speed * height * (width < TUNE.narrow ? TUNE.narrowSpeed : 1);
    if (!this.done) this.x += v * dt;
    const path = width + span;
    const p = Math.min(1, Math.max(0, (this.x + span) / path));
    this.p = p;
    const y = -height * (TUNE.base + this.lift * Math.sin(p * Math.PI)) - height * TUNE.bob * Math.sin(this.t * Math.PI * 2 * TUNE.bobHz);
    this.y = y;
    // Lutning efter bågen: uppåt i början, nedåt mot slutet.
    const slope = (-height * this.lift * Math.PI * Math.cos(p * Math.PI)) / path;
    const tilt = Math.max(-TUNE.maxTilt, Math.min(TUNE.maxTilt, (Math.atan(slope) * 180) / Math.PI));
    this.run.style.transform = `translate(${this.x.toFixed(1)}px, ${y.toFixed(1)}px) rotate(${tilt.toFixed(2)}deg)`;
    this.audio?.update(this.done ? 1 : p, false);

    // Glitter ur medarna och lite från de främsta hovarna, i canvasens koordinater (SMOKE_ROOM ovanför körfältet).
    const bottom = SMOKE_ROOM + height + y;
    if (!this.done) {
      this.spark += dt * TUNE.glitterPerSecond;
      while (this.spark >= 1) {
        this.spark -= 1;
        if (Math.random() < 0.8) this.glitter.emit(this.x + SLEIGH.tailX * k, bottom - (SLEIGH.H - SLEIGH.tailY) * k, k, -v);
        else this.glitter.emit(this.x + SLEIGH.hoofX * k, bottom - (SLEIGH.H - SLEIGH.hoofY) * k, k, -v);
      }
      while (this.drops.length && p >= this.drops[0]) {
        this.drops.shift();
        this.drop(k, v);
      }
    }
    this.fall(k, height, dt);

    // Glittret ritas i halva takten, i ett fönster som följer släden och fallande paket.
    this.glitterTime += dt;
    if (this.glitterTime > 1 / 32 && !this.glitter.empty) {
      // Fönstret räcker bakåt så långt släden hinner under en gnistas livstid.
      const behind = Math.min(this.x - v * 2.6, ...this.falling.map((f) => f.x - 60 * k));
      const left = Math.max(-40, behind);
      const right = Math.min(width + 40, this.x + span);
      if (right > left) this.glitter.draw(this.canvas, left, right - left, height + SMOKE_ROOM, this.glitterTime);
      this.glitterTime = 0;
    }

    // Ute när släden passerat högerkanten, paketen landat och glittret falnat.
    if (!this.done && this.x + SLEIGH.left * k > width + 20) this.done = true;
    if (this.done && this.glitter.empty && !this.falling.length) {
      this.exited = true;
      this.audio?.update(1, true);
      this.onExit();
    }
  }

  /** Ett paket ramlar ur säcken med slädens fart framåt och en liten knuff uppåt. */
  private drop(k: number, v: number) {
    const el = this.spare.pop();
    if (!el || this.x === null) return;
    const size = GIFT_BOX * GIFT_SCALE * k;
    el.style.width = el.style.height = `${size.toFixed(1)}px`;
    el.style.display = 'block';
    this.falling.push({
      el,
      x: this.x + SLEIGH.sackX * k,
      y: this.y - (SLEIGH.H - SLEIGH.sackY) * k,
      vx: v * between([0.45, 0.65]),
      vy: -v * between([0.08, 0.2]),
      rot: between([-20, 20]),
      spin: (Math.random() < 0.5 ? -1 : 1) * between([200, 380]),
      age: 0,
    });
  }

  /** Paketen faller och snurrar, och försvinner i ett litet glittermoln strax ovanför marken. */
  private fall(k: number, height: number, dt: number) {
    if (!this.falling.length) return;
    const size = GIFT_BOX * GIFT_SCALE * k;
    for (const f of this.falling) {
      f.age += dt;
      f.vx *= Math.exp(-1.1 * dt);
      f.vy += TUNE.gravity * height * dt;
      f.x += f.vx * dt;
      f.y += f.vy * dt;
      f.rot += f.spin * dt;
      f.spin *= Math.exp(-0.4 * dt);
      f.el.style.transform = `translate(${(f.x - size / 2).toFixed(1)}px, ${(f.y + size / 2).toFixed(1)}px) rotate(${f.rot.toFixed(1)}deg)`;
    }
    this.falling = this.falling.filter((f) => {
      if (f.y < -height * 0.2 && f.age < 2.5) return true;
      this.glitter.burst(f.x, SMOKE_ROOM + height + f.y, k);
      f.el.style.display = 'none';
      return false;
    });
  }

  dispose() {
    this.run.style.transform = '';
    for (const f of this.falling) f.el.style.display = 'none';
    this.audio?.dispose();
  }
}
