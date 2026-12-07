import { useEffect, useState, type CSSProperties, type KeyboardEvent } from 'react';
import type { AdventureStepView, AdventureSymbol } from '../../../types';
import { useSaved } from '../progress/Saved';
import { useTestHandle } from '../testing/TestTools';
import { Paragraphs } from '../../Paragraphs';
import { usePrefersReducedMotion } from '../../stage';
import { Hints, type Act } from '../Hints';
import { castle } from './castleAudio';
import { SymbolIcon, symbolLabel } from '../symbols/Symbols';

interface Props {
  step: AdventureStepView;
  digits: (number | null)[];
  busy: boolean;
  last: boolean;
  act: Act;
  onOpened: () => void;
  /** Utseende: träkista med järnbeslag (standard) eller kunglig kista i sammet och guld. */
  look?: 'wood' | 'royal';
  /** Hittade symboler, visas som påminnelse ovanför symbollåset. */
  symbols?: (AdventureSymbol | null)[];
  /** Var hjulens lägen sparas, så att de finns kvar om man går därifrån. */
  storageKey?: string;
}

type Phase = 'locked' | 'unlocking' | 'opening' | 'open';

/** Svaret från symbollåset skickas som hjulens symboler i ordning, se LOCK_SEPARATOR på servern. */
const LOCK_SEPARATOR = '|';

const sparks = Array.from({ length: 34 }, (_, i) => ({
  left: `${18 + ((i * 38.2) % 64)}%`,
  '--x': `${((i * 53) % 260) - 130}px`,
  '--y': `${-150 - ((i * 71) % 210)}px`,
  '--delay': `${((i * 37) % 24) / 10}s`,
  '--size': `${5 + (i % 4) * 3}px`,
}) as CSSProperties);

/** Julstoft som virvlar upp ur en kunglig kista. */
const dust = Array.from({ length: 46 }, (_, i) => ({
  left: `${10 + ((i * 61.8) % 80)}%`,
  '--x': `${((i * 97) % 300) - 150}px`,
  '--y': `${-120 - ((i * 53) % 260)}px`,
  '--delay': `${0.4 + ((i * 29) % 30) / 10}s`,
  '--size': `${2 + (i % 3) * 2}px`,
}) as CSSProperties);

/**
 * Skattkistan. Utan symbollås har den ett kodlås med en siffra per hjul (siffrorna man hittat).
 * Med symbollås (step.lock) har den ett hjul per etikett med samma symboler på varje. Servern avgör om koden är rätt.
 */
