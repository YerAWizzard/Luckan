import type { AdventureMusic, AdventureScene, AdventureSymbol, Block, RebusGlyph } from '../../types';
import { MediaField } from '../common';
import { Redeemable, Text } from './fields';

type Kind = 'story' | 'rebus' | 'puzzle' | 'logic' | 'video' | 'chest' | 'quiz' | 'score' | 'gift' | 'reward';
interface Category {
  name: string;
  items: string[];
}
interface Lock {
  labels: string[];
  options: string[];
  answer: string[];
}
interface Question {
  id: string;
  question: string;
  options: string[];
  correct: number;
  albert: string;
  right: string;
  wrong: string;
}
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
  banner?: string;
  speaker?: string;
  button?: string;
  parts?: Part[];
  answers?: string[];
  hints?: string[];
  digit?: number | null;
  symbol?: AdventureSymbol | null;
  glyphs?: RebusGlyph[];
  categories?: Category[];
  solution?: string[][];
  lock?: Lock | null;
  pairs?: { slot: string; item: string }[];
  clues?: string[];
  url?: string;
  /** Filmklippets observationsfråga. */
  question?: string;
  options?: string[];
  correct?: number | null;
  kicker?: string;
  value?: string;
  code?: string;
  footer?: string;
  validUntil?: string | null;
  giftMediaId?: string | null;
  redeemable?: boolean;
  questions?: Question[];
  pass?: number;
  passText?: string;
  failText?: string;
  retryButton?: string;
}

const KINDS: Record<Kind, string> = { story: '📖 Berättelse (introduktion/mellansekvens)', rebus: '🧩 Rebus eller gåta', puzzle: '🚪 Logikpussel', logic: '🔲 Logikrutnät (markera ✓ och ✗)', video: '🎬 Film (YouTube eller Dailymotion)', chest: '🔒 Skattkista med kodlås', quiz: '❓ Quizrunda', score: '🏆 Quizresultat', gift: '📦 Julklapp att öppna', reward: '🎁 Belöning' };
const SCENES: Record<AdventureScene, string> = { workshop: 'Julspisen', night: 'Snögloben', cave: 'Tjuven i buskarna', celebration: 'Tomten med klapp och konfetti', castle: 'Slottet i månsken', corridor: 'Slottskorridoren', cellar: 'Slottskällaren', haga: 'Albert & Herberts gård i Haga', studio: 'Frågesportstudion på skrotgården', palace: 'Slottet i snö (kunglig)', moonlight: 'Vintermånsken med släde (kunglig)', santashop: 'Tomtens verkstad (kunglig)', ballroom: 'Julpyntad pelarhall (kunglig)', salon: 'Julpyntad salong (kunglig)', treasury: 'Skattkammaren (kunglig)', bedchamber: 'Kungliga sängkammaren (kunglig)' };
const MUSIC: Record<AdventureMusic, string> = { none: 'Ingen musik', magic: 'Magisk: Sockerféns dans', sneaky: 'Smygande: Sneaky Snitch', triumph: 'Jublande: Deck the Halls', circus: 'Cirkus: Circus Tent (låg volym)', castle: 'Slottet: spökmenuett med vind och läten', accordion: 'Bjällerklang (Jingle Bells, instrumental)', tension: 'Frågesport: O Tannenbaum (blåsorkester)', waltz: 'Slottet: Blomstervalsen (U.S. Army Band)', oratorio: 'Pampig: Jauchzet, frohlocket! (mässingsensemble)' };
const ICONS = ['angel', 'crown', 'tiara', 'star', 'bell', 'snowflake', 'tree', 'key', 'candle', 'heart'];

const newId = () => Array.from(crypto.getRandomValues(new Uint8Array(6)), (b) => b.toString(16).padStart(2, '0')).join('');

const newQuestion = (): Question => ({ id: newId(), question: '', options: ['', '', '', ''], correct: 0, albert: '', right: '', wrong: '' });

