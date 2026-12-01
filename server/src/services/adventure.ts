import { z } from 'zod';
import { youtubeId } from '../lib/youtube.js';
import { sameAnswer } from './answers.js';

/**
 * Flerstegslucka ("äventyr"): en följd av steg av typen story (introduktion/mellansekvens), rebus och belöning.
 * Servern håller reda på hur långt varje mottagare kommit. Ett steg skickas aldrig till klienten
 * innan stegen före är klara, så facit och belöning kan inte läsas i förväg.
 */
export const SCENES = ['workshop', 'night', 'cave', 'celebration', 'castle', 'corridor', 'cellar'] as const;
export const MUSIC = ['none', 'magic', 'sneaky', 'triumph', 'circus', 'castle'] as const;
/** Temat byter figurer, ljud och scener men inte reglerna. */
export const THEMES = ['standard', 'greveholm'] as const;
/** Kodlåset på kistan har tre hjul. */
export const CHEST_DIGITS = 3;

const str = (max: number) => z.string().trim().max(max).default('');
const media = z.string().min(1).max(64).nullable().optional().transform((v) => v ?? null);
const base = {
  id: z.string().regex(/^[A-Za-z0-9_-]{1,40}$/),
  title: str(200),
  text: str(4000),
  scene: z.enum(SCENES).default('workshop'),
  music: z.enum(MUSIC).default('magic'),
  /** Egen bakgrundsbild och egen musik ersätter de inbyggda. */
  mediaId: media,
  audioId: media,
  /** Egen figur ovanför rutan i stället för scenens animation. */
  figureMediaId: media,
};

const lettersOf = (answer: string) => [...answer].filter((c) => /[\p{L}\p{N}]/u.test(c));

/** Siffra till kistans kod. Skickas först när utmaningen är löst. */
const digit = z.number().int().min(0).max(9).nullable().optional().transform((v) => v ?? null);
const hints = z.array(z.string().trim().min(1).max(300)).max(10).default([]);

const partSchema = z
  .object({ picture: z.string().trim().min(1, 'bildledtråden saknar bild').max(200), caption: str(300), answer: z.string().trim().min(1, 'bildledtråden saknar svar').max(100), pick: z.number().int().min(1).max(100).default(1) })
  .refine((p) => p.pick <= lettersOf(p.answer).length, 'Bokstavens nummer är större än ordets längd');

const stepSchema = z.discriminatedUnion('kind', [
  z.object({ ...base, kind: z.literal('story'), speaker: str(80), button: str(60) }),
  z.object({
    ...base,
    kind: z.literal('rebus'),
    parts: z.array(partSchema).max(20).default([]),
    answers: z.array(z.string().trim().min(1).max(100)).min(1, 'rebusen behöver minst en godkänd lösning').max(10),
    hints,
    digit,
  }),
  z.object({
    ...base,
    kind: z.literal('puzzle'),
    /** Rätt placering. Mottagaren får platserna i ordning och sakerna blandade. */
    pairs: z
      .array(z.object({ slot: z.string().trim().min(1).max(80), item: z.string().trim().min(1).max(80) }))
      .min(2, 'pusslet behöver minst två platser')
      .max(8)
      .refine((p) => new Set(p.map((x) => x.item)).size === p.length, 'Två saker i pusslet heter likadant'),
    clues: z.array(z.string().trim().min(1).max(300)).max(12).default([]),
    hints,
    digit,
  }),
  z.object({ ...base, kind: z.literal('chest'), button: str(60), hints }),
  z.object({
    ...base,
    kind: z.literal('video'),
    button: str(60),
    url: z.string().trim().max(500).refine((v) => youtubeId(v) !== null, 'Ogiltig YouTube-länk'),
  }),
  z.object({
    ...base,
    kind: z.literal('reward'),
    kicker: str(80),
    value: str(100),
    code: str(200),
    footer: str(200),
    validUntil: z
      .string()
      .regex(/^\d{4}-\d{2}-\d{2}$/)
      .nullable()
      .optional()
      .transform((v) => v ?? null),
    giftMediaId: media,
    /** Om mottagaren får rutan "Markera som använt". Äldre sparade steg saknar fältet och har rutan. */
    redeemable: z.boolean().default(true),
  }),
]);

