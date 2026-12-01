import { useEffect, useRef } from 'react';
import { usePrefersReducedMotion } from './stage';

/** Spelar en färdig animation ur /julmotiv. Källor och licenser: docs/IMAGE-CREDITS.md. */
export function Lottie({ name, className = '' }: { name: string; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = usePrefersReducedMotion();
  useEffect(() => {
    let gone = false;
    let stop = () => {};
    // Spelaren och filen hämtas först när de behövs. Saknas de visas bara bakgrunden.
    Promise.all([import('lottie-web/build/player/lottie_light'), fetch(`/julmotiv/${name}.json`).then((r) => r.json())])
      .then(([player, animationData]) => {
        if (gone || !ref.current) return;
        const anim = player.default.loadAnimation({
          container: ref.current,
          renderer: 'svg',
          loop: true,
          autoplay: !reduced,
          animationData,
        });
        if (reduced) anim.addEventListener('DOMLoaded', () => anim.goToAndStop(anim.totalFrames * 0.55, true));
        stop = () => anim.destroy();
      })
      .catch(() => undefined);
    return () => {
      gone = true;
      stop();
    };
  }, [name, reduced]);
  return <div ref={ref} className={`lottie ${className}`} aria-hidden="true" />;
}
