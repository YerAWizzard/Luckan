import { useState } from 'react';
import { mediaUrl, put } from '../../api';
import type { AdminDoor, Block, BlockType } from '../../types';
import { Feedback, MediaField, MediaPicker, useAction } from '../common';
import { AdventureForm, cleanAdventure, emptyAdventure } from './AdventureForm';
import { Redeemable, Text } from './fields';

export const BLOCK_META: Record<BlockType, { label: string; icon: string; empty: () => Block['data'] }> = {
  greeting: { label: 'Hälsning', icon: '💌', empty: () => ({ title: '', text: '', mediaId: null }) },
  youtube: { label: 'YouTube', icon: '▶️', empty: () => ({ title: '', url: '' }) },
  rebus: { label: 'Rebus', icon: '🧩', empty: () => ({ title: '', puzzle: '', hint: '', answer: '' }) },
  giftcard: { label: 'Presentkort', icon: '🎁', empty: () => ({ title: 'Presentkort', description: '', mediaId: null, value: '', code: '', validUntil: null, redeemable: true }) },
  gallery: { label: 'Bildgalleri', icon: '🖼️', empty: () => ({ title: '', items: [] }) },
  audio: { label: 'Ljudhälsning', icon: '🎵', empty: () => ({ title: '', description: '', mediaId: null }) },
  quiz: { label: 'Quiz', icon: '❓', empty: () => ({ title: '', questions: [{ question: '', options: ['', ''], correctIndex: 0, feedback: '' }] }) },
  coupon: { label: 'Kupong', icon: '🎟️', empty: () => ({ title: '', description: '', validUntil: null, redeemable: true }) },
  link: { label: 'Extern länk', icon: '🔗', empty: () => ({ title: '', description: '', url: 'https://' }) },
  adventure: { label: 'Juläventyr i flera steg', icon: '🗺️', empty: emptyAdventure },
};

export function BlockEditor({ calId, door, reload }: { calId: string; door: AdminDoor; reload: () => Promise<void> }) {
  const [blocks, setBlocks] = useState<Block[]>(() => structuredClone(door.blocks));
  const [dirty, setDirty] = useState(false);
  const action = useAction();

  const change = (next: Block[]) => {
    setBlocks(next);
    setDirty(true);
  };
  const updateData = (i: number, data: Block['data']) => change(blocks.map((b, j) => (j === i ? { ...b, data } : b)));
  const move = (i: number, dir: -1 | 1) => {
    const j = i + dir;
    if (j < 0 || j >= blocks.length) return;
    const next = [...blocks];
    [next[i], next[j]] = [next[j], next[i]];
    change(next);
  };

  async function save() {
    await action.run(async () => {
      await put(`/api/admin/calendars/${calId}/doors/${door.id}/blocks`, { blocks: blocks.map((b) => ({ id: b.id, type: b.type, data: b.type === 'adventure' ? cleanAdventure(b.data) : b.data })) });
      setDirty(false);
      await reload();
    }, 'Innehållet är sparat');
  }

  return (
    <section className="panel">
      <div className="row row--between">
        <h2>Innehåll bakom luckan</h2>
        <button className="btn btn--primary" disabled={!dirty || action.busy} onClick={save}>
          {action.busy ? 'Sparar…' : 'Spara innehåll'}
        </button>
      </div>
      <Feedback error={action.error} notice={action.notice} />
      {blocks.length === 0 && <p className="muted">Inga block ännu. Lägg till en hälsning, video, rebus, presentkort eller annat nedan.</p>}

      {blocks.map((b, i) => (
        <div key={b.id ?? `new-${i}`} className="block-edit">
          <div className="block-edit__head">
            <strong>
              {BLOCK_META[b.type].icon} {BLOCK_META[b.type].label}
            </strong>
            <span className="row">
              <button className="icon-btn" onClick={() => move(i, -1)} disabled={i === 0} aria-label="Flytta upp">
                ↑
              </button>
              <button className="icon-btn" onClick={() => move(i, 1)} disabled={i === blocks.length - 1} aria-label="Flytta ned">
                ↓
              </button>
              <button className="icon-btn danger" onClick={() => confirm('Ta bort blocket?') && change(blocks.filter((_, j) => j !== i))} aria-label="Ta bort block">
                ✕
              </button>
            </span>
          </div>
          <BlockForm block={b} onChange={(data) => updateData(i, data)} />
        </div>
      ))}

      <div className="add-blocks">
        <span className="muted">Lägg till:</span>
        {(Object.keys(BLOCK_META) as BlockType[]).map((t) => (
          <button key={t} className="btn btn--small btn--ghost" onClick={() => change([...blocks, { type: t, data: BLOCK_META[t].empty() }])}>
            {BLOCK_META[t].icon} {BLOCK_META[t].label}
          </button>
        ))}
      </div>
      {dirty && <p className="info small">Du har osparade ändringar i innehållet.</p>}
    </section>
  );
}

