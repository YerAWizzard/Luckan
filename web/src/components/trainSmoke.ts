/** Ånga på canvas. Puffarna lever i sidans koordinater, så att de blir kvar bakom tåget och stiger rakt upp när det står. */
interface Puff {
  x: number;
  y: number;
  vx: number;
  vy: number;
  age: number;
  life: number;
  from: number;
  to: number;
  alpha: number;
  angle: number;
  spin: number;
  sprite: number;
}

const SPRITE = 96;
/** Moln av överlappande bollar: ljusa upptill, blågrå undertill. */
const LOBES = [
  [[48, 52, 30], [28, 56, 21], [68, 56, 22], [38, 36, 21], [60, 38, 19]],
  [[46, 50, 29], [66, 48, 23], [30, 44, 22], [52, 32, 20], [42, 66, 20]],
  [[50, 54, 28], [32, 50, 23], [54, 34, 22], [70, 58, 18], [38, 66, 18]],
];

function makeSprite(lobes: number[][]): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = c.height = SPRITE;
  const g = c.getContext('2d')!;
  for (const [x, y, r] of lobes) {
    const grad = g.createRadialGradient(x, y, 0, x, y, r);
    grad.addColorStop(0, 'rgba(255,255,255,.75)');
    grad.addColorStop(0.45, 'rgba(255,255,255,.45)');
    grad.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = grad;
    g.fillRect(0, 0, SPRITE, SPRITE);
  }
  g.globalCompositeOperation = 'source-atop';
  const shade = g.createLinearGradient(0, 18, 0, 84);
  shade.addColorStop(0, '#fffaf2');
  shade.addColorStop(0.5, '#e3e5ee');
  shade.addColorStop(1, '#a3adc4');
  g.fillStyle = shade;
  g.fillRect(0, 0, SPRITE, SPRITE);
  return c;
}

export class Smoke {
  private puffs: Puff[] = [];
  private sprites = LOBES.map(makeSprite);

  /** Puff ur skorstenen. k = skala, push = tågets fart i px/s, force 0–1. */
  chimney(x: number, y: number, k: number, push: number, force: number) {
    this.add({ x, y, vx: push * 0.45, vy: -(34 + 46 * force) * k, life: 1.8 + force * 1.3, from: 10 * k, to: (34 + 22 * force) * k, alpha: 0.6 + 0.35 * force });
  }

  /** Vit ånga som väser ut vid cylindern när tåget bromsar eller startar. */
  hiss(x: number, y: number, k: number, push: number) {
    this.add({ x, y, vx: push + (14 + Math.random() * 34) * k, vy: -6 * k, life: 0.8 + Math.random() * 0.4, from: 5 * k, to: 26 * k, alpha: 0.6 });
  }

  private add(p: Pick<Puff, 'x' | 'y' | 'vx' | 'vy' | 'life' | 'from' | 'to' | 'alpha'>) {
    if (this.puffs.length > 70) this.puffs.shift();
    const wobble = 0.85 + Math.random() * 0.3;
    this.puffs.push({ ...p, to: p.to * wobble, vx: p.vx + (Math.random() - 0.5) * 8, age: 0, angle: (Math.random() - 0.5) * 0.7, spin: (Math.random() - 0.5) * 0.5, sprite: Math.floor(Math.random() * this.sprites.length) });
  }

  get empty() {
    return this.puffs.length === 0;
  }

  /** Ritar i ett fönster med vänsterkanten i x. Mjuk rök behöver inte skärmens fulla upplösning. */
  draw(canvas: HTMLCanvasElement, x: number, width: number, height: number, dt: number) {
    const w = Math.ceil(width);
    const h = Math.ceil(height);
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
    const g = canvas.getContext('2d');
    if (!g) return;
    canvas.style.transform = `translateX(${Math.round(x)}px)`;
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.clearRect(0, 0, w, h);
    g.translate(-Math.round(x), 0);
    this.puffs = this.puffs.filter((p) => (p.age += dt) < p.life);
    for (const p of this.puffs) {
      const drag = Math.exp(-1.5 * dt);
      p.vx = -7 + (p.vx + 7) * drag;
      p.vy = -9 + (p.vy + 9) * drag;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.angle += p.spin * dt;
      const t = p.age / p.life;
      const r = p.from + (p.to - p.from) * Math.sqrt(t);
      g.save();
      g.globalAlpha = p.alpha * Math.min(1, t * 9) * (1 - t) ** 1.3;
      g.translate(p.x, p.y);
      g.rotate(p.angle);
      g.drawImage(this.sprites[p.sprite], -r, -r, r * 2, r * 2);
      g.restore();
    }
  }
}
