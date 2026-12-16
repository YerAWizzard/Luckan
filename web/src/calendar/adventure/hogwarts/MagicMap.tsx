import { StepTitle } from '../StepTitle';
import { StepSpeech } from '../StepSpeech';
import { useMemo, useRef, useState, type CSSProperties } from 'react';
import { mediaUrl } from '../../../api';
import { useSaved } from '../progress/Saved';
import { ClueList, toggled } from '../ClueList';
import { playEffect } from '../../sound';
import { testMark, useTestHandle } from '../testing/TestTools';
import type { AdventureStepView } from '../../../types';
import { Paragraphs } from '../../Paragraphs';
import { Hints, type Act } from '../Hints';
import { DigitFound } from '../greveholm/Ghosts';
import { SymbolFound } from '../symbols/Symbols';
import { hogwarts } from './hogwartsAudio';

interface Props {
  step: AdventureStepView;
  busy: boolean;
  last: boolean;
  act: Act;
  onNext: () => void;
  /** Vyvariant: route = följ fotspåren (vägval), annars peka ut gömstället. */
  variant?: string;
  /** Var den påbörjade vägen sparas i webbläsaren (vägvalet). */
  storageKey?: string;
}

/**
 * Den magiska kartan (återanvändbar): först tomt pergament. Rätt lösenord får bläcket att flyta fram: platser,
 * vem som är var just nu och fotspår som rör sig. Läs ledtrådarna, tryck på en plats och peka ut gömstället.
 * Koordinaterna är x 0–100 och y 0–140. Allt ritas här, inga bilder.
 */
export function MagicMap(props: Props) {
  if (props.variant === 'route' || props.step.routed) return <RouteMap {...props} />;
  return <FindMap {...props} />;
}

