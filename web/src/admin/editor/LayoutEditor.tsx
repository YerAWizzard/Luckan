import { useMemo, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import { mediaUrl, put } from '../../api';
import { Door } from '../../calendar/Door';
import { DEFAULT_ASPECT, defaultPositions, useElementSize } from '../../calendar/stage';
import type { AdminCalendar, Layout, MediaRef, Rect } from '../../types';
import { Feedback, useAction } from '../common';

type Positions = Record<string, Rect>;

const ref = (id: string | null, media: Record<string, MediaRef>): MediaRef | null => (id ? media[id] ?? { id, url: mediaUrl(id), width: null, height: null } : null);
const clamp = (v: number, min: number, max: number) => Math.min(Math.max(v, min), max);
const round = (v: number) => Math.round(v * 10000) / 10000;

function initial(data: AdminCalendar, layout: Layout): Positions {
  const out: Positions = {};
  for (const d of data.doors) {
    const p = layout === 'mobile' ? d.positions.mobile ?? d.positions.desktop : d.positions.desktop ?? d.positions.mobile;
    out[d.id] = p ?? { x: 0.45, y: 0.45, w: 0.08, h: 0.12 };
  }
  return out;
}

/**
 * Fri placering av luckor på kalenderbilden: dra för att flytta, dra i hörnet för att ändra storlek,
 * piltangenter för finjustering (Skift = större steg, Alt = ändra storlek). Koordinaterna är relativa (0–1).
 */
export function LayoutEditor({ data, reload }: { data: AdminCalendar; reload: () => Promise<void> }) {
  const [layout, setLayout] = useState<Layout>('desktop');
  const [positions, setPositions] = useState<Positions>(() => initial(data, 'desktop'));
  const [saved, setSaved] = useState<Positions>(positions);
  const [selected, setSelected] = useState<string | null>(null);
  const [grid, setGrid] = useState(false);
  const [snap, setSnap] = useState(false);
  const action = useAction();
  const wrapRef = useRef<HTMLDivElement>(null);
  const size = useElementSize(wrapRef);
  const drag = useRef<{ id: string; mode: 'move' | 'resize'; sx: number; sy: number; start: Rect; keepRatio: boolean } | null>(null);

  const c = data.calendar;
  const image = ref(layout === 'mobile' ? c.bgMobileMediaId : c.bgDesktopMediaId, data.media);
  const mobileFallsBack = layout === 'mobile' && !c.bgMobileMediaId && !!c.bgDesktopMediaId;
  const aspect = image?.width && image?.height ? image.width / image.height : DEFAULT_ASPECT[layout];
  const stage = useMemo(() => {
    const maxH = Math.max(260, window.innerHeight * 0.68);
    let width = size.width;
    let height = width / aspect;
    if (height > maxH) {
      height = maxH;
      width = maxH * aspect;
    }
    return { width: Math.floor(width), height: Math.floor(height) };
  }, [size.width, aspect]);
  const dirty = JSON.stringify(positions) !== JSON.stringify(saved);
  const doorById = new Map(data.doors.map((d) => [d.id, d]));
  const sel = selected ? positions[selected] : null;
  const step = snap ? 0.0125 : 0;
  const snapV = (v: number) => (step ? Math.round(v / step) * step : v);

  function switchLayout(next: Layout) {
    if (dirty && !confirm('Du har osparade ändringar som försvinner. Byta layout ändå?')) return;
    const p = initial(data, next);
    setLayout(next);
    setPositions(p);
    setSaved(p);
  }

  function update(id: string, r: Rect) {
    const w = clamp(r.w, 0.015, 1);
    const h = clamp(r.h, 0.015, 1);
    setPositions((p) => ({ ...p, [id]: { x: round(clamp(r.x, 0, 1 - w)), y: round(clamp(r.y, 0, 1 - h)), w: round(w), h: round(h) } }));
  }

  function onPointerDown(e: PointerEvent, id: string, mode: 'move' | 'resize') {
    e.preventDefault();
    e.stopPropagation();
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    setSelected(id);
    drag.current = { id, mode, sx: e.clientX, sy: e.clientY, start: positions[id], keepRatio: e.shiftKey };
  }
  function onPointerMove(e: PointerEvent) {
    const d = drag.current;
    if (!d || !stage.width) return;
    const dx = (e.clientX - d.sx) / stage.width;
    const dy = (e.clientY - d.sy) / stage.height;
    if (d.mode === 'move') update(d.id, { ...d.start, x: snapV(d.start.x + dx), y: snapV(d.start.y + dy) });
    else {
      let w = snapV(d.start.w + dx);
      let h = snapV(d.start.h + dy);
      if (d.keepRatio || e.shiftKey) h = (w * d.start.h) / d.start.w;
      w = Math.min(w, 1 - d.start.x);
      h = Math.min(h, 1 - d.start.y);
      update(d.id, { ...d.start, w, h });
    }
  }
  function onPointerUp() {
    drag.current = null;
  }
  function onKey(e: KeyboardEvent, id: string) {
    const amount = e.shiftKey ? 0.02 : 0.004;
    const r = positions[id];
    const map: Record<string, [number, number]> = { ArrowLeft: [-amount, 0], ArrowRight: [amount, 0], ArrowUp: [0, -amount], ArrowDown: [0, amount] };
    const m = map[e.key];
    if (!m) return;
    e.preventDefault();
    if (e.altKey) update(id, { ...r, w: r.w + m[0], h: r.h + m[1] });
    else update(id, { ...r, x: r.x + m[0], y: r.y + m[1] });
  }

  async function save() {
    await action.run(async () => {
      await put(`/api/admin/calendars/${c.id}/positions`, { layout, positions: Object.entries(positions).map(([doorId, r]) => ({ doorId, ...r })) });
      setSaved(positions);
      await reload();
    }, 'Placeringen är sparad');
  }

  function autoArrange() {
    if (!confirm('Placera alla luckor enligt standardmönstret? (Ändringen sparas först när du klickar Spara.)')) return;
    const p = defaultPositions(data.doors.length, aspect);
    const next: Positions = {};
    data.doors.forEach((d, i) => (next[d.id] = p[i]));
    setPositions(next);
  }

  function copyFromDesktop() {
    const next: Positions = {};
    for (const d of data.doors) next[d.id] = d.positions.desktop ?? positions[d.id];
    setPositions(next);
  }

  const defaults = c.theme.doorStyle;
  const defaultFront = ref(c.defaultFrontMediaId, data.media);

  return (
    <div className="layout-editor">
      <div className="toolbar">
        <div className="segmented segmented--light">
          <button className={layout === 'desktop' ? 'is-active' : ''} onClick={() => switchLayout('desktop')}>
            🖥️ Desktop
          </button>
          <button className={layout === 'mobile' ? 'is-active' : ''} onClick={() => switchLayout('mobile')}>
            📱 Mobil
          </button>
        </div>
        <label className="check">
          <input type="checkbox" checked={grid} onChange={(e) => setGrid(e.target.checked)} /> <span>Rutnät</span>
        </label>
        <label className="check">
          <input type="checkbox" checked={snap} onChange={(e) => setSnap(e.target.checked)} /> <span>Fäst mot rutnät</span>
        </label>
        <span className="toolbar__spacer" />
        <button className="btn btn--small btn--ghost" onClick={autoArrange}>
          Standardplacering
        </button>
        {layout === 'mobile' && (
          <button className="btn btn--small btn--ghost" onClick={copyFromDesktop}>
            Kopiera från desktop
          </button>
        )}
        <button className="btn btn--small btn--ghost" disabled={!dirty} onClick={() => setPositions(saved)}>
          Ångra osparade
        </button>
        <button className="btn btn--small btn--primary" disabled={!dirty || action.busy} onClick={save}>
          Spara placering
        </button>
      </div>
      <Feedback error={action.error} notice={action.notice} />
      {mobileFallsBack && (
        <p className="info">
          Ingen mobilbild är vald, så mobilen visar desktopbilden och desktop-layouten (med panorering i sidled). Välj en stående mobilbild under
          ”Inställningar &amp; bilder” för att få en egen mobil-layout.
        </p>
      )}
      {!image && <p className="info">Ingen kalenderbild vald ännu – luckorna placeras på en standardbakgrund. Välj bild under ”Inställningar &amp; bilder”.</p>}

      <div className="layout-editor__body">
        <div className={`layout-editor__canvas ${layout === 'mobile' ? 'is-mobile' : ''}`} ref={wrapRef}>
          <div
            className={`stage editor-stage ${image ? 'has-image' : 'no-image'} layout-${layout} backdrop-${c.theme.backdrop ?? 'night'} ${grid ? 'show-grid' : ''}`}
            style={{ width: stage.width, height: stage.height, backgroundImage: image ? `url(${image.url})` : undefined }}
            onPointerDown={() => setSelected(null)}
          >
            {data.doors.map((d) => {
              const r = positions[d.id];
              return (
                <div
                  key={d.id}
                  className={`layout-door ${selected === d.id ? 'is-selected' : ''}`}
                  style={{ left: `${r.x * 100}%`, top: `${r.y * 100}%`, width: `${r.w * 100}%`, height: `${r.h * 100}%` }}
                  tabIndex={0}
                  role="button"
                  aria-label={`Lucka ${d.label}: flytta med piltangenterna`}
                  onPointerDown={(e) => onPointerDown(e, d.id, 'move')}
                  onPointerMove={onPointerMove}
                  onPointerUp={onPointerUp}
                  onPointerCancel={onPointerUp}
                  onKeyDown={(e) => onKey(e, d.id)}
                  onFocus={() => setSelected(d.id)}
                >
                  <Door
                    door={{ label: d.label, style: d.style, front: ref(d.frontMediaId, data.media) ?? defaultFront, back: null }}
                    rect={{ x: 0, y: 0, w: 1, h: 1 }}
                    defaults={defaults}
                    open={false}
                    ariaLabel=""
                  />
                  <span
                    className="layout-door__handle"
                    onPointerDown={(e) => onPointerDown(e, d.id, 'resize')}
                    onPointerMove={onPointerMove}
                    onPointerUp={onPointerUp}
                    aria-hidden="true"
                  />
                </div>
              );
            })}
          </div>
        </div>

        <aside className="panel layout-editor__side">
          {sel && selected ? (
            <>
              <h3>
                Lucka {doorById.get(selected)?.label} {doorById.get(selected)?.isBonus && <span className="badge">Bonus</span>}
              </h3>
              <div className="form-grid form-grid--2">
                {(['x', 'y', 'w', 'h'] as const).map((k) => (
                  <label key={k} className="field">
                    <span>{{ x: 'Vänster %', y: 'Topp %', w: 'Bredd %', h: 'Höjd %' }[k]}</span>
                    <input
                      type="number"
                      step="0.1"
                      value={Math.round(sel[k] * 1000) / 10}
                      onChange={(e) => update(selected, { ...sel, [k]: Number(e.target.value) / 100 })}
                    />
                  </label>
                ))}
              </div>
              <div className="row row--wrap">
                <button className="btn btn--small btn--ghost" onClick={() => saved[selected] && update(selected, saved[selected])}>
                  Återställ placering
                </button>
                <button
                  className="btn btn--small btn--ghost"
                  onClick={() => {
                    const px = sel.w * stage.width;
                    update(selected, { ...sel, h: px / stage.height });
                  }}
                >
                  Gör kvadratisk
                </button>
              </div>
            </>
          ) : (
            <p className="muted">Klicka på en lucka för att justera exakt position och storlek.</p>
          )}
          <hr />
          <p className="muted small">
            Dra luckan för att flytta den. Dra i hörnet ⟋ för att ändra storlek (håll Skift för att behålla proportionerna). Piltangenter flyttar markerad lucka, Alt + pil ändrar storlek.
          </p>
          <p className="muted small">Positionerna är relativa till bilden och fungerar på alla skärmstorlekar. Desktop och mobil har separata layouter.</p>
        </aside>
      </div>
    </div>
  );
}
