import { useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { errorText } from '../api';
import type { CalendarView, DoorContent, ViewDoor } from '../types';
import { Door } from './Door';
import { DoorSheet } from './DoorSheet';
import { aspectFor, backgroundFor, doorRect, effectiveLayout, fitStage, formatDate, useElementSize, usePrefersReducedMotion } from './stage';

interface Props {
  view: CalendarView;
  mode: 'live' | 'preview';
  open: (door: ViewDoor) => Promise<DoorContent>;
  read: (door: ViewDoor) => Promise<DoorContent>;
  /** Verktygsfält; får aktuell luckstatus så att räknare uppdateras direkt. */
  toolbar: (doors: ViewDoor[]) => ReactNode;
}

const OPEN_ANIMATION_MS = 900;

export function CalendarExperience({ view, mode, open, read, toolbar }: Props) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const size = useElementSize(wrapRef);
  const reducedMotion = usePrefersReducedMotion();
  const [doors, setDoors] = useState(view.doors);
  const [animating, setAnimating] = useState<string | null>(null);
  const [denied, setDenied] = useState<string | null>(null);
  const [sheet, setSheet] = useState<DoorContent | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const lastFocus = useRef<HTMLElement | null>(null);

  useEffect(() => setDoors(view.doors), [view]);
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 3200);
    return () => clearTimeout(t);
  }, [toast]);

  const bg = view.calendar.background;
  const layout = effectiveLayout(size.width, size.height, bg);
  const image = backgroundFor(layout, bg);
  const aspect = aspectFor(layout, image);
  const stage = useMemo(() => fitStage(size.width, size.height, aspect), [size.width, size.height, aspect]);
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
    if (d.lockReason === 'sequence') {
      const idx = doors.findIndex((x) => x.id === d.id);
      const prev = doors[idx - 1];
      return prev ? `Öppna lucka ${prev.label} först` : 'Öppna föregående lucka först';
    }
    return `Lucka ${d.label} öppnas ${formatDate(d.openDate)}`;
  }

  async function onDoor(d: ViewDoor, el: HTMLElement | null) {
    if (busy) return;
    lastFocus.current = el;
    const canOpen = mode === 'preview' || d.state !== 'locked';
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
        setDoors((list) => {
          const idx = list.findIndex((x) => x.id === d.id);
          return list.map((x, i) => {
            if (x.id === d.id) return { ...x, state: 'opened', back: content.door.back, openedAt: mode === 'preview' ? 'preview' : new Date().toISOString() };
            if (mode === 'live' && i === idx + 1 && x.state === 'locked' && x.lockReason === 'sequence' && x.openDate <= view.today) {
              return { ...x, state: 'openable', lockReason: null };
            }
            return x;
          });
        });
        if (!reducedMotion) {
          setAnimating(d.id);
          await new Promise((r) => setTimeout(r, OPEN_ANIMATION_MS));
          setAnimating(null);
        }
      }
      setSheet(content);
    } catch (err) {
      setToast(errorText(err));
    } finally {
      setBusy(false);
    }
  }

  const backdropClass = `backdrop-${view.calendar.theme.backdrop ?? 'night'}`;

  return (
    <div className={`experience ${backdropClass}`}>
      <header className="experience__bar">{toolbar(doors)}</header>
      <div className="experience__stage" ref={wrapRef}>
        {image && <div className="stage-blur" style={{ backgroundImage: `url(${image.url})` }} aria-hidden="true" />}
        <div ref={scrollRef} className={`stage-scroll ${stage.pan ? 'is-pan' : ''}`}>
          <div
            className={`stage ${image ? 'has-image' : 'no-image'}`}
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
                    animate={animating === d.id}
                    denied={denied === d.id}
                    locked={d.state === 'locked'}
                    badge={mode === 'preview' && d.state === 'locked' ? '🔒' : d.isBonus && !isOpen ? '★' : undefined}
                    ariaLabel={label}
                    onClick={(el) => onDoor(d, el)}
                  />
                );
              })}
          </div>
        </div>
      </div>
      {toast && (
        <div className="toast" role="status">
          {toast}
        </div>
      )}
      {sheet && (
        <DoorSheet
          content={sheet}
          calendarId={view.calendar.id}
          preview={mode === 'preview'}
          onClose={() => {
            setSheet(null);
            lastFocus.current?.focus();
          }}
        />
      )}
    </div>
  );
}
