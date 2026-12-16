import { useEffect, useRef, useState, type CSSProperties } from 'react';
import type { AdventureStepView } from '../../../types';
import { mediaUrl } from '../../../api';
import { Paragraphs } from '../../Paragraphs';
import { playEffect } from '../../sound';
import { ClueList, toggled } from '../ClueList';
import { Hints, type Act } from '../Hints';
import { useSaved } from '../progress/Saved';
import { useTestHandle } from '../testing/TestTools';
import { castle } from './castleAudio';
import { DigitFound } from './Ghosts';
import { ActionRow } from '../quiz/QuizParts';
import { Reaction } from '../Reaction';
import { Ride } from '../ride/Ride';
import { useSpeaker } from '../speak';

interface Props {
  step: AdventureStepView;
  busy: boolean;
  last: boolean;
  act: Act;
  onNext: () => void;
  /** Vyvariant (variants.ts): doors = dörrar i Greveholms korridor (standard), tree = pynt på en julgran, shelf = paket på en numrerad hylla, house = våningar i ett högt hus. */
  look?: 'doors' | 'tree' | 'shelf' | 'house' | 'ride';
  /** Nyckel för avbockade ledtrådar i webbläsaren (savedKey('puzzle', …)). Utan nyckel minns de bara så länge steget visas. */
  storageKey?: string;
  /** Äventyret: steget löstes nyss under det här besöket (även om pusslet byggts om efteråt, t.ex. Spela igen). */
  solvedNow?: boolean;
}

/**
 * Parpussel (generellt): välj en sak och tryck på en plats. Placeringen prövas av servern (`arrange`).
 * Spellogiken är densamma i alla vyvarianter; bara presentationen skiljer sig:
 * - doors: dörrar på rad i korridoren (Greveholm, lucka 2), oförändrad standardvy;
 * - tree: platserna är grenar i en julgran, i rader som smalnar av uppåt (1, 2, 2 … och sist platsen under granen).
 *   Bara layout och animationer ovanpå stegets bakgrund, ingen egenritad gran.
 * - shelf: platserna är numrerade platser på en hylla i en rad (från vänster), t.ex. julklappar i rätt ordning.
 *   Radbryts på smala skärmar men behåller ordningen. Sakerna kan ha riktiga bilder (pairs[].mediaId → itemMedia).
 * - house: platserna är våningar i ett högt hus, första paret överst. Stegets figureMediaId visas bredvid (desktop) eller ovanför (mobil).
 * - ride: sakerna åker runt i en karusell (Ride.tsx) framför stegets foto med olika många tända lampor (pairs[].lamps); ett
 *   klick fångar saken till nästa lediga plats i raden, som i övrigt är hyllan.
 * Bilder på sakerna (valfria, alla vyer) visas på knapparna och på platserna; utan bilder ser vyerna ut som förut.
 */
