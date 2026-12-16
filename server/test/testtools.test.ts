import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  adventureSchema,
  applyAction,
  emptyProgress,
  finishQuiz,
  quizScore,
  quizTestRange,
  readAdventure,
  resetStep,
  stepReached,
  testFillable,
  testResettable,
  testSolution,
  type AdventureAction,
  type AdventureData,
  type Progress,
} from '../src/services/adventure.js';

/**
 * Testverktygen (Autofyll, Slutför, Nollställ): servern ger rätt lösning per steg och kan nollställa ett steg.
 * Lösningen översätts här till samma åtgärder som stegets vy skickar när man löser det själv, och de ska godkännas.
 */
type Step = AdventureData['steps'][number];

/** Åtgärderna som vyn skickar med lösningen (samma som Slutför i respektive komponent). */
function actionsFor(data: AdventureData, step: Step, s: Record<string, unknown>): AdventureAction[] {
  const id = step.id;
  switch (step.kind) {
    case 'rebus':
      return [{ type: 'answer', stepId: id, answer: String(s.answer) }];
    case 'puzzle':
    case 'potion':
      return [{ type: 'arrange', stepId: id, order: s.order as string[] }];
    case 'logic':
      return [{ type: 'logic', stepId: id, rows: s.rows as string[][] }];
    case 'chest': {
      const code = s.code as number[];
      const answer = step.lock ? code.map((i) => step.lock!.options[i]).join('|') : code.join('');
      return [{ type: 'answer', stepId: id, answer }];
    }
    case 'spells':
      return (s.rounds as number[]).map((c, index) => ({ type: 'part', stepId: id, index, answer: String(c) }));
    case 'map':
      return [
        ...(s.unlock === null ? [] : [{ type: 'part' as const, stepId: id, index: -1, answer: String(s.unlock) }]),
        (s.route as string[]).length ? { type: 'arrange' as const, stepId: id, order: s.route as string[] } : { type: 'choose' as const, stepId: id, place: String(s.place) },
      ];
    case 'guess':
      return [...(s.cases as number[]).map((c, index) => ({ type: 'part' as const, stepId: id, index, answer: String(c) })), { type: 'next' as const, stepId: id }];
    case 'find':
      return [...(s.items as number[]).map((index) => ({ type: 'part' as const, stepId: id, index, answer: String(index) })), { type: 'next' as const, stepId: id }];
    case 'explore':
      return [...(s.places as number[]).map((index) => ({ type: 'part' as const, stepId: id, index, answer: String(index) })), ...(s.final === null ? [] : [{ type: 'part' as const, stepId: id, index: 10, answer: String(s.final) }]), { type: 'next' as const, stepId: id }];
    case 'toss':
      return [...(s.throws as number[]).map((power, index) => ({ type: 'part' as const, stepId: id, index, answer: String(power) })), { type: 'next' as const, stepId: id }];
    case 'stations':
      return [...(s.answers as string[]).map((answer, index) => ({ type: 'part' as const, stepId: id, index, answer })), { type: 'next' as const, stepId: id }];
    case 'wheel':
      return [{ type: 'part' as const, stepId: id, index: s.segment as number, answer: '' }, { type: 'next' as const, stepId: id }];
    case 'bins':
      return [...(s.bins as number[]).map((bin, index) => ({ type: 'part' as const, stepId: id, index, answer: String(bin) })), { type: 'next' as const, stepId: id }];
    case 'melody':
      return [...(s.rounds as number[]).map((c, index) => ({ type: 'part' as const, stepId: id, index, answer: String(c) })), { type: 'next' as const, stepId: id }];
    case 'memory':
      return [{ type: 'answer', stepId: id, answer: (s.pairs as number[][]).map((p) => p.join('-')).join(',') }];
    case 'sequence':
      return [{ type: 'answer', stepId: id, answer: String(s.answer) }];
    case 'video':
      return [{ type: 'answer', stepId: id, answer: String(s.correct) }];
    case 'sorting':
      return [{ type: 'answer', stepId: id, answer: (s.picks as number[]).join(',') }, { type: 'next', stepId: id }];
    case 'choice':
      return [{ type: 'answer', stepId: id, answer: String(s.choice) }, { type: 'next', stepId: id }];
    case 'quiz':
      return step.questions.map((q) => ({ type: 'pick', stepId: id, questionId: q.id, option: (s.answers as Record<string, number>)[q.id] }));
    default:
      return [];
  }
}