function newStep(kind: Kind): Step {
  const base = { id: newId(), kind, title: '', text: '', mediaId: null, audioId: null };
  if (kind === 'story') return { ...base, scene: 'workshop', music: 'magic', speaker: '', button: '' };
  if (kind === 'rebus') return { ...base, scene: 'night', music: 'magic', parts: [], answers: [''], hints: [] };
  if (kind === 'puzzle') return { ...base, scene: 'corridor', music: 'castle', pairs: [{ slot: '', item: '' }, { slot: '', item: '' }], clues: [], hints: [], digit: null };
  if (kind === 'logic')
    return {
      ...base,
      scene: 'salon',
      music: 'waltz',
      categories: [
        { name: 'Person', items: ['', '', ''] },
        { name: 'Sak', items: ['', '', ''] },
      ],
      solution: [[''], [''], ['']],
      clues: [],
      hints: [],
      digit: null,
      symbol: null,
    };
  if (kind === 'video') return { ...base, scene: 'corridor', music: 'castle', url: '', button: '' };
  if (kind === 'chest') return { ...base, scene: 'cellar', music: 'castle', button: '', hints: [] };
  if (kind === 'quiz') return { ...base, scene: 'studio', music: 'tension', button: '', questions: [newQuestion()] };
  if (kind === 'score') return { ...base, scene: 'studio', music: 'accordion', pass: 1, passText: '', failText: '', button: '', retryButton: '' };
  if (kind === 'gift') return { ...base, scene: 'haga', music: 'accordion', button: '' };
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
          <option value="albert">Albert &amp; Herberts jul</option>
          <option value="royal">En kunglig jul (sammet och guld)</option>
        </select>
      </label>
      {steps.some((s) => s.kind === 'quiz') && <LifelineFields value={data.lifelines} onChange={(lifelines) => onChange({ ...data, lifelines })} />}
      {steps.some((s) => s.kind === 'quiz') && <CommentFields value={data.comments} onChange={(comments) => onChange({ ...data, comments })} />}
      <p className="muted small">Tre steg med siffra före kistan bildar koden, i den ordning de ligger. En kista med symbollås har i stället ett eget facit, och stegen före kan ge symboler.</p>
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
      {step.kind === 'video' && <Text label="Länk till YouTube eller Dailymotion" value={step.url ?? ''} onChange={(v) => set({ url: v })} />}
      {step.kind === 'video' && (
        <>
          <Text label="Observationsfråga om klippet (valfri, måste besvaras rätt för att gå vidare)" value={step.question ?? ''} onChange={(v) => set({ question: v })} />
          {!!step.question && (
            <Text
              label="Svar, ett per rad (2–4). Skriv * först på det rätta"
              multiline
              value={(step.options ?? []).map((o, i) => (i === step.correct ? `*${o}` : o)).join('\n')}
              onChange={(v) => {
                const lines = v.split('\n').slice(0, 4);
                const star = lines.findIndex((l) => l.trim().startsWith('*'));
                set({ options: lines.map((l) => l.replace(/^\s*\*\s*/, '')), correct: star < 0 ? null : star });
              }}
            />
          )}
        </>
      )}
      {(step.kind === 'video' || step.kind === 'chest' || step.kind === 'quiz' || step.kind === 'score' || step.kind === 'gift') && <Text label={step.kind === 'gift' ? 'Uppmaning under paketet' : step.kind === 'quiz' ? 'Knappen efter sista frågan' : 'Knappens text'} value={step.button ?? ''} onChange={(v) => set({ button: v })} />}
      {step.kind === 'rebus' && <RebusFields step={step} set={set} />}
      {step.kind === 'quiz' && <QuizFields step={step} set={set} />}
      {step.kind === 'score' && <ScoreFields step={step} set={set} />}
      {step.kind === 'puzzle' && <PuzzleFields step={step} set={set} />}
      {step.kind === 'logic' && <LogicFields step={step} set={set} />}
      {step.kind === 'chest' && (
        <div className="span-all">
          <LockFields value={step.lock ?? null} onChange={(lock) => set({ lock })} />
          <Lines label="Ledtrådar som kan begäras (en per rad, i ordning)" value={step.hints ?? []} onChange={(hints) => set({ hints })} />
        </div>
      )}
      {(step.kind === 'rebus' || step.kind === 'puzzle' || step.kind === 'logic') && <SymbolField value={step.symbol ?? null} onChange={(symbol) => set({ symbol })} />}
      {(step.kind === 'rebus' || step.kind === 'puzzle' || step.kind === 'logic') && (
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
      <Text label="Animation i bildram överst (valfri, namn i /julmotiv, t.ex. slade). Visas över scenens bild" value={step.banner ?? ''} onChange={(v) => set({ banner: v.trim().toLowerCase() })} />
      <MediaField label="Egen musik (valfri)" kind="audio" value={step.audioId} onChange={(v) => set({ audioId: v })} defaultCategory="ljud" />
    </div>
  );
}

/**
 * Rader som "bild | anvisning | beskrivning", t.ex. "🛏️ | −S" eller "/kunglig/rebus-ara.svg | | röd ara".
 * Bilden är en emoji eller en sökväg till en bild i public. Text utan bild skrivs med ett T: först, t.ex. "T:+".
 */
const glyphsToText = (g: RebusGlyph[]) =>
  g.map((x) => [x.pic || (x.text ? `T:${x.text}` : ''), x.mark, x.alt ?? ''].join(' | ').replace(/(\s*\|\s*)+$/, '')).join('\n');
const textToGlyphs = (v: string): RebusGlyph[] =>
  v.split('\n').map((line) => {
    const [main = '', mark = '', alt = ''] = line.split('|').map((x) => x.trim());
    return main.startsWith('T:') ? { pic: '', text: main.slice(2).trim(), mark, alt } : { pic: main, text: '', mark, alt };
  });

function SymbolField({ value, onChange }: { value: AdventureSymbol | null; onChange: (v: AdventureSymbol | null) => void }) {
  return (
    <>
      <label className="field">
        <span>Symbol till symbollåset</span>
        <input list="adv-symbols" value={value?.icon ?? ''} placeholder="Ingen (t.ex. crown eller 🎄)" onChange={(e) => onChange(e.target.value.trim() ? { icon: e.target.value.trim(), name: value?.name ?? '' } : null)} />
        <datalist id="adv-symbols">
          {ICONS.map((i) => (
            <option key={i} value={i} />
          ))}
        </datalist>
      </label>
      {value && <Text label="Symbolens namn (visas när den hittas)" value={value.name} onChange={(name) => onChange({ ...value, name })} placeholder="Kronan · Margaret" />}
    </>
  );
}

function LockFields({ value, onChange }: { value: Lock | null; onChange: (v: Lock | null) => void }) {
  const csv = (v: string) => v.split(',').map((x) => x.trim());
  return (
    <fieldset className="adv-step">
      <legend>Symbollås (valfritt, ersätter sifferlåset)</legend>
      <label className="check">
        <input type="checkbox" checked={!!value} onChange={(e) => onChange(e.target.checked ? { labels: ['', '', ''], options: ['angel', 'crown', 'tiara', 'star', 'bell', 'snowflake'], answer: ['', '', ''] } : null)} />
        <span>Kistan har symbollås</span>
      </label>
      {value && (
        <div className="form-grid">
          <Text label="Hjulens etiketter (kommaseparerade, i ordning)" value={value.labels.join(', ')} onChange={(v) => onChange({ ...value, labels: csv(v) })} />
          <Text label={`Symboler på hjulen (kommaseparerade). Ikoner: ${ICONS.join(', ')} eller emoji`} value={value.options.join(', ')} onChange={(v) => onChange({ ...value, options: csv(v) })} />
          <Text label="Rätt symbol per hjul (kommaseparerade, visas aldrig för mottagaren)" value={value.answer.join(', ')} onChange={(v) => onChange({ ...value, answer: csv(v) })} />
        </div>
      )}
    </fieldset>
  );
}

function LogicFields({ step, set }: { step: Step; set: (p: Partial<Step>) => void }) {
  const categories = step.categories ?? [];
  const solution = step.solution ?? [];
  const csv = (v: string) => v.split(',').map((x) => x.trim());
  const setCategory = (i: number, c: Partial<Category>) => set({ categories: categories.map((x, j) => (j === i ? { ...x, ...c } : x)) });
  return (
    <div className="span-all">
      <strong>Kategorier</strong>
      <p className="muted small">2–4 kategorier med lika många saker (2–6). Första kategorin blir raderna. Mottagaren markerar ✓ och ✗ i rutnät och väljer sin lösning; facit skickas först när pusslet är löst.</p>
      {categories.map((c, i) => (
        <div key={i} className="adv-part">
          <Text label={`Kategori ${i + 1}`} value={c.name} onChange={(name) => setCategory(i, { name })} />
          <Text label="Saker (kommaseparerade)" value={c.items.join(', ')} onChange={(v) => setCategory(i, { items: csv(v) })} />
          <button type="button" className="icon-btn danger" disabled={categories.length <= 2} onClick={() => set({ categories: categories.filter((_, j) => j !== i), solution: solution.map((r) => r.filter((_, k) => k !== i - 1)) })} aria-label={`Ta bort kategori ${i + 1}`}>
            ✕
          </button>
        </div>
      ))}
      <button type="button" className="btn btn--small" disabled={categories.length >= 4} onClick={() => set({ categories: [...categories, { name: '', items: categories[0]?.items.map(() => '') ?? [] }], solution: solution.map((r) => [...r, '']) })}>
        + Kategori
      </button>
      <strong>Facit</strong>
      {(categories[0]?.items ?? []).map((item, x) => (
        <div key={x} className="adv-part">
          <span className="field">
            <span>{item || `Rad ${x + 1}`}</span>
          </span>
          {categories.slice(1).map((c, k) => (
            <label key={k} className="field">
              <span>{c.name || `Kategori ${k + 2}`}</span>
              <select
                value={solution[x]?.[k] ?? ''}
                onChange={(e) => {
                  const rows = (categories[0]?.items ?? []).map((_, r) => categories.slice(1).map((__, kk) => solution[r]?.[kk] ?? ''));
                  rows[x][k] = e.target.value;
                  set({ solution: rows });
                }}
              >
                <option value="">Välj</option>
                {c.items.map((it) => (
                  <option key={it}>{it}</option>
                ))}
              </select>
            </label>
          ))}
        </div>
      ))}
      <Lines label="Ledtrådar som visas direkt (en per rad)" value={step.clues ?? []} onChange={(clues) => set({ clues })} />
      <Lines label="Extra ledtrådar som kan begäras (en per rad, i ordning)" value={step.hints ?? []} onChange={(hints) => set({ hints })} />
    </div>
  );
}

function RebusFields({ step, set }: { step: Step; set: (p: Partial<Step>) => void }) {
  const parts = step.parts ?? [];
  const setPart = (i: number, p: Partial<Part>) => set({ parts: parts.map((x, j) => (j === i ? { ...x, ...p } : x)) });
  const letters = parts.map((p) => [...p.answer].filter((c) => /[\p{L}\p{N}]/u.test(c))[p.pick - 1]?.toLocaleUpperCase('sv-SE') ?? '?').join(' ');
  return (
    <div className="span-all">
      <Text
        label="Bildrebus på en rad (valfri). En del per rad: bild | anvisning, t.ex. 🛏️ | −S. Text i stället för bild: T:+"
        multiline
        value={glyphsToText(step.glyphs ?? [])}
        onChange={(v) => set({ glyphs: textToGlyphs(v) })}
      />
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

function QuizFields({ step, set }: { step: Step; set: (p: Partial<Step>) => void }) {
  const questions = step.questions ?? [];
  const setQ = (i: number, p: Partial<Question>) => set({ questions: questions.map((x, j) => (j === i ? { ...x, ...p } : x)) });
  const swap = (i: number) => set({ questions: questions.map((x, j) => (j === i - 1 ? questions[i] : j === i ? questions[i - 1] : x)) });
  return (
    <div className="span-all">
      <strong>Frågor</strong>
      <p className="muted small">
        Fyra alternativ per fråga. Facit, Alberts ledtråd och kommentarerna skickas först när de behövs. Ring en vän (Sprak) bygger sitt samtal kring rätt alternativ
        automatiskt.
      </p>
      {questions.map((q, i) => (
        <fieldset key={q.id} className="adv-step">
          <legend>Fråga {i + 1}</legend>
          <div className="form-grid">
            <div className="span-all">
              <Text label="Fråga" value={q.question} onChange={(v) => setQ(i, { question: v })} />
            </div>
            {q.options.map((o, k) => (
              <Text key={k} label={`Alternativ ${'ABCD'[k]}`} value={o} onChange={(v) => setQ(i, { options: q.options.map((x, j) => (j === k ? v : x)) })} />
            ))}
            <label className="field">
              <span>Rätt svar</span>
              <select value={q.correct} onChange={(e) => setQ(i, { correct: Number(e.target.value) })}>
                {['A', 'B', 'C', 'D'].map((l, k) => (
                  <option key={l} value={k}>
                    {l}
                  </option>
                ))}
              </select>
            </label>
            <div className="span-all">
              <Text label="Alberts ledtråd (hjälper utan att säga svaret)" value={q.albert} onChange={(v) => setQ(i, { albert: v })} multiline />
            </div>
            <Text label="Kommentar vid rätt svar (valfri)" value={q.right} onChange={(v) => setQ(i, { right: v })} />
            <Text label="Kommentar vid fel svar (valfri)" value={q.wrong} onChange={(v) => setQ(i, { wrong: v })} />
          </div>
          <div className="row">
            <button type="button" className="icon-btn" disabled={i === 0} onClick={() => swap(i)} aria-label={`Flytta upp fråga ${i + 1}`}>
              ↑
            </button>
            <button type="button" className="icon-btn danger" disabled={questions.length === 1} onClick={() => confirm('Ta bort frågan?') && set({ questions: questions.filter((_, j) => j !== i) })} aria-label={`Ta bort fråga ${i + 1}`}>
              ✕
            </button>
          </div>
        </fieldset>
      ))}
      <button type="button" className="btn btn--small" disabled={questions.length >= 15} onClick={() => set({ questions: [...questions, newQuestion()] })}>
        + Fråga
      </button>
    </div>
  );
}

function ScoreFields({ step, set }: { step: Step; set: (p: Partial<Step>) => void }) {
  return (
    <>
      <Text label="Minst antal rätt (alla rundor)" type="number" value={String(step.pass ?? 1)} onChange={(v) => set({ pass: Math.max(1, Number(v) || 1) })} />
      <Text label="Knappen för nytt försök" value={step.retryButton ?? ''} onChange={(v) => set({ retryButton: v })} placeholder="Försök igen" />
      <div className="span-all">
        <Text label="Text vid godkänt (visas bara då)" value={step.passText ?? ''} onChange={(v) => set({ passText: v })} multiline />
      </div>
      <div className="span-all">
        <Text label="Text vid för få rätt" value={step.failText ?? ''} onChange={(v) => set({ failText: v })} multiline />
      </div>
    </>
  );
}

interface LifelineConfig {
  fifty: number;
  phone: number;
  albert: number;
}

function LifelineFields({ value, onChange }: { value?: LifelineConfig; onChange: (v: LifelineConfig) => void }) {
  const v = value ?? { fifty: 2, phone: 1, albert: 2 };
  const num = (s: string) => Math.min(5, Math.max(0, Number(s) || 0));
  return (
    <fieldset className="adv-step">
      <legend>Livlinor i quizet (sammanlagt i alla rundor)</legend>
      <div className="form-grid">
        <Text label="50/50" type="number" value={String(v.fifty)} onChange={(s) => onChange({ ...v, fifty: num(s) })} />
        <Text label="Ring en vän (Sprak)" type="number" value={String(v.phone)} onChange={(s) => onChange({ ...v, phone: num(s) })} />
        <Text label="Fråga Albert" type="number" value={String(v.albert)} onChange={(s) => onChange({ ...v, albert: num(s) })} />
      </div>
      <p className="muted small">Livlinorna fylls på när mottagaren gör ett nytt försök efter för få rätt.</p>
    </fieldset>
  );
}

type QuizComments = { suspense?: string[]; right?: string[]; wrong?: string[] };

/** Luckans egna kommentarer. De blandas med temats och de globala standardkommentarerna. */
function CommentFields({ value, onChange }: { value?: QuizComments; onChange: (v: QuizComments) => void }) {
  const v = value ?? {};
  return (
    <fieldset className="adv-step">
      <legend>Egna kommentarer i quizet (valfritt)</legend>
      <Lines label="När svaret är låst, en per rad" value={v.suspense ?? []} onChange={(suspense) => onChange({ ...v, suspense })} />
      <Lines label="Efter rätt svar, en per rad" value={v.right ?? []} onChange={(right) => onChange({ ...v, right })} />
      <Lines label="Efter fel svar, en per rad" value={v.wrong ?? []} onChange={(wrong) => onChange({ ...v, wrong })} />
      <p className="muted small">Kommentarerna slumpas tillsammans med temats och de globala, och samma kommentar visas aldrig två gånger i rad. En kommentar skriven på själva frågan går före.</p>
    </fieldset>
  );
}

function Lines({ label, value, onChange }: { label: string; value: string[]; onChange: (v: string[]) => void }) {
  return <Text label={label} multiline value={value.join('\n')} onChange={(v) => onChange(v.split('\n'))} />;
}

/** Svaren till en observationsfråga utan tomma rader; det rätta svarets plats följer med. */
function optionsOf(options: string[], correct: number | null) {
  const keep = options.map((o, i) => ({ o: o.trim(), i })).filter((x) => x.o);
  const at = keep.findIndex((x) => x.i === correct);
  return { options: keep.map((x) => x.o), correct: at < 0 ? null : at };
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
      ...(s.glyphs && { glyphs: s.glyphs.filter((g) => g.pic || g.text) }),
      ...(s.lock && { lock: { ...s.lock, options: s.lock.options.filter(Boolean) } }),
      ...(s.options && optionsOf(s.options, s.correct ?? null)),
    }),
  ),
  ...(data.comments && {
    comments: Object.fromEntries(Object.entries(data.comments as QuizComments).map(([k, list]) => [k, (list ?? []).filter((x) => x.trim())])),
  }),
});
