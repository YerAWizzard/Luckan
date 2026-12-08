import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import { mediaUrl } from '../../../api';
import type { AdventureStepView } from '../../../types';
import { Paragraphs } from '../../Paragraphs';
import { usePrefersReducedMotion } from '../../stage';
import { adventureTrack, effectEnded, sound, type Playback } from '../../sound';
import { voiceUrl } from '../../voice';
import { StepTitle } from '../StepTitle';
import { splitSub, Subtitle } from '../subtitle';
import { useSaved } from '../progress/Saved';
import { hogwarts } from './hogwartsAudio';
import { PaperDefs, WaxSeal } from './Letter';

/**
 * Hogwarts-julkortet (belöningssteget, vyvarianten hogwarts-card). En sammanhängande final, med lucka 5:s kuvert,
 * papper och vaxsigill (Letter.tsx) men utan dess Hogsmeade-gåva, musik eller repliker:
 *  1. Stora salen: ljusen tänds ett i taget och guldglitter faller (HogwartsCardSky, i stället för konfettin).
 *  2. Sorteringshatten säger sin avslutande replik (step.quote, inspelad röst). Stegets musik ligger kvar under.
 *  3. När repliken är slut tonas stegets musik ut och step.cardMusic in, och kuvertet med vapnet och det röda sigillet
 *     svävar in. Knappen lyser upp när musiken tar fart (CARD_DROP_MS, uppmätt i remixen).
 *  4. Bryt sigillet: sigillet spricker, fliken viks upp och brevet glider ur kuvertet och växer till fullt julkort
 *     (FLIP från arkets läge i kuvertet), medan kuvertet sjunker undan. Ingen växling mellan vyer.
 *  5. Visa dagens present: brevet virvlar bort i magiska partiklar, presenten (gift, giftMediaId) materialiseras i
 *     blåvitt Patronus-sken med ljusspår och guldglitter, gift.note skrivs fram för hand och ett litet fyrverkeri
 *     avslutar. Musiken spelar vidare. Klickar man före remixens uppbyggnad landar avslöjandet på den.
 * Öppnat kort och avslöjad present sparas (localStorage); steget visas då i sitt slutläge. "Se avslutningen igen"
 * spelar om allt. Reducerad rörelse: inga animationer eller partiklar, delarna visas direkt i tur och ordning.
 */
type Phase = 'hall' | 'hat' | 'card' | 'open' | 'present';
/** Presentens delar: brevet, virveln som sveper bort det, materialiseringen och slutläget. */
type Reveal = 'letter' | 'vanish' | 'materialize' | 'shown';

/** Tider (ms) från stegets start. Ljusen tänds under LIGHTS_MS; hatten börjar tala därefter. */
const LIGHTS_MS = 2600;
/** Om repliken saknar röst: lästid innan kuvertet kommer. */
const READ_MS = 4200;
/** Remixen (Expecto Patronum, Goblins From Mars) tar fart efter ca 18 s; då lyser knappen upp. */
const CARD_DROP_MS = 17500;
/** Öppningen: sigillet brister (0–0,8 s), fliken viks upp (0,45–1,05 s), arket stiger (1–2 s) och växer sedan till kortet. */
const GROW_AT_MS = 1950;
const GROW_MS = 1000;
/** Virveln som sveper bort brevet. */
const VANISH_MS = 1300;
/** Materialiseringen fram till ljusblixten (standard); förlängs för att landa på remixens uppbyggnad. */
const MATERIALIZE_MS = 2600;
const MATERIALIZE_MAX_MS = 9000;
/** Handskriften: tid per tecken. Fyrverkeriet börjar när hälsningen är skriven. */
const INK_MS = 55;

type Rect = { top: number; left: number; width: number; height: number };

export function HogwartsCardSky({ phase }: { phase?: 'burst' | null }) {
  // 18 svävande ljus som tänds i otakt över Stora salen, ljusstrimmor och guldglitter som faller.
  return (
    <div className={`hw-cardsky ${phase === 'burst' ? 'is-burst' : ''}`} aria-hidden="true">
      <span className="hw-cardsky__rays" />
      {Array.from({ length: 18 }, (_, i) => (
        <span
          key={`c${i}`}
          className="hw-candle hw-cardsky__candle"
          style={{ left: `${5 + ((i * 53.7) % 90)}%`, top: `${5 + ((i * 29.3) % 36)}%`, '--scale': `${0.55 + ((i * 7) % 6) / 10}`, '--lit': `${0.15 + ((i * 0.618) % 1) * 2.3}s`, '--time': `${4 + (i % 5) * 0.8}s`, '--delay': `${-((i * 0.77) % 5)}s` } as CSSProperties}
        />
      ))}
      {Array.from({ length: 34 }, (_, i) => (
        <span
          key={`g${i}`}
          className="hw-cardsky__glitter"
          style={{ left: `${(i * 61.8) % 100}%`, '--d': `${-((i * 1.37) % 9)}s`, '--t': `${6 + (i % 6)}s`, '--s': `${3 + (i % 4)}px`, '--x': `${((i * 37) % 50) - 25}px` } as CSSProperties}
        />
      ))}
    </div>
  );
}