function FindMap({ step, busy, last, act, onNext }: Props) {
  const places = step.places ?? [];
  const trails = step.trails ?? [];
  const awake = step.awake !== false;
  const [picked, setPicked] = useState<string | null>(null);
  const [wrong, setWrong] = useState(0);
  const [badWord, setBadWord] = useState(0);
  const answer = typeof step.solution === 'string' ? step.solution : null;
  const pickedPlace = places.find((p) => p.id === picked);
  const wasDone = useRef(step.done).current;

  async function wake(option: number) {
    const ok = await act({ type: 'part', stepId: step.id, index: -1, answer: String(option) });
    if (ok === false) setBadWord((n) => n + 1);
    if (ok) {
      hogwarts.effect('paper');
      hogwarts.effect('celesta');
    }
  }

  /** Testverktygens Autofyll för lösenordet som väcker kartan (markeras, skickas inte). */
  const [testWord, setTestWord] = useState<number | null>(null);
  // Testverktygen: först väcks kartan (rätt lösenord, som ett klick), sedan väljs och prövas rätt plats.
  useTestHandle({
    fill: (s) => {
      if (!awake && typeof s.unlock === 'number') setTestWord(s.unlock);
      else if (awake) setPicked(String(s.place));
    },
    submit: async (s) => {
      if (!awake && typeof s.unlock === 'number') await wake(s.unlock);
      else if (awake) {
        setPicked(String(s.place));
        await choose(String(s.place));
      }
    },
    // Slutför alla: lösenordet (om kartan inte vaknat) och sedan platsen, båda på vanligt sätt.
    submitAll: async (s) => {
      if (!awake && typeof s.unlock === 'number') await wake(s.unlock);
      setPicked(String(s.place));
      await choose(String(s.place));
    },
  });

  async function choose(place: string | null = picked) {
    if (!place) return;
    const ok = await act({ type: 'choose', stepId: step.id, place });
    if (ok === false) setWrong((w) => w + 1);
    if (ok) hogwarts.effect('sparkle');
  }

  return (
    <>
      <StepTitle text={step.title} />
      {!step.done && (
        <StepSpeech step={step} text={step.text} quiet={!!picked || wrong > 0}>
          <Paragraphs text={step.text} />
        </StepSpeech>
      )}

      {/* Desktop: kartan till vänster (60 %), ledtrådar och knappar till höger (40 %). Mobil: under varandra. */}
      <div className="hw-mapview">
      <div key={`karta-${wrong}`} className={`hw-map ${awake ? 'is-awake' : ''} ${step.done ? 'is-solved' : ''} ${wrong && !step.done ? 'adventure__shake' : ''}`}>
        <svg className="hw-map__ink" viewBox="0 0 100 140" aria-hidden="true">
          <defs>
            <radialGradient id="hw-map-burn" cx=".5" cy=".5" r=".75">
              <stop offset=".6" stopColor="#000" stopOpacity="0" />
              <stop offset="1" stopColor="#5a3515" stopOpacity=".45" />
            </radialGradient>
          </defs>
          <rect width="100" height="140" fill="url(#hw-map-burn)" />
          {awake ? (
            <g className="hw-map__drawing">
              <text x="50" y="9" textAnchor="middle" className="hw-map__title">
                Hogwarts skola för häxkonster och trolldom
              </text>
              {/* slottets murar, torn och gårdar */}
              <path d="M14 18 H86 V96 H62 V108 H38 V96 H14 Z" className="hw-map__wall" />
              <path d="M14 46 H86 M14 72 H86 M50 18 V96 M30 46 V72 M70 46 V72" className="hw-map__line" />
              <circle cx="14" cy="18" r="5" className="hw-map__wall" />
              <circle cx="86" cy="18" r="5" className="hw-map__wall" />
              <circle cx="86" cy="96" r="4" className="hw-map__wall" />
              <circle cx="14" cy="96" r="4" className="hw-map__wall" />
              <path d="M38 108 L50 116 L62 108" className="hw-map__line" />
              {/* sjön och skogen */}
              <path d="M4 126 C18 118 34 132 50 126 C66 120 80 134 96 124" className="hw-map__water" />
              <path d="M4 132 C20 126 36 138 52 132 C68 126 82 138 96 130" className="hw-map__water" />
              {[6, 11, 16, 89, 94].map((x, i) => (
                <path key={i} d={`M${x} ${112 - (i % 2) * 4} l-3 6 h6 z`} className="hw-map__tree" />
              ))}
              {trails.map((t, i) => (
                <g key={i}>
                  <polyline points={t.points.map((p) => p.join(',')).join(' ')} className="hw-map__steps" style={{ '--delay': `${i * 0.7}s` } as CSSProperties} />
                  {t.who && (
                    <text x={t.points[0][0]} y={t.points[0][1] - 2.5} textAnchor="middle" className="hw-map__who">
                      {t.who}
                    </text>
                  )}
                </g>
              ))}
            </g>
          ) : (
            <g className="hw-map__blank">
              <text x="50" y="66" textAnchor="middle" className="hw-map__title">
                Bara ett gammalt, tomt pergament …
              </text>
              <text x="50" y="74" textAnchor="middle" className="hw-map__who">
                … eller?
              </text>
            </g>
          )}
        </svg>

        {awake &&
          places.map((p) => {
            const isAnswer = answer === p.id;
            return (
              <button
                key={p.id}
                type="button"
                className={`hw-place ${picked === p.id ? 'is-picked' : ''} ${isAnswer ? 'is-found' : ''} ${p.outside ? 'is-outside' : ''}`}
                style={{ left: `${p.x}%`, top: `${(p.y / 140) * 100}%` }}
                disabled={step.done}
                aria-pressed={picked === p.id}
                onClick={() => setPicked(picked === p.id ? null : p.id)}
              >
                <span className="hw-place__dot" aria-hidden="true">
                  {isAnswer ? '🚪' : ''}
                </span>
                <span className="hw-place__name">{p.name}</span>
                {p.who && <span className="hw-place__who">👣 {p.who}</span>}
              </button>
            );
          })}
      </div>
      <div className="hw-mapview__side">

      {!awake && step.unlock && (
        <div key={`ord-${badWord}`} className={`hw-unlock ${badWord ? 'adventure__shake' : ''}`}>
          <p className="hw-unlock__prompt">{step.unlock.prompt}</p>
          <div className="hw-sort__options">
            {step.unlock.options.map((o, i) => (
              <button key={i} type="button" className={`hw-option ${testMark(testWord === i)}`} disabled={busy} onClick={() => void wake(i)}>
                <em>”{o}”</em>
              </button>
            ))}
          </div>
          {badWord > 0 && (
            <p className="feedback no" role="status">
              Bläck kryper fram: <em>”Herrarna bakom kartan ber dig sluta snoka och lära dig rätt ord.”</em>
            </p>
          )}
        </div>
      )}

      {awake && step.done && (
        <>
          {step.found && (
            <div className="hw-found">
              <StepSpeech step={step} text={step.found} revisit={wasDone}>
                <Paragraphs text={step.found} />
              </StepSpeech>
            </div>
          )}
          <DigitFound digit={step.digit} />
          <SymbolFound symbol={step.symbol} />
          {!last && (
            <button className="btn btn--primary btn--big" onClick={onNext}>
              Fortsätt
            </button>
          )}
        </>
      )}

      {awake && !step.done && (
        <>
          {!!step.clues?.length && (
            <ul className="hw-clues">
              {step.clues.map((c, i) => (
                <li key={i}>{c}</li>
              ))}
            </ul>
          )}
          <button className="btn btn--primary btn--big" disabled={busy || !picked} onClick={() => void choose()}>
            {pickedPlace ? `Gömstället är: ${pickedPlace.name}` : 'Tryck på en plats på kartan'}
          </button>
          {wrong > 0 && (
            <p key={`fel-${wrong}`} className="feedback no" role="status">
              Inget paket här – bara damm och en förvirrad spindel. Läs ledtrådarna igen!
            </p>
          )}
          <Hints step={step} busy={busy} act={act} />
        </>
      )}
      </div>
      </div>
    </>
  );
}

