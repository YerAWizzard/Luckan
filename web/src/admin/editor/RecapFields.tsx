import { useEffect, useState } from 'react';
import { api, mediaUrl } from '../../api';
import { Recap } from '../../calendar/adventure/recap/Recap';
import { adventureTrack, sound } from '../../calendar/sound';
import type { AdventureMusic, AdventureStepView } from '../../types';
import type { Slide as RecapSlide } from '../../calendar/adventure/recap/Recap';
import { Feedback, MediaField, MediaPicker, Modal, uploadMedia, useAction } from '../common';
import { MUSIC } from './AdventureForm';
import { Text } from './fields';

const newSlide = (mediaId: string | null = null): RecapSlide => ({ type: 'image', target: '', after: '', mediaId, video: '', videoSound: true, date: '', title: '', caption: '', group: '', seconds: 0, fit: 'contain', focusX: 50, focusY: 50 });
const clamp = (v: string, max: number) => Math.min(max, Math.max(0, Number(v) || 0));

interface Fields {
  slides?: RecapSlide[];
  seconds?: number;
  button?: string;
  tracks?: AdventureMusic[];
  title?: string;
  text?: string;
  music?: AdventureMusic;
  audioId?: string | null;
  musicVolume?: number;
}

/** Förhandsvisning med spelarens egen komponent: en ruta eller hela återblicken, med musik. */
function Preview({ step, slides, onClose }: { step: Fields; slides: RecapSlide[]; onClose: () => void }) {
  useEffect(() => {
    sound.play(adventureTrack(step.music ?? 'none', step.audioId ?? null), { volume: (step.musicVolume ?? 100) / 100 });
    return () => sound.play(null);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const view = { ...step, id: 'forhandsvisning', kind: 'recap', title: step.title ?? '', text: step.text ?? '', slides } as unknown as AdventureStepView;
  return (
    <Modal title="Förhandsvisning" onClose={onClose} wide>
      <Recap step={view} busy={false} last onNext={onClose} />
    </Modal>
  );
}

/** Årsåterblickens rutor: lägg till flera ur biblioteket eller ladda upp, flytta, ta bort och redigera. */
export function RecapFields({ step, set }: { step: Fields; set: (patch: Fields) => void }) {
  const slides = step.slides ?? [];
  const [picking, setPicking] = useState(false);
  const [preview, setPreview] = useState<RecapSlide[] | null>(null);
  const [drag, setDrag] = useState<number | null>(null);
  const tracks = step.tracks ?? [];
  const drop = (to: number) => {
    if (drag === null || drag === to) return;
    const next = [...slides];
    next.splice(to, 0, ...next.splice(drag, 1));
    setSlides(next);
    setDrag(null);
  };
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

  async function uploadVideo(i: number, file: File) {
    const form = new FormData();
    form.append('file', file);
    let url = '';
    const ok = await action.run(async () => {
      url = (await api<{ url: string }>('/api/admin/media/video', { method: 'POST', form })).url;
    }, 'Videon är uppladdad – spara luckan');
    if (ok) setSlides(slides.map((x, j) => (j === i ? { ...x, video: url } : x)));
  }

  return (
    <div className="span-all">
      <Text type="number" label="Standardtid per bild (sekunder, 2–30)" value={String(step.seconds ?? 6)} onChange={(v) => set({ seconds: clamp(v, 30) })} />
      <Text label="Knappens text" value={step.button ?? ''} onChange={(v) => set({ button: v })} placeholder="Fortsätt" />
      <fieldset className="adv-step">
        <legend>Musikspår i ordning (tom lista = stegets musik; spåren delar rutorna jämnt)</legend>
        {tracks.map((t, i) => (
          <div key={i} className="row">
            <select aria-label={`Musikspår ${i + 1}`} value={t} onChange={(e) => set({ tracks: tracks.map((x, j) => (j === i ? (e.target.value as AdventureMusic) : x)) })}>
              {Object.entries(MUSIC).map(([v, l]) => (
                <option key={v} value={v}>
                  {l}
                </option>
              ))}
            </select>
            <button type="button" className="icon-btn danger" onClick={() => set({ tracks: tracks.filter((_, j) => j !== i) })} aria-label={`Ta bort musikspår ${i + 1}`}>
              ✕
            </button>
          </div>
        ))}
        <button type="button" className="btn btn--small" disabled={tracks.length >= 8} onClick={() => set({ tracks: [...tracks, 'magic'] })}>
          + Musikspår
        </button>
      </fieldset>
      <div className="row row--wrap">
        <button type="button" className="btn btn--small" disabled={!slides.length} onClick={() => setPreview(slides)}>
          Förhandsvisa hela återblicken
        </button>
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
      {preview && <Preview step={step} slides={preview} onClose={() => setPreview(null)} />}
      {slides.length > 1 && <p className="muted">Dra en rubrikrad för att byta ordning, eller använd pilarna.</p>}
      {slides.map((s, i) => {
        const patch = (p: Partial<RecapSlide>) => setSlides(slides.map((x, j) => (j === i ? { ...x, ...p } : x)));
        return (
          <details key={i} className="adv-step" onDragOver={(e) => drag !== null && e.preventDefault()} onDrop={(e) => (e.preventDefault(), drop(i))}>
            <summary draggable onDragStart={(e) => (e.dataTransfer.setData('text/plain', String(i)), setDrag(i))} onDragEnd={() => setDrag(null)}>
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
              {/* Gruppen tas bort så att bara rutan visas, utan rubrikkort. Spåren hör till hela återblicken. */}
              <button type="button" className="btn btn--small btn--ghost" onClick={() => setPreview([{ ...s, group: '' }])}>
                Förhandsvisa rutan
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
              <label className="upload-btn btn btn--small">
                {action.busy ? 'Laddar upp…' : 'Ladda upp video (MP4, WebM, MOV, max 100 MB)'}
                <input type="file" accept="video/mp4,video/webm,video/quicktime" hidden disabled={action.busy} onChange={(e) => (e.target.files?.[0] && void uploadVideo(i, e.target.files[0]), (e.target.value = ''))} />
              </label>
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
