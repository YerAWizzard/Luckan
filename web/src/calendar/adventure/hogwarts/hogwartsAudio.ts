import { sound } from '../../sound';

/**
 * Hogwarts ljudeffekter (återanvändbart): korta CC0-inspelningar i /julljud/hw-*.mp3, källor i docs/SOUND-CREDITS.md.
 * Följer den globala ljudknappen och är tyst medan en film spelas. Högst två effekter hörs samtidigt, och en ny
 * effekt sänker de som redan spelar, så att de aldrig överröstar varandra.
 */
export type HogwartsEffect = 'owl' | 'wings' | 'swoosh' | 'paper' | 'seal' | 'sparkle' | 'celesta' | 'wand' | 'drumroll' | 'fanfare';

interface Clip {
  file: string;
  from?: number;
  len?: number;
  vol: number;
}
const CLIPS: Record<HogwartsEffect, Clip> = {
  owl: { file: 'hw-uggla', len: 2.6, vol: 0.55 },
  wings: { file: 'hw-vingar', from: 0.3, len: 2.6, vol: 0.7 },
  swoosh: { file: 'hw-swoosh', vol: 0.6 },
  paper: { file: 'hw-pergament', from: 0, len: 1.2, vol: 0.7 },
  seal: { file: 'hw-sigill', vol: 0.9 },
  sparkle: { file: 'hw-gnistor', vol: 0.45 },
  celesta: { file: 'hw-celesta', vol: 0.5 },
  wand: { file: 'hw-trollstav', vol: 0.6 },
  drumroll: { file: 'hw-trumvirvel', from: 0, len: 2.6, vol: 0.45 },
  fanfare: { file: 'hw-fanfar', vol: 0.55 },
};

const playing = new Set<HTMLAudioElement>();

function fadeOut(a: HTMLAudioElement, ms = 250) {
  const start = a.volume;
  const t0 = performance.now();
  const tick = () => {
    const k = Math.min(1, (performance.now() - t0) / ms);
    a.volume = start * (1 - k);
    if (k < 1) requestAnimationFrame(tick);
    else {
      a.pause();
      playing.delete(a);
    }
  };
  requestAnimationFrame(tick);
}

export const hogwarts = {
  effect(name: HogwartsEffect, volume = 1) {
    if (sound.quiet) return;
    const c = CLIPS[name];
    // Den äldsta tonas ut om två redan spelar; de som spelar sänks lite.
    if (playing.size >= 2) fadeOut([...playing][0]);
    playing.forEach((p) => (p.volume = p.volume * 0.6));
    const a = new Audio(`/julljud/${c.file}.mp3`);
    a.volume = Math.min(1, c.vol * volume);
    if (c.from) a.addEventListener('loadedmetadata', () => (a.currentTime = c.from ?? 0), { once: true });
    playing.add(a);
    a.addEventListener('ended', () => playing.delete(a));
    void a.play().catch(() => playing.delete(a));
    if (c.len) window.setTimeout(() => fadeOut(a), c.len * 1000);
  },
  /** Tystar alla effekter, t.ex. när man hoppar över en sekvens. */
  stopAll() {
    playing.forEach((a) => fadeOut(a, 150));
  },
};
