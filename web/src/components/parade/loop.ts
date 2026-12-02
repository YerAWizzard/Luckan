/** Det en animation i Parade får. size = remsans körfält i px. */
export interface ActProps {
  size: { width: number; height: number };
  /** Fryst medan en lucka öppnas. */
  paused: boolean;
  /** Reducerad rörelse: stå stilla mitt på remsan och anropa aldrig onDone. */
  still: boolean;
  /** Får spela ljud (bara i kalendern och i förhandsvisningen). Kalenderns ljudknapp gäller ändå. */
  audible?: boolean;
  /** Anropas en gång när animationen har lämnat skärmen. */
  onDone: () => void;
}

/** Bildrutor med dt i sekunder. Högst omkring 60 steg per sekund, även på 120 Hz-skärmar, och kort steg efter en dold flik. */
export function startLoop(step: (dt: number) => void): () => void {
  let last = performance.now();
  let id = requestAnimationFrame(function tick(now) {
    id = requestAnimationFrame(tick);
    if (now - last < 12) return;
    const dt = Math.min(0.05, Math.max(0, now - last) / 1000);
    last = now;
    step(dt);
  });
  return () => cancelAnimationFrame(id);
}

export const between = ([a, b]: readonly number[]) => a + Math.random() * (b - a);
