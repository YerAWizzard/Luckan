import { useEffect, useState, type RefObject } from 'react';
import type { Layout, MediaRef, Rect } from '../types';

export const DEFAULT_ASPECT: Record<Layout, number> = { desktop: 16 / 10, mobile: 9 / 16 };

export function useElementSize(ref: RefObject<HTMLElement | null>) {
  const [size, setSize] = useState({ width: 0, height: 0 });
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      setSize((s) => (Math.abs(s.width - width) < 0.5 && Math.abs(s.height - height) < 0.5 ? s : { width, height }));
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, [ref]);
  return size;
}

export function usePrefersReducedMotion() {
  const [reduced, setReduced] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const on = () => setReduced(mq.matches);
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, []);
  return reduced;
}

export interface Backgrounds {
  desktop: MediaRef | null;
  mobile: MediaRef | null;
}

/**
 * Väljer layout utifrån skärmens form. Mobil-layouten används i stående läge om det finns
 * en mobilbild eller ingen bild alls; finns bara en desktopbild används desktop-layouten
 * (luckornas positioner är relativa till den bild de placerats på).
 */
export function effectiveLayout(width: number, height: number, bg: Backgrounds): Layout {
  const portrait = height > width * 1.05;
  if (portrait) return bg.mobile || !bg.desktop ? 'mobile' : 'desktop';
  return bg.desktop || !bg.mobile ? 'desktop' : 'mobile';
}

export function backgroundFor(layout: Layout, bg: Backgrounds): MediaRef | null {
  return layout === 'mobile' ? bg.mobile : bg.desktop;
}

export function aspectFor(layout: Layout, image: MediaRef | null): number {
  return image?.width && image?.height ? image.width / image.height : DEFAULT_ASPECT[layout];
}

/**
 * Hela motivet ska alltid vara åtkomligt. Normalt skalas det in helt ("contain").
 * Blir det för litet (t.ex. bred bild på stående mobil) fyller det höjden och kan panoreras i sidled.
 */
export function fitStage(availW: number, availH: number, aspect: number) {
  let width = availW;
  let height = availW / aspect;
  if (height > availH) {
    height = availH;
    width = availH * aspect;
  }
  const pan = height < availH * 0.6 && availW < 820;
  if (pan) {
    height = availH;
    width = availH * aspect;
  }
  return { width: Math.floor(width), height: Math.floor(height), pan };
}

export function doorRect(positions: { desktop: Rect | null; mobile: Rect | null }, layout: Layout): Rect {
  return (layout === 'mobile' ? positions.mobile ?? positions.desktop : positions.desktop ?? positions.mobile) ?? { x: 0.45, y: 0.45, w: 0.1, h: 0.1 };
}

/** Samma standardplacering som servern använder (spridd, lätt oregelbunden). */
export function defaultPositions(count: number, aspect: number): Rect[] {
  const jitter = (i: number, salt: number) => {
    const v = Math.sin(i * 12.9898 + salt * 78.233) * 43758.5453;
    return v - Math.floor(v) - 0.5;
  };
  const clamp = (v: number, min: number, max: number) => Math.min(Math.max(v, min), Math.max(min, max));
  const round = (v: number) => Math.round(v * 10000) / 10000;
  const cols = Math.max(1, Math.round(Math.sqrt(count * aspect)));
  const rows = Math.ceil(count / cols);
  const cellW = aspect / cols;
  const cellH = 1 / rows;
  const base = 0.66 * Math.min(cellW, cellH);
  return Array.from({ length: count }, (_, i) => {
    const col = i % cols;
    const row = Math.floor(i / cols);
    const scale = i === count - 1 && count >= 20 ? 1.15 : 0.86 + (jitter(i, 3) + 0.5) * 0.22;
    const side = Math.min(base * scale, cellW * 0.92, cellH * 0.92);
    const w = side / aspect;
    const h = side;
    const cx = (col + 0.5) / cols + jitter(i, 1) * ((cellW - side) / aspect) * 0.8;
    const cy = (row + 0.5) / rows + jitter(i, 2) * (cellH - side) * 0.8;
    return { x: round(clamp(cx - w / 2, 0.005, 0.995 - w)), y: round(clamp(cy - h / 2, 0.005, 0.995 - h)), w: round(w), h: round(h) };
  });
}

const dateFmt = new Intl.DateTimeFormat('sv-SE', { day: 'numeric', month: 'long', timeZone: 'UTC' });
export function formatDate(date: string): string {
  return dateFmt.format(new Date(`${date}T12:00:00Z`));
}