export function HogwartsCard({ step, storageKey, next }: { step: AdventureStepView; storageKey: string; next: (() => void) | null }) {
  const reduced = usePrefersReducedMotion();
  const [opened, setOpened] = useSaved<boolean>(`${storageKey}:oppnat`, false);
  const [revealed, setRevealed] = useSaved<boolean>(`${storageKey}:present`, false);
  const [phase, setPhase] = useState<Phase>(opened ? 'present' : 'hall');
  const [reveal, setReveal] = useState<Reveal>(opened && revealed ? 'shown' : 'letter');
  /** Avslöjad under det här besöket: då skrivs hälsningen fram och fyrverkeriet tänds (inte vid återbesök). */
  const [fresh, setFresh] = useState(false);
  const [buildMs, setBuildMs] = useState(MATERIALIZE_MS);
  const [ready, setReady] = useState(opened);
  const [run, setRun] = useState(0);
  /** Kuvertet under övergången till kortet: ligger kvar absolut på sin plats och sjunker undan. */
  const [ghost, setGhost] = useState<Rect | null>(null);
  const growFrom = useRef<Rect | null>(null);
  const root = useRef<HTMLDivElement>(null);
  const env = useRef<HTMLDivElement>(null);
  const sheet = useRef<HTMLDivElement>(null);
  const letter = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  /** När kortets musik startade (performance.now), för att synka avslöjandet med remixens uppbyggnad. */
  const musicAt = useRef<number | null>(null);
  const timers = useRef<number[]>([]);
  const quote = splitSub(step.quote?.text ?? '');
  const note = step.gift?.note?.trim() ?? '';
  const at = (ms: number, f: () => void) => timers.current.push(window.setTimeout(f, reduced ? 0 : ms));
  const clear = () => {
    timers.current.forEach((t) => window.clearTimeout(t));
    timers.current = [];
  };
  const cardMusic = () => {
    if (!step.cardMusic) return;
    sound.play(adventureTrack(step.cardMusic, null), { volume: (step.musicVolume ?? 100) / 100 });
    musicAt.current = performance.now();
  };

  // Ljusen, hatten och kuvertet. Ett öppnat kort visas direkt (med kortets musik).
  useEffect(() => {
    if (opened) {
      cardMusic();
      return clear;
    }
    let live = true;
    let spoken: Playback | null = null;
    at(LIGHTS_MS, () => {
      setPhase('hat');
      const showCard = () => {
        if (!live) return;
        setPhase('card');
        cardMusic();
        hogwarts.effect('swoosh', 0.7);
        at(1200, () => hogwarts.effect('sparkle'));
        at(CARD_DROP_MS, () => setReady(true));
      };
      if (!quote.text) return showCard();
      void voiceUrl(quote.text).then((url) => {
        if (!live) return;
        spoken = url ? sound.voice(url) : null;
        if (spoken) void effectEnded(spoken).then(() => at(700, showCard));
        else at(READ_MS, showCard);
      });
    });
    return () => {
      live = false;
      spoken?.pause();
      clear();
    };
  }, [run]); // eslint-disable-line react-hooks/exhaustive-deps

  function open() {
    clear();
    setReady(true);
    setPhase('open');
    hogwarts.effect('seal');
    at(450, () => hogwarts.effect('unfold', 0.7));
    at(1100, () => hogwarts.effect('paper', 0.6));
    at(GROW_AT_MS, () => {
      // Arkets och kuvertets lägen mäts precis innan kortet tar över, så att kortet växer ut ur arket.
      const box = root.current?.getBoundingClientRect();
      const e = env.current?.getBoundingClientRect();
      const s = sheet.current?.getBoundingClientRect();
      if (box && e && !reduced) setGhost({ top: e.top - box.top, left: e.left - box.left, width: e.width, height: e.height });
      growFrom.current = s && !reduced ? { top: s.top, left: s.left, width: s.width, height: s.height } : null;
      setOpened(true);
      setPhase('present');
      hogwarts.effect('celesta', 0.8);
      at(GROW_MS, () => setGhost(null));
    });
  }

  // Kortet växer ut ur arket (FLIP): det börjar på arkets plats och storlek och glider till sitt eget läge.
  useLayoutEffect(() => {
    const from = growFrom.current;
    const el = letter.current;
    if (phase !== 'present' || !from || !el) return;
    growFrom.current = null;
    const to = el.getBoundingClientRect();
    if (!to.width || !to.height) return;
    const dx = from.left - to.left;
    const dy = from.top - to.top;
    // Kortets egen utvikningsanimation (för återbesök) ersätts av tillväxten; innehållet tonas in mot slutet.
    el.style.animation = 'none';
    el.classList.add('is-growing');
    el.animate(
      [
        { transformOrigin: '0 0', transform: `translate(${dx}px, ${dy}px) scale(${from.width / to.width}, ${from.height / to.height})`, boxShadow: '0 2px 8px rgba(0,0,0,.25)' },
        { transformOrigin: '0 0', transform: 'none' },
      ],
      { duration: GROW_MS, easing: 'cubic-bezier(.25,.9,.3,1)' },
    );
  }, [phase]);

  function showPresent() {
    if (reduced) {
      setRevealed(true);
      setReveal('shown');
      return;
    }
    // Remixens uppbyggnad: klickar man innan musiken tar fart förlängs materialiseringen så att ljusblixten landar där.
    const elapsed = musicAt.current == null ? Infinity : performance.now() - musicAt.current;
    const toDrop = CARD_DROP_MS - elapsed - VANISH_MS;
    const build = toDrop >= MATERIALIZE_MS && toDrop <= MATERIALIZE_MAX_MS ? toDrop : MATERIALIZE_MS;
    setBuildMs(build);
    setFresh(true);
    setReveal('vanish');
    hogwarts.effect('wand', 0.8);
    hogwarts.effect('swoosh', 0.7);
    at(VANISH_MS, () => {
      setRevealed(true);
      setReveal('materialize');
      hogwarts.effect('sparkle');
      stage.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    });
    at(VANISH_MS + build, () => {
      setReveal('shown');
      hogwarts.effect('fanfare', 0.5);
      hogwarts.effect('celesta', 0.6);
    });
    // Fyrverkeriet när hälsningen är skriven: tre smällar med glitterljud.
    const fireworks = VANISH_MS + build + 700 + graphemes(note).length * INK_MS;
    [0, 550, 1150].forEach((d) => at(fireworks + d, () => hogwarts.effect('sparkle', 0.5)));
  }

  function replay() {
    clear();
    setOpened(false);
    setRevealed(false);
    setReady(false);
    setGhost(null);
    setFresh(false);
    setReveal('letter');
    setPhase('hall');
    sound.play(adventureTrack(step.music, step.audioId), { start: step.musicStart, volume: (step.musicVolume ?? 100) / 100 });
    musicAt.current = null;
    setRun((n) => n + 1);
  }

  const envShown = phase === 'card' || phase === 'open' || ghost != null;
  const atPresent = phase === 'present';
  const hasGift = !!(step.gift?.title || step.giftMediaId);
  const letterShown = atPresent && (!hasGift || reveal === 'letter' || reveal === 'vanish');
  const settled = atPresent && (!hasGift || reveal === 'letter' || reveal === 'shown');
  return (
    <div ref={root} className={`hw-card hw-card--${phase} ${reduced ? 'is-reduced' : ''}`}>
      <PaperDefs />
      <StepTitle text={step.title} />

      {/* Hattens avslutande kommentar: syns tills kortet har öppnats. */}
      {step.quote?.text && !atPresent && (
        <figure className={`hw-card__hat ${phase === 'hall' ? 'is-waiting' : ''}`}>
          {step.quote.mediaId && <img className="hw-card__hat-face" src={mediaUrl(step.quote.mediaId)} alt="" />}
          <blockquote>
            <p>”{quote.text}”</p>
            <Subtitle text={quote.sub} />
            {step.quote.name && <figcaption>{step.quote.name}</figcaption>}
          </blockquote>
        </figure>
      )}

      {/* Kuvertet: baksidan med fliken, det tryckta vapnet och det röda sigillet (lucka 5:s kuvert). Under övergången
          ligger det kvar på sin plats (absolut) och sjunker undan medan kortet växer ut. */}
      {envShown && (
        <div
          ref={env}
          className={`hw-card__env ${phase !== 'card' ? 'is-opening' : ''} ${ghost ? 'is-leaving' : ''}`}
          style={ghost ? { position: 'absolute', top: ghost.top, left: ghost.left, width: ghost.width, height: ghost.height } : undefined}
          aria-hidden={phase !== 'card'}
        >
          <div className="hw-card__env-body">
            <svg viewBox="0 0 320 210" className="hw-card__inside">
              <rect x="3" y="3" width="314" height="204" rx="6" fill="#cdb183" />
            </svg>
            <div ref={sheet} className="hw-card__sheet">
              <img src="/api/protected/hogwarts/vapen-film.png" alt="" />
              <span />
              <span />
            </div>
            <svg viewBox="0 0 320 210" className="hw-card__pocket">
              <path d="M3 9 Q3 3 9 3 L160 116 L311 3 Q317 3 317 9 V201 Q317 207 311 207 H9 Q3 207 3 201 Z" className="hw-paper" />
              <path d="M3 9 Q3 3 9 3 L160 116 L311 3 Q317 3 317 9 V201 Q317 207 311 207 H9 Q3 207 3 201 Z" fill="url(#hw-grain)" opacity=".3" />
              <path d="M6 204 C60 160 100 132 136 112 M314 204 C260 160 220 132 184 112" stroke="#cfc6b2" strokeWidth="1.3" fill="none" />
            </svg>
            <svg viewBox="0 0 320 135" className="hw-card__flap">
              <path d="M3 3 H317 C268 44 214 92 176 118 Q160 129 144 118 C106 92 52 44 3 3 Z" className="hw-paper hw-paper--flap" />
              <path d="M3 3 H317 C268 44 214 92 176 118 Q160 129 144 118 C106 92 52 44 3 3 Z" fill="url(#hw-grain)" opacity=".3" />
              <text x="160" y="16" textAnchor="middle" className="hw-owlpost__printname">
                HOGWARTS
              </text>
              <image href="/api/protected/hogwarts/vapen-film.png" x="133" y="19" width="54" height="52" className="hw-owlpost__print" />
            </svg>
            <WaxSeal />
          </div>
        </div>
      )}
      {phase === 'card' && (
        <div className="ds-actions">
          <button type="button" className={`btn btn--primary btn--big hw-card__open ${ready ? 'is-ready' : ''}`} onClick={open}>
            Bryt sigillet
          </button>
        </div>
      )}

      {/* Julkortet (växer ut ur kuvertet), därefter dagens present som materialiseras där kortet var. */}
      {atPresent && (
        <div ref={stage} className={`hw-card__stage is-${reveal}`} style={{ '--build': `${buildMs}ms` } as CSSProperties}>
          {letterShown && (
            <article ref={letter} className={`hw-card__letter ${reveal === 'vanish' ? 'is-vanishing' : ''}`}>
              <img className="hw-card__crest" src="/api/protected/hogwarts/vapen-film.png" alt="Hogwarts vapen" />
              {step.subtitle && <h4 className="hw-card__heading">{step.subtitle}</h4>}
              <Paragraphs text={step.text} />
              {step.closing && <p className="hw-card__closing">{step.closing}</p>}
            </article>
          )}
          {reveal === 'vanish' && <Vortex />}
          {hasGift && (reveal === 'materialize' || reveal === 'shown') && <Present step={step} note={note} state={reveal} fresh={fresh} />}
        </div>
      )}
      {atPresent && hasGift && reveal === 'letter' && (
        <div className="ds-actions hw-card__after">
          <button type="button" className="btn btn--primary btn--big hw-card__reveal" onClick={showPresent}>
            {step.gift?.label ? `Visa ${step.gift.label.toLowerCase()}` : 'Visa dagens present'}
          </button>
        </div>
      )}
      {settled && step.footer && <p className="voucher__footer hw-card__footer hw-card__after">{step.footer}</p>}
      {settled && (
        <div className="ds-actions hw-card__after">
          <button type="button" className="btn btn--ghost" onClick={replay}>
            Se avslutningen igen
          </button>
          {next && (
            <button type="button" className="btn btn--primary" onClick={next}>
              Fortsätt
            </button>
          )}
        </div>
      )}
      {fresh && reveal === 'shown' && <Fireworks delay={700 + graphemes(note).length * INK_MS} />}
    </div>
  );
}