/** Bilden under vägvalet: stegets figurbild om den är vald i admin, annars fotot av filmrekvisitan (IMAGE-CREDITS.md). */
const ROUTE_PHOTO = '/api/protected/hogwarts/marodorkartan.jpg';

/** Fotspår längs en sträcka i kartans koordinater (x 0–100, y 0–140): vänster och höger fot om vartannat. */
function footprints(a: [number, number], b: [number, number], spacing = 3.2) {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const length = Math.hypot(dx, dy);
  const n = Math.max(2, Math.floor(length / spacing));
  const angle = (Math.atan2(dy, dx) * 180) / Math.PI + 90;
  const nx = -dy / (length || 1);
  const ny = dx / (length || 1);
  return Array.from({ length: n }, (_, i) => {
    const t = (i + 0.5) / n;
    const side = i % 2 ? 1 : -1;
    return { x: a[0] + dx * t + nx * side * 0.8, y: a[1] + dy * t + ny * side * 0.8, angle };
  });
}

/** Ett fotavtryck (sula och häl). Bara en markering ovanpå kartfotot, ingen illustration. */
function Foot({ x, y, angle, delay, className }: { x: number; y: number; angle: number; delay: number; className: string }) {
  return (
    <g className={className} transform={`translate(${x.toFixed(2)} ${y.toFixed(2)}) rotate(${angle.toFixed(1)})`} style={{ '--d': `${delay.toFixed(2)}s` } as CSSProperties}>
      <ellipse cx="0" cy="-0.55" rx="0.55" ry="0.8" />
      <ellipse cx="0" cy="0.75" rx="0.42" ry="0.45" />
    </g>
  );
}

/**
 * Vyvarianten route av kartan (generell): spelaren står på startplatsen och går längs gångarna, en plats i taget, med
 * ledtrådarna som stöd. Bara grannar till platsen man står på går att välja. Hela vägen prövas på servern
 * (handlingen arrange med platsernas id). De mystiska fotspåren (step.trails) syns svagt och bleknar; när vägen är
 * hittad lyser hela vägen upp med fotspår. Bakgrunden är ett foto av kartan, platser och gångar läggs ovanpå.
 */
