import type { AdventureMusic, AdventureScene, Block } from '../../types';
import { MediaField } from '../common';
import { Redeemable, Text } from './fields';

type Kind = 'story' | 'rebus' | 'puzzle' | 'video' | 'chest' | 'reward';
interface Part {
  picture: string;
  caption: string;
  answer: string;
  pick: number;
}
interface Step {
  id: string;
  kind: Kind;
  title: string;
  text: string;
  scene: AdventureScene;
  music: AdventureMusic;
  mediaId: string | null;
  audioId: string | null;
  figureMediaId?: string | null;
  speaker?: string;
  button?: string;
  parts?: Part[];
  answers?: string[];
  hints?: string[];
  digit?: number | null;
  pairs?: { slot: string; item: string }[];
  clues?: string[];
  url?: string;
  kicker?: string;
  value?: string;
  code?: string;
  footer?: string;
  validUntil?: string | null;
  giftMediaId?: string | null;
  redeemable?: boolean;
}

const KINDS: Record<Kind, string> = { story: '📖 Berättelse (introduktion/mellansekvens)', rebus: '🧩 Rebus eller gåta', puzzle: '🚪 Logikpussel', video: '🎬 YouTube-film', chest: '🔒 Skattkista med kodlås', reward: '🎁 Belöning' };
const SCENES: Record<AdventureScene, string> = { workshop: 'Julspisen', night: 'Snögloben', cave: 'Tjuven i buskarna', celebration: 'Tomten med klapp och konfetti', castle: 'Slottet i månsken', corridor: 'Slottskorridoren', cellar: 'Slottskällaren' };
const MUSIC: Record<AdventureMusic, string> = { none: 'Ingen musik', magic: 'Magisk: Sockerféns dans', sneaky: 'Smygande: Sneaky Snitch', triumph: 'Jublande: Deck the Halls', circus: 'Cirkus: Circus Tent (låg volym)', castle: 'Slottet: spökmenuett med vind och läten' };

const newId = () => Array.from(crypto.getRandomValues(new Uint8Array(6)), (b) => b.toString(16).padStart(2, '0')).join('');

function newStep(kind: Kind): Step {
  const base = { id: newId(), kind, title: '', text: '', mediaId: null, audioId: null };
  if (kind === 'story') return { ...base, scene: 'workshop', music: 'magic', speaker: '', button: '' };
  if (kind === 'rebus') return { ...base, scene: 'night', music: 'magic', parts: [], answers: [''], hints: [] };
  if (kind === 'puzzle') return { ...base, scene: 'corridor', music: 'castle', pairs: [{ slot: '', item: '' }, { slot: '', item: '' }], clues: [], hints: [], digit: null };
  if (kind === 'video') return { ...base, scene: 'corridor', music: 'castle', url: '', button: '' };
  if (kind === 'chest') return { ...base, scene: 'cellar', music: 'castle', button: '', hints: [] };
  return { ...base, scene: 'celebration', music: 'triumph', kicker: '', value: '', code: '', footer: '', validUntil: null, giftMediaId: null };
}

/** Grundmallen: introduktion → rebus → mellansekvens → rebus → belöning. */
export const emptyAdventure = (): Block['data'] => ({
  title: '',
  steps: (['story', 'rebus', 'story', 'rebus', 'reward'] as Kind[]).map(newStep),
});

export function AdventureForm({ data, onChange }: { data: Block['data']; onChange: (d: Block['data']) => void }) {
  const steps: Step[] = data.steps ?? [];
  const setSteps = (next: Step[]) => onChange({ ...data, steps: next });
  const move = (i: number, dir: -1 | 1) => {
    const j = i + dir;
    if (j < 0 || j >= steps.length) return;
    const next = [...steps];
    [next[i], next[j]] = [next[j], next[i]];
    setSteps(next);
  };
  return (
    <div>
      <Text label="Äventyrets namn" value={data.title} onChange={(v) => onChange({ ...data, title: v })} />
      <label className="field">
        <span>Tema</span>
        <select value={data.theme ?? 'standard'} onChange={(e) => onChange({ ...data, theme: e.target.value })}>
          <option value="standard">Julmagi</option>
          <option value="greveholm">Spökslottet Greveholm</option>
        </select>
      </label>
      <p className="muted small">Tre steg med siffra före kistan bildar koden, i den ordning de ligger.</p>
      <p className="muted small">Stegen visas ett i taget. Nästa steg, facit och belöning lämnar aldrig servern förrän steget före är klart.</p>
      {steps.map((s, i) => (
        <fieldset key={s.id} className="adv-step">
          <legend>
            Steg {i + 1}: {KINDS[s.kind]}
          </legend>
          <div className="row">
            <button type="button" className="icon-btn" disabled={i === 0} onClick={() => move(i, -1)} aria-label={`Flytta upp steg ${i + 1}`}>
              ↑
            </button>
            <button type="button" className="icon-btn" disabled={i === steps.length - 1} onClick={() => move(i, 1)} aria-label={`Flytta ned steg ${i + 1}`}>
              ↓
            </button>
            <button type="button" className="icon-btn danger" disabled={steps.length === 1} onClick={() => confirm('Ta bort steget?') && setSteps(steps.filter((_, j) => j !== i))} aria-label={`Ta bort steg ${i + 1}`}>
              ✕
            </button>
          </div>
          <StepForm step={s} onChange={(next) => setSteps(steps.map((x, j) => (j === i ? next : x)))} />
        </fieldset>
      ))}
      <div className="add-blocks">
        <span className="muted">Lägg till steg:</span>
        {(Object.keys(KINDS) as Kind[]).map((k) => (
          <button key={k} type="button" className="btn btn--small btn--ghost" disabled={steps.length >= 20} onClick={() => setSteps([...steps, newStep(k)])}>
            {KINDS[k]}
          </button>
        ))}
      </div>
    </div>
  );
}