function BlockForm({ block, onChange }: { block: Block; onChange: (data: Block['data']) => void }) {
  const d = block.data;
  const set = (patch: Record<string, unknown>) => onChange({ ...d, ...patch });
  switch (block.type) {
    case 'greeting':
      return (
        <div className="form-grid">
          <Text label="Rubrik" value={d.title} onChange={(v) => set({ title: v })} />
          <MediaField label="Bild (valfri)" value={d.mediaId} onChange={(v) => set({ mediaId: v })} defaultCategory="innehåll" />
          <div className="span-all">
            <Text label="Text (tom rad = nytt stycke)" value={d.text} onChange={(v) => set({ text: v })} multiline />
          </div>
        </div>
      );
    case 'youtube':
      return (
        <div className="form-grid">
          <Text label="Rubrik" value={d.title} onChange={(v) => set({ title: v })} />
          <Text label="YouTube-länk" value={d.url} onChange={(v) => set({ url: v })} placeholder="https://www.youtube.com/watch?v=…" />
        </div>
      );
    case 'rebus':
      return (
        <div className="form-grid">
          <Text label="Rubrik" value={d.title} onChange={(v) => set({ title: v })} />
          <Text label="Rätt svar (valfritt – visas aldrig i förväg)" value={d.answer} onChange={(v) => set({ answer: v })} />
          <div className="span-all">
            <Text label="Rebus (symboler, emoji, text)" value={d.puzzle} onChange={(v) => set({ puzzle: v })} multiline placeholder="🎅 + 🏠 = ?" />
          </div>
          <Text label="Ledtråd (valfri)" value={d.hint} onChange={(v) => set({ hint: v })} />
        </div>
      );
    case 'giftcard':
      return (
        <div className="form-grid">
          <Text label="Titel" value={d.title} onChange={(v) => set({ title: v })} />
          <Text label="Värde" value={d.value} onChange={(v) => set({ value: v })} placeholder="500 kr" />
          <Text label="Presentkortskod (privat)" value={d.code} onChange={(v) => set({ code: v })} />
          <Text label="Giltig t.o.m. (tomt = Ingen utgångstid)" type="date" value={d.validUntil ?? ''} onChange={(v) => set({ validUntil: v || null })} />
          <div className="span-all">
            <Text label="Beskrivning" value={d.description} onChange={(v) => set({ description: v })} multiline />
          </div>
          <MediaField label="Bild (valfri)" value={d.mediaId} onChange={(v) => set({ mediaId: v })} defaultCategory="presentkort" />
          <Redeemable value={d.redeemable} onChange={(v) => set({ redeemable: v })} />
        </div>
      );
    case 'coupon':
      return (
        <div className="form-grid">
          <Text label="Titel" value={d.title} onChange={(v) => set({ title: v })} placeholder="Kupong: bio för två" />
          <Text label="Giltig t.o.m. (tomt = Ingen utgångstid)" type="date" value={d.validUntil ?? ''} onChange={(v) => set({ validUntil: v || null })} />
          <div className="span-all">
            <Text label="Beskrivning" value={d.description} onChange={(v) => set({ description: v })} multiline />
          </div>
          <Redeemable value={d.redeemable} onChange={(v) => set({ redeemable: v })} />
        </div>
      );
    case 'link':
      return (
        <div className="form-grid">
          <Text label="Rubrik" value={d.title} onChange={(v) => set({ title: v })} />
          <Text label="Länk" value={d.url} onChange={(v) => set({ url: v })} />
          <div className="span-all">
            <Text label="Beskrivning" value={d.description} onChange={(v) => set({ description: v })} />
          </div>
        </div>
      );
    case 'audio':
      return (
        <div className="form-grid">
          <Text label="Rubrik" value={d.title} onChange={(v) => set({ title: v })} />
          <MediaField label="Ljudfil" kind="audio" value={d.mediaId} onChange={(v) => set({ mediaId: v })} defaultCategory="ljud" />
          <div className="span-all">
            <Text label="Beskrivning" value={d.description} onChange={(v) => set({ description: v })} />
          </div>
        </div>
      );
    case 'gallery':
      return <GalleryForm data={d} onChange={onChange} />;
    case 'adventure':
      return <AdventureForm data={d} onChange={onChange} />;
    case 'quiz':
      return <QuizForm data={d} onChange={onChange} />;
  }
}

