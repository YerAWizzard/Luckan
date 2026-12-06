import { useState, type CSSProperties } from 'react';
import type { AdventureStepView } from '../../../types';
import { Paragraphs } from '../../Paragraphs';
import { playEffect } from '../../sound';
import { ClueList, toggled } from '../ClueList';
import { Hints, type Act } from '../Hints';
import { useSaved } from '../progress/Saved';
import { castle } from './castleAudio';
import { DigitFound } from './Ghosts';

interface Props {
  step: AdventureStepView;
  busy: boolean;
  last: boolean;
  act: Act;
  onNext: () => void;
  /** Vyvariant (variants.ts): doors = dörrar i Greveholms korridor (standard), tree = pynt på en julgran. */
  look?: 'doors' | 'tree';
  /** Nyckel för avbockade ledtrådar i webbläsaren (savedKey('puzzle', …)). Utan nyckel minns de bara så länge steget visas. */
  storageKey?: string;
}

/**
 * Parpussel (generellt): välj en sak och tryck på en plats. Placeringen prövas av servern (`arrange`).
 * Spellogiken är densamma i alla vyvarianter; bara presentationen skiljer sig:
 * - doors: dörrar på rad i korridoren (Greveholm, lucka 2), oförändrad standardvy;
 * - tree: platserna är grenar i en julgran, i rader som smalnar av uppåt (1, 2, 2 … och sist platsen under granen).
 *   Bara layout och animationer ovanpå stegets bakgrund, ingen egenritad gran.
 */
