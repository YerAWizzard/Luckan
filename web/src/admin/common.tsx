import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { api, errorText, get } from '../api';
import type { MediaItem } from '../types';

export function useLoad<T>(path: string | null) {
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState<string | null>(null);
  const reload = useCallback(async () => {
    if (!path) return;
    try {
      setData(await get<T>(path));
      setError(null);
    } catch (e) {
      setError(errorText(e));
    }
  }, [path]);
  useEffect(() => {
    void reload();
  }, [reload]);
  return { data, error, reload, setData };
}

/** Kör en asynkron åtgärd med felhantering och upptagetstatus. */
export function useAction() {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const run = useCallback(async (fn: () => Promise<unknown>, okMessage?: string) => {
    setBusy(true);
    setError(null);
    setNotice(null);
    try {
      await fn();
      if (okMessage) setNotice(okMessage);
      return true;
    } catch (e) {
      setError(errorText(e));
      return false;
    } finally {
      setBusy(false);
    }
  }, []);
  useEffect(() => {
    if (!notice) return;
    const t = setTimeout(() => setNotice(null), 2500);
    return () => clearTimeout(t);
  }, [notice]);
  return { busy, error, notice, run, setError };
}

export function Feedback({ error, notice }: { error?: string | null; notice?: string | null }) {
  return (
    <>
      {error && <p className="form-error" role="alert">{error}</p>}
      {notice && <p className="form-ok" role="status">{notice}</p>}
    </>
  );
}

export function Modal({ title, onClose, children, wide }: { title: string; onClose: () => void; children: ReactNode; wide?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    ref.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [onClose]);
  return (
    <div className="modal-backdrop" onMouseDown={onClose}>
      <div className={`modal ${wide ? 'modal--wide' : ''}`} role="dialog" aria-modal="true" aria-label={title} tabIndex={-1} ref={ref} onMouseDown={(e) => e.stopPropagation()}>
        <header className="modal__head">
          <h2>{title}</h2>
          <button className="icon-btn" onClick={onClose} aria-label="Stäng">
            ✕
          </button>
        </header>
        <div className="modal__body">{children}</div>
      </div>
    </div>
  );
}

export async function uploadMedia(file: File, meta: Record<string, string> = {}): Promise<MediaItem> {
  const form = new FormData();
  form.append('file', file);
  for (const [k, v] of Object.entries(meta)) if (v) form.append(k, v);
  const res = await api<{ media: MediaItem }>('/api/admin/media', { method: 'POST', form });
  return res.media;
}

export const IMAGE_CATEGORIES = ['kalenderbild', 'luckframsida', 'bakom lucka', 'innehåll', 'presentkort', 'vinterlandskap', 'övrigt'];

/** Väljare för bilder/ljud från biblioteket, med snabbuppladdning. */
export function MediaPicker({
  kind = 'image',
  onPick,
  onClose,
  title = 'Välj bild',
  defaultCategory,
}: {
  kind?: 'image' | 'audio';
  onPick: (m: MediaItem) => void;
  onClose: () => void;
  title?: string;
  defaultCategory?: string;
}) {
  const { data, error, reload } = useLoad<{ media: MediaItem[] }>('/api/admin/media');
  const [category, setCategory] = useState<string>('');
  const action = useAction();
  const items = (data?.media ?? []).filter((m) => m.kind === kind && (!category || m.category === category));
  const categories = [...new Set((data?.media ?? []).filter((m) => m.kind === kind).map((m) => m.category))].sort();

  return (
    <Modal title={title} onClose={onClose} wide>
      <div className="row row--wrap">
        <label className="upload-btn btn btn--primary">
          {action.busy ? 'Laddar upp…' : kind === 'image' ? 'Ladda upp bild' : 'Ladda upp ljudfil'}
          <input
            type="file"
            accept={kind === 'image' ? 'image/jpeg,image/png,image/webp,image/gif,video/mp4,video/webm' : 'audio/*'}
            hidden
            onChange={async (e) => {
              const file = e.target.files?.[0];
              e.target.value = '';
              if (!file) return;
              let uploaded: MediaItem | null = null;
              const ok = await action.run(async () => {
                uploaded = await uploadMedia(file, { category: defaultCategory ?? (kind === 'audio' ? 'ljud' : 'övrigt') });
              });
              if (ok && uploaded) {
                await reload();
                onPick(uploaded);
              }
            }}
          />
        </label>
        <select value={category} onChange={(e) => setCategory(e.target.value)} aria-label="Filtrera kategori">
          <option value="">Alla kategorier</option>
          {categories.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
      </div>
      <Feedback error={error ?? action.error} />
      {data && items.length === 0 && <p className="muted">Inga filer ännu. Ladda upp en egen fil ovan.</p>}
      <div className="media-grid">
        {items.map((m) => (
          <button key={m.id} className="media-tile" onClick={() => onPick(m)} title={m.title}>
            {m.kind === 'image' ? <MediaThumb src={m.url} film={m.mime.startsWith('video/')} /> : <span className="media-tile__audio">♪</span>}
            <span className="media-tile__title">{m.title || m.originalName || 'Namnlös'}</span>
            {m.builtIn && <span className="media-tile__tag">Bibliotek</span>}
          </button>
        ))}
      </div>
    </Modal>
  );
}

/** Miniatyr i biblioteket: bild, eller första bilden av en tyst film (mime video/*). `film` okänt (bara id) prövas som bild och faller tillbaka på film. */
export function MediaThumb({ src, film, controls = false }: { src: string; film?: boolean; controls?: boolean }) {
  const [asFilm, setAsFilm] = useState(false);
  return film || asFilm ? (
    <video src={controls ? src : `${src}#t=0.1`} muted loop playsInline preload="metadata" controls={controls} />
  ) : (
    <img src={src} alt="" loading="lazy" onError={() => setAsFilm(true)} />
  );
}

/** Formulärfält som visar vald bild och låter administratören byta eller ta bort den. */
export function MediaField({
  label,
  value,
  onChange,
  kind = 'image',
  help,
  defaultCategory,
}: {
  label: string;
  value: string | null | undefined;
  onChange: (id: string | null) => void;
  kind?: 'image' | 'audio';
  help?: string;
  defaultCategory?: string;
}) {
  const [open, setOpen] = useState(false);
  return (
    <div className="media-field">
      <span className="media-field__label">{label}</span>
      <div className="media-field__row">
        <div className="media-field__thumb">
          {value ? kind === 'image' ? <MediaThumb src={`/api/media/${value}/file`} /> : <span>♪</span> : <span className="muted">Ingen</span>}
        </div>
        <div className="media-field__actions">
          <button type="button" className="btn btn--small" onClick={() => setOpen(true)}>
            {value ? 'Byt' : 'Välj'}
          </button>
          {value && (
            <button type="button" className="btn btn--small btn--ghost" onClick={() => onChange(null)}>
              Ta bort
            </button>
          )}
        </div>
      </div>
      {help && <small className="muted">{help}</small>}
      {open && (
        <MediaPicker
          kind={kind}
          title={label}
          defaultCategory={defaultCategory}
          onClose={() => setOpen(false)}
          onPick={(m) => {
            onChange(m.id);
            setOpen(false);
          }}
        />
      )}
    </div>
  );
}

export function StatusBadge({ status, label }: { status: string; label: string }) {
  return <span className={`badge badge--${status}`}>{label}</span>;
}

export function formatDateTime(iso: string | null | undefined) {
  if (!iso) return '–';
  return new Date(iso).toLocaleString('sv-SE', { dateStyle: 'short', timeStyle: 'short' });
}
