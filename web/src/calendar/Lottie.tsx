import { useEffect, useRef } from 'react';
import { usePrefersReducedMotion } from './stage';

const files = new Map<string, Promise<unknown>>();
const player = () => import('lottie-web/build/player/lottie_light');
function load(name: string) {
  let file = files.get(name);
  if (!file) {
    file = fetch(`/julmotiv/${name}.json`).then((r) => r.json());
    file.catch(() => files.delete(name));
    files.set(name, file);
  }
  return file;
}

/** Hämtar spelaren och filen i förväg, t.ex. medan luckan öppnas. */
export function preloadLottie(name: string) {
  void player().catch(() => undefined);
  void load(name).catch(() => undefined);
}

/** Spelar en färdig animation ur /julmotiv. Källor och licenser: docs/IMAGE-CREDITS.md. delay (ms) skjuter upp uppbyggnaden, som är tung. */
export function Lottie({ name, className = '', delay = 0 }: { name: string; className?: string; delay?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = usePrefersReducedMotion();
  useEffect(() => {
    let gone = false;
    let stop = () => {};
    const wait = new Promise((r) => setTimeout(r, delay));
    // Spelaren och filen hämtas först när de behövs. Saknas de visas bara bakgrunden.
    Promise.all([player(), load(name), wait])
      .then(([mod, data]) => {
        if (gone || !ref.current) return;
        const anim = mod.default.loadAnimation({
          container: ref.current,
          renderer: 'svg',
          loop: true,
          autoplay: !reduced,
          // Spelaren ändrar i datan, så varje uppspelning får en egen kopia.
          animationData: structuredClone(data),
        });
        // Rita i filens egen bildtakt i stället för skärmens.
        anim.setSubframe(false);
        if (reduced) anim.addEventListener('DOMLoaded', () => anim.goToAndStop(anim.totalFrames * 0.55, true));
        stop = () => anim.destroy();
      })
      .catch(() => undefined);
    return () => {
      gone = true;
      stop();
    };
  }, [name, reduced, delay]);
  return <div ref={ref} className={`lottie ${className}`} aria-hidden="true" />;
}