function GalleryForm({ data, onChange }: { data: Block['data']; onChange: (d: Block['data']) => void }) {
  const [picking, setPicking] = useState(false);
  const items: { mediaId: string; caption: string }[] = data.items ?? [];
  const setItems = (next: typeof items) => onChange({ ...data, items: next });
  return (
    <div>
      <Text label="Rubrik" value={data.title} onChange={(v) => onChange({ ...data, title: v })} />
      <div className="gallery-edit">
        {items.map((it, i) => (
          <div key={`${it.mediaId}-${i}`} className="gallery-edit__item">
            <img src={mediaUrl(it.mediaId)} alt="" />
            <input value={it.caption} placeholder="Bildtext" onChange={(e) => setItems(items.map((x, j) => (j === i ? { ...x, caption: e.target.value } : x)))} />
            <span className="row">
              <button className="icon-btn" disabled={i === 0} onClick={() => setItems(items.map((x, j) => (j === i - 1 ? items[i] : j === i ? items[i - 1] : x)))} aria-label="Flytta vänster">
                ←
              </button>
              <button className="icon-btn danger" onClick={() => setItems(items.filter((_, j) => j !== i))} aria-label="Ta bort bild">
                ✕
              </button>
            </span>
          </div>
        ))}
        <button className="gallery-edit__add" onClick={() => setPicking(true)}>
          + Lägg till bild
        </button>
      </div>
      {picking && (
        <MediaPicker
          title="Lägg till bild i galleriet"
          defaultCategory="innehåll"
          onClose={() => setPicking(false)}
          onPick={(m) => {
            setItems([...items, { mediaId: m.id, caption: '' }]);
            setPicking(false);
          }}
        />
      )}
    </div>
  );
}

type Question = { question: string; options: string[]; correctIndex: number; feedback: string };

function QuizForm({ data, onChange }: { data: Block['data']; onChange: (d: Block['data']) => void }) {
  const questions: Question[] = data.questions ?? [];
  const setQ = (i: number, q: Partial<Question>) => onChange({ ...data, questions: questions.map((x, j) => (j === i ? { ...x, ...q } : x)) });
  return (
    <div>
      <Text label="Rubrik" value={data.title} onChange={(v) => onChange({ ...data, title: v })} />
      {questions.map((q, i) => (
        <fieldset key={i} className="quiz-edit">
          <legend>Fråga {i + 1}</legend>
          <Text label="Fråga" value={q.question} onChange={(v) => setQ(i, { question: v })} />
          {q.options.map((o, oi) => (
            <div key={oi} className="quiz-edit__opt">
              <input type="radio" name={`correct-${i}`} checked={q.correctIndex === oi} onChange={() => setQ(i, { correctIndex: oi })} aria-label="Rätt svar" title="Rätt svar" />
              <input value={o} placeholder={`Alternativ ${oi + 1}`} onChange={(e) => setQ(i, { options: q.options.map((x, j) => (j === oi ? e.target.value : x)) })} />
              {q.options.length > 2 && (
                <button
                  className="icon-btn"
                  onClick={() => setQ(i, { options: q.options.filter((_, j) => j !== oi), correctIndex: q.correctIndex >= oi && q.correctIndex > 0 ? q.correctIndex - 1 : q.correctIndex })}
                  aria-label="Ta bort alternativ"
                >
                  ✕
                </button>
              )}
            </div>
          ))}
          <div className="row">
            {q.options.length < 8 && (
              <button className="btn btn--small btn--ghost" onClick={() => setQ(i, { options: [...q.options, ''] })}>
                + Alternativ
              </button>
            )}
            {questions.length > 1 && (
              <button className="btn btn--small btn--ghost" onClick={() => onChange({ ...data, questions: questions.filter((_, j) => j !== i) })}>
                Ta bort fråga
              </button>
            )}
          </div>
          <Text label="Återkoppling efter svar (valfri)" value={q.feedback} onChange={(v) => setQ(i, { feedback: v })} />
        </fieldset>
      ))}
      <button className="btn btn--small" onClick={() => onChange({ ...data, questions: [...questions, { question: '', options: ['', ''], correctIndex: 0, feedback: '' }] })}>
        + Ny fråga
      </button>
      <p className="muted small">Markera rätt svar med radioknappen till vänster.</p>
    </div>
  );
}
