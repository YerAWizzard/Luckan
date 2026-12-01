import { useState } from 'react';
import type { AdventureStepView } from '../../../types';
import { Paragraphs } from '../../Paragraphs';
import { Hints, type Act } from '../Hints';
import { castle } from './castleAudio';
import { DigitFound } from './Ghosts';

interface Props {
  step: AdventureStepView;
  busy: boolean;
  last: boolean;
  act: Act;
  onNext: () => void;
}

/** Logikpussel: välj någon och tryck på en dörr. Placeringen prövas av servern. */
export function Puzzle({ step, busy, last, act, onNext }: Props) {
  const slots = step.slots ?? [];
  const items = step.items ?? [];
  const [placed, setPlaced] = useState<(string | null)[]>(() => step.order ?? slots.map(() => null));
  const [picked, setPicked] = useState<string | null>(null);
  const [wrong, setWrong] = useState(0);
  const shown = step.order ?? placed;
  const left = items.filter((x) => !shown.includes(x));

  function tap(i: number) {
    castle.effect('dial');
    const here = placed[i];
    if (!picked) {
      // Tryck på en bebodd dörr lyfter ut den som står där.
      setPlaced(placed.map((x, j) => (j === i ? null : x)));
      setPicked(here);
      return;
    }
    setPlaced(placed.map((x, j) => (j === i ? picked : x === picked ? null : x)));
    setPicked(here);
  }

  async function check() {
    if ((await act({ type: 'arrange', stepId: step.id, order: placed.map((x) => x ?? '') })) === false) setWrong((w) => w + 1);
  }

  return (
    <>
      {step.title && <h3>{step.title}</h3>}
      <Paragraphs text={step.text} />
      {!!step.clues?.length && (
        <ul className="gh-clues">
          {step.clues.map((c, i) => (
            <li key={i}>{c}</li>
          ))}
        </ul>
      )}
      <ol key={wrong} className={`gh-doors ${wrong && !step.done ? 'adventure__shake' : ''}`}>
        {slots.map((s, i) => (
          <li key={s}>
            <button type="button" className={`gh-door ${shown[i] ? 'is-open' : ''}`} disabled={step.done || (!picked && !placed[i])} onClick={() => tap(i)} aria-label={`${s}: ${shown[i] ?? 'tom'}${picked ? `. Ställ ${picked} här` : ''}`}>
              <span className="gh-door__who">{shown[i] ?? '?'}</span>
              <span className="gh-door__name">{s}</span>
            </button>
          </li>
        ))}
      </ol>
      {step.done ? (
        <>
          <p className="feedback ok">Alldeles riktigt! 🎉</p>
          <DigitFound digit={step.digit} />
          {!last && (
            <button className="btn btn--primary btn--big" onClick={onNext}>
              Fortsätt
            </button>
          )}
        </>
      ) : (
        <>
          <p className="gh-help">{picked ? `Tryck på dörren där ${picked} ska stå.` : left.length ? 'Välj någon och tryck sedan på en dörr.' : 'Alla står på plats. Stämmer det?'}</p>
          <div className="gh-chips">
            {left.map((x) => (
              <button key={x} type="button" className="gh-chip" aria-pressed={picked === x} onClick={() => setPicked(picked === x ? null : x)}>
                {x}
              </button>
            ))}
          </div>
          <button className="btn btn--primary btn--big" disabled={busy || left.length > 0} onClick={() => void check()}>
            Pröva placeringen
          </button>
          {wrong > 0 && (
            <p key={`fel-${wrong}`} className="feedback no" role="status">
              Någonstans i korridoren fnissar det. Läs ledtrådarna en gång till!
            </p>
          )}
          <Hints step={step} busy={busy} act={act} />
        </>
      )}
    </>
  );
}
