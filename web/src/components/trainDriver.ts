import { Smoke } from './trainSmoke';
import { VISITORS, type Visitor } from './TrainVisitors';

/** Tågets mått i SVG-enheter. */
export const TRAIN = { W: 820, H: 116, RAIL: 112, chimneyX: 762, chimneyY: 8, cylinderX: 772, cylinderY: 98, driveWheel: 18 };
/** Plats för röken ovanför tågremsan (px). Samma värde som i train.css. */
export const SMOKE_ROOM = 120;

/** Allt som går att skruva på: tider i sekunder, sannolikheter 0–1. */
const TUNE = {
  speed: 0.95, // tåghöjder per sekund
  accel: 0.3, // tåghöjder per sekund²
  visitChance: 0.65,
  visitStay: [2.5, 5],
  jump: 0.75,
  gapAhead: 26, // luft mellan plog och figur, SVG-enheter
};

type Phase = 'run' | 'stopped' | 'rest';
type VisitPhase = 'none' | 'in' | 'stay' | 'out';

const between = ([a, b]: number[]) => a + Math.random() * (b - a);

/** Kör tåget bildruta för bildruta: fart, stopp för besök på spåret, hjul och rök. */
export class TrainDriver {
  private phase: Phase = 'run';
  private visit: VisitPhase = 'none';
  private visitor: Visitor = VISITORS[Math.floor(Math.random() * VISITORS.length)];
  private visitTime = 0;
  private timer = 0;
  /** Nosens läge i px från vänsterkanten. */
  private nose = 0;
  private v = 0;
  private dist = 0;
  private chuff = 0;
  private idle = 0;
  private smokeTime = 0;
  /** Var nosen ska stanna, eller null när ingen är på väg upp på spåret. */
  private stopAt: number | null = null;
  private started = false;
  /** Räknas över alla turer, så att bara sidans första tur alltid får besök. */
  private static trips = 0;
  private smoke = new Smoke();
  private run: HTMLElement;
  private canvas: HTMLCanvasElement;
  private wheels: { el: SVGElement; r: number }[];
  private rod: SVGElement | null;
  private figures: Map<string, SVGElement>;

  /** onExit anropas en gång när hela tåget har lämnat skärmen. Pausen till nästa tur sköts av Parade. */
  constructor(
    private root: HTMLElement,
    private onExit: () => void,
  ) {
    this.run = root.querySelector<HTMLElement>('.train__run')!;
    this.canvas = root.querySelector<HTMLCanvasElement>('.train__smoke')!;
    this.wheels = [...root.querySelectorAll<SVGElement>('.train__wheel')].map((el) => ({ el, r: Number(el.dataset.r) }));
    this.rod = root.querySelector<SVGElement>('.train__rod');
    this.figures = new Map([...root.querySelectorAll<SVGElement>('.train__visitor')].map((el) => [el.dataset.visitor!, el]));
  }

  /** En bildruta. width/height är spårets mått i px. */
  frame(width: number, height: number, dt: number) {
    if (!width || !height) return;
    const k = height / TRAIN.H;
    if (!this.started) {
      this.started = true;
      this.depart(width, height);
    }
    this.timer -= dt;
    this.drive(width, height, dt);
    this.moveVisitor(k, height, dt);
    this.puff(k, height, dt);
    this.paint(width, height, k, dt);
  }

  dispose() {
    this.root.removeAttribute('data-phase');
    this.run.style.transform = '';
    for (const el of this.figures.values()) el.style.display = '';
  }

  private depart(width: number, height: number) {
    this.phase = 'run';
    this.nose = 0;
    this.v = TUNE.speed * height;
    this.stopAt = null;
    // Första turen får alltid besök, därefter avgör slumpen. Aldrig samma figur två gånger i rad.
    if (TrainDriver.trips++ === 0 || Math.random() < TUNE.visitChance) {
      const others = VISITORS.filter((v) => v !== this.visitor);
      this.visitor = others[Math.floor(Math.random() * others.length)];
      const room = width - height; // figuren ska få plats framför nosen
      const braking = TUNE.speed ** 2 / (2 * TUNE.accel) * height;
      this.stopAt = Math.max(Math.min(room, braking), room * between([0.5, 0.95]));
    }
  }