function StepForm({ step, onChange }: { step: Step; onChange: (s: Step) => void }) {
  const set = (patch: Partial<Step>) => onChange({ ...step, ...patch });
  return (
    <div className="form-grid">
      <Text label="Rubrik" value={step.title} onChange={(v) => set({ title: v })} />
      {step.kind === 'story' && (
        <>
          <Text label="Vem talar? (valfritt)" value={step.speaker ?? ''} onChange={(v) => set({ speaker: v })} placeholder="Tomten" />
          <Text label="Knappens text" value={step.button ?? ''} onChange={(v) => set({ button: v })} placeholder="Fortsätt" />
        </>
      )}
      {step.kind === 'reward' && (
        <>
          <Text label="Överrad" value={step.kicker ?? ''} onChange={(v) => set({ kicker: v })} placeholder="CHRISTMAS VOUCHER · 001" />
          <Text label="Underrubrik / värde" value={step.value ?? ''} onChange={(v) => set({ value: v })} />
          <Text label="Kod (privat, valfri)" value={step.code ?? ''} onChange={(v) => set({ code: v })} />
          <Text label="Giltigt till" type="date" value={step.validUntil ?? ''} onChange={(v) => set({ validUntil: v || null })} />
          <Text label="Avslutande rad" value={step.footer ?? ''} onChange={(v) => set({ footer: v })} />
          <MediaField label="Bild på presentkortet (valfri)" value={step.giftMediaId ?? null} onChange={(v) => set({ giftMediaId: v })} defaultCategory="presentkort" />
          <Redeemable value={step.redeemable} onChange={(v) => set({ redeemable: v })} />
        </>
      )}
      <div className="span-all">
        <Text label="Text (tom rad = nytt stycke)" value={step.text} onChange={(v) => set({ text: v })} multiline />
      </div>
      {step.kind === 'video' && <Text label="YouTube-länk" value={step.url ?? ''} onChange={(v) => set({ url: v })} />}
      {(step.kind === 'video' || step.kind === 'chest') && <Text label="Knappens text" value={step.button ?? ''} onChange={(v) => set({ button: v })} />}
      {step.kind === 'rebus' && <RebusFields step={step} set={set} />}
      {step.kind === 'puzzle' && <PuzzleFields step={step} set={set} />}
      {step.kind === 'chest' && (
        <div className="span-all">
          <Lines label="Ledtrådar som kan begäras (en per rad, i ordning)" value={step.hints ?? []} onChange={(hints) => set({ hints })} />
        </div>
      )}
      {(step.kind === 'rebus' || step.kind === 'puzzle') && (
        <label className="field">
          <span>Siffra till kistan</span>
          <select value={step.digit ?? ''} onChange={(e) => set({ digit: e.target.value === '' ? null : Number(e.target.value) })}>
            <option value="">Ingen</option>
            {Array.from({ length: 10 }, (_, n) => (
              <option key={n}>{n}</option>
            ))}
          </select>
        </label>
      )}
      <label className="field">
        <span>Bakgrund</span>
        <select value={step.scene} onChange={(e) => set({ scene: e.target.value as AdventureScene })}>
          {Object.entries(SCENES).map(([k, v]) => (
            <option key={k} value={k}>
              {v}
            </option>
          ))}
        </select>
      </label>
      <label className="field">
        <span>Musik</span>
        <select value={step.music} onChange={(e) => set({ music: e.target.value as AdventureMusic })}>
          {Object.entries(MUSIC).map(([k, v]) => (
            <option key={k} value={k}>
              {v}
            </option>
          ))}
        </select>
      </label>
      <MediaField label="Egen bakgrundsbild (valfri)" value={step.mediaId} onChange={(v) => set({ mediaId: v })} defaultCategory="innehåll" />
      <MediaField label="Egen figur ovanför rutan (valfri)" value={step.figureMediaId ?? null} onChange={(v) => set({ figureMediaId: v })} defaultCategory="innehåll" />
      <MediaField label="Egen musik (valfri)" kind="audio" value={step.audioId} onChange={(v) => set({ audioId: v })} defaultCategory="ljud" />
    </div>
  );
}

