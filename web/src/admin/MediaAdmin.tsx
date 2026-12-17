import { useState, type FormEvent } from 'react';
import { del, patch } from '../api';
import type { MediaItem } from '../types';
import { Feedback, IMAGE_CATEGORIES, MediaThumb, Modal, uploadMedia, useAction, useLoad } from './common';

const LICENSE_HELP =
  'Ange källa och licens för bilder som inte är dina egna. Använd endast bilder med tydlig licens som tillåter lokal lagring och användning i en webbapp (t.ex. Pexels, Unsplash eller Pixabay – kontrollera villkoren för varje bild). AI-genererade bilder är tillåtna – ange det som källa. Använd inga bilder med vattenstämpel.';

export function MediaAdmin() {
  const { data, error, reload } = useLoad<{ media: MediaItem[] }>('/api/admin/media');
  const action = useAction();
  const [kind, setKind] = useState<'image' | 'audio'>('image');
  const [category, setCategory] = useState('');
  const [selected, setSelected] = useState<MediaItem | null>(null);
  const [files, setFiles] = useState<FileList | null>(null);
  const [meta, setMeta] = useState({ category: 'kalenderbild', title: '', source: '', author: '', license: '', sourceUrl: '', attribution: '' });

  const all = data?.media ?? [];
  const categories = [...new Set([...IMAGE_CATEGORIES, ...all.map((m) => m.category)])].sort();
  const items = all.filter((m) => m.kind === kind && (!category || m.category === category));

  async function upload(e: FormEvent) {
    e.preventDefault();
    if (!files?.length) return;
    const ok = await action.run(async () => {
      for (const f of Array.from(files)) await uploadMedia(f, { ...meta, title: files.length === 1 ? meta.title : '' });
      await reload();
    }, files.length === 1 ? 'Filen är uppladdad' : `${files.length} filer är uppladdade`);
    if (ok) {
      setFiles(null);
      (e.target as HTMLFormElement).reset();
    }
  }

  return (
    <section>
      <div className="page-head">
        <h1>Bildbibliotek</h1>
      </div>
      <form className="panel form-grid" onSubmit={upload}>
        <h2 className="span-all">Ladda upp</h2>
        <label className="field span-all">
          <span>Filer (JPG, PNG, WebP, GIF upp till 15 MB · MP4, WebM tysta loopfilmer upp till 15 MB · MP3, M4A, OGG, WAV upp till 25 MB)</span>
          <input type="file" multiple accept="image/jpeg,image/png,image/webp,image/gif,video/mp4,video/webm,audio/*" onChange={(e) => setFiles(e.target.files)} />
        </label>
        <label className="field">
          <span>Kategori</span>
          <input list="media-categories" value={meta.category} onChange={(e) => setMeta({ ...meta, category: e.target.value })} />
          <datalist id="media-categories">
            {categories.map((c) => (
              <option key={c} value={c} />
            ))}
          </datalist>
        </label>
        <label className="field">
          <span>Titel</span>
          <input value={meta.title} onChange={(e) => setMeta({ ...meta, title: e.target.value })} placeholder="Filnamnet används om tom" />
        </label>
        <label className="field">
          <span>Källa</span>
          <input value={meta.source} onChange={(e) => setMeta({ ...meta, source: e.target.value })} placeholder="Egen bild / Pexels / Unsplash …" />
        </label>
        <label className="field">
          <span>Fotograf/upphovsperson</span>
          <input value={meta.author} onChange={(e) => setMeta({ ...meta, author: e.target.value })} />
        </label>
        <label className="field">
          <span>Licens</span>
          <input value={meta.license} onChange={(e) => setMeta({ ...meta, license: e.target.value })} placeholder="t.ex. Pexels License" />
        </label>
        <label className="field">
          <span>Länk till källan</span>
          <input value={meta.sourceUrl} onChange={(e) => setMeta({ ...meta, sourceUrl: e.target.value })} placeholder="https://…" />
        </label>
        <p className="muted small span-all">{LICENSE_HELP}</p>
        <div className="span-all row">
          <button className="btn btn--primary" disabled={!files?.length || action.busy}>
            {action.busy ? 'Laddar upp…' : 'Ladda upp'}
          </button>
        </div>
      </form>
      <Feedback error={error ?? action.error} notice={action.notice} />

      <div className="toolbar">
        <div className="segmented segmented--light">
          <button className={kind === 'image' ? 'is-active' : ''} onClick={() => setKind('image')}>
            Bilder
          </button>
          <button className={kind === 'audio' ? 'is-active' : ''} onClick={() => setKind('audio')}>
            Ljud
          </button>
        </div>
        <select value={category} onChange={(e) => setCategory(e.target.value)} aria-label="Kategori">
          <option value="">Alla kategorier</option>
          {categories.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
        <span className="muted small">{items.length} filer</span>
      </div>

      {data && items.length === 0 && <p className="muted">Inga filer i den här vyn.</p>}
      <div className="media-grid">
        {items.map((m) => (
          <button key={m.id} className="media-tile" onClick={() => setSelected(m)}>
            {m.kind === 'image' ? <MediaThumb src={m.url} film={m.mime.startsWith('video/')} /> : <span className="media-tile__audio">♪</span>}
            <span className="media-tile__title">{m.title || m.originalName}</span>
            <span className="media-tile__meta">{m.category}</span>
            {m.builtIn && <span className="media-tile__tag">Bibliotek</span>}
          </button>
        ))}
      </div>
      {selected && <MediaDetail item={selected} onClose={() => setSelected(null)} onChanged={reload} />}
    </section>
  );
}

function MediaDetail({ item, onClose, onChanged }: { item: MediaItem; onClose: () => void; onChanged: () => Promise<void> }) {
  const [form, setForm] = useState({
    title: item.title,
    category: item.category,
    source: item.source ?? '',
    author: item.author ?? '',
    license: item.license ?? '',
    sourceUrl: item.sourceUrl ?? '',
    attribution: item.attribution ?? '',
  });
  const usage = useLoad<{ usage: { calendarId: string; calendarName: string; where: string }[] }>(`/api/admin/media/${item.id}/usage`);
  const action = useAction();
  const inUse = (usage.data?.usage.length ?? 0) > 0;

  return (
    <Modal title={item.title || 'Fil'} onClose={onClose} wide>
      <div className="media-detail">
        <div className="media-detail__preview">
          {item.kind === 'image' ? <MediaThumb src={item.url} film={item.mime.startsWith('video/')} controls /> : <audio controls src={item.url} />}
          <p className="muted small">
            {item.width && item.height ? `${item.width}×${item.height} px · ` : ''}
            {(item.size / 1024 / 1024).toFixed(2)} MB · {item.mime}
          </p>
        </div>
        <div>
          {item.builtIn ? (
            <dl className="meta-list">
              <dt>Källa</dt>
              <dd>{item.source}</dd>
              <dt>Upphov</dt>
              <dd>{item.author ?? '–'}</dd>
              <dt>Licens</dt>
              <dd>{item.license}</dd>
              <dt>Länk</dt>
              <dd>{item.sourceUrl ? <a href={item.sourceUrl} target="_blank" rel="noopener noreferrer">{item.sourceUrl}</a> : '–'}</dd>
              {item.attribution && (
                <>
                  <dt>Attribuering</dt>
                  <dd>{item.attribution}</dd>
                </>
              )}
            </dl>
          ) : (
            <form
              className="form-grid"
              onSubmit={async (e) => {
                e.preventDefault();
                await action.run(async () => {
                  await patch(`/api/admin/media/${item.id}`, { ...form, source: form.source || null, author: form.author || null, license: form.license || null, sourceUrl: form.sourceUrl || null, attribution: form.attribution || null });
                  await onChanged();
                }, 'Sparat');
              }}
            >
              {(
                [
                  ['title', 'Titel'],
                  ['category', 'Kategori'],
                  ['source', 'Källa'],
                  ['author', 'Upphovsperson'],
                  ['license', 'Licens'],
                  ['sourceUrl', 'Länk till källan'],
                  ['attribution', 'Attribueringstext'],
                ] as const
              ).map(([k, label]) => (
                <label key={k} className="field">
                  <span>{label}</span>
                  <input value={form[k]} onChange={(e) => setForm({ ...form, [k]: e.target.value })} />
                </label>
              ))}
              <div className="span-all row">
                <button className="btn btn--primary" disabled={action.busy}>
                  Spara uppgifter
                </button>
              </div>
            </form>
          )}
          <h3>Används i</h3>
          {usage.data && !inUse && <p className="muted">Används inte i någon kalender.</p>}
          <ul className="usage-list">
            {usage.data?.usage.map((u, i) => (
              <li key={i}>
                <strong>{u.calendarName}</strong> – {u.where}
              </li>
            ))}
          </ul>
          {!item.builtIn && (
            <button
              className="btn btn--danger"
              disabled={inUse || action.busy}
              title={inUse ? 'Filen används och kan inte raderas. Byt först ut den i kalendrarna.' : undefined}
              onClick={() =>
                confirm('Radera filen permanent?') &&
                action.run(async () => {
                  await del(`/api/admin/media/${item.id}`);
                  await onChanged();
                  onClose();
                })
              }
            >
              Radera fil
            </button>
          )}
          {inUse && <p className="muted small">Filen används och kan därför inte raderas.</p>}
          <Feedback error={action.error} notice={action.notice} />
        </div>
      </div>
    </Modal>
  );
}