  private drive(width: number, height: number, dt: number) {
    const max = TUNE.speed * height;
    const a = TUNE.accel * height;
    if (this.phase === 'rest') {
      if (this.timer <= 0) this.depart(width, height);
      return;
    }
    if (this.phase === 'stopped') {
      if (this.visit === 'none' && this.timer <= 0) {
        this.phase = 'run';
        this.stopAt = null;
      }
      return;
    }
    if (this.stopAt !== null) {
      const left = this.stopAt - this.nose;
      const braking = (max * max) / (2 * a);
      if (this.visit === 'none' && left < braking + max * 0.5) {
        this.visit = 'in';
        this.visitTime = 0;
      }
      this.v = Math.min(this.v, Math.sqrt(2 * a * Math.max(0, left)));
      if (left < 0.6 || this.v < 1) {
        this.v = 0;
        this.phase = 'stopped';
        this.timer = between(TUNE.visitStay);
        return;
      }
    } else {
      this.v = Math.min(max, this.v + a * dt);
    }
    const step = this.v * dt;
    this.nose += step;
    this.dist += step;
    // Hela tåget är ute när vagnarna passerat högerkanten.
    if (this.nose - TRAIN.W * (height / TRAIN.H) > width + 20) {
      this.phase = 'rest';
      this.v = 0;
      this.timer = Infinity;
      this.onExit();
    }
  }

  /** Figuren hoppar upp från snön i förgrunden, tittar på tåget och hoppar tillbaka. */
  private moveVisitor(k: number, height: number, dt: number) {
    for (const [name, el] of this.figures) {
      const on = this.visit !== 'none' && name === this.visitor;
      const display = on ? 'block' : 'none';
      if (el.style.display !== display) el.style.display = display;
    }
    if (this.visit === 'none') return;
    this.visitTime += dt;
    let t = 0; // 0 = uppe på spåret, 1 = gömd
    if (this.visit === 'in') {
      t = 1 - Math.min(1, this.visitTime / TUNE.jump);
      if (t === 0) this.visit = 'stay';
    } else if (this.visit === 'stay') {
      if (this.phase === 'stopped' && this.timer <= 0) {
        this.visit = 'out';
        this.visitTime = 0;
      }
    } else {
      t = Math.min(1, this.visitTime / TUNE.jump);
      if (t === 1) {
        this.visit = 'none';
        this.timer = 0.7; // lokföraren väntar lite innan avgång
      }
    }
    const el = this.figures.get(this.visitor)!;
    const x = (this.stopAt ?? this.nose) + TUNE.gapAhead * k + t * height * 0.5;
    const y = t * t * height * 1.7 - Math.sin(t * Math.PI) * height * 0.45;
    el.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) rotate(${(t * 14).toFixed(1)}deg)`;
  }

  private puff(k: number, height: number, dt: number) {
    if (this.phase === 'rest') return;
    const left = this.nose - TRAIN.W * k;
    const top = SMOKE_ROOM + 0.0345 * height;
    const x = left + TRAIN.chimneyX * k;
    const y = top + TRAIN.chimneyY * k;
    const speed = this.v / (TUNE.speed * height);
    const pulling = this.phase === 'run' && this.stopAt === null;
    this.chuff += this.v * dt;
    // Åtta små tuff per drivhjulsvarv ger en sammanhängande plym.
    const every = (2 * Math.PI * TRAIN.driveWheel * k) / 8;
    if (this.chuff > every) {
      this.chuff %= every;
      this.smoke.chimney(x, y, k, this.v, pulling ? 1 - speed * 0.45 : 0.35);
    }
    this.idle += dt;
    if (this.idle > 0.3) {
      this.idle = 0;
      if (speed < 0.15) this.smoke.chimney(x, y, k, 0, 0.1);
    }
    const braking = this.phase === 'run' && this.stopAt !== null && this.visit !== 'none';
    if (((pulling && speed < 0.4) || (braking && speed < 0.35)) && Math.random() < dt * 14) {
      this.smoke.hiss(left + TRAIN.cylinderX * k, top + TRAIN.cylinderY * k, k, this.v);
    }
  }

  private paint(width: number, height: number, k: number, dt: number) {
    this.root.dataset.phase = this.phase;
    this.run.style.transform = `translateX(${(this.nose - TRAIN.W * k).toFixed(2)}px)`;
    const turn = this.dist / k;
    for (const { el, r } of this.wheels) el.style.transform = `rotate(${(((turn / r) * 180) / Math.PI % 360).toFixed(2)}deg)`;
    const a = turn / TRAIN.driveWheel;
    if (this.rod) this.rod.style.transform = `translate(${(9 * k * Math.cos(a)).toFixed(2)}px, ${(9 * k * Math.sin(a)).toFixed(2)}px)`;
    // Röken ritas i halva takten, i ett litet fönster som följer skorstenen.
    this.smokeTime += dt;
    if (this.smokeTime > 1 / 32 && !this.smoke.empty) {
      const w = Math.min(width + 40, 330 * k);
      const x = this.nose - (TRAIN.W - TRAIN.chimneyX) * k - 270 * k;
      this.smoke.draw(this.canvas, x, w, height + SMOKE_ROOM, this.smokeTime);
      this.smokeTime = 0;
    }
  }
}
