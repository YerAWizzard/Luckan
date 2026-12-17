import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { mediaUrl } from '../../../api';
import type { AdventureStepView } from '../../../types';
import { effectEnded, playEffect, sound, type Playback } from '../../sound';
import { voiceUrl } from '../../voice';
import { usePrefersReducedMotion } from '../../stage';
import { MediaPicture } from '../stage/Backdrop';
import { LiveStage } from '../stage/LiveStage';

/**
 * Julhälsning (generell, belöningssteget `reward.greeting`): kortets bild (giftMediaId) blir en klickbar hälsning med
 * uppmaning, diskret hover och glitter. Klick öppnar en popup med hälsningens bild (greeting.mediaId) som visas hel,
 * utan beskärning, med mjuk öppningsanimation, glitter och valfria effekter ovanpå bilden: blinkande ljus i en gran
 * (lights, en triangel i procent av bilden) och snö i ett fönster (snow, en rektangel i procent).
 * Ljud: replikerna (greeting.lines, inspelade röster via voiceUrl) spelas i slumpad ordning med naturliga pauser så
 * länge popupen är öppen; musiken sänks något medan den är öppen och allt stoppas direkt vid stängning.
 * Levande kort (alla fält valfria, se adventure.ts): effects (snö, stearinljus, brasa, ånga, tindrande belysning),
 * en inledning med repliker och ljud när popupen öppnas (textrad under kortet), ambience i loop, sounds som blandas
 * med replikerna, en klickbar yta (hotspot, t.ex. katten) som gungar till och spelar egna ljud och repliker, och
 * levande figurer (stage). Utan fälten ser kortet ut som förut.
 * Bara effekter ovanpå användarens bild, inga egenritade figurer.
 */
type Area = { x: number; y: number; w: number; h: number };
type Greeting = NonNullable<AdventureStepView['greeting']>;

/** Musiknivå medan popupen är öppen (något sänkt). Rösterna sänker inte mer än så, så musiken ligger stilla. */
const OPEN_DUCK = 0.55;
/** Paus mellan ljuden (ms): naturlig och varierad, aldrig en jämn loop. */
const PAUSE_MIN = 1800;
const PAUSE_MAX = 5200;

/** Jämnt utspridda men oregelbundna punkter (gyllene snittet), samma varje gång. */
const spread = (i: number, a: number, b: number) => (((i + 1) * a + b) % 1 + 1) % 1;

function Sparkles({ count, className }: { count: number; className: string }) {
  return (
    <span className={className} aria-hidden="true">
      {Array.from({ length: count }, (_, i) => (
        <i key={i} style={{ left: `${4 + spread(i, 0.618, 0.11) * 92}%`, top: `${4 + spread(i, 0.382, 0.53) * 92}%`, '--d': `${(spread(i, 0.271, 0.3) * 3.2).toFixed(2)}s`, '--s': `${0.6 + spread(i, 0.732, 0.2) * 0.8}` } as CSSProperties} />
      ))}
    </span>
  );
}

/** Ljusen i granen: punkter jämnt fördelade i en triangel (toppen mitt upptill, basen nedtill). */
function Lights({ area }: { area: Area }) {
  const colors = ['#ff4b4b', '#ffd35a', '#7dff8a', '#fff4d6', '#ff9a3c'];
  return (
    <span className="greeting-pop__lights" style={{ left: `${area.x}%`, top: `${area.y}%`, width: `${area.w}%`, height: `${area.h}%` }} aria-hidden="true">
      {Array.from({ length: 22 }, (_, i) => {
        const y = Math.sqrt(0.06 + spread(i, 0.618, 0.07) * 0.94);
        const x = 0.5 + (spread(i, 0.4142, 0.29) - 0.5) * y * 0.9;
        return <i key={i} style={{ left: `${x * 100}%`, top: `${y * 100}%`, '--c': colors[i % colors.length], '--d': `${(spread(i, 0.271, 0.6) * 2.4).toFixed(2)}s` } as CSSProperties} />;
      })}
    </span>
  );
}