export function Puzzle({ step, busy, last, act, onNext, look = 'doors', storageKey }: Props) {
  const slots = step.slots ?? [];
  const items = step.items ?? [];
  const tree = look === 'tree';
  /** Layouten (admin): split = ledtrådarna till vänster och pusslet till höger på desktop. Tomt = allt under varandra. */
  const split = step.layout === 'split';
  /** Avbockade ledtrådar: bara ett minnesstöd, rättningen bryr sig inte om dem. Nollställs vid Spela igen. */
  const [used, setUsed] = useSaved<number[]>(storageKey ?? '', []);
  const [placed, setPlaced] = useState<(string | null)[]>(() => step.order ?? slots.map(() => null));
  const [picked, setPicked] = useState<string | null>(null);
  const [wrong, setWrong] = useState(0);
  /** Senast hängda sak, så att just den svänger till när den hängs upp. */
  const [hung, setHung] = useState<string | null>(null);
  const shown = step.order ?? placed;
  const left = items.filter((x) => !shown.includes(x));

  function tap(i: number) {
    if (tree) playEffect('pynt-klirr');
    else castle.effect('dial');
    const here = placed[i];
    if (!picked) {
      // Tryck på en upptagen plats lyfter ut det som står där.
      setPlaced(placed.map((x, j) => (j === i ? null : x)));
      setPicked(here);
      return;
    }
    setPlaced(placed.map((x, j) => (j === i ? picked : x === picked ? null : x)));
    setHung(picked);
    setPicked(here);
  }

  async function check() {
    if ((await act({ type: 'arrange', stepId: step.id, order: placed.map((x) => x ?? '') })) === false) setWrong((w) => w + 1);
  }

  const label = (s: string, i: number) => `${s}: ${shown[i] ?? 'tom'}${picked ? `. ${tree ? 'Häng' : 'Ställ'} ${picked} här` : ''}`;
  const slotButton = (s: string, i: number) =>
    tree ? (
      <button
        type="button"
        className={`tree-slot ${shown[i] ? 'is-filled' : ''} ${shown[i] && shown[i] === hung ? 'is-hung' : ''} ${picked && !step.done ? 'is-target' : ''}`}
        disabled={step.done || (!picked && !placed[i])}
        onClick={() => tap(i)}
        aria-label={label(s, i)}
        style={{ '--i': i } as CSSProperties}
      >
        <span className="tree-slot__who">{shown[i] ?? '?'}</span>
        <span className="tree-slot__name">{s}</span>
      </button>
    ) : (
      <button type="button" className={`gh-door ${shown[i] ? 'is-open' : ''}`} disabled={step.done || (!picked && !placed[i])} onClick={() => tap(i)} aria-label={label(s, i)}>
        <span className="gh-door__who">{shown[i] ?? '?'}</span>
        <span className="gh-door__name">{s}</span>
      </button>
    );

  // Granens rader: toppen ensam, sedan två och två, och sista platsen ensam längst ned (under granen).
  const rows: number[][] = [];
  if (tree) {
    const n = slots.length;
    rows.push([0]);
    const middle = slots.map((_, i) => i).slice(1, n > 2 ? n - 1 : n);
    for (let i = 0; i < middle.length; i += 2) rows.push(middle.slice(i, i + 2));
    if (n > 2) rows.push([n - 1]);
  }

  const clues = (
    <ClueList
      clues={step.clues ?? []}
      used={used}
      onToggle={(i) => setUsed(toggled(used, i))}
      disabled={step.done}
      className={tree ? 'gh-clues tree-clues' : 'gh-clues'}
    />
  );

  const board = tree ? (
    <div key={wrong} className={`tree-puzzle ${step.done ? 'is-done' : ''} ${wrong && !step.done ? 'adventure__shake' : ''}`}>
      {rows.map((r, k) => (
        <div key={k} className={`tree-puzzle__row ${k === 0 ? 'is-top' : ''} ${k === rows.length - 1 && slots.length > 2 ? 'is-floor' : ''}`}>
          {r.map((i) => (
            <span key={slots[i]}>{slotButton(slots[i], i)}</span>
          ))}
        </div>
      ))}
    </div>
  ) : (
    <ol key={wrong} className={`gh-doors ${wrong && !step.done ? 'adventure__shake' : ''}`}>
      {slots.map((s, i) => (
        <li key={s}>{slotButton(s, i)}</li>
      ))}
    </ol>
  );

  const play = step.done ? (
    <>
      {board}
      <p className="feedback ok">{tree ? 'Granen är klar – och den är vacker! 🎄' : 'Alldeles riktigt! 🎉'}</p>
      <DigitFound digit={step.digit} />
      {!last && (
        <button className="btn btn--primary btn--big" onClick={onNext}>
          Fortsätt
        </button>
      )}
    </>
  ) : (
    <>
      {board}
      <p className="gh-help">
        {tree
          ? picked
            ? `Tryck på platsen där ${picked} ska hänga.`
            : left.length
              ? 'Välj ett pynt och tryck sedan på en plats i granen.'
              : 'Allt är upphängt. Stämmer det?'
          : picked
            ? `Tryck på dörren där ${picked} ska stå.`
            : left.length
              ? 'Välj någon och tryck sedan på en dörr.'
              : 'Alla står på plats. Stämmer det?'}
      </p>
      <div className={tree ? 'gh-chips tree-chips' : 'gh-chips'}>
        {left.map((x) => (
          <button key={x} type="button" className="gh-chip" aria-pressed={picked === x} onClick={() => setPicked(picked === x ? null : x)}>
            {x}
          </button>
        ))}
      </div>
      <button className="btn btn--primary btn--big" disabled={busy || left.length > 0} onClick={() => void check()}>
        {tree ? 'Tänd granen' : 'Pröva placeringen'}
      </button>
      {wrong > 0 && (
        <p key={`fel-${wrong}`} className="feedback no" role="status">
          {tree ? 'Granen gungar betänkligt. Något hänger på fel ställe – läs ledtrådarna igen!' : 'Någonstans i korridoren fnissar det. Läs ledtrådarna en gång till!'}
        </p>
      )}
    </>
  );

  const hints = step.done ? null : <Hints step={step} busy={busy} act={act} />;

  return (
    <>
      {step.title && <h3>{step.title}</h3>}
      <Paragraphs text={step.text} />
      {split ? (
        // Desktop: ledtrådarna (och extraledtrådarna) till vänster, pusslet med sakerna till höger. Mobil: under varandra.
        <div className="puzzle-layout puzzle-layout--split">
          <div className="puzzle-layout__clues">{clues}</div>
          <div className="puzzle-layout__play">{play}</div>
          {hints && <div className="puzzle-layout__hints">{hints}</div>}
        </div>
      ) : (
        <>
          {clues}
          {play}
          {hints}
        </>
      )}
    </>
  );
}
