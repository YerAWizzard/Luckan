/** Magiskt glitterspår på canvas. Gnistorna lever i remsans koordinater, så att de blir kvar där släden var och sakta faller. */
interface Spark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  age: number;
  life: number;
  size: number;
  color: string;
  twinkle: number;
}

const COLORS = ['#fff6d6', '#ffe08a', '#ffd76a', '#ffffff', '#f6c1d0'];
const MAX = 90;

export class Glitter {
  private sparks: Spark[] = [];

  /** En gnista vid x, y. k = skala, push = slädens fart i px/s. */
  emit(x: number, y: number, k: number, push: number) {
    if (this.sparks.length >= MAX) this.sparks.shift();
    this.sparks.push({
      x: x + (Math.random() - 0.5) * 6 * k,
      y: y + (Math.random() - 0.5) * 8 * k,
      vx: push * 0.06 + (Math.random() - 0.5) * 14 * k,
      vy: (4 + Math.random() * 12) * k,
      age: 0,
      life: 0.9 + Math.random() * 1.1,
      size: (1.4 + Math.random() * 2.6) * k,
      color: COLORS[Math.floor(Math.random() * COLORS.length)],
      twinkle: Math.random() * Math.PI * 2,
    });
  }

  get empty() {
    return this.sparks.length === 0;
  }

  /** Ritar i ett fönster med vänsterkanten i x. */
  draw(canvas: HTMLCanvasElement, x: number, width: number, height: number, dt: number) {
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const w = Math.ceil(width);
    const h = Math.ceil(height);
    if (canvas.width !== Math.ceil(w * dpr) || canvas.height !== Math.ceil(h * dpr)) {
      canvas.width = Math.ceil(w * dpr);
      canvas.height = Math.ceil(h * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
    }
    const g = canvas.getContext('2d');
    if (!g) return;
    canvas.style.transform = `translateX(${Math.round(x)}px)`;
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.clearRect(0, 0, w, h);
    g.translate(-Math.round(x), 0);
    g.globalCompositeOperation = 'lighter';
    this.sparks = this.sparks.filter((s) => (s.age += dt) < s.life);
    for (const s of this.sparks) {
      s.vx *= Math.exp(-2 * dt);
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      const t = s.age / s.life;
      const blink = 0.6 + 0.4 * Math.sin(s.twinkle + s.age * 14);
      g.globalAlpha = Math.min(1, t * 8) * (1 - t) * blink;
      g.fillStyle = s.color;
      // Fyruddig stjärna: två smala romber i kors.
      const r = s.size * (1 - t * 0.4);
      g.beginPath();
      g.moveTo(s.x, s.y - r * 1.6);
      g.lineTo(s.x + r * 0.35, s.y);
      g.lineTo(s.x, s.y + r * 1.6);
      g.lineTo(s.x - r * 0.35, s.y);
      g.moveTo(s.x - r * 1.6, s.y);
      g.lineTo(s.x, s.y - r * 0.35);
      g.lineTo(s.x + r * 1.6, s.y);
      g.lineTo(s.x, s.y + r * 0.35);
      g.fill();
    }
    g.globalAlpha = 1;
    g.globalCompositeOperation = 'source-over';
  }
}
