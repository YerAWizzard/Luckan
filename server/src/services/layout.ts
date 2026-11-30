export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export const DEFAULT_ASPECT = { desktop: 16 / 10, mobile: 9 / 16 } as const;

/** Deterministisk pseudo-slump så att standardplaceringen blir densamma varje gång. */
function jitter(i: number, salt: number): number {
  const v = Math.sin(i * 12.9898 + salt * 78.233) * 43758.5453;
  return v - Math.floor(v) - 0.5;
}

/**
 * Standardplacering: luckorna sprids ut över motivet i ett lätt oregelbundet mönster
 * (inte ett strikt rutnät) med varierande storlek – som på en tryckt adventskalender.
 * aspect = bildens bredd / höjd. Koordinater är relativa (0–1).
 */
export function defaultPositions(count: number, aspect: number): Rect[] {
  if (count <= 0) return [];
  const cols = Math.max(1, Math.round(Math.sqrt(count * aspect)));
  const rows = Math.ceil(count / cols);
  const cellW = aspect / cols;
  const cellH = 1 / rows;
  const base = 0.66 * Math.min(cellW, cellH);
  const out: Rect[] = [];
  for (let i = 0; i < count; i++) {
    const col = i % cols;
    const row = Math.floor(i / cols);
    const isLast = i === count - 1 && count >= 20;
    const scale = isLast ? 1.15 : 0.86 + (jitter(i, 3) + 0.5) * 0.22;
    const side = Math.min(base * scale, cellW * 0.92, cellH * 0.92);
    const w = side / aspect;
    const h = side;
    const cx = (col + 0.5) / cols + jitter(i, 1) * ((cellW - side) / aspect) * 0.8;
    const cy = (row + 0.5) / rows + jitter(i, 2) * (cellH - side) * 0.8;
    out.push({
      x: clamp(cx - w / 2, 0.005, 0.995 - w),
      y: clamp(cy - h / 2, 0.005, 0.995 - h),
      w: round(w),
      h: round(h),
    });
  }
  return out.map((r) => ({ x: round(r.x), y: round(r.y), w: r.w, h: r.h }));
}

function clamp(v: number, min: number, max: number) {
  return Math.min(Math.max(v, min), Math.max(min, max));
}

function round(v: number) {
  return Math.round(v * 10000) / 10000;
}