export const adventureSchema = z.object({
  title: str(200),
  theme: z.enum(THEMES).default('standard'),
  steps: z
    .array(stepSchema)
    .min(1)
    .max(20)
    .refine((s) => new Set(s.map((x) => x.id)).size === s.length, 'Två steg har samma id')
    .refine((s) => s.filter((x) => x.kind === 'chest').length <= 1, 'Det kan bara finnas en kista')
    .refine((s) => {
      const chest = s.findIndex((x) => x.kind === 'chest');
      const places = s.flatMap((x, i) => ((x.kind === 'rebus' || x.kind === 'puzzle') && x.digit !== null ? [i] : []));
      return chest < 0 || (places.length === CHEST_DIGITS && places.every((i) => i < chest));
    }, 'Kistan behöver exakt tre utmaningar med siffra före sig'),
});

export type AdventureData = z.output<typeof adventureSchema>;
type Step = AdventureData['steps'][number];

export const progressSchema = z.object({
  done: z.array(z.string().max(40)).max(40).default([]),
  hints: z.record(z.string().max(40), z.number().int().min(0).max(10)).default({}),
  /** Lösta delrebusar per steg. */
  parts: z.record(z.string().max(40), z.array(z.number().int().min(0).max(19)).max(20)).default({}),
});
export type Progress = z.output<typeof progressSchema>;
export const emptyProgress = (): Progress => ({ done: [], hints: {}, parts: {} });

export const actionSchema = z.discriminatedUnion('type', [
  z.object({ type: z.literal('next'), stepId: z.string().max(40) }),
  z.object({ type: z.literal('hint'), stepId: z.string().max(40) }),
  z.object({ type: z.literal('part'), stepId: z.string().max(40), index: z.number().int().min(0).max(19), answer: z.string().max(200) }),
  z.object({ type: z.literal('arrange'), stepId: z.string().max(40), order: z.array(z.string().max(80)).max(8) }),
  z.object({ type: z.literal('answer'), stepId: z.string().max(40), answer: z.string().max(200) }),
]);
export type AdventureAction = z.output<typeof actionSchema>;

type Challenge = Extract<Step, { kind: 'rebus' | 'puzzle' | 'chest' }>;
const isChallenge = (s: Step): s is Challenge => s.kind === 'rebus' || s.kind === 'puzzle' || s.kind === 'chest';

/** Stegen som ger en siffra, i den ordning de bildar koden. Äldre sparade steg saknar fältet. */
const digitSteps = (data: AdventureData) => data.steps.flatMap((s) => ((s.kind === 'rebus' || s.kind === 'puzzle') && typeof s.digit === 'number' ? [s] : []));

function currentIndex(data: AdventureData, progress: Progress) {
  const i = data.steps.findIndex((s) => !progress.done.includes(s.id));
  return i < 0 ? data.steps.length - 1 : i;
}

export function rewardReached(data: AdventureData, progress: Progress) {
  return data.steps.slice(0, currentIndex(data, progress) + 1).some((s) => s.kind === 'reward');
}

/** Om någon belöning i luckan kan markeras som använd. */
export function rewardRedeemable(data: AdventureData) {
  return data.steps.some((s) => s.kind === 'reward' && s.redeemable !== false);
}