function Snow({ area }: { area: Area }) {
  return (
    <span className="greeting-pop__snow" style={{ left: `${area.x}%`, top: `${area.y}%`, width: `${area.w}%`, height: `${area.h}%` }} aria-hidden="true">
      {Array.from({ length: 26 }, (_, i) => (
        <i key={i} style={{ left: `${spread(i, 0.618, 0.17) * 100}%`, '--d': `${(-spread(i, 0.382, 0.4) * 6).toFixed(2)}s`, '--t': `${(4 + spread(i, 0.271, 0.8) * 3.5).toFixed(2)}s`, '--s': `${2 + Math.round(spread(i, 0.732, 0.1) * 3)}px` } as CSSProperties} />
      ))}
    </span>
  );
}

type Effect = NonNullable<Greeting['effects']>[number];
const box = (a: { x: number; y: number; w: number; h: number }) => ({ left: `${a.x}%`, top: `${a.y}%`, width: `${a.w}%`, height: `${a.h}%` });

/** Effekterna ovanpå kortets bild (greeting.effects), på kortet och i popupen. */
function Effects({ effects }: { effects: Effect[] }) {
  return (
    <>
      {effects.map((e, n) =>
        e.kind === 'snow' ? (
          <Snow key={n} area={e} />
        ) : (
          <span key={n} className={`greeting-fx greeting-fx--${e.kind}`} style={{ ...box(e), '--d': `${(spread(n, 0.618, 0.2) * 1.6).toFixed(2)}s` } as CSSProperties} aria-hidden="true">
            {e.kind === 'steam' && [0, 1, 2].map((i) => <i key={i} style={{ '--d': `${i * 1.3}s` } as CSSProperties} />)}
            {e.kind === 'fire' && Array.from({ length: 6 }, (_, i) => <i key={i} style={{ left: `${15 + spread(i, 0.618, 0.3) * 70}%`, '--d': `${(spread(i, 0.382, 0.1) * 2.4).toFixed(2)}s` } as CSSProperties} />)}
            {e.kind === 'twinkle' &&
              Array.from({ length: 14 }, (_, i) => (
                <i key={i} style={{ left: `${spread(i, 0.618, 0.07) * 100}%`, top: `${spread(i, 0.4142, 0.29) * 100}%`, '--c': ['#ffd35a', '#ff6b5a', '#fff4d6', '#9fe3ff', '#ffb04a'][i % 5], '--d': `${(spread(i, 0.271, 0.6) * 2.4).toFixed(2)}s` } as CSSProperties} />
              ))}
          </span>
        ),
      )}
    </>
  );
}

/** Ett ljud ur biblioteket eller en inspelad replik; löses när det hörts klart (eller direkt om inget spelas). */
async function playItem(item: { text?: string; sound?: string }, live: () => boolean, onText: (t: string) => void, track: (p: Playback | null) => void) {
  if (item.sound) {
    const a = playEffect(item.sound, { duck: true });
    track(a);
    await effectEnded(a);
  }
  if (item.text && live()) {
    onText(item.text);
    const url = await voiceUrl(item.text);
    if (!live()) return;
    const v = url ? sound.voice(url, OPEN_DUCK) : null;
    track(v);
    if (v) await effectEnded(v);
    else await new Promise((r) => window.setTimeout(r, 1200 + item.text!.length * 45));
  }
}

/** Slumpade ljud medan popupen är öppen (repliker och sounds): aldrig samma två gånger i rad, pauser som varierar. */
/** Stabil tom lista (en ny [] vid varje rendering skulle starta om ljuden). */
const NONE: string[] = [];