export function Puzzle({ step, busy, last, act, onNext, look = 'doors', storageKey, solvedNow }: Props) {
  const slots = step.slots ?? [];
  const items = step.items ?? [];
  const tree = look === 'tree';
  const ride = look === 'ride';
  const shelf = look === 'shelf' || ride;
  const house = look === 'house';
  const media = step.itemMedia ?? {};
  /** Sakens bild (om den finns), samma i knapparna och på platserna. */
  const picture = (x: string | null | undefined, cls: string) => (x && media[x] ? <img className={cls} src={mediaUrl(media[x])} alt="" draggable={false} /> : null);
  /** Layouten (admin): split = ledtrådarna till vänster och pusslet till höger på desktop. Tomt = allt under varandra. */
  const split = step.layout === 'split';
  /** Avbockade ledtrådar: bara ett minnesstöd, rättningen bryr sig inte om dem. Nollställs vid Spela igen. */
  const [used, setUsed] = useSaved<number[]>(storageKey ?? '', []);
  const [placed, setPlaced] = useState<(string | null)[]>(() => step.order ?? slots.map(() => null));
  const [picked, setPicked] = useState<string | null>(null);
  const [wrong, setWrong] = useState(0);
  /** Senast hängda sak, så att just den svänger till när den hängs upp. */
  const [hung, setHung] = useState<string | null>(null);
  /**
   * Löst under det här besöket: då spelas figurens okLine upp (vid återbesök visas den bara, utan ljud).
   * Två källor: steget var olöst när pusslet visades och är löst nu (vyn uppdaterar step.done före svaret från act),
   * eller äventyret säger att steget nyss löstes (solvedNow). Det senare behövs när pusslet byggs om efter lösningen,
   * t.ex. Spela igen → Lösningen visas: då är steget redan löst när pusslet visas, fast det just löstes.
   */
  const unsolvedAtStart = useRef(!step.done);
  const solvedHere = step.done && (unsolvedAtStart.current || !!solvedNow);
  /** Figurens rätt-reaktion har spelats klart: först då visas Fortsätt (ingen automatisk övergång). */
  const [reacted, setReacted] = useState(false);
  /** Fortsätt efter rätt-reaktionen: glider mjukt in i bild när dialogen är klar (direkt vid reducerad rörelse). */
  const nextButton = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!reacted || !solvedHere) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    nextButton.current?.scrollIntoView({ block: 'nearest', behavior: reduced ? 'auto' : 'smooth' });
  }, [reacted]); // eslint-disable-line react-hooks/exhaustive-deps
  /** Berättarröst (step.narratorVoice): stegets text läses upp när steget visas olöst (nyckel = hela texten, trimmad). */
  const speak = useSpeaker();
  useEffect(() => {
    if (step.narratorVoice && !step.done) speak(step.text?.trim());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step.id]);
  /** Figurens repliker (admin, valfria). Finns de ersätter de stegets inbyggda återkoppling. */
  const okLine = step.okLine ?? '';
  const failLines = step.failLines ?? [];
  const shown = step.order ?? placed;
  const left = items.filter((x) => !shown.includes(x));

  function tap(i: number) {
    if (tree) playEffect('pynt-klirr');
    else if (shelf || house) playEffect('prassel');
    else castle.effect('dial');
    const here = placed[i];
    if (ride) {
      // Saken åker tillbaka till sin gunga.
      setPlaced(placed.map((x, j) => (j === i ? null : x)));
      return;
    }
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

  /** Karusellen: den fångade saken ställs på nästa lediga plats. */
  function grab(item: string) {
    const i = placed.findIndex((x) => !x);
    if (i < 0 || placed.includes(item)) return;
    playEffect('kj-klick');
    setPlaced(placed.map((x, j) => (j === i ? item : x)));
    setHung(item);
  }

  /** Börja om: alla saker tillbaka bland valen (bara lokalt; avbockade ledtrådar och framsteg på servern rörs inte). */
  function restart() {
    setPlaced(slots.map(() => null));
    setPicked(null);
    setHung(null);
    setWrong(0);
  }

  async function check(order: (string | null)[] = placed) {
    const r = await act({ type: 'arrange', stepId: step.id, order: order.map((x) => x ?? '') });
    if (r === false) setWrong((w) => w + 1);
  }
  // Testverktygen: sakerna placeras rätt (Autofyll) och prövas sedan med samma Pröva som annars (Slutför).
  useTestHandle({
    fill: (s) => {
      setPlaced(s.order as string[]);
      setPicked(null);
    },
    submit: async (s) => {
      setPlaced(s.order as string[]);
      setPicked(null);
      await check(s.order as string[]);
    },
  });

  const label = (s: string, i: number) => `${s}: ${shown[i] ?? 'tom'}${picked ? `. ${tree ? 'Häng' : 'Ställ'} ${picked} här` : ''}`;
  const slotButton = (s: string, i: number) =>
    house ? (
      <button
        type="button"
        className={`house-slot ${shown[i] ? 'is-filled' : ''} ${shown[i] && shown[i] === hung ? 'is-placed' : ''} ${picked && !step.done ? 'is-target' : ''}`}
        disabled={step.done || (!picked && !placed[i])}
        onClick={() => tap(i)}
        aria-label={label(s, i)}
        style={{ '--i': i } as CSSProperties}
      >
        {picture(shown[i], 'house-slot__img') ?? (
          <span className="house-slot__img house-slot__img--empty" aria-hidden="true">
            {shown[i] ? '' : '?'}
          </span>
        )}
        <span className="house-slot__who">{shown[i] ?? 'Tom våning'}</span>
        <span className="house-slot__name">{s}</span>
      </button>
    ) : shelf ? (
      <button
        type="button"
        className={`shelf-slot ${shown[i] ? 'is-filled' : ''} ${shown[i] && shown[i] === hung ? 'is-placed' : ''} ${picked && !step.done ? 'is-target' : ''}`}
        disabled={step.done || (!picked && !placed[i])}
        onClick={() => tap(i)}
        aria-label={label(s, i)}
        style={{ '--i': i } as CSSProperties}
      >
        <span className="shelf-slot__no">{i + 1}</span>
        {picture(shown[i], 'shelf-slot__img') ?? (
          <span className="shelf-slot__img shelf-slot__img--empty" aria-hidden="true">
            {shown[i] ? '' : '?'}
          </span>
        )}
        <span className="shelf-slot__who">{shown[i] ?? (ride ? 'Ledig' : 'Tom plats')}</span>
        <span className="shelf-slot__name">{s}</span>
      </button>
    ) : tree ? (
      <button
        type="button"
        className={`tree-slot ${shown[i] ? 'is-filled' : ''} ${shown[i] && shown[i] === hung ? 'is-hung' : ''} ${picked && !step.done ? 'is-target' : ''}`}
        disabled={step.done || (!picked && !placed[i])}
        onClick={() => tap(i)}
        aria-label={label(s, i)}
        style={{ '--i': i } as CSSProperties}
      >
        {picture(shown[i], 'puzzle-img')}
        <span className="tree-slot__who">{shown[i] ?? '?'}</span>
        <span className="tree-slot__name">{s}</span>
      </button>
    ) : (
      <button type="button" className={`gh-door ${shown[i] ? 'is-open' : ''}`} disabled={step.done || (!picked && !placed[i])} onClick={() => tap(i)} aria-label={label(s, i)}>
        {picture(shown[i], 'puzzle-img')}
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
      className={tree ? 'gh-clues tree-clues' : shelf ? 'gh-clues shelf-clues' : 'gh-clues'}
    />
  );

  const board = house ? (
    // Huset: våningarna uppifrån och ner (första paret överst), figuren bredvid på desktop och ovanför på mobil.
    <div className="house-layout">
      {step.figureMediaId && <img className="house-layout__figure" src={mediaUrl(step.figureMediaId)} alt="" draggable={false} />}
      <ol key={wrong} className={`house-puzzle ${step.done ? 'is-done' : ''} ${wrong && !step.done ? 'adventure__shake' : ''}`} style={{ '--n': slots.length } as CSSProperties}>
        {slots.map((s, i) => (
          <li key={s}>{slotButton(s, i)}</li>
        ))}
      </ol>
    </div>
  ) : shelf ? (
    // Hyllan mäter sin egen bredd (container query): en obruten hylla med alla platser i en rad när den får plats, annars hyllrader under varandra.
    <div className="shelf-wrap">
    <ol key={wrong} className={`shelf-puzzle ${step.done ? 'is-done' : ''} ${wrong && !step.done ? 'adventure__shake' : ''}`} style={{ '--n': slots.length } as CSSProperties}>
      {slots.map((s, i) => (
        <li key={s}>{slotButton(s, i)}</li>
      ))}
    </ol>
    </div>
  ) : tree ? (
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

  const carousel = ride ? <Ride photo={step.mediaId} items={items} media={media} lamps={step.itemLamps ?? {}} taken={step.done ? [] : placed.flatMap((x) => (x ? [x] : []))} done={!!step.done} disabled={busy} onPick={grab} /> : null;
  /** Hyllan i split-layouten: över båda kolumnerna (ledtrådar och val under), så att hela hyllan ryms i en rad. */
  const wide = split && shelf;
  const play = step.done ? (
    <>
      {carousel}
      {!wide && board}
      {okLine ? (
        <Reaction step={step} line={okLine} mood="ok" speak={solvedHere} onDone={() => setReacted(true)} />
      ) : (
        <p className="feedback ok">{tree ? 'Granen är klar – och den är vacker! 🎄' : ride ? 'Slänggungan snurrar igen!' : shelf ? 'Alla paket står i rätt ordning!' : house ? 'Alla bor på rätt våning!' : 'Alldeles riktigt! 🎉'}</p>
      )}
      <DigitFound digit={step.digit} />
      {!last && (!okLine || !solvedHere || reacted) && (
        <button ref={nextButton} className="btn btn--primary btn--big" onClick={onNext}>
          Fortsätt
        </button>
      )}
    </>
  ) : (
    <>
      {carousel}
      {!wide && board}
      <p className="gh-help">
        {ride
          ? left.length
            ? 'Fånga gungorna i rätt ordning. Ångrar du dig: tryck på platsen i raden.'
            : 'Alla fyra är fångade. Stämmer ordningen?'
          : house
          ? picked
            ? `Tryck på våningen där ${picked} ska stå.`
            : left.length
              ? 'Välj någon och tryck sedan på en våning i huset.'
              : 'Alla står på sin våning. Stämmer det?'
          : shelf
          ? picked
            ? `Tryck på platsen där ${picked} ska stå.`
            : left.length
              ? 'Välj ett paket och tryck sedan på en plats på hyllan.'
              : 'Alla paket står på hyllan. Stämmer ordningen?'
          : tree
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
      {!ride && <div className={tree ? 'gh-chips tree-chips' : shelf ? 'gh-chips shelf-chips' : 'gh-chips'}>
        {left.map((x) => (
          <button key={x} type="button" className={`gh-chip ${media[x] ? 'has-img' : ''}`} aria-pressed={picked === x} onClick={() => setPicked(picked === x ? null : x)}>
            {picture(x, 'gh-chip__img')}
            {x}
          </button>
        ))}
      </div>}
      <ActionRow className="puzzle-actions">
        <button className="btn btn--primary btn--big" disabled={busy || left.length > 0} onClick={() => void check()}>
          {tree ? 'Tänd granen' : ride ? 'Starta gungan' : shelf ? 'Pröva ordningen' : house ? 'Pröva våningarna' : 'Pröva placeringen'}
        </button>
        <button type="button" className="btn btn--ghost btn--big" disabled={busy || (!picked && placed.every((x) => !x))} onClick={restart}>
          Börja om
        </button>
      </ActionRow>
      {wrong > 0 && failLines.length > 0 && <Reaction key={`fel-${wrong}`} step={step} line={failLines[(wrong - 1) % failLines.length]} mood="fail" speak />}
      {wrong > 0 && failLines.length === 0 && (
        <p key={`fel-${wrong}`} className="feedback no" role="status">
          {tree ? 'Granen gungar betänkligt. Något hänger på fel ställe – läs ledtrådarna igen!' : ride ? 'Gungan hostar till och stannar. Räkna lamporna en gång till!' : house ? 'Huset knarrar. Någon bor på fel våning – läs ledtrådarna en gång till!' : shelf ? 'Hyllan knakar. Något paket står på fel plats – läs ledtrådarna en gång till!' : 'Någonstans i korridoren fnissar det. Läs ledtrådarna en gång till!'}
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
        <div className={`puzzle-layout puzzle-layout--split ${wide ? 'puzzle-layout--wide' : ''}`}>
          {wide && <div className="puzzle-layout__board">{board}</div>}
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
