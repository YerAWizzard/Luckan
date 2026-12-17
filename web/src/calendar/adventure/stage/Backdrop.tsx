import { useEffect, useRef, useState } from 'react';
import { mediaUrl } from '../../../api';

/**
 * Scenens bakgrund som bild eller tyst, loopande film (generell modul, docs/MODULES.md). Mediet avgör: har filen mime
 * video/* spelas den i en <video muted loop playsInline autoPlay>, annars visas bilden exakt som förut. Bakgrunden kan
 * bytas under samtalet med [scen: bg-<mediaId>] (senaste händelsen gäller); det nya lagret tonas över det gamla.
 * Reducerad rörelse: filmen står still på första bilden.
 */
const known = new Map<string, boolean>();
const pending = new Set<string>();
/** Tiden det nya lagret tonar över det gamla. */
const FADE_MS = 900;

/** Filmer känns igen på Content-Type (en HEAD-fråga per media och session). */
export function useVideoMedia(ids: (string | null | undefined)[]): (id: string | null | undefined) => boolean | undefined {
  const [, bump] = useState(0);
  const key = ids.join('|');
  useEffect(() => {
    for (const id of ids) {
      if (!id || known.has(id) || pending.has(id) || typeof fetch !== 'function') continue;
      pending.add(id);
      fetch(mediaUrl(id), { method: 'HEAD', credentials: 'same-origin' })
        .then((r) => known.set(id, /^video\//.test(r.headers.get('content-type') ?? '')))
        .catch(() => known.set(id, false))
        .finally(() => {
          pending.delete(id);
          bump((n) => n + 1);
        });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  return (id) => (id ? known.get(id) : undefined);
}

/** Senaste bakgrundshändelsen ([scen: bg-<mediaId>]) bland scenhändelserna. */
export const backdropCues = (cues: string[]) => cues.filter((c) => c.startsWith('bg-')).map((c) => c.slice(3));

function Film({ id, reduced, fresh, className }: { id: string; reduced: boolean; fresh: boolean; className: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    v.defaultMuted = true;
    v.muted = true;
    if (reduced) v.pause();
    else void v.play().catch(() => undefined);
  }, [reduced]);
  return (
    <video
      ref={ref}
      className={`${className} bd-film ${fresh ? 'bd-fresh' : ''}`}
      src={reduced ? `${mediaUrl(id)}#t=0.001` : mediaUrl(id)}
      muted
      loop={!reduced}
      autoPlay={!reduced}
      playsInline
      preload="auto"
      disablePictureInPicture
      tabIndex={-1}
    />
  );
}

export function StageBackdrop({ image, cues, reduced, className }: { image: string | null; cues: string[]; reduced: boolean; className: string }) {
  const swaps = backdropCues(cues);
  const isFilm = useVideoMedia([image, ...swaps]);
  // Senaste bakgrund vars sort är känd; tills dess står den förra kvar.
  const wanted = [...swaps].reverse().find((id) => isFilm(id) !== undefined) ?? image;
  const [layers, setLayers] = useState<string[]>(wanted ? [wanted] : []);
  useEffect(() => {
    if (!wanted) return;
    setLayers((l) => (l[l.length - 1] === wanted ? l : [...l.filter((x) => x !== wanted), wanted]));
    const t = window.setTimeout(() => setLayers([wanted]), FADE_MS + 100);
    return () => window.clearTimeout(t);
  }, [wanted]);
  const shown = wanted && layers[layers.length - 1] !== wanted ? [...layers, wanted] : layers;
  if (!shown.length) return <div className={className} />;
  return (
    <>
      {shown.map((id, i) =>
        isFilm(id) ? (
          <Film key={id} id={id} reduced={reduced} fresh={i > 0} className={className} />
        ) : (
          <div key={id} className={`${className} ${i > 0 ? 'bd-fresh' : ''}`} style={{ backgroundImage: `url(${mediaUrl(id)})` }} />
        ),
      )}
    </>
  );
}

/**
 * En bild som även kan vara en tyst film (t.ex. julkortet i popupen): film = <video muted loop playsInline autoPlay> med samma
 * storlek som bilden (CSS för img gäller även video), annars en vanlig <img> exakt som förut. Reducerad rörelse eller ett fel:
 * stillbilden (fallback) eller filmens första bild. Tills mediets sort är känd visas fallback (om finns), annars bilden.
 */
export function MediaPicture({ id, alt, fallback = null, reduced = false }: { id: string; alt: string; fallback?: string | null; reduced?: boolean }) {
  const isFilm = useVideoMedia([id])(id);
  const [failed, setFailed] = useState(false);
  if (isFilm && !reduced && !failed) {
    return <video src={mediaUrl(id)} aria-label={alt} muted loop autoPlay playsInline preload="auto" disablePictureInPicture tabIndex={-1} onError={() => setFailed(true)} />;
  }
  if (isFilm) return fallback ? <img src={mediaUrl(fallback)} alt={alt} draggable={false} /> : <video src={`${mediaUrl(id)}#t=0.001`} aria-label={alt} muted playsInline preload="auto" tabIndex={-1} />;
  return <img src={mediaUrl(isFilm === undefined && fallback ? fallback : id)} alt={alt} />;
}
