import { useEffect, type CSSProperties } from 'react';
import { playEffect } from '../../sound';
import { mediaUrl } from '../../../api';
import type { StageEffect } from '../../../types';
import { Countdown, Vortex, type CueEmitter } from './PortkeyEffects';

/**
 * Effekterna i den levande scenen (stage.effects, se adventure.ts): rök, varmt sken, tassavtryck, tv-brus, bild i en
 * tv-ruta, snöras (korn, pulvermoln och snövall), mörker (dark) med ett stearinljus, skakning (quake), glitter och snöfall i en avgränsad yta (utanför ett fönster), ghost (kallt, blekt ljus som svävar), warm (kall och mörk till varm på 4 s), portal (virvel av ljus) och grain (filmkorn och repor). Bara ljus, snö och rörelse ovanpå riktiga bilder; CSS i live-stage.css (.fx--*).
 */
const spread = (i: number, a: number, b: number) => (((i + 1) * a + b) % 1 + 1) % 1;
/** Antal delar (puffar, avtryck, snöklumpar, gnistor) per effekt. */
const PARTS: Partial<Record<StageEffect['kind'], number>> = { smoke: 5, paws: 9, avalanche: 75, burst: 22, snow: 26 };

/** Parametrar för countdown (from, sekunder) och vortex (seconds); kommer med effekten från stegets data. */
type Params = { from?: number; seconds?: number };

/** hum: ett svagt magiskt surr som slingar så länge effekten syns (vibrationen är CSS, .fx--hum i live-stage.css). */
function Hum() {
  useEffect(() => {
    const a = playEffect('magi', { loop: true });
    return () => {
      if (a) a.pause();
    };
  }, []);
  return null;
}

export function StageEffects({ effects, cues, onCue = () => undefined, reduced = false }: { effects: StageEffect[]; cues: string[]; onCue?: CueEmitter; reduced?: boolean }) {
  return (
    <>
      {effects.map((e, n) => {
        if ((e.show && !cues.includes(e.show)) || (e.hide && cues.includes(e.hide))) return null;
        const count = PARTS[e.kind] ?? 0;
        const kind: string = e.kind;
        const params = e as StageEffect & Params;
        return (
          <span
            key={n}
            className={`fx fx--${e.kind} ${e.crt ? 'fx--crt' : ''}`}
            style={{ left: `${e.x}%`, top: `${e.y}%`, width: `${e.w}%`, height: `${e.h}%`, zIndex: e.z, '--skew': `${e.skew}deg`, '--d': `${(spread(n, 0.618, 0.2) * 2).toFixed(2)}s` } as CSSProperties}
          >
            {e.kind === 'picture' && e.mediaId && <img src={mediaUrl(e.mediaId)} alt="" draggable={false} />}
            {Array.from({ length: count }, (_, i) => {
              // Tassavtrycken går i en lätt båge från ytans nedre vänstra till övre högra hörn, vänster och höger tass i tur.
              const t = count > 1 ? i / (count - 1) : 0;
              const style =
                e.kind === 'paws'
                  ? { left: `${(t * 100).toFixed(1)}%`, top: `${((1 - t) * 100 + (i % 2 ? 9 : -9) - Math.sin(t * Math.PI) * 14).toFixed(1)}%`, '--i': i, '--p': (1 - t * 0.45).toFixed(2) }
                  : { left: `${(spread(i, 0.618, 0.11) * 100).toFixed(1)}%`, '--i': i, '--d': `${(spread(i, e.kind === 'avalanche' ? 0.7548 : 0.382, 0.3) * 1.1).toFixed(2)}s`, '--s': (0.5 + spread(i, 0.732, 0.2)).toFixed(2), '--a': `${Math.round(spread(i, 0.618, 0.4) * 360)}deg` };
              return (
                <i key={i} style={style as CSSProperties}>
                  {e.kind === 'paws' && [0, 1, 2, 3].map((k) => <b key={k} />)}
                </i>
              );
            })}
            {kind === 'countdown' && <Countdown from={params.from ?? 900} cues={cues} onCue={onCue} reduced={reduced} />}
            {kind === 'vortex' && <Vortex seconds={params.seconds ?? 6} onCue={onCue} />}
            {kind === 'hum' && <Hum />}
            {/* Pulvermolnen vid nedslaget (takras). */}
            {e.kind === 'avalanche' && Array.from({ length: 7 }, (_, k) => <b key={k} style={{ '--k': k } as CSSProperties} />)}
          </span>
        );
      })}
    </>
  );
}