function RebusFields({ step, set }: { step: Step; set: (p: Partial<Step>) => void }) {
  const parts = step.parts ?? [];
  const setPart = (i: number, p: Partial<Part>) => set({ parts: parts.map((x, j) => (j === i ? { ...x, ...p } : x)) });
  const letters = parts.map((p) => [...p.answer].filter((c) => /[\p{L}\p{N}]/u.test(c))[p.pick - 1]?.toLocaleUpperCase('sv-SE') ?? '?').join(' ');
  return (
    <div className="span-all">
      <strong>Bildledtrådar</strong>
      <p className="muted small">Varje bild har ett eget svar som ger en bokstav till lösningen. Bokstäverna får ligga i blandad ordning.</p>
      {parts.map((p, i) => (
        <div key={i} className="adv-part">
          <Text label="Bild (emoji)" value={p.picture} onChange={(v) => setPart(i, { picture: v })} />
          <Text label="Ledtråd" value={p.caption} onChange={(v) => setPart(i, { caption: v })} />
          <Text label="Svar" value={p.answer} onChange={(v) => setPart(i, { answer: v })} />
          <Text label="Bokstav nr" type="number" value={String(p.pick)} onChange={(v) => setPart(i, { pick: Math.max(1, Number(v) || 1) })} />
          <button type="button" className="icon-btn danger" onClick={() => set({ parts: parts.filter((_, j) => j !== i) })} aria-label={`Ta bort bildledtråd ${i + 1}`}>
            ✕
          </button>
        </div>
      ))}
      {parts.length > 0 && <p className="info small">Bokstäverna blir: {letters}</p>}
      <button type="button" className="btn btn--small" disabled={parts.length >= 20} onClick={() => set({ parts: [...parts, { picture: '', caption: '', answer: '', pick: 1 }] })}>
        + Bildledtråd
      </button>
      <Lines label="Godkända lösningar (en per rad, visas aldrig i förväg)" value={step.answers ?? []} onChange={(answers) => set({ answers })} />
      <Lines label="Ledtrådar som kan begäras (en per rad, i ordning)" value={step.hints ?? []} onChange={(hints) => set({ hints })} />
    </div>
  );
}

function PuzzleFields({ step, set }: { step: Step; set: (p: Partial<Step>) => void }) {
  const pairs = step.pairs ?? [];
  const setPair = (i: number, p: Partial<{ slot: string; item: string }>) => set({ pairs: pairs.map((x, j) => (j === i ? { ...x, ...p } : x)) });
  return (
    <div className="span-all">
      <strong>Platser och rätt placering</strong>
      <p className="muted small">Mottagaren ser platserna i ordning och sakerna i bokstavsordning. Placeringen skickas först när pusslet är löst.</p>
      {pairs.map((p, i) => (
        <div key={i} className="adv-part">
          <Text label={`Plats ${i + 1}`} value={p.slot} onChange={(v) => setPair(i, { slot: v })} />
          <Text label="Hör hemma här" value={p.item} onChange={(v) => setPair(i, { item: v })} />
          <button type="button" className="icon-btn danger" disabled={pairs.length <= 2} onClick={() => set({ pairs: pairs.filter((_, j) => j !== i) })} aria-label={`Ta bort plats ${i + 1}`}>
            ✕
          </button>
        </div>
      ))}
      <button type="button" className="btn btn--small" disabled={pairs.length >= 8} onClick={() => set({ pairs: [...pairs, { slot: '', item: '' }] })}>
        + Plats
      </button>
      <Lines label="Ledtrådar som visas direkt (en per rad)" value={step.clues ?? []} onChange={(clues) => set({ clues })} />
      <Lines label="Extra ledtrådar som kan begäras (en per rad, i ordning)" value={step.hints ?? []} onChange={(hints) => set({ hints })} />
    </div>
  );
}

function Lines({ label, value, onChange }: { label: string; value: string[]; onChange: (v: string[]) => void }) {
  return <Text label={label} multiline value={value.join('\n')} onChange={(v) => onChange(v.split('\n'))} />;
}

/** Tomma rader får finnas medan man skriver men sparas inte. */
export const cleanAdventure = (data: Block['data']): Block['data'] => ({
  ...data,
  steps: (data.steps as Step[]).map((s) =>
    ({
      ...s,
      ...(s.answers && { answers: s.answers.filter((x) => x.trim()) }),
      ...(s.hints && { hints: s.hints.filter((x) => x.trim()) }),
      ...(s.clues && { clues: s.clues.filter((x) => x.trim()) }),
    }),
  ),
});
