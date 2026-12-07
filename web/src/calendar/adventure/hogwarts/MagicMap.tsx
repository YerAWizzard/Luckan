import { StepTitle } from '../StepTitle';
import { useState, type CSSProperties } from 'react';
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
}

/**
 * Den magiska kartan (återanvändbar): först tomt pergament. Rätt lösenord får bläcket att flyta fram: platser,
 * vem som är var just nu och fotspår som rör sig. Läs ledtrådarna, tryck på en plats och peka ut gömstället.
 * Koordinaterna är x 0–100 och y 0–140. Allt ritas här, inga bilder.
 */
export function MagicMap({ step, busy, last, act, onNext }: Props) {
  const places = step.places ?? [];
  const trails = step.trails ?? [];
  const awake = step.awake !== false;
  const [picked, setPicked] = useState<string | null>(null);
  const [wrong, setWrong] = useState(0);
  const [badWord, setBadWord] = useState(0);
  const answer = typeof step.solution === 'string' ? step.solution : null;
  const pickedPlace = places.find((p) => p.id === picked);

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
      {!step.done && <Paragraphs text={step.text} />}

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
              <Paragraphs text={step.found} />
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