/** Framsteg där alla steg före det givna är klara, så att det är aktuellt. */
const reachedAt = (data: AdventureData, stepId: string): Progress => {
  const p = emptyProgress();
  p.done = data.steps.slice(0, data.steps.findIndex((s) => s.id === stepId)).map((s) => s.id);
  return p;
};

function solves(data: AdventureData, step: Step) {
  const solution = testSolution(data, step);
  expect(solution, `${step.id} (${step.kind}) saknar lösning`).not.toBeNull();
  let p = reachedAt(data, step.id);
  for (const a of actionsFor(data, step, solution!)) p = applyAction(data, p, a, () => 0).progress;
  return p.done.includes(step.id);
}

const q = (id: string, correct: number) => ({ id, question: `Fråga ${id}?`, options: ['Aa', 'Bb', 'Cc', 'Dd'], correct, albert: 'Albert', right: 'Rätt!', wrong: 'Fel!' });
const quizData = adventureSchema.parse({
  title: 'Quiz',
  theme: 'albert',
  steps: [
    { id: 'intro', kind: 'story', title: 'Hej' },
    { id: 'r1', kind: 'quiz', questions: [q('q1', 1), q('q2', 3)] },
    { id: 'r2', kind: 'quiz', questions: [q('q3', 0), q('q4', 2)] },
    { id: 'res', kind: 'score', pass: 3, passText: 'Godkänd', failText: 'Försök igen' },
    { id: 'pris', kind: 'reward', title: 'Belöning' },
  ],
});

describe('testverktyg: lösningar', () => {
  it('quizets lösning klarar rundorna genom vanliga svar', () => {
    for (const id of ['r1', 'r2']) expect(solves(quizData, quizData.steps.find((s) => s.id === id)!)).toBe(true);
  });

  it('steg utan svar har ingen lösning och kan inte fyllas i', () => {
    const story = quizData.steps[0];
    expect(testFillable(story)).toBe(false);
    expect(testSolution(quizData, story)).toBeNull();
    expect(testResettable(quizData.steps.find((s) => s.kind === 'score')!)).toBe(true);
    expect(testResettable(quizData.steps.find((s) => s.kind === 'reward')!)).toBe(false);
  });

  it('avslöjar aldrig steg längre fram', () => {
    const p = emptyProgress();
    expect(stepReached(quizData, p, 'intro')).toBe(true);
    expect(stepReached(quizData, p, 'r1')).toBe(false);
    expect(stepReached(quizData, p, 'saknas')).toBe(false);
  });

  // Alla luckor i TEST (data/ är inte versionshanterad; finns filerna inte hoppas testet över).
  const dir = join(import.meta.dirname, '..', '..', 'data');
  const doors = existsSync(dir) ? readdirSync(dir).filter((f) => /^lucka\d+.*\.json$/.test(f)) : [];
  it.skipIf(doors.length === 0)('varje utmaning i luckorna löses med sin testlösning', () => {
    for (const file of doors) {
      const raw = JSON.parse(readFileSync(join(dir, file), 'utf8')) as { blocks?: { type?: string; data?: unknown }[] };
      for (const block of raw.blocks ?? []) {
        if (block.type !== 'adventure') continue;
        const data = readAdventure(block.data);
        for (const step of data.steps.filter(testFillable)) expect(solves(data, step), `${file}: ${step.id} (${step.kind})`).toBe(true);
      }
    }
  });
});

describe('testverktyg: hitta prydnaderna (find)', () => {
  const item = (name: string) => ({ name, x: 10, y: 10, w: 8, reply: `Hittade ${name}`, sound: '' });
  const findData = adventureSchema.parse({
    title: 'Find',
    theme: 'kattjul',
    steps: [
      { id: 'intro', kind: 'story', title: 'Hej' },
      { id: 'f', kind: 'find', items: [item('a'), item('b'), item('c')], finale: true },
      { id: 'pris', kind: 'reward', title: 'Belöning' },
    ],
  });
  const part = (p: Progress, index: number) => applyAction(findData, p, { type: 'part', stepId: 'f', index, answer: String(index) }, () => 0);

  it('lösningen klarar steget genom vanliga åtgärder', () => {
    expect(solves(findData, findData.steps[1])).toBe(true);
  });

  it('finalen går inte att hitta före de andra, och en prydnad räknas bara en gång', () => {
    let r = part(reachedAt(findData, 'f'), 2);
    expect(r.correct).toBe(false);
    expect(r.progress.parts.f ?? []).toEqual([]);
    r = part(r.progress, 0);
    r = part(r.progress, 0);
    expect(r.correct).toBe(true);
    expect(r.progress.parts.f).toEqual([0]);
    expect(part(r.progress, 5).correct).toBeNull();
    r = part(part(r.progress, 1).progress, 2);
    expect(r.correct).toBe(true);
    expect(r.progress.parts.f).toEqual([0, 1, 2]);
  });
});

