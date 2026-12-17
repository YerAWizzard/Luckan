import { useEffect, useState, type CSSProperties } from 'react';
import { mediaUrl } from '../../../api';
import type { StageActor, StageConfig, StageMotion } from '../../../types';
import { usePrefersReducedMotion } from '../../stage';
import { StageBackdrop } from './Backdrop';
import { StageEffects } from './StageEffects';

/**
 * Levande scen (generell modul, docs/MODULES.md): friställda bilder ovanpå en bakgrundsbild. Varje figur har en
 * vilorörelse (idle) och valfria bildrutor som växlar (t.ex. två danssteg). Handlingar (acts) startar på samtalets
 * scenhändelser ([scen: namn]); den senast utlösta gäller. Figurer med show syns först vid sin scenhändelse och kommer
 * in på sättet enter. lights tindrar på bildens egna ljus. Bara animationer ovanpå riktiga bilder, inga egenritade
 * figurer. effects lägger rök, sken, tassavtryck, tv-brus m.m. ovanpå bilden och camera åker in mot en punkt vid en
 * scenhändelse (hela världen utom snöfallet följer med). Med reducerad rörelse står allt stilla i sitt läge.
 */
const FRAME_MS = 260;

/** Fast pseudoslump: samma snö och samma tindrande varje gång. */
const spread = (i: number, a: number, b: number) => (((i + 1) * a + b) % 1 + 1) % 1;
const SNOW = Array.from({ length: 34 }, (_, i) => ({
  left: `${(spread(i, 0.618, 0.13) * 100).toFixed(1)}%`,
  '--t': `${(6 + spread(i, 0.382, 0.7) * 7).toFixed(2)}s`,
  '--d': `${(-spread(i, 0.271, 0.2) * 12).toFixed(2)}s`,
  '--s': `${2 + Math.round(spread(i, 0.732, 0.1) * 4)}px`,
  '--drift': `${Math.round((spread(i, 0.5, 0.33) - 0.5) * 40)}px`,
}) as CSSProperties);

/** Figurens läge: synlig, rörelse och bildrutor efter scenhändelserna hittills. */
function stateOf(actor: StageActor, cues: string[]): { visible: boolean; motion: StageMotion; frames: string[]; act: number } {
  const visible = !actor.show || cues.includes(actor.show);
  let best = -1;
  let act = -1;
  actor.acts.forEach((a, i) => {
    const at = cues.indexOf(a.cue);
    if (at >= 0 && at >= best) {
      best = at;
      act = i;
    }
  });
  const chosen = act >= 0 ? actor.acts[act] : null;
  const frames = chosen?.frames.length ? chosen.frames : actor.frames.length ? actor.frames : [actor.mediaId];
  return { visible, motion: chosen?.motion ?? actor.idle, frames, act };
}

/** Kamerans läge: den senast utlösta åkningen. null = scenen har ingen kamera (ingen extra ruta i layouten, som förut). */
function cameraStyle(stage: StageConfig, cues: string[]): CSSProperties | null {
  const shots = stage.camera ?? [];
  if (!shots.length) return null;
  let best = -2;
  let shot = null as (typeof shots)[number] | null;
  for (const s of shots) {
    const at = s.cue ? cues.indexOf(s.cue) : -1;
    if ((s.cue && at < 0) || at < best) continue;
    best = at;
    shot = s;
  }
  const { x, y, zoom, s } = shot ?? { x: 50, y: 50, zoom: 1, s: 0 };
  // Punkten (x, y) hamnar mitt i rutan, men bildens kant dras aldrig in i bild.
  const shift = (p: number) => Math.max(100 - 100 * zoom, Math.min(0, 50 - p * zoom)).toFixed(2);
  return { transform: `translate(${shift(x)}%, ${shift(y)}%) scale(${zoom})`, transitionDuration: `${s}s` };
}