function useRandomVoices(lines: string[], open: boolean, sounds: string[] = NONE, onText?: (t: string) => void) {
  useEffect(() => {
    const items = [...lines.map((text) => ({ text })), ...sounds.map((sound) => ({ sound }))];
    if (!open || !items.length) return;
    let live = true;
    let timer = 0;
    let current: Playback | null = null;
    let last = -1;
    sound.duck(true, OPEN_DUCK, 'halsning');
    const next = (wait: number) => {
      timer = window.setTimeout(async () => {
        if (!live) return;
        let i = Math.floor(Math.random() * items.length);
        if (items.length > 1 && i === last) i = (i + 1 + Math.floor(Math.random() * (items.length - 1))) % items.length;
        last = i;
        const item = items[i];
        const pause = PAUSE_MIN + Math.random() * (PAUSE_MAX - PAUSE_MIN);
        if ('sound' in item) {
          current = playEffect(item.sound);
        } else {
          const url = await voiceUrl(item.text);
          if (!live) return;
          current = url ? sound.voice(url, OPEN_DUCK) : null;
          if (current) onText?.(item.text);
        }
        if (!current) return next(pause);
        const done = () => {
          current = null;
          if (live) next(pause);
        };
        current.addEventListener('ended', done, { once: true });
        current.addEventListener('error', done, { once: true });
      }, wait);
    };
    next(900);
    return () => {
      live = false;
      window.clearTimeout(timer);
      current?.pause();
      current = null;
      sound.duck(false, OPEN_DUCK, 'halsning');
    };
  }, [lines, open, sounds, onText]);
}

