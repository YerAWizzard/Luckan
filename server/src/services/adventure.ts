import { z } from 'zod';

/**
 * Flerstegslucka ("äventyr"): en följd av steg av typen story (introduktion/mellansekvens), rebus och belöning.
 * Servern håller reda på hur långt varje mottagare kommit. Ett steg skickas aldrig till klienten
 * innan stegen före är klara, så facit och belöning kan inte läsas i förväg.
 */
export const SCENES = ['workshop', 'night', 'cave', 'celebration'] as const;
export const MUSIC = ['none', 'magic', 'sneaky', 'triumph', 'circus'] as const;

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
    hints: z.array(z.string().trim().min(1).max(300)).max(10).default([]),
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
  }),
]);

export const adventureSchema = z.object({
  title: str(200),
  steps: z
    .array(stepSchema)
    .min(1)
    .max(20)
    .refine((s) => new Set(s.map((x) => x.id)).size === s.length, 'Två steg har samma id'),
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
  z.object({ type: z.literal('answer'), stepId: z.string().max(40), answer: z.string().max(200) }),
]);
export type AdventureAction = z.output<typeof actionSchema>;

/** Blanksteg, skiljetecken och versaler spelar ingen roll. */
const same = (a: string, b: string) => {
  const n = (v: string) => lettersOf(v.normalize('NFC').toLocaleLowerCase('sv-SE')).join('');
  return n(a) !== '' && n(a) === n(b);
};

function currentIndex(data: AdventureData, progress: Progress) {
  const i = data.steps.findIndex((s) => !progress.done.includes(s.id));
  return i < 0 ? data.steps.length - 1 : i;
}

export function rewardReached(data: AdventureData, progress: Progress) {
  return data.steps.slice(0, currentIndex(data, progress) + 1).some((s) => s.kind === 'reward');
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
    if (step.kind !== 'rebus' && index < data.steps.length - 1) complete();
    return { progress: p, correct: null };
  }
  if (step.kind !== 'rebus') return { progress: p, correct: null };
  if (action.type === 'hint') {
    p.hints[step.id] = Math.min(step.hints.length, (p.hints[step.id] ?? 0) + 1);
    return { progress: p, correct: null };
  }
  if (action.type === 'part') {
    const part = step.parts[action.index];
    if (!part) return { progress: p, correct: null };
    const correct = same(action.answer, part.answer);
    const solved = p.parts[step.id] ?? [];
    if (correct && !solved.includes(action.index)) p.parts[step.id] = [...solved, action.index];
    return { progress: p, correct };
  }
  const correct = step.answers.some((a) => same(a, action.answer));
  if (correct) complete();
  return { progress: p, correct };
}

function stepView(step: Step, progress: Progress, redeemed: boolean) {
  const done = progress.done.includes(step.id);
  if (step.kind === 'reward') return { ...step, done, redeemed };
  if (step.kind === 'story') return { ...step, done };
  const { answers, hints, parts, ...rest } = step;
  const solved = progress.parts[step.id] ?? [];
  return {
    ...rest,
    done,
    solution: done ? answers[0] : null,
    hintCount: hints.length,
    hints: hints.slice(0, progress.hints[step.id] ?? 0),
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