function RouteMap({ step, busy, last, act, onNext, storageKey }: Props) {
  const places = step.places ?? [];
  const links = step.links ?? [];
  const start = step.start || places[0]?.id || '';
  const [saved, setPath] = useSaved<string[]>(storageKey ?? `karta:${step.id}`, [start]);
  const solved = step.done && step.route ? step.route : null;
  const path = solved ?? (saved[0] === start ? saved : [start]);
  const [wrong, setWrong] = useState(0);
  // Avbockade ledtrådar: bara ett minnesstöd (som i logikpusslet), påverkar aldrig rättningen.
  const [usedClues, setUsedClues] = useSaved<number[]>(`${storageKey ?? `karta:${step.id}`}:ledtradar`, []);
  const here = path[path.length - 1];
  const wasDone = useRef(step.done).current;
  const at = (id: string) => places.find((p) => p.id === id);
  const point = (id: string): [number, number] => {
    const p = at(id);
    return p ? [p.x, p.y] : [50, 70];
  };
  const neighbours = useMemo(() => new Set(links.flatMap(([a, b]) => (a === here ? [b] : b === here ? [a] : []))), [links, here]);
  const steps = path.slice(1).flatMap((id, i) => footprints(point(path[i]), point(id)).map((f) => ({ ...f, seg: i })));

  function walk(id: string) {
    if (step.done || busy) return;
    if (path.length > 1 && id === path[path.length - 2]) return setPath(path.slice(0, -1));
    if (!neighbours.has(id) || path.includes(id)) return;
    setPath([...path, id]);
    playEffect('fotsteg-sten');
  }

  async function follow(order = path) {
    const ok = await act({ type: 'arrange', stepId: step.id, order });
    if (ok === false) setWrong((w) => w + 1);
    if (ok) hogwarts.effect('sparkle');
  }
  // Testverktyg: Autofyll går vägen fram till platsen före gömstället, Slutför går hela vägen och prövar den som vanligt.
  const routeOf = (s: Record<string, unknown>) => (Array.isArray(s.route) ? (s.route as string[]) : []);
  useTestHandle({
    fill: (s) => {
      const r = routeOf(s);
      if (r.length > 1) setPath(r.slice(0, -1));
    },
    submit: (s) => {
      const r = routeOf(s);
      if (!r.length || step.done) return;
      setPath(r);
      return follow(r);
    },
  });


  return (
    <>
      <StepTitle text={step.title} />
      {!step.done && (
        <StepSpeech step={step} text={step.text} quiet={path.length > 1 || wrong > 0}>
          <Paragraphs text={step.text} />
        </StepSpeech>
      )}
      <div className="hw-mapview hw-mapview--route">
        <div key={`karta-${wrong}`} className={`hw-map hw-map--route is-awake ${step.done ? 'is-solved' : ''} ${wrong && !step.done ? 'adventure__shake' : ''}`}>
          <div className="hw-map__photo" style={{ backgroundImage: `url(${step.figureMediaId ? mediaUrl(step.figureMediaId) : ROUTE_PHOTO})` }} aria-hidden="true" />
          <svg className="hw-map__ink" viewBox="0 0 100 140" preserveAspectRatio="none" aria-hidden="true">
            {links.map(([a, b], i) => {
              const [x1, y1] = point(a);
              const [x2, y2] = point(b);
              return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} className="hw-map__corridor" />;
            })}
            {/* De mystiska fotspåren: syns svagt, går framåt och bleknar bort igen. */}
            {!step.done &&
              (step.trails ?? []).flatMap((t, ti) =>
                t.points.slice(1).flatMap((p, i) => footprints(t.points[i], p).map((f, k) => <Foot key={`m${ti}-${i}-${k}`} {...f} delay={i * 0.9 + k * 0.22} className="hw-foot hw-foot--mystery" />)),
              )}
            {steps.map((f, i) => (
              <Foot key={`v${i}-${f.seg}`} {...f} delay={solved ? i * 0.12 : Math.max(0, i - steps.findIndex((s) => s.seg === f.seg)) * 0.1} className={`hw-foot ${solved ? 'hw-foot--found' : 'hw-foot--mine'}`} />
            ))}
          </svg>
          {places.map((p) => {
            const visited = path.includes(p.id);
            const next = !step.done && neighbours.has(p.id) && !visited;
            const back = !step.done && path.length > 1 && p.id === path[path.length - 2];
            return (
              <button
                key={p.id}
                type="button"
                className={`hw-place ${p.id === here ? 'is-here' : ''} ${visited ? 'is-visited' : ''} ${next ? 'is-next' : ''} ${solved && p.id === solved[solved.length - 1] ? 'is-found' : ''}`}
                style={{ left: `${p.x}%`, top: `${(p.y / 140) * 100}%` }}
                disabled={step.done || busy || !(next || back)}
                aria-label={`${p.name}${p.who ? `, ${p.who} är här` : ''}${p.id === here ? ', här står du' : next ? ', gå hit' : back ? ', gå tillbaka hit' : ''}`}
                onClick={() => walk(p.id)}
              >
                <span className="hw-place__dot" aria-hidden="true" />
                <span className="hw-place__name">{p.name}</span>
                {p.who && <span className="hw-place__who">{p.who}</span>}
              </button>
            );
          })}
        </div>
        <div className="hw-mapview__side">
          {step.done ? (
            <>
              {step.found && (
                <div className="hw-found">
                  <StepSpeech step={step} text={step.found} revisit={wasDone}>
                    <Paragraphs text={step.found} />
                  </StepSpeech>
                </div>
              )}
              {!last && (
                <button className="btn btn--primary btn--big" onClick={onNext}>
                  Fortsätt
                </button>
              )}
            </>
          ) : (
            <>
              <ClueList className="hw-route__clues" clues={step.clues ?? []} used={usedClues} onToggle={(i) => setUsedClues(toggled(usedClues, i))} disabled={busy} />
              <p className="hw-route__where" aria-live="polite">
                Du står vid <strong>{at(here)?.name ?? '…'}</strong>
                {path.length > 1 ? `, ${path.length - 1} steg från starten` : ''}.
              </p>
              <div className="ds-actions">
                <button className="btn btn--primary" disabled={busy || path.length < 2} onClick={() => void follow()}>
                  Fotspåren slutar här
                </button>
                <button type="button" className="btn btn--ghost" disabled={busy || path.length < 2} onClick={() => setPath(path.slice(0, -1))}>
                  Ett steg tillbaka
                </button>
              </div>
              {wrong > 0 && (
                <p key={`fel-${wrong}`} className="feedback no" role="status">
                  Bläcket bleknar under dina fötter – det här är inte fotspårens väg. Läs ledtrådarna igen.
                </p>
              )}
              <Hints step={step} busy={busy} act={act} />
            </>
          )}
        </div>
      </div>
    </>
  );
}