export function Chest({ step, digits, busy, last, act, onOpened, look = 'wood', symbols = [], storageKey }: Props) {
  const reduced = usePrefersReducedMotion();
  const lock = step.lock ?? null;
  const size = lock ? lock.options.length : 10;
  const wheels = lock ? lock.labels.length : digits.length;
  const [saved, setCode] = useSaved<number[]>(storageKey ?? `lock:tillfälligt:${step.id}`, []);
  // Ett sparat läge från en ändrad kista ignoreras.
  const code = saved.length === wheels && saved.every((d) => d >= 0 && d < size) ? saved : Array.from({ length: wheels }, () => 0);
  const [wrong, setWrong] = useState(0);
  const [phase, setPhase] = useState<Phase>(step.done ? 'open' : 'locked');

  useEffect(() => {
    if (phase === 'locked' || phase === 'open') return;
    if (phase === 'unlocking') {
      castle.effect('unlock');
      const t = window.setTimeout(() => setPhase('opening'), reduced ? 300 : 1000);
      return () => window.clearTimeout(t);
    }
    castle.effect('lid');
    const horn = window.setTimeout(() => castle.effect('fanfare'), reduced ? 0 : 1300);
    const done = window.setTimeout(() => {
      setPhase('open');
      if (!last) onOpened();
    }, reduced ? 1500 : 5200);
    return () => {
      window.clearTimeout(horn);
      window.clearTimeout(done);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase]);

  const turn = (i: number, by: number) => {
    castle.effect('dial');
    setCode(code.map((d, j) => (j === i ? (d + by + size * 10) % size : d)));
  };

  function onKey(e: KeyboardEvent, i: number) {
    if (e.key === 'ArrowUp') turn(i, 1);
    else if (e.key === 'ArrowDown') turn(i, -1);
    else if (!lock && /^\d$/.test(e.key)) turn(i, Number(e.key) - code[i]);
    else return;
    e.preventDefault();
  }

  // Testverktygen: hjulen vrids till rätt kod (Autofyll) och låset prövas som med knappen (Slutför).
  useTestHandle({
    fill: (s) => setCode(s.code as number[]),
    submit: async (s) => {
      setCode(s.code as number[]);
      await tryCode(s.code as number[]);
    },
  });

  async function tryCode(wheelsNow: number[] = code) {
    const answer = lock ? wheelsNow.map((c) => lock.options[c]).join(LOCK_SEPARATOR) : wheelsNow.join('');
    const ok = await act({ type: 'answer', stepId: step.id, answer });
    if (ok) setPhase('unlocking');
    else if (ok === false) {
      castle.effect('rattle');
      setWrong((w) => w + 1);
    }
  }

  return (
    <>
      {step.title && <h3>{step.title}</h3>}
      <Paragraphs text={step.text} />
      <div className={`gh-chest gh-chest--${look} is-${phase}`}>
        <div className="gh-chest__rays" />
        <div className="gh-chest__glow" />
        <div key={wrong} className={wrong && phase === 'locked' ? 'gh-chest__box is-shaking' : 'gh-chest__box'}>
          <ChestBack />
          <div className="gh-chest__treasure" />
          <ChestInside />
          <ChestBody />
          <ChestLid />
          <Padlock />
        </div>
        {(phase === 'opening' || phase === 'open') && sparks.map((s, i) => <span key={i} className="gh-chest__spark" style={s} />)}
        {look === 'royal' && (phase === 'opening' || phase === 'open') && dust.map((s, i) => <span key={`d${i}`} className="gh-chest__dust" style={s} />)}
      </div>
      {phase === 'locked' && lock ? (
        <>
          {symbols.some(Boolean) && (
            <ul className="symbol-legend" aria-label="Märkena du har hittat">
              {symbols.map((s, i) =>
                s ? (
                  <li key={i}>
                    <SymbolIcon symbol={s.icon} /> {s.name || symbolLabel(s.icon)}
                  </li>
                ) : null,
              )}
            </ul>
          )}
          <div className="symbol-dials" role="group" aria-label={`Symbollås med ${lock.labels.length} hjul`}>
            {code.map((d, i) => (
              <div key={i} className="symbol-dial">
                <span className="symbol-dial__label">{lock.labels[i]}</span>
                <button type="button" onClick={() => turn(i, -1)} aria-label={`Föregående symbol, ${lock.labels[i]}`}>
                  ▲
                </button>
                <div
                  className="symbol-dial__window"
                  role="spinbutton"
                  tabIndex={0}
                  aria-label={lock.labels[i]}
                  aria-valuenow={d}
                  aria-valuemin={0}
                  aria-valuemax={size - 1}
                  aria-valuetext={symbolLabel(lock.options[d])}
                  onKeyDown={(e) => onKey(e, i)}
                >
                  <div className="symbol-dial__strip" style={{ transform: `translateY(${(-d * 100) / size}%)` }}>
                    {lock.options.map((o) => (
                      <span key={o}>
                        <SymbolIcon symbol={o} />
                      </span>
                    ))}
                  </div>
                </div>
                <button type="button" onClick={() => turn(i, 1)} aria-label={`Nästa symbol, ${lock.labels[i]}`}>
                  ▼
                </button>
              </div>
            ))}
          </div>
          {wrong > 0 && (
            <p key={wrong} className="feedback no" role="status">
              {['Låset glöder till … och slocknar. Inte rätt symboler.', 'Kistan rör sig inte en millimeter. Försök igen!', 'Nästan kungligt, men inte riktigt.'][(wrong - 1) % 3]}
            </p>
          )}
          <Hints
            step={step}
            busy={busy}
            act={act}
            primary={
              <button className="btn btn--primary" disabled={busy} onClick={() => void tryCode()}>
                {step.button || 'Öppna kistan'}
              </button>
            }
          />
        </>
      ) : phase === 'locked' ? (
        <>
          <div className="gh-dials" role="group" aria-label="Kodlås med tre siffror">
            {code.map((d, i) => (
              <div key={i} className="gh-dial">
                <button type="button" onClick={() => turn(i, 1)} aria-label={`Öka siffra ${i + 1}`}>
                  ▲
                </button>
                <div className="gh-dial__window" role="spinbutton" tabIndex={0} aria-label={`Siffra ${i + 1}`} aria-valuenow={d} aria-valuemin={0} aria-valuemax={9} onKeyDown={(e) => onKey(e, i)}>
                  <div className="gh-dial__strip" style={{ transform: `translateY(${-d * 10}%)` }}>
                    {Array.from({ length: 10 }, (_, n) => (
                      <span key={n}>{n}</span>
                    ))}
                  </div>
                </div>
                <button type="button" onClick={() => turn(i, -1)} aria-label={`Minska siffra ${i + 1}`}>
                  ▼
                </button>
              </div>
            ))}
          </div>
          <button className="btn btn--primary btn--big" disabled={busy} onClick={() => void tryCode()}>
            {step.button || 'Öppna kistan'}
          </button>
          {wrong > 0 && (
            <p key={wrong} className="feedback no" role="status">
              {['Buuuuuu! Fel kod, förstås.', 'Kistan skakar av skratt. Det var inte rätt kod.', 'Hihihi! Försök igen.'][(wrong - 1) % 3]}
            </p>
          )}
          <Hints step={step} busy={busy} act={act} />
        </>
      ) : (
        <>
          <p className="feedback ok" role="status">
            {phase === 'unlocking' ? 'Klick …' : 'Kistan är öppen!'}
          </p>
          {phase === 'open' && typeof step.solution === 'string' && step.solution && (
            <p className="chest-solution">
              Koden:{' '}
              {lock
                ? step.solution.split(LOCK_SEPARATOR).map((o, i) => (
                    <span key={i}>
                      <small>{lock.labels[i]}</small> <SymbolIcon symbol={o} />
                    </span>
                  ))
                : <strong>{step.solution}</strong>}
            </p>
          )}
          {phase === 'open' && !last && (
            <button className="btn btn--primary btn--big" onClick={onOpened}>
              Se vad som ligger i kistan
            </button>
          )}
        </>
      )}
    </>
  );
}

const Iron = ({ d }: { d: string }) => (
  <>
    <path d={d} fill="url(#gh-iron)" stroke="#1c1412" strokeWidth="2" />
  </>
);

const Rivets = ({ at }: { at: [number, number][] }) => (
  <>
    {at.map(([x, y]) => (
      <g key={`${x}-${y}`}>
        <circle cx={x} cy={y} r="4.5" fill="#f3d98b" stroke="#5e4210" strokeWidth="1.5" />
        <circle cx={x - 1.4} cy={y - 1.4} r="1.4" fill="#fffbe0" />
      </g>
    ))}
  </>
);

function Defs() {
  return (
    <defs>
      <linearGradient id="gh-wood" x2="0" y2="1">
        <stop stopColor="#8d5327" />
        <stop offset=".5" stopColor="#6c3b18" />
        <stop offset="1" stopColor="#40200d" />
      </linearGradient>
      <linearGradient id="gh-iron" x2="0" y2="1">
        <stop stopColor="#d8b04c" />
        <stop offset=".5" stopColor="#8f6a1f" />
        <stop offset="1" stopColor="#5b400f" />
      </linearGradient>
    </defs>
  );
}

const grain = (y: number, h: number, x = 20, w = 360) =>
  Array.from({ length: 3 }, (_, i) => <path key={i} d={`M${x} ${y + (h * (i + 1)) / 4}q${w / 4}-${6 - i * 3} ${w / 2} 0t${w / 2} ${i - 1}`} stroke="#2b1408" strokeOpacity=".35" strokeWidth="2" fill="none" />);

function ChestBack() {
  return (
    <svg className="gh-chest__layer gh-chest__back" viewBox="0 0 400 360" aria-hidden="true">
      <path d="M22 170h356l-12 34H34z" fill="#1d0d06" />
    </svg>
  );
}

/** Lockets insida, som fälls upp när utsidan vänts bort. */
function ChestInside() {
  return (
    <svg className="gh-chest__layer gh-chest__inside" viewBox="0 0 400 360" aria-hidden="true">
      <path d="M20 172V96Q20 40 70 34h260q50 6 50 62v76z" fill="#4a2410" stroke="#8f6a1f" strokeWidth="10" />
      <path d="M44 166V104q0-40 40-46h232q40 6 40 46v62z" fill="#7d1420" />
      <path d="M44 166l40-108M356 166L316 58M200 56v112M122 58l-20 108M278 58l20 108" stroke="#4f0a13" strokeWidth="3" />
      <Rivets at={[[34, 110], [366, 110], [90, 44], [200, 42], [310, 44]]} />
    </svg>
  );
}

function ChestLid() {
  return (
    <svg className="gh-chest__layer gh-chest__lid" viewBox="0 0 400 360" aria-hidden="true">
      <Defs />
      <path d="M16 186v-72Q16 48 78 42h244q62 6 62 72v72z" fill="url(#gh-wood)" stroke="#1c0d06" strokeWidth="4" />
      <path d="M18 116h364M18 152h364M40 78h320" stroke="#2b1408" strokeWidth="4" strokeOpacity=".7" />
      {grain(80, 34)}
      {grain(118, 32)}
      {grain(152, 32)}
      <Iron d="M16 174h368v16H16z" />
      <Iron d="M66 43h34v147H66zM300 43h34v147h-34z" />
      <Iron d="M16 190v-76q0-40 22-56l14 12q-12 12-12 44v76zM384 190v-76q0-40-22-56l-14 12q12 12 12 44v76z" />
      <path d="M78 42h244" stroke="#f3d98b" strokeOpacity=".5" strokeWidth="3" />
      <path d="M170 110q30-34 60 0-30 34-60 0z" fill="#d8b04c" stroke="#5b400f" strokeWidth="3" />
      <path d="M200 96l5 10 10 1-8 7 3 10-10-5-10 5 3-10-8-7 10-1z" fill="#5b400f" />
      <Rivets at={[[83, 60], [83, 110], [83, 152], [317, 60], [317, 110], [317, 152], [28, 182], [140, 182], [260, 182], [372, 182]]} />
      <path d="M176 172h48v40q0 12-24 16-24-4-24-16z" fill="url(#gh-iron)" stroke="#1c1412" strokeWidth="3" />
    </svg>
  );
}

function ChestBody() {
  return (
    <svg className="gh-chest__layer" viewBox="0 0 400 360" aria-hidden="true">
      <Defs />
      <path d="M22 190h356l-10 148H32z" fill="url(#gh-wood)" stroke="#1c0d06" strokeWidth="4" />
      <path d="M26 238h348M30 288h340" stroke="#2b1408" strokeWidth="4" strokeOpacity=".7" />
      {grain(192, 44)}
      {grain(240, 46)}
      {grain(290, 44)}
      <Iron d="M18 188h364v18H18z" />
      <Iron d="M28 322h344l-1 20H29z" />
      <Iron d="M68 206h34l1 116H70zM298 206h34l-2 116h-33z" />
      <Iron d="M20 206h22l6 116H30zM380 206h-22l-6 116h18z" />
      <path d="M8 232q-10 26 4 48M392 232q10 26-4 48" stroke="#8f6a1f" strokeWidth="9" fill="none" strokeLinecap="round" />
      <Rivets at={[[30, 197], [85, 197], [140, 197], [260, 197], [315, 197], [370, 197], [85, 240], [85, 290], [315, 240], [315, 290], [38, 332], [140, 332], [260, 332], [362, 332]]} />
      <path d="M166 214h68v60q0 18-34 26-34-8-34-26z" fill="#4b3410" stroke="#d8b04c" strokeWidth="4" />
    </svg>
  );
}

function Padlock() {
  return (
    <div className="gh-lock" aria-hidden="true">
      <svg className="gh-lock__shackle" viewBox="0 0 80 100">
        <path d="M20 60V36a20 20 0 0 1 40 0v24" fill="none" stroke="#c9ced8" strokeWidth="10" />
      </svg>
      <svg className="gh-lock__body" viewBox="0 0 80 100">
        <Defs />
        <rect x="8" y="46" width="64" height="50" rx="10" fill="url(#gh-iron)" stroke="#1c1412" strokeWidth="3" />
        <rect x="16" y="58" width="48" height="20" rx="4" fill="#20150b" />
        <path d="M32 58v20M48 58v20" stroke="#8f6a1f" strokeWidth="2" />
        <circle cx="40" cy="87" r="4" fill="#20150b" />
      </svg>
    </div>
  );
}
