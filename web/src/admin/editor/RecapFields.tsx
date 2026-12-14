import { useState } from 'react';
import { mediaUrl } from '../../api';
import type { Slide as RecapSlide } from '../../calendar/adventure/recap/Recap';
import { Feedback, MediaField, MediaPicker, uploadMedia, useAction } from '../common';
import { Text } from './fields';

const newSlide = (mediaId: string | null = null): RecapSlide => ({ type: 'image', target: '', after: '', mediaId, video: '', videoSound: true, date: '', title: '', caption: '', group: '', seconds: 0, fit: 'contain', focusX: 50, focusY: 50 });
const clamp = (v: string, max: number) => Math.min(max, Math.max(0, Number(v) || 0));

interface Fields {
  slides?: RecapSlide[];
  seconds?: number;
  button?: string;
}

/** Årsåterblickens rutor: lägg till flera ur biblioteket eller ladda upp, flytta, ta bort och redigera. */
export function RecapFields({ step, set }: { step: Fields; set: (patch: Fields) => void }) {
  const slides = step.slides ?? [];
  const [picking, setPicking] = useState(false);
  const action = useAction();
  const setSlides = (next: RecapSlide[]) => set({ slides: next.slice(0, 150) });
  const move = (i: number, dir: -1 | 1) => {
    const next = [...slides];
    [next[i], next[i + dir]] = [next[i + dir], next[i]];
    setSlides(next);
  };

  async function upload(files: File[]) {
    const added: RecapSlide[] = [];
    await action.run(async () => {
      for (const f of files) added.push(newSlide((await uploadMedia(f, { category: 'innehåll' })).id));
    }, 'Bilderna är uppladdade – spara luckan');
    // Det som hann laddas upp behålls även om en fil misslyckades.
    if (added.length) setSlides([...slides, ...added]);
  }

  return (
    <div className="span-all">
      <Text type="number" label="Standardtid per bild (sekunder, 2–30)" value={String(step.seconds ?? 6)} onChange={(v) => set({ seconds: clamp(v, 30) })} />
      <Text label="Knappens text" value={step.button ?? ''} onChange={(v) => set({ button: v })} placeholder="Fortsätt" />
      <div className="row row--wrap">
        <button type="button" className="btn btn--small" onClick={() => setPicking(true)}>
          Lägg till ur biblioteket (klicka på flera)
        </button>
        <label className="upload-btn btn btn--small">
          {action.busy ? 'Laddar upp…' : 'Ladda upp flera bilder'}
          <input type="file" accept="image/jpeg,image/png,image/webp,image/gif" multiple hidden disabled={action.busy} onChange={(e) => (void upload([...(e.target.files ?? [])]), (e.target.value = ''))} />
        </label>
        <button type="button" className="btn btn--small btn--ghost" onClick={() => setSlides([...slides, newSlide()])}>
          Tom ruta (platshållare eller video)
        </button>
        <span className="muted">{slides.length} rutor</span>
      </div>
      <Feedback error={action.error} notice={action.notice} />
      {picking && <MediaPicker title="Lägg till bilder (stäng när du är klar)" defaultCategory="innehåll" onClose={() => setPicking(false)} onPick={(m) => setSlides([...slides, newSlide(m.id)])} />}
      {slides.map((s, i) => {
        const patch = (p: Partial<RecapSlide>) => setSlides(slides.map((x, j) => (j === i ? { ...x, ...p } : x)));
        return (
          <details key={i} className="adv-step">
            <summary>
              {i + 1}. {s.mediaId && <img src={mediaUrl(s.mediaId)} alt="" style={{ height: 40, verticalAlign: 'middle' }} />} {[s.group, s.date, s.title].filter(Boolean).join(' · ') || (s.video ? 'Video' : '')}
            </summary>
            <div className="row">
              <button type="button" className="icon-btn" disabled={i === 0} onClick={() => move(i, -1)} aria-label={`Flytta upp ruta ${i + 1}`}>
                ↑
              </button>
              <button type="button" className="icon-btn" disabled={i === slides.length - 1} onClick={() => move(i, 1)} aria-label={`Flytta ned ruta ${i + 1}`}>
                ↓
              </button>
              <button type="button" className="icon-btn danger" onClick={() => setSlides(slides.filter((_, j) => j !== i))} aria-label={`Ta bort ruta ${i + 1}`}>
                ✕
              </button>
            </div>
            <div className="form-grid">
              <label className="field">
                <span>Rutans typ</span>
                <select value={s.type ?? 'image'} onChange={(e) => patch({ type: e.target.value as RecapSlide['type'] })}>
                  <option value="image">Bild eller video</option>
                  <option value="title">Titelkort (bara text)</option>
                  <option value="countdown">Nedräkning till ett datum</option>
                </select>
              </label>
              {s.type === 'countdown' && (
                <>
                  <Text label="Datum att räkna ned till (ÅÅÅÅ-MM-DD)" value={s.target ?? ''} onChange={(target) => patch({ target })} />
                  <Text label="Text när datumet nåtts" value={s.after ?? ''} onChange={(after) => patch({ after })} />
                </>
              )}
              <MediaField label="Bild (tom = platshållare)" value={s.mediaId} onChange={(mediaId) => patch({ mediaId })} defaultCategory="innehåll" />
              <Text label="Datum (fri text)" value={s.date} onChange={(date) => patch({ date })} />
              <Text label="Rubrik" value={s.title} onChange={(title) => patch({ title })} />
              <Text label="Bildtext" value={s.caption} onChange={(caption) => patch({ caption })} />
              <Text label="Grupp (rubrikkort när gruppen byts)" value={s.group} onChange={(group) => patch({ group })} />
              <Text type="number" label="Visningstid i sekunder (0 = standard; video 0 = hela klippet)" value={String(s.seconds)} onChange={(v) => patch({ seconds: clamp(v, 60) })} />
              <label className="field">
                <span>Bildens anpassning</span>
                <select value={s.fit} onChange={(e) => patch({ fit: e.target.value as RecapSlide['fit'] })}>
                  <option value="contain">Hela bilden (inget beskärs)</option>
                  <option value="cover">Fyll rutan (beskärs kring fokuspunkten)</option>
                </select>
              </label>
              <Text type="number" label="Fokuspunkt X (procent från vänster)" value={String(s.focusX)} onChange={(v) => patch({ focusX: clamp(v, 100) })} />
              <Text type="number" label="Fokuspunkt Y (procent uppifrån)" value={String(s.focusY)} onChange={(v) => patch({ focusY: clamp(v, 100) })} />
              <Text label="Video (valfritt, adress som börjar med /, t.ex. /api/protected/recap/klipp.mp4)" value={s.video} onChange={(video) => patch({ video })} />
              <label className="check">
                <input type="checkbox" checked={s.videoSound} onChange={(e) => patch({ videoSound: e.target.checked })} />
                <span>Videons eget ljud (musiken sänks)</span>
              </label>
            </div>
          </details>
        );
      })}
    </div>
  );
}