/** Utför en handling på det aktuella steget. correct är null när inget svar prövades. */
export function applyAction(data: AdventureData, progress: Progress, action: AdventureAction): { progress: Progress; correct: boolean | null } {
  const index = currentIndex(data, progress);
  const step = data.steps[index];
  const p = structuredClone(progress);
  // Ett gammalt eller framtida steg ändrar ingenting; klienten får tillbaka rätt läge.
  if (step.id !== action.stepId) return { progress: p, correct: null };
  const complete = () => {
    if (!p.done.includes(step.id)) p.done.push(step.id);
  };
  if (action.type === 'next') {
    if (!isChallenge(step) && index < data.steps.length - 1) complete();
    return { progress: p, correct: null };
  }
  if (!isChallenge(step)) return { progress: p, correct: null };
  if (action.type === 'hint') {
    p.hints[step.id] = Math.min(step.hints.length, (p.hints[step.id] ?? 0) + 1);
    return { progress: p, correct: null };
  }
  if (action.type === 'arrange') {
    if (step.kind !== 'puzzle') return { progress: p, correct: null };
    const correct = action.order.length === step.pairs.length && step.pairs.every((x, i) => x.item === action.order[i]);
    if (correct) complete();
    return { progress: p, correct };
  }
  if (action.type === 'part') {
    if (step.kind !== 'rebus') return { progress: p, correct: null };
    const part = step.parts[action.index];
    if (!part) return { progress: p, correct: null };
    const correct = sameAnswer(action.answer, part.answer);
    const solved = p.parts[step.id] ?? [];
    if (correct && !solved.includes(action.index)) p.parts[step.id] = [...solved, action.index];
    return { progress: p, correct };
  }
  if (step.kind === 'puzzle') return { progress: p, correct: null };
  if (step.kind === 'chest') {
    const correct = action.answer === digitSteps(data).map((s) => s.digit).join('');
    if (correct) complete();
    return { progress: p, correct };
  }
  const correct = step.answers.some((a) => sameAnswer(action.answer, a));
  if (correct) complete();
  return { progress: p, correct };
}

function stepView(step: Step, progress: Progress, redeemed: boolean) {
  const done = progress.done.includes(step.id);
  if (step.kind === 'reward') return { ...step, done, redeemed: redeemed && step.redeemable !== false };
  if (step.kind === 'story') return { ...step, done };
  if (step.kind === 'video') {
    const { url, ...rest } = step;
    return { ...rest, done, videoId: youtubeId(url) };
  }
  const shownHints = { hintCount: step.hints.length, hints: step.hints.slice(0, progress.hints[step.id] ?? 0) };
  if (step.kind === 'chest') return { ...step, ...shownHints, done };
  if (step.kind === 'puzzle') {
    const { pairs, digit, ...rest } = step;
    return {
      ...rest,
      ...shownHints,
      done,
      digit: done ? digit : null,
      slots: pairs.map((x) => x.slot),
      // Bokstavsordning avslöjar ingenting om placeringen.
      items: pairs.map((x) => x.item).sort((a, b) => a.localeCompare(b, 'sv')),
      order: done ? pairs.map((x) => x.item) : null,
    };
  }
  const { answers, parts, digit, ...rest } = step;
  const solved = progress.parts[step.id] ?? [];
  return {
    ...rest,
    done,
    solution: done ? answers[0] : null,
    ...shownHints,
    digit: done ? (digit ?? null) : null,
    parts: parts.map((p, i) => {
      const show = done || solved.includes(i);
      return {
        picture: p.picture,
        caption: p.caption,
        pick: p.pick,
        answer: show ? p.answer : null,
        letter: show ? lettersOf(p.answer)[p.pick - 1].toLocaleUpperCase('sv-SE') : null,
      };
    }),
  };
}

/** Det mottagaren får se: avklarade steg och det aktuella, aldrig de som kommer sedan. */
export function adventureView(data: AdventureData, progress: Progress, redeemed: boolean) {
  const index = currentIndex(data, progress);
  return {
    title: data.title,
    theme: data.theme ?? 'standard',
    /** En plats per siffra i koden; null tills utmaningen är löst. */
    digits: digitSteps(data).map((s) => (progress.done.includes(s.id) ? s.digit : null)),
    total: data.steps.length,
    current: index,
    steps: data.steps.slice(0, index + 1).map((s) => stepView(s, progress, redeemed)),
  };
}

export function adventureMedia(data: AdventureData): { id: string; kind: 'image' | 'audio' }[] {
  return data.steps.flatMap((s) => {
    const out: { id: string; kind: 'image' | 'audio' }[] = [];
    if (s.mediaId) out.push({ id: s.mediaId, kind: 'image' });
    if (s.figureMediaId) out.push({ id: s.figureMediaId, kind: 'image' });
    if (s.audioId) out.push({ id: s.audioId, kind: 'audio' });
    if (s.kind === 'reward' && s.giftMediaId) out.push({ id: s.giftMediaId, kind: 'image' });
    return out;
  });
}
