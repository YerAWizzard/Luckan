import { between } from '../parade/loop';
import { SMOKE_ROOM } from '../trainDriver';
import { Glitter } from './glitter';

/** Slädens mått i SVG-enheter. tail = medarnas bakända, där glittret kommer ut. */
export const SLEIGH = { W: 560, H: 150, tailX: 10, tailY: 136, hoofX: 470, hoofY: 92 };
/** Slädens höjd i förhållande till körfältet: mindre på smala skärmar, där remsan är hög i förhållande till bredden. */
const scaleFor = (width: number) => (width < 640 ? 0.75 : 1.1);

/** Allt som går att skruva på. Farter i körfältshöjder per sekund. */
const TUNE = {
  speed: [1.7, 2.1],
  /** Mobil: lite långsammare, så att släden hinns se på en smal skärm. */
  narrowSpeed: 0.8,
  narrow: 640,
  /** Grundhöjd över rälsen och hur högt bågen når, i körfältshöjder. */
  base: 0.12,
  lift: [0.25, 0.45],
  bob: 0.06,
  bobHz: 0.8,
  maxTilt: 7,
  glitterPerSecond: 46,
};

/** Flyger släden en gång över remsan i en mjuk båge och lämnar glitter efter sig. */
export class SleighDriver {
  private x: number | null = null;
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

  constructor(
    root: HTMLElement,
    private onExit: () => void,
  ) {
    this.run = root.querySelector<HTMLElement>('.sleigh__run')!;
    this.canvas = root.querySelector<HTMLCanvasElement>('.sleigh__glitter')!;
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
    const y = -height * (TUNE.base + this.lift * Math.sin(p * Math.PI)) - height * TUNE.bob * Math.sin(this.t * Math.PI * 2 * TUNE.bobHz);
    // Lutning efter bågen: uppåt i början, nedåt mot slutet.
    const slope = (-height * this.lift * Math.PI * Math.cos(p * Math.PI)) / path;
    const tilt = Math.max(-TUNE.maxTilt, Math.min(TUNE.maxTilt, (Math.atan(slope) * 180) / Math.PI));
    this.run.style.transform = `translate(${this.x.toFixed(1)}px, ${y.toFixed(1)}px) rotate(${tilt.toFixed(2)}deg)`;

    // Glitter ur medarna och lite från de främsta hovarna, i canvasens koordinater (SMOKE_ROOM ovanför körfältet).
    const bottom = SMOKE_ROOM + height + y;
    if (!this.done) {
      this.spark += dt * TUNE.glitterPerSecond;
      while (this.spark >= 1) {
        this.spark -= 1;
        if (Math.random() < 0.8) this.glitter.emit(this.x + SLEIGH.tailX * k, bottom - (SLEIGH.H - SLEIGH.tailY) * k, k, -v);
        else this.glitter.emit(this.x + SLEIGH.hoofX * k, bottom - (SLEIGH.H - SLEIGH.hoofY) * k, k, -v);
      }
    }
    // Glittret ritas i halva takten, i ett fönster som följer släden.
    this.glitterTime += dt;
    if (this.glitterTime > 1 / 32 && !this.glitter.empty) {
      // Fönstret räcker bakåt så långt släden hinner under en gnistas livstid.
      const left = Math.max(-40, this.x - v * 2.1);
      const right = Math.min(width + 40, this.x + span);
      if (right > left) this.glitter.draw(this.canvas, left, right - left, height + SMOKE_ROOM, this.glitterTime);
      this.glitterTime = 0;
    }

    // Ute när släden passerat högerkanten och glittret falnat.
    if (!this.done && this.x > width + 20) this.done = true;
    if (this.done && this.glitter.empty) {
      this.exited = true;
      this.onExit();
    }
  }

  dispose() {
    this.run.style.transform = '';
  }
}