/** Tecken (grafem) i en text, så att t.ex. ❤️ inte delas i två. */
function graphemes(text: string): string[] {
  if (!text) return [];
  const Seg = (Intl as unknown as { Segmenter?: new (l: string, o: { granularity: 'grapheme' }) => { segment: (t: string) => Iterable<{ segment: string }> } }).Segmenter;
  return Seg ? Array.from(new Seg('sv', { granularity: 'grapheme' }).segment(text), (s) => s.segment) : Array.from(text);
}

/** Virveln av guld- och blåvita partiklar som brevet försvinner i. */
function Vortex() {
  return (
    <div className="hw-vortex" aria-hidden="true">
      {Array.from({ length: 42 }, (_, i) => (
        <span
          key={i}
          className={`hw-vortex__p ${i % 3 === 0 ? 'is-silver' : ''}`}
          style={{ '--a': `${(i * 137.5) % 360}deg`, '--r0': `${20 + ((i * 23) % 120)}px`, '--r1': `${140 + ((i * 41) % 160)}px`, '--d': `${(i % 7) * 45}ms`, '--s': `${3 + (i % 4)}px` } as CSSProperties}
        />
      ))}
    </div>
  );
}

/** Dagens present: materialiseras i Patronus-sken med ljusspår, och hälsningen skrivs fram för hand. */
function Present({ step, note, state, fresh }: { step: AdventureStepView; note: string; state: 'materialize' | 'shown'; fresh: boolean }) {
  // Orden hålls ihop (radbryts aldrig mitt i ett ord); varje tecken får sitt löpnummer för handskriftens takt.
  let n = 0;
  const words = (note ? note.split(' ') : []).map((w) => {
    const out = graphemes(w).map((c) => ({ c, i: n++ }));
    n++; // mellanslaget
    return out;
  });
  return (
    <section className={`hw-card__present is-${state} ${fresh ? 'is-fresh' : ''}`} aria-live="polite">
      {step.gift?.label && <span className="hw-card__present-label">{step.gift.label}</span>}
      <div className="hw-card__present-media">
        <span className="hw-patronus" aria-hidden="true" />
        {state === 'materialize' && (
          <span className="hw-trails" aria-hidden="true">
            {Array.from({ length: 12 }, (_, k) => (
              <span key={k} className={`hw-trails__t ${k % 2 ? 'is-gold' : ''}`} style={{ '--a': `${k * 30}deg`, '--d': `${(k % 4) * 120}ms` } as CSSProperties} />
            ))}
          </span>
        )}
        {step.giftMediaId && <img className="hw-card__present-image" src={mediaUrl(step.giftMediaId)} alt={step.gift?.title || 'Dagens present'} />}
      </div>
      {step.gift?.title && <p className="hw-card__present-title">{step.gift.title}</p>}
      {step.gift?.text && <p className="hw-card__present-text">{step.gift.text}</p>}
      {note && state === 'shown' && (
        <p className="hw-card__note" aria-label={note}>
          {words.map((word, w) => (
            <span key={w} aria-hidden="true">
              <span className="hw-card__note-word">
                {word.map(({ c, i }) => (
                  <span key={i} className="hw-card__ink" style={{ '--i': i } as CSSProperties}>
                    {c}
                  </span>
                ))}
              </span>{' '}
            </span>
          ))}
        </p>
      )}
    </section>
  );
}

/** Litet magiskt fyrverkeri i guld och Patronus-silver när hälsningen är skriven. */
function Fireworks({ delay }: { delay: number }) {
  const bursts = [
    { x: 22, y: 26, d: 0, silver: false },
    { x: 78, y: 20, d: 550, silver: true },
    { x: 50, y: 12, d: 1150, silver: false },
  ];
  return (
    <div className="hw-fireworks" aria-hidden="true">
      {bursts.map((b, n) => (
        <span key={n} className={`hw-fireworks__burst ${b.silver ? 'is-silver' : ''}`} style={{ left: `${b.x}%`, top: `${b.y}%`, '--d': `${delay + b.d}ms` } as CSSProperties}>
          {Array.from({ length: 18 }, (_, k) => (
            <span key={k} className="hw-fireworks__spark" style={{ '--a': `${k * 20}deg`, '--r': `${60 + ((k * 17) % 40)}px` } as CSSProperties} />
          ))}
        </span>
      ))}
    </div>
  );
}
