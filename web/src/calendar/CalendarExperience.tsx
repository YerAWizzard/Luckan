import { useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { errorText } from '../api';
import type { CalendarView, DoorContent, ViewDoor } from '../types';
import { Parade } from '../components/parade/Parade';
import { Door } from './Door';
import { DoorSheet } from './DoorSheet';
import { SecretCountdown, SurpriseOverlay, useSurprise } from './SecretDoor';
import { preloadFigure } from './Festive';
import { captureScene, DoorOpening, FADE_MS, type OpeningScene, preloadImage, REVEAL_MS } from './opening';
import { CALENDAR_MUSIC, doorTrack, sound } from './sound';
import { soundLevels } from './soundSettings';
import { SoundButton } from './SoundButton';
import { aspectFor, backgroundFor, doorRect, effectiveLayout, fitStage, formatDate, useElementSize, usePrefersReducedMotion } from './stage';

interface Props {
  view: CalendarView;
  mode: 'live' | 'preview';
  open: (door: ViewDoor) => Promise<DoorContent>;
  read: (door: ViewDoor) => Promise<DoorContent>;
  /** Verktygsfält; får aktuell luckstatus så att räknare uppdateras direkt. */
  toolbar: (doors: ViewDoor[]) => ReactNode;
  /** Stängläge (administratörer): ett klick på en lucka väljer den i stället för att öppna den. Bannern visas överst. */
  closeMode?: { banner: ReactNode; onPick: (door: ViewDoor) => void };
}

/** Luft ovanför och under motivet så att perspektivet inte beskärs på luckor vid kanten. */
const STAGE_MARGIN = 16;

export function CalendarExperience({ view, mode, open, read, toolbar, closeMode }: Props) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const size = useElementSize(wrapRef);
  const reducedMotion = usePrefersReducedMotion();
  const [doors, setDoors] = useState(view.doors);
  const [scene, setScene] = useState<OpeningScene | null>(null);
  const [leaving, setLeaving] = useState(false);
  const skip = useRef<(() => void) | null>(null);
  const [denied, setDenied] = useState<string | null>(null);
  const [sheet, setSheet] = useState<DoorContent | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [reveal, setReveal] = useState(false);
  const [busy, setBusy] = useState(false);
  const lastFocus = useRef<HTMLElement | null>(null);
  /** Hemlig bonuslucka: överraskningen, den nyss avslöjade luckan och nedräkningen. */
  const { surprise, finish } = useSurprise(view.calendar.id, mode === 'live' && !closeMode && !sheet && !scene && !busy);
  const [arrived, setArrived] = useState<string | null>(null);
  const [waiting, setWaiting] = useState<ViewDoor | null>(null);

  useEffect(() => setDoors(view.doors), [view]);
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 3200);
    return () => clearTimeout(t);
  }, [toast]);

  // Äventyr väljer sin egen musik steg för steg.
  useEffect(() => {
    // Ljudinställningarna skiljer på huvudkalendern och luckorna (Inställningar i menyn).
    soundLevels.setPlace(sheet ? 'door' : 'calendar');
    if (!sheet) sound.play(CALENDAR_MUSIC);
    else if (!sheet.blocks.some((b) => b.type === 'adventure')) sound.play(doorTrack(sheet));
  }, [sheet]);
  useEffect(() => () => sound.play(null), []);

  const bg = view.calendar.background;
  const layout = effectiveLayout(size.width, size.height, bg);
  const image = backgroundFor(layout, bg);
  const aspect = aspectFor(layout, image);
  const stage = useMemo(() => fitStage(size.width, Math.max(0, size.height - STAGE_MARGIN), aspect), [size.width, size.height, aspect]);
  const defaults = view.calendar.theme.doorStyle;

  // I panoreringsläge: centrera på första lucka som går att öppna.
  useLayoutEffect(() => {
    if (!stage.pan || !scrollRef.current) return;
    const target = doors.find((d) => d.state === 'openable') ?? doors.find((d) => d.state === 'locked');
    if (!target) return;
    const r = doorRect(target.positions, layout);
    scrollRef.current.scrollLeft = Math.max(0, (r.x + r.w / 2) * stage.width - size.width / 2);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stage.pan, stage.width, layout]);

  function lockMessage(d: ViewDoor) {
    return `Lucka ${d.label} öppnas ${formatDate(d.openDate)}`;
  }

  async function showSecretDoor() {
    try {
      const r = await finish();
      if (!r) return;
      setDoors(r.doors);
      setArrived(r.doorId);
    } catch (err) {
      setToast(errorText(err));
    }
  }

  async function onDoor(d: ViewDoor, el: HTMLElement | null) {
    if (busy) return;
    if (closeMode) {
      closeMode.onPick(d);
      return;
    }
    lastFocus.current = el;
    const canOpen = mode === 'preview' || d.state !== 'locked';
    if (!canOpen && d.lockReason === 'time' && d.secret) {
      setWaiting(d);
      return;
    }
    if (!canOpen) {
      setDenied(d.id);
      setTimeout(() => setDenied(null), 500);
      setToast(lockMessage(d));
      return;
    }
    setBusy(true);
    try {
      const alreadyOpen = d.state === 'opened' || (mode === 'preview' && d.openedAt === 'preview');
      const content = alreadyOpen ? await read(d) : mode === 'preview' ? await read(d) : await open(d);
      if (!alreadyOpen) {
        const animate = !reducedMotion && !!el?.isConnected;
        if (animate) {
          if (!content.blocks.some((b) => b.type === 'adventure')) preloadFigure(content.door.label);
          await preloadImage(content.door.back?.url);
          setLeaving(false);
          sound.effect('riv');
          setScene(captureScene(el, d, content.door.back));
          await new Promise<void>((done) => {
            const timer = setTimeout(done, REVEAL_MS);
            skip.current = () => {
              clearTimeout(timer);
              done();
            };
          });
          skip.current = null;
          setLeaving(true);
          setTimeout(() => setScene((cur) => (cur?.doorId === d.id ? null : cur)), FADE_MS);
        }
        setDoors((list) =>
          list.map((x) =>
            x.id === d.id
              ? { ...x, state: 'opened', back: content.door.back, openedAt: mode === 'preview' ? 'preview' : new Date().toISOString() }
              : x,
          ),
        );
      }
      setReveal(!alreadyOpen);
      setSheet(content);
    } catch (err) {
      setToast(errorText(err));
    } finally {
      setBusy(false);
    }
  }

  // Escape hoppar över öppningen, precis som ett klick.
  useEffect(() => {
    if (!scene) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') skip.current?.();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [scene]);

  const backdropClass = `backdrop-${view.calendar.theme.backdrop ?? 'night'}`;

  return (
    <div className={`experience ${backdropClass} ${closeMode ? 'is-closing' : ''}`}>
      <header className="experience__bar">{toolbar(doors)}</header>
      {closeMode && closeMode.banner}
      <div className="experience__stage" ref={wrapRef}>
        {image && <div className="stage-blur" style={{ backgroundImage: `url(${image.url})` }} aria-hidden="true" />}
        <div ref={scrollRef} className={`stage-scroll ${stage.pan ? 'is-pan' : ''}`}>
          <div
            className={`stage ${image ? 'has-image' : 'no-image'} layout-${layout}`}
            style={{ width: stage.width, height: stage.height, backgroundImage: image ? `url(${image.url})` : undefined }}
            role="group"
            aria-label={`${view.calendar.name} – luckor`}
          >
            {size.width > 0 &&
              doors.map((d) => {
                const isOpen = d.state === 'opened';
                const label =
                  d.state === 'opened'
                    ? `Lucka ${d.label}, öppnad`
                    : d.state === 'openable'
                      ? `Lucka ${d.label}, kan öppnas`
                      : `Lucka ${d.label}, låst – ${lockMessage(d)}`;
                return (
                  <Door
                    key={d.id}
                    door={d}
                    defaults={defaults}
                    rect={doorRect(d.positions, layout)}
                    open={isOpen}
                    lifted={scene?.doorId === d.id && !leaving}
                    denied={denied === d.id}
                    locked={d.state === 'locked'}
                    arrived={arrived === d.id || (!!d.secret && d.state !== 'opened')}
                    badge={mode === 'preview' && d.state === 'locked' ? '🔒' : d.isBonus && !isOpen ? '★' : undefined}
                    ariaLabel={label}
                    onClick={(el) => onDoor(d, el)}
                  />
                );
              })}
          </div>
        </div>
      </div>
      <Parade settings={view.calendar.theme.parade} front={!!sheet} paused={!!scene} audible />
      <SoundButton className="sound-button--calendar" />
      <SoundCredits />
      {toast && (
        <div className="toast" role="status">
          {toast}
        </div>
      )}
      {surprise && !sheet && !scene && <SurpriseOverlay surprise={surprise} onDone={showSecretDoor} />}
      {waiting && (
        <SecretCountdown
          door={waiting}
          onClose={() => setWaiting(null)}
          onReady={() => {
            setDoors((list) => list.map((x) => (x.id === waiting.id ? { ...x, state: 'openable', lockReason: null } : x)));
            setWaiting(null);
          }}
        />
      )}
      {scene && <DoorOpening scene={scene} leaving={leaving} onSkip={() => skip.current?.()} />}
      {sheet && (
        <DoorSheet
          village={image?.url}
          content={sheet}
          calendarId={view.calendar.id}
          preview={mode === 'preview'}
          reveal={reveal}
          onClose={() => {
            setSheet(null);
            lastFocus.current?.focus();
          }}
        />
      )}
    </div>
  );
}

/** CC BY kräver att upphovet syns för mottagaren. */
function SoundCredits() {
  return (
    <details className="sound-credits">
      <summary aria-label="Om musiken och bilderna">©</summary>
      <p>
        Musik: Jingle Bells (Calm), We Wish You a Merry Christmas och Dance of the Sugar Plum Fairies av Kevin MacLeod (incompetech.com),{' '}
        <a href="https://creativecommons.org/licenses/by/3.0/" target="_blank" rel="noreferrer">CC BY 3.0</a>. Sneaky Snitch och Circus Tent av Kevin MacLeod,{' '}
        <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noreferrer">CC BY 4.0</a>. Övrig musik: United States Air Force Band. Lucka 3: tomteverkstaden är ett julkort från ca 1909 (public domain); telefon- och trumljud från Wikimedia Commons (CianMcCann och Clngre, CC BY-SA 3.0; Kevin MacLeod, CC BY 3.0; PDsounds, CC0); foto av Haga Nygata: Andrzej Otrębski,{' '}
        <a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noreferrer">CC BY-SA 4.0</a>. Effekter: OpenGameArt (CC0). Slädljud: Zott820, Bollenator och ZIP.Creates via Freesound (CC0). Animationer: LottieFiles,{' '}
        <a href="https://lottiefiles.com/page/license" target="_blank" rel="noreferrer">Lottie Simple License</a>.
      </p>
    </details>
  );
}