export function LiveStage({ image, stage, cues: outer = [], className = '' }: { image: string | null; stage: StageConfig; cues?: string[]; className?: string }) {
  const reduced = usePrefersReducedMotion();
  // Scenhändelser som effekterna själva skickar (countdown -> transport, vortex -> framme, landning), utöver samtalets.
  const [own, setOwn] = useState<string[]>([]);
  const cues = own.length ? [...outer, ...own.filter((c) => !outer.includes(c))] : outer;
  const vortex = (stage.effects ?? []).find((e) => (e.kind as string) === 'vortex') as ({ seconds?: number } | undefined);
  const [tick, setTick] = useState(0);
  const states = stage.actors.map((a) => stateOf(a, cues));
  const flipping = !reduced && states.some((s) => s.visible && s.frames.length > 1);
  useEffect(() => {
    if (!flipping) return;
    const t = window.setInterval(() => setTick((n) => n + 1), FRAME_MS);
    return () => window.clearInterval(t);
  }, [flipping]);
  const camera = cameraStyle(stage, cues);
  const lit = !stage.lightsShow || cues.includes(stage.lightsShow);
  return (
    <div className={`live-stage ${reduced ? 'is-still' : ''} ${stage.tall ? 'live-stage--tall' : ''} ${className}`} aria-hidden="true">
      <div className={`live-stage__world ${camera ? 'has-camera' : ''}`} style={{ ...camera, ...(vortex ? { '--vortex-s': `${vortex.seconds ?? 6}s` } : null) } as CSSProperties}>
      <StageBackdrop image={image} cues={cues} reduced={reduced} className="live-stage__photo" />
      <StageEffects effects={stage.effects ?? []} cues={cues} reduced={reduced} onCue={(c) => setOwn((o) => (o.includes(c) ? o : [...o, c]))} />
      {lit && stage.lights.map((l, i) => (
        <span key={`l${i}`} className={`live-stage__light ${stage.lightsShow ? 'is-lit-up' : ''}`} style={{ '--n': i, left: `${l.x}%`, top: `${l.y}%`, '--c': l.c, '--s': l.s, '--d': `${(spread(i, 0.618, 0.21) * 2.6).toFixed(2)}s` } as CSSProperties} />
      ))}
      {stage.actors.map((a, i) => {
        const st = states[i];
        if (!st.visible) return null;
        const frame = st.frames[tick % st.frames.length];
        return (
          <div
            // Ny nyckel när handlingen byts, så att engångsrörelser (halka, gå ut) startar om från början.
            key={`${a.name}-${st.act}`}
            className={`live-actor live-actor--${a.name} is-${st.motion} enter-${a.enter} ${a.flip ? 'is-flipped' : ''}`}
            style={{
              left: `${a.x}%`,
              top: `${a.y}%`,
              width: `${a.w}%`,
              zIndex: 2 + a.z,
              // Sträckor i figurens egen bredd (translate i procent räknas på figuren): till vänster och höger kant och löpningen.
              '--off-left': ((a.x + a.w / 2) / a.w + 0.15).toFixed(3),
              '--off-right': ((100 - a.x + a.w / 2) / a.w + 0.15).toFixed(3),
              '--run-span': (a.run / a.w).toFixed(3),
              '--i': i,
            } as CSSProperties}
          >
            <div className="live-actor__move">
              <div className="live-actor__body">
                {/* Alla rutor laddas direkt och ligger på varandra; bara den aktuella syns (inget blink vid byte). */}
                {st.frames.map((id) => (
                  <img key={id} src={mediaUrl(id)} alt="" draggable={false} className={id === frame ? 'is-on' : ''} />
                ))}
              </div>
            </div>
          </div>
        );
      })}
      </div>
      {stage.snow && !reduced && (
        <div className="live-stage__snow">
          {SNOW.map((s, i) => (
            <i key={i} style={s} />
          ))}
        </div>
      )}
    </div>
  );
}