/** Inledningen när popupen öppnas (greeting.intro), en sak i taget; därefter börjar de slumpade ljuden. */
function useIntro(intro: NonNullable<Greeting['intro']>, onText: (t: string) => void, onDone: () => void) {
  useEffect(() => {
    let live = true;
    let current: Playback | null = null;
    void (async () => {
      sound.duck(true, OPEN_DUCK, 'halsning-intro');
      await new Promise((r) => window.setTimeout(r, 900));
      for (const item of intro) {
        if (!live) return;
        await playItem(item, () => live, onText, (p) => (current = p));
        if (item.pause && live) await new Promise((r) => window.setTimeout(r, item.pause * 1000));
      }
      if (live) onDone();
    })();
    return () => {
      live = false;
      current?.pause();
      sound.duck(false, OPEN_DUCK, 'halsning-intro');
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
}

/** Atmosfärsljud i loop medan popupen är öppen (t.ex. en katt som spinner). */
function useAmbience(name: string | undefined) {
  useEffect(() => {
    if (!name) return;
    const a = playEffect(name, { loop: true });
    return () => {
      a?.pause();
    };
  }, [name]);
}

type Hotspot = NonNullable<Greeting['hotspot']>;
/** Klickbar yta på kortet (t.ex. katten): biten av bilden gungar till, hjärtan stiger och nästa ljud och replik spelas. */
function HotspotButton({ hotspot, image, onText }: { hotspot: Hotspot; image: string; onText: (t: string) => void }) {
  const [pokes, setPokes] = useState(0);
  const playing = useRef<Playback | null>(null);
  useEffect(() => () => playing.current?.pause(), []);
  const poke = () => {
    const n = pokes;
    setPokes(n + 1);
    playing.current?.pause();
    const snd = hotspot.sounds.length ? hotspot.sounds[n % hotspot.sounds.length] : undefined;
    const text = hotspot.lines.length ? hotspot.lines[n % hotspot.lines.length] : undefined;
    void playItem({ sound: snd, text }, () => true, onText, (p) => (playing.current = p));
  };
  // Bildbiten: samma bild, förstorad och förskjuten så att den ligger exakt över ytan (mjuk kant via mask).
  const piece: CSSProperties = {
    backgroundImage: `url(${image})`,
    backgroundSize: `${(100 / hotspot.w) * 100}% ${(100 / hotspot.h) * 100}%`,
    backgroundPosition: `${hotspot.w < 100 ? (hotspot.x / (100 - hotspot.w)) * 100 : 0}% ${hotspot.h < 100 ? (hotspot.y / (100 - hotspot.h)) * 100 : 0}%`,
  };
  return (
    <button type="button" className={`greeting-hotspot ${pokes ? 'is-poked' : ''}`} style={box(hotspot)} onClick={poke} aria-label={hotspot.label || 'Klicka'}>
      <span key={pokes} className="greeting-hotspot__piece" style={piece} />
      {pokes > 0 && (
        <span key={`h${pokes}`} className="greeting-hotspot__hearts" aria-hidden="true">
          {[0, 1, 2, 3, 4].map((i) => (
            <i key={i} style={{ left: `${20 + i * 15}%`, '--d': `${i * 0.12}s` } as CSSProperties}>
              ♥
            </i>
          ))}
        </span>
      )}
    </button>
  );
}

function Popup({ greeting, onClose }: { greeting: Greeting; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const reduced = usePrefersReducedMotion();
  const intro = greeting.intro ?? [];
  const [introDone, setIntroDone] = useState(!intro.length);
  // Textraden under kortet visar den replik som hörs (bara när kortet har en inledning eller klickyta).
  const captions = intro.length > 0 || !!greeting.hotspot;
  const [said, setSaid] = useState('');
  const speakerOf = intro.find((i) => i.text === said)?.speaker || greeting.speaker;
  useIntro(intro, setSaid, () => setIntroDone(true));
  useAmbience(greeting.ambience || undefined);
  useRandomVoices(greeting.lines, introDone, greeting.sounds ?? NONE, captions ? setSaid : undefined);
  useEffect(() => {
    const d = dialog.current!;
    if (!d.open) d.showModal();
    // Luckan under ska inte få Escape eller Tab medan hälsningen är öppen.
    const shield = (e: KeyboardEvent) => e.stopPropagation();
    window.addEventListener('keydown', shield, true);
    return () => {
      window.removeEventListener('keydown', shield, true);
      d.close();
    };
  }, []);
  return (
    <dialog
      ref={dialog}
      className="greeting-pop"
      aria-label={greeting.title || 'Julhälsning'}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className={`greeting-pop__card ${captions ? 'has-captions' : ''}`}>
        <span className="greeting-pop__art">
          {greeting.mediaId && <MediaPicture id={greeting.mediaId} alt={greeting.title || 'Julhälsning'} fallback={greeting.stillMediaId} reduced={reduced} />}
          {!reduced && greeting.lights && <Lights area={greeting.lights} />}
          {!reduced && greeting.snow && <Snow area={greeting.snow} />}
          {!reduced && <Effects effects={greeting.effects ?? []} />}
          {greeting.stage && <LiveStage className="live-stage--overlay" image={null} stage={greeting.stage} />}
          {!reduced && <Sparkles count={16} className="greeting-glitter greeting-glitter--pop" />}
          {greeting.hotspot && greeting.mediaId && <HotspotButton hotspot={greeting.hotspot} image={mediaUrl(greeting.mediaId)} onText={setSaid} />}
        </span>
        {captions && (
          <p className="greeting-pop__line" aria-live="polite">
            {said && (
              <>
                {speakerOf && <b>{speakerOf}: </b>}”{said}”
              </>
            )}
          </p>
        )}
        <button type="button" className="btn btn--ghost greeting-pop__close" onClick={onClose} autoFocus>
          Stäng
        </button>
      </div>
    </dialog>
  );
}

/** Kortets bild som klickbar julhälsning. Utan greeting visas bilden som vanligt (anroparen). */
export function GreetingCard({ greeting, imageId, alt }: { greeting: Greeting; imageId: string; alt: string }) {
  const [open, setOpen] = useState(false);
  const reduced = usePrefersReducedMotion();
  return (
    <>
      <button type="button" className="greeting-card" onClick={() => setOpen(true)} aria-haspopup="dialog">
        <span className="greeting-card__art">
          <img src={mediaUrl(imageId)} alt={alt} draggable={false} />
          {/* Effekterna och figurerna följer med på kortet när det är samma bild som i popupen. */}
          {!reduced && imageId === greeting.mediaId && <Effects effects={greeting.effects ?? []} />}
          {imageId === greeting.mediaId && greeting.stage && <LiveStage className="live-stage--overlay" image={null} stage={greeting.stage} />}
          {!reduced && <Sparkles count={10} className="greeting-glitter" />}
        </span>
        <span className="btn btn--primary greeting-card__cta">{greeting.button || 'Öppna din julhälsning'}</span>
      </button>
      {open && <Popup greeting={greeting} onClose={() => setOpen(false)} />}
    </>
  );
}
