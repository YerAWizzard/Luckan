import { z } from 'zod';
import { videoSource } from '../lib/youtube.js';
import { sameAnswer } from './answers.js';
import { emptyQuiz, lifelineConfigSchema, quizCommentsSchema, LIFELINES, lifelinesLeft, questionSchema, questionView, quizProgressSchema, secureRandom, useLifeline, type LifelineConfig, type Random } from './quiz.js';

/**
 * Flerstegslucka ("äventyr"): en följd av steg av typen story (introduktion/mellansekvens), rebus och belöning.
 * Servern håller reda på hur långt varje mottagare kommit. Ett steg skickas aldrig till klienten
 * innan stegen före är klara, så facit och belöning kan inte läsas i förväg.
 */
export const SCENES = ['workshop', 'night', 'cave', 'celebration', 'castle', 'corridor', 'cellar', 'haga', 'studio', 'palace', 'moonlight', 'santashop', 'ballroom', 'salon', 'treasury', 'bedchamber'] as const;
export const MUSIC = ['none', 'magic', 'sneaky', 'triumph', 'circus', 'castle', 'accordion', 'tension', 'waltz', 'oratorio'] as const;
/** Temat byter figurer, ljud och scener men inte reglerna. */
export const THEMES = ['standard', 'greveholm', 'albert', 'royal'] as const;
const DEFAULT_LIFELINES: LifelineConfig = { fifty: 2, phone: 1, albert: 2 };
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
  /** Animation (namn i /julmotiv, t.ex. slade) i en bildram med scenens bild överst i steget. Tomt = ingen. */
  banner: z.string().trim().regex(/^[a-z0-9-]{0,40}$/).default(''),
};

const lettersOf = (answer: string) => [...answer].filter((c) => /[\p{L}\p{N}]/u.test(c));

/** Siffra till kistans kod. Skickas först när utmaningen är löst. */
const digit = z.number().int().min(0).max(9).nullable().optional().transform((v) => v ?? null);
const hints = z.array(z.string().trim().min(1).max(300)).max(10).default([]);

/** En symbol (ikonnamn eller emoji) som en utmaning ger till kistans symbollås. Skickas först när utmaningen är löst. */
const symbolKey = z.string().trim().min(1).max(40);
const symbol = z
  .object({ icon: symbolKey, name: str(80) })
  .nullable()
  .optional()
  .transform((v) => v ?? null);
/** Bildrebusens rad: bilder, tecken och små anvisningar som "−S". Bara utseende; facit ligger i answers. */
const glyphs = z
  .array(z.object({ pic: str(60), text: str(20), mark: str(30), alt: str(60) }).refine((g) => g.pic || g.text, 'en rebusdel saknar bild och text'))
  .max(12)
  .default([]);
/** Symbollås: ett hjul per etikett, samma symboler på varje hjul. Facit lämnar aldrig servern. */
const lockSchema = z
  .object({
    labels: z.array(z.string().trim().min(1).max(40)).min(1).max(6),
    options: z.array(symbolKey).min(2).max(12).refine((o) => new Set(o).size === o.length, 'Två symboler i låset är lika'),
    answer: z.array(symbolKey).min(1).max(6),
  })
  .refine((l) => l.answer.length === l.labels.length, 'Låset behöver ett svar per hjul')
  .refine((l) => l.answer.every((a) => l.options.includes(a)), 'Ett svar i låset finns inte bland symbolerna')
  .nullable()
  .optional()
  .transform((v) => v ?? null);

/** Logikrutnät: första kategorin är raderna, solution säger vad varje rad hör ihop med i de andra kategorierna. */
const categorySchema = z.object({
  name: z.string().trim().min(1).max(40),
  items: z
    .array(z.string().trim().min(1).max(40))
    .min(2)
    .max(6)
    .refine((i) => new Set(i).size === i.length, 'Två saker i samma kategori heter likadant'),
});

const partSchema = z
  .object({ picture: z.string().trim().min(1, 'bildledtråden saknar bild').max(200), caption: str(300), answer: z.string().trim().min(1, 'bildledtråden saknar svar').max(100), pick: z.number().int().min(1).max(100).default(1) })
  .refine((p) => p.pick <= lettersOf(p.answer).length, 'Bokstavens nummer är större än ordets längd');