describe('testverktyg: nollställ', () => {
  const pickAll = (p: Progress, stepId: string, ids: string[], correct: Record<string, number>) => {
    let out = p;
    for (const id of ids) out = applyAction(quizData, out, { type: 'pick', stepId, questionId: id, option: correct[id] }, () => 0).progress;
    return out;
  };
  const CORRECT = { q1: 1, q2: 3, q3: 0, q4: 2 };

  it('quizrundan blir olöst, svaren tas bort och livlinor räknas tillbaka', () => {
    let p = reachedAt(quizData, 'r1');
    p = applyAction(quizData, p, { type: 'lifeline', stepId: 'r1', questionId: 'q1', lifeline: 'fifty' }, () => 0).progress;
    p = pickAll(p, 'r1', ['q1', 'q2'], CORRECT);
    expect(p.done).toContain('r1');
    expect(p.quiz.used.fifty).toBe(1);
    const r = resetStep(quizData, p, 'r1');
    expect(r.test).toBe(true);
    expect(r.done).not.toContain('r1');
    expect(r.done).toContain('intro');
    expect(r.quiz.answers).toEqual({});
    expect(r.quiz.removed).toEqual({});
    expect(r.quiz.used.fifty).toBe(0);
    // Ursprungliga framsteg ändras inte.
    expect(p.done).toContain('r1');
  });

  it('resultatsteget börjar om hela quizet', () => {
    let p = reachedAt(quizData, 'r1');
    p = pickAll(p, 'r1', ['q1', 'q2'], CORRECT);
    p = pickAll(p, 'r2', ['q3', 'q4'], CORRECT);
    expect(p.done).toEqual(expect.arrayContaining(['r1', 'r2']));
    const r = resetStep(quizData, p, 'res');
    expect(r.done).toEqual(['intro']);
    expect(r.quiz.answers).toEqual({});
    expect(r.quiz.attempt).toBe(p.quiz.attempt + 1);
  });

  it('steg som inte kan nollställas lämnas orörda men markeras som test', () => {
    const p = reachedAt(quizData, 'r1');
    const r = resetStep(quizData, p, 'intro');
    expect(r.done).toEqual(p.done);
    expect(r.test).toBe(true);
  });
});

describe('testverktyg: slutför quiz', () => {
  it('besvarar resten med valt antal rätt och gör resultatsteget aktuellt', () => {
    const p = reachedAt(quizData, 'r1');
    expect(quizTestRange(quizData, p)).toEqual({ min: 0, max: 4, total: 4 });
    const r = finishQuiz(quizData, p, 3);
    expect(r.test).toBe(true);
    expect(quizScore(quizData, r)).toEqual({ score: 3, answered: 4, total: 4 });
    expect(r.done).toEqual(['intro', 'r1', 'r2']);
    expect(stepReached(quizData, r, 'res')).toBe(true);
    expect(stepReached(quizData, r, 'pris')).toBe(false);
  });

  it('behåller redan besvarade frågor och håller antalet inom det möjliga', () => {
    let p = reachedAt(quizData, 'r1');
    p = applyAction(quizData, p, { type: 'pick', stepId: 'r1', questionId: 'q1', option: 0 }, () => 0).progress; // fel
    p = applyAction(quizData, p, { type: 'pick', stepId: 'r1', questionId: 'q2', option: 3 }, () => 0).progress; // rätt
    expect(quizTestRange(quizData, p)).toEqual({ min: 1, max: 3, total: 4 });
    const r = finishQuiz(quizData, p, 99);
    expect(r.quiz.answers.q1).toBe(0);
    expect(quizScore(quizData, r).score).toBe(3);
    expect(quizScore(quizData, finishQuiz(quizData, p, 0)).score).toBe(1);
  });
});