const stepSchema = z.discriminatedUnion('kind', [
  z.object({ ...base, kind: z.literal('story'), speaker: str(80), button: str(60) }),
  z.object({
    ...base,
    kind: z.literal('rebus'),
    parts: z.array(partSchema).max(20).default([]),
    glyphs,
    answers: z.array(z.string().trim().min(1).max(100)).min(1, 'rebusen behöver minst en godkänd lösning').max(10),
    hints,
    digit,
    symbol,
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
    symbol,
  }),
  z.object({
    ...base,
    kind: z.literal('logic'),
    categories: z.array(categorySchema).min(2).max(4),
    /** En rad per sak i första kategorin: det den hör ihop med i kategori 2, 3 … */
    solution: z.array(z.array(z.string().trim().min(1).max(40))),
    clues: z.array(z.string().trim().min(1).max(300)).min(1, 'logikpusslet behöver ledtrådar').max(12),
    hints,
    digit,
    symbol,
  }),
  z.object({ ...base, kind: z.literal('chest'), button: str(60), hints, lock: lockSchema }),
  z.object({
    ...base,
    kind: z.literal('video'),
    button: str(60),
    url: z.string().trim().max(500).refine((v) => videoSource(v) !== null, 'Ogiltig länk till YouTube eller Dailymotion'),
    /** Valfri observationsfråga om klippet. Rätt svar krävs för att gå vidare. */
    question: str(300),
    options: z.array(z.string().trim().min(1).max(120)).max(4).default([]),
    correct: z.number().int().min(0).max(3).nullable().optional().transform((v) => v ?? null),
  }),
  z.object({
    ...base,
    kind: z.literal('quiz'),
    questions: z.array(questionSchema).min(1, 'quizrundan behöver minst en fråga').max(15),
  }),
  z.object({
    ...base,
    kind: z.literal('score'),
    /** Minsta antal rätt i alla rundor för att gå vidare. */
    pass: z.number().int().min(1).max(100).default(6),
    passText: str(2000),
    failText: str(2000),
    button: str(60),
    retryButton: str(60),
  }),
  /** Ett inslaget paket. Det som kommer efter skickas först när paketet öppnats. */
  z.object({ ...base, kind: z.literal('gift'), button: str(60) }),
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

/** Utmaningar som kan ge en siffra eller symbol till kistan. */
function isDigitKind<T extends { kind: string }>(s: T): s is Extract<T, { kind: 'rebus' | 'puzzle' | 'logic' }> {
  return s.kind === 'rebus' || s.kind === 'puzzle' || s.kind === 'logic';
}

/** Logikpusslets facit: en rad per sak i första kategorin, varje sak i de andra kategorierna exakt en gång. */
function checkLogic(s: { categories: { name: string; items: string[] }[]; solution: string[][] }, issue: (message: string) => void) {
  const n = s.categories[0].items.length;
  if (s.categories.some((c) => c.items.length !== n)) return issue('Alla kategorier i logikpusslet behöver lika många saker');
  if (s.solution.length !== n || s.solution.some((r) => r.length !== s.categories.length - 1)) return issue('Facit i logikpusslet behöver en rad per sak och en kolumn per övrig kategori');
  s.categories.slice(1).forEach((c, k) => {
    const col = s.solution.map((r) => r[k]);
    if (new Set(col).size !== n || col.some((x) => !c.items.includes(x))) issue(`Facit för ${c.name} måste använda varje sak exakt en gång`);
  });
}

export const adventureSchema = z.object({
  title: str(200),
  theme: z.enum(THEMES).default('standard'),
  /** Hur många gånger varje livlina får användas, sammanlagt i alla quizrundor. */
  lifelines: lifelineConfigSchema,
  /** Egna kommentarer för quizet i den här luckan (valfritt). */
  comments: quizCommentsSchema,
  steps: z
    .array(stepSchema)
    .min(1)
    .max(20)
    .refine((s) => new Set(s.map((x) => x.id)).size === s.length, 'Två steg har samma id')
    .refine((s) => s.filter((x) => x.kind === 'chest').length <= 1, 'Det kan bara finnas en kista')
    .refine((s) => {
      const chest = s.findIndex((x) => x.kind === 'chest');
      // En kista med symbollås har sitt eget facit och behöver inga siffror.
      if (chest < 0 || (s[chest].kind === 'chest' && s[chest].lock)) return true;
      const places = s.flatMap((x, i) => (isDigitKind(x) && x.digit !== null ? [i] : []));
      return places.length === CHEST_DIGITS && places.every((i) => i < chest);
    }, 'Kistan behöver exakt tre utmaningar med siffra före sig'),
}).superRefine((data, ctx) => {
  for (const s of data.steps) if (s.kind === 'logic') checkLogic(s, (message) => ctx.addIssue({ code: 'custom', message, path: ['steps'] }));
  for (const s of data.steps)
    if (s.kind === 'video' && s.question && (s.options.length < 2 || s.correct === null || s.correct >= s.options.length))
      ctx.addIssue({ code: 'custom', message: 'Observationsfrågan behöver minst två svar och ett rätt svar', path: ['steps'] });
  const ids = data.steps.flatMap((s) => (s.kind === 'quiz' ? s.questions.map((q) => q.id) : []));
  if (new Set(ids).size !== ids.length) ctx.addIssue({ code: 'custom', message: 'Två quizfrågor har samma id', path: ['steps'] });
  const scores = data.steps.filter((s) => s.kind === 'score');
  if (scores.length > 1) ctx.addIssue({ code: 'custom', message: 'Det kan bara finnas ett resultat', path: ['steps'] });
  const score = scores[0];
  if (score) {
    const at = data.steps.indexOf(score);
    if (data.steps.slice(at + 1).some((s) => s.kind === 'quiz')) ctx.addIssue({ code: 'custom', message: 'Alla quizrundor ska ligga före resultatet', path: ['steps'] });
    if (!ids.length) ctx.addIssue({ code: 'custom', message: 'Resultatet behöver minst en quizrunda före sig', path: ['steps'] });
    else if (score.pass > ids.length) ctx.addIssue({ code: 'custom', message: `Gränsen för godkänt (${score.pass}) är högre än antalet frågor (${ids.length})`, path: ['steps'] });
  }
});

export type AdventureData = z.output<typeof adventureSchema>;
type Step = AdventureData['steps'][number];

export const progressSchema = z.object({
  done: z.array(z.string().max(40)).max(40).default([]),
  hints: z.record(z.string().max(40), z.number().int().min(0).max(10)).default({}),
  /** Lösta delrebusar per steg. */
  parts: z.record(z.string().max(40), z.array(z.number().int().min(0).max(19)).max(20)).default({}),
  /** Svar och livlinor i quizet. Äldre sparade framsteg saknar fältet. */
  quiz: quizProgressSchema.default(emptyQuiz),
});
export type Progress = z.output<typeof progressSchema>;
export const emptyProgress = (): Progress => ({ done: [], hints: {}, parts: {}, quiz: emptyQuiz() });

export const actionSchema = z.discriminatedUnion('type', [
  z.object({ type: z.literal('next'), stepId: z.string().max(40) }),
  z.object({ type: z.literal('hint'), stepId: z.string().max(40) }),
  z.object({ type: z.literal('part'), stepId: z.string().max(40), index: z.number().int().min(0).max(19), answer: z.string().max(200) }),
  z.object({ type: z.literal('arrange'), stepId: z.string().max(40), order: z.array(z.string().max(80)).max(8) }),
  z.object({ type: z.literal('answer'), stepId: z.string().max(40), answer: z.string().max(200) }),
  z.object({ type: z.literal('logic'), stepId: z.string().max(40), rows: z.array(z.array(z.string().max(40)).max(3)).max(6) }),
  z.object({ type: z.literal('pick'), stepId: z.string().max(40), questionId: z.string().max(40), option: z.number().int().min(0).max(3) }),
  z.object({ type: z.literal('lifeline'), stepId: z.string().max(40), questionId: z.string().max(40), lifeline: z.enum(LIFELINES) }),
  z.object({ type: z.literal('retry'), stepId: z.string().max(40) }),
]);
export type AdventureAction = z.output<typeof actionSchema>;

type Challenge = Extract<Step, { kind: 'rebus' | 'puzzle' | 'logic' | 'chest' }>;
const isChallenge = (s: Step): s is Challenge => isDigitKind(s) || s.kind === 'chest';
/** Filmklipp med observationsfråga: måste besvaras rätt för att gå vidare. */
const asksQuestion = (s: Step) => s.kind === 'video' && !!s.question;

/** Om ett svar på en utmaning stämmer. null när handlingen inte prövar något svar. */
function judge(data: AdventureData, step: Step, action: AdventureAction): boolean | null {
  if (step.kind === 'video') return asksQuestion(step) && action.type === 'answer' ? action.answer === String(step.correct) : null;
  if (!isChallenge(step)) return null;
  if (action.type === 'arrange') return step.kind === 'puzzle' ? action.order.length === step.pairs.length && step.pairs.every((x, i) => x.item === action.order[i]) : null;
  if (action.type === 'logic')
    return step.kind === 'logic' ? action.rows.length === step.solution.length && step.solution.every((row, i) => row.length === action.rows[i]?.length && row.every((x, k) => x === action.rows[i][k])) : null;
  if (action.type !== 'answer' || step.kind === 'puzzle' || step.kind === 'logic') return null;
  if (step.kind === 'chest') return step.lock ? action.answer === step.lock.answer.join(LOCK_SEPARATOR) : action.answer === digitSteps(data).map((s) => s.digit).join('');
  return step.answers.some((a) => sameAnswer(action.answer, a));
}

/** Stegen som ger en siffra, i den ordning de bildar koden. Äldre sparade steg saknar fältet. */
const digitSteps = (data: AdventureData) => data.steps.flatMap((s) => (isDigitKind(s) && typeof s.digit === 'number' ? [s] : []));
/** Stegen som ger en symbol till symbollåset, i den ordning de ligger. */
const symbolSteps = (data: AdventureData) => data.steps.flatMap((s) => (isDigitKind(s) && s.symbol ? [s] : []));
/** Svaret från symbollåset: hjulens symboler i ordning. */
export const LOCK_SEPARATOR = '|';

type QuizStep = Extract<Step, { kind: 'quiz' }>;
const quizSteps = (data: AdventureData) => data.steps.filter((s): s is QuizStep => s.kind === 'quiz');
const allQuestions = (data: AdventureData) => quizSteps(data).flatMap((s) => s.questions);
const scoreStep = (data: AdventureData) => data.steps.find((s): s is Extract<Step, { kind: 'score' }> => s.kind === 'score');
const lifelineConfig = (data: AdventureData) => data.lifelines ?? DEFAULT_LIFELINES;

export function quizScore(data: AdventureData, progress: Progress) {
  const questions = allQuestions(data);
  const answers = progress.quiz.answers;
  return {
    score: questions.filter((q) => answers[q.id] === q.correct).length,
    answered: questions.filter((q) => answers[q.id] !== undefined).length,
    total: questions.length,
  };
}

export function quizPassed(data: AdventureData, progress: Progress) {
  const s = quizScore(data, progress);
  return s.total > 0 && s.answered === s.total && s.score >= (scoreStep(data)?.pass ?? s.total);
}

/** Frågan som står på tur i rundan. */
const nextQuestion = (step: QuizStep, progress: Progress) => step.questions.find((q) => progress.quiz.answers[q.id] === undefined);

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
export function applyAction(data: AdventureData, progress: Progress, action: AdventureAction, random: Random = secureRandom): { progress: Progress; correct: boolean | null } {
  const index = currentIndex(data, progress);
  const step = data.steps[index];
  const p = structuredClone(progress);
  if (step.id !== action.stepId) {
    // En redan klarad utmaning kan spelas igen: svaret prövas, men inget registrerat genomförande ändras.
    const old = data.steps.find((s) => s.id === action.stepId);
    if (old && p.done.includes(old.id) && (isChallenge(old) || asksQuestion(old))) {
      if (action.type === 'hint' && isChallenge(old)) p.hints[old.id] = Math.min(old.hints.length, (p.hints[old.id] ?? 0) + 1);
      return { progress: p, correct: judge(data, old, action) };
    }
    // Ett framtida steg ändrar ingenting; klienten får tillbaka rätt läge.
    return { progress: p, correct: null };
  }
  const complete = () => {
    if (!p.done.includes(step.id)) p.done.push(step.id);
  };
  if (step.kind === 'quiz') {
    const q = nextQuestion(step, p);
    if (!q || (action.type !== 'pick' && action.type !== 'lifeline') || action.questionId !== q.id) return { progress: p, correct: null };
    if (action.type === 'lifeline') {
      useLifeline(q, p.quiz, action.lifeline, lifelineConfig(data), random);
      return { progress: p, correct: null };
    }
    // Ett alternativ som 50/50 tagit bort går inte att välja.
    if ((p.quiz.removed[q.id] ?? []).includes(action.option)) return { progress: p, correct: null };
    p.quiz.answers[q.id] = action.option;
    if (!nextQuestion(step, p)) complete();
    return { progress: p, correct: action.option === q.correct };
  }
  if (step.kind === 'score') {
    if (action.type === 'next' && quizPassed(data, p) && index < data.steps.length - 1) complete();
    if (action.type === 'retry' && !quizPassed(data, p)) {
      // Nytt försök: alla rundor och livlinor från början. Filmer och berättelser behöver inte ses igen.
      const reset = new Set([...quizSteps(data).map((s) => s.id), step.id]);
      p.done = p.done.filter((d) => !reset.has(d));
      p.quiz = emptyQuiz(p.quiz.attempt + 1);
    }
    return { progress: p, correct: null };
  }
  if (asksQuestion(step)) {
    const correct = judge(data, step, action);
    if (correct) complete();
    return { progress: p, correct };
  }
  if (action.type === 'next') {
    if (!isChallenge(step) && index < data.steps.length - 1) complete();
    return { progress: p, correct: null };
  }
  if (!isChallenge(step)) return { progress: p, correct: null };
  if (action.type === 'hint') {
    p.hints[step.id] = Math.min(step.hints.length, (p.hints[step.id] ?? 0) + 1);
    return { progress: p, correct: null };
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
  const correct = judge(data, step, action);
  if (correct) complete();
  return { progress: p, correct };
}

function stepView(data: AdventureData, step: Step, progress: Progress, redeemed: boolean) {
  const done = progress.done.includes(step.id);
  if (step.kind === 'reward') return { ...step, done, redeemed: redeemed && step.redeemable !== false };
  if (step.kind === 'story' || step.kind === 'gift') return { ...step, done };
  if (step.kind === 'video') {
    const { url, correct, ...rest } = step;
    const source = videoSource(url);
    return { ...rest, done, videoId: source?.id ?? null, provider: source?.provider ?? 'youtube', correct: done ? correct : null };
  }
  if (step.kind === 'quiz') {
    const { questions, ...rest } = step;
    const upcoming = nextQuestion(step, progress);
    // Besvarade frågor och den som står på tur, aldrig de som kommer sedan.
    const shown = upcoming ? questions.slice(0, questions.indexOf(upcoming) + 1) : questions;
    const rounds = quizSteps(data);
    return {
      ...rest,
      done,
      count: questions.length,
      /** Frågor i tidigare rundor, för "Fråga 5 av 8". */
      offset: rounds.slice(0, rounds.indexOf(step)).reduce((n, s) => n + s.questions.length, 0),
      round: rounds.indexOf(step) + 1,
      questions: shown.map((q) => questionView(q, progress.quiz)),
    };
  }
  if (step.kind === 'score') {
    const passed = quizPassed(data, progress);
    const { passText, failText, ...rest } = step;
    // Texten vid godkänt kan säga något om det som väntar och skickas därför bara vid godkänt.
    return { ...rest, done, ...quizScore(data, progress), passed, resultText: passed ? passText : failText };
  }
  const shownHints = { hintCount: step.hints.length, hints: step.hints.slice(0, progress.hints[step.id] ?? 0) };
  if (step.kind === 'chest') {
    const { lock, ...rest } = step;
    // Hjulen och symbolerna visas, aldrig facit.
    // Facit först när kistan är öppnad, för "Visa lösningen".
    const solution = done ? (lock ? lock.answer.join(LOCK_SEPARATOR) : digitSteps(data).map((s) => s.digit).join('')) : null;
    return { ...rest, ...shownHints, done, solution, lock: lock ? { labels: lock.labels, options: lock.options } : null };
  }
  if (step.kind === 'logic') {
    const { solution, digit, symbol, ...rest } = step;
    return { ...rest, ...shownHints, done, digit: done ? digit : null, symbol: done ? symbol : null, solution: done ? solution : null };
  }
  if (step.kind === 'puzzle') {
    const { pairs, digit, symbol, ...rest } = step;
    return {
      ...rest,
      ...shownHints,
      done,
      digit: done ? digit : null,
      symbol: done ? (symbol ?? null) : null,
      slots: pairs.map((x) => x.slot),
      // Bokstavsordning avslöjar ingenting om placeringen.
      items: pairs.map((x) => x.item).sort((a, b) => a.localeCompare(b, 'sv')),
      order: done ? pairs.map((x) => x.item) : null,
    };
  }
  const { answers, parts, digit, symbol, ...rest } = step;
  const solved = progress.parts[step.id] ?? [];
  return {
    ...rest,
    done,
    solution: done ? answers[0] : null,
    ...shownHints,
    digit: done ? (digit ?? null) : null,
    symbol: done ? (symbol ?? null) : null,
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
    /** En plats per symbol till symbollåset; null tills utmaningen är löst. */
    symbols: symbolSteps(data).map((s) => (progress.done.includes(s.id) ? s.symbol : null)),
    total: data.steps.length,
    current: index,
    steps: data.steps.slice(0, index + 1).map((s) => stepView(data, s, progress, redeemed)),
    quiz: quizSteps(data).length
      ? { ...quizScore(data, progress), pass: scoreStep(data)?.pass ?? null, attempt: progress.quiz.attempt, lifelines: lifelinesLeft(progress.quiz, lifelineConfig(data)), comments: data.comments ?? null }
      : null,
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
