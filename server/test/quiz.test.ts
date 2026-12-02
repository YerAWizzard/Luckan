import { describe, expect, it } from 'vitest';
import { adventureSchema, adventureView, applyAction, emptyProgress, progressSchema, type AdventureAction, type Progress } from '../src/services/adventure.js';

const q = (id: string, correct: number) => ({ id, question: `Fråga ${id}?`, options: ['Aa', 'Bb', 'Cc', 'Dd'], correct, albert: `HEMLIG-ALBERT-${id}`, right: 'Rätt!', wrong: 'Fel!' });
const raw = {
  title: 'Quiz',
  theme: 'albert',
  steps: [
    { id: 'intro', kind: 'story', title: 'Hej' },
    { id: 'r1', kind: 'quiz', questions: [q('q1', 1), q('q2', 3), q('q3', 0), q('q4', 2)] },
    { id: 'film', kind: 'video', url: 'https://www.dailymotion.com/video/x9qtaku' },
    { id: 'r2', kind: 'quiz', questions: [q('q5', 1), q('q6', 3), q('q7', 0), q('q8', 2)] },
    { id: 'res', kind: 'score', pass: 6, passText: 'HEMLIG-GODKÄND', failText: 'Försök igen' },
    { id: 'paket', kind: 'gift' },
    { id: 'pris', kind: 'reward', title: 'HEMLIG-BELÖNING' },
  ],
};
const data = adventureSchema.parse(raw);
const CORRECT: Record<string, number> = { q1: 1, q2: 3, q3: 0, q4: 2, q5: 1, q6: 3, q7: 0, q8: 2 };
/** Slumpen väljer alltid första möjligheten. */
const first = () => 0;

function play(progress: Progress, ...actions: AdventureAction[]) {
  let p = progress;
  let correct: boolean | null = null;
  for (const a of actions) ({ progress: p, correct } = applyAction(data, p, a, first));
  // Framstegen sparas som JSON och läses in igen, precis som vid en omladdning.
  return { progress: progressSchema.parse(JSON.parse(JSON.stringify(p))), correct };
}
const pick = (stepId: string, questionId: string, option: number): AdventureAction => ({ type: 'pick', stepId, questionId, option });
const answerRound = (p: Progress, stepId: string, ids: string[], wrong: string[] = []) =>
  play(p, ...ids.map((id) => pick(stepId, id, wrong.includes(id) ? (CORRECT[id] + 1) % 4 : CORRECT[id]))).progress;

describe('quiz i flerstegslucka', () => {
  it('validerar frågor, gräns och ordning', () => {
    expect(adventureSchema.safeParse({ ...raw, steps: raw.steps.map((s) => (s.id === 'res' ? { ...s, pass: 9 } : s)) }).success).toBe(false);
    expect(adventureSchema.safeParse({ ...raw, steps: [raw.steps[4], raw.steps[1]] }).success).toBe(false);
    expect(adventureSchema.safeParse({ ...raw, steps: [{ ...raw.steps[1], questions: [{ ...q('x', 0), options: ['a', 'b', 'c'] }] }] }).success).toBe(false);
    expect(adventureSchema.safeParse({ ...raw, steps: [raw.steps[1], { ...raw.steps[3], questions: [q('q1', 0)] }] }).success).toBe(false);
    expect(data.lifelines).toEqual({ fifty: 2, phone: 1, albert: 2 });
  });

  it('visar en fråga i taget utan facit och ledtrådar', () => {
    const { progress } = play(emptyProgress(), { type: 'next', stepId: 'intro' });
    const view = adventureView(data, progress, false);
    const round = view.steps[1] as Record<string, unknown>;
    expect(round).toMatchObject({ count: 4, offset: 0, round: 1 });
    expect(round.questions).toHaveLength(1);
    expect(JSON.stringify(view)).not.toMatch(/HEMLIG|"correct":\d/);
  });

  it('rättar på servern och visar facit först efter svaret', () => {
    let { progress } = play(emptyProgress(), { type: 'next', stepId: 'intro' });
    // Fel fråga i ordningen räknas inte.
    expect(play(progress, pick('r1', 'q2', 3)).progress.quiz.answers).toEqual({});
    const r = play(progress, pick('r1', 'q1', 0));
    expect(r.correct).toBe(false);
    progress = r.progress;
    // Ett svar kan inte ändras.
    expect(play(progress, pick('r1', 'q1', 1)).progress.quiz.answers.q1).toBe(0);
    const shown = (adventureView(data, progress, false).steps[1] as { questions: { correct: number | null; comment: string | null }[] }).questions;
    expect(shown[0]).toMatchObject({ correct: 1, comment: 'Fel!' });
    expect(shown[1]).toMatchObject({ correct: null, comment: null });
  });

  it('livlinor räknas, sparas och kan inte användas två gånger', () => {
    let { progress } = play(emptyProgress(), { type: 'next', stepId: 'intro' });
    progress = play(progress, { type: 'lifeline', stepId: 'r1', questionId: 'q1', lifeline: 'fifty' }).progress;
    progress = play(progress, { type: 'lifeline', stepId: 'r1', questionId: 'q1', lifeline: 'fifty' }).progress;
    expect(progress.quiz.used.fifty).toBe(1);
    const removed = progress.quiz.removed.q1;
    expect(removed).toHaveLength(2);
    expect(removed).not.toContain(1);
    // Ett borttaget alternativ går inte att välja.
    expect(play(progress, pick('r1', 'q1', removed[0])).progress.quiz.answers.q1).toBeUndefined();

    progress = play(progress, { type: 'lifeline', stepId: 'r1', questionId: 'q1', lifeline: 'phone' }, { type: 'lifeline', stepId: 'r1', questionId: 'q1', lifeline: 'albert' }).progress;
    const view = adventureView(data, progress, false);
    const question = (view.steps[1] as { questions: { options: (string | null)[]; phone: { text: string }[]; albert: string }[] }).questions[0];
    expect(question.options.filter((o) => o === null)).toHaveLength(2);
    expect(question.albert).toBe('HEMLIG-ALBERT-q1');
    // Sprak tvekar på ett kvarvarande fel alternativ men landar alltid på rätt svar.
    expect(question.phone.at(-1)!.text).toContain('alternativ B, Bb');
    expect(question.phone.map((l) => l.text).join(' ')).not.toMatch(new RegExp(removed.map((i) => `alternativ ${'ABCD'[i]},`).join('|')));
    expect(view.quiz!.lifelines).toEqual({ fifty: { left: 1, total: 2 }, phone: { left: 0, total: 1 }, albert: { left: 1, total: 2 } });

    // Slut på Ring en vän: nästa fråga får inget samtal.
    progress = answerRound(progress, 'r1', ['q1']);
    progress = play(progress, { type: 'lifeline', stepId: 'r1', questionId: 'q2', lifeline: 'phone' }).progress;
    expect(progress.quiz.phone.q2).toBeUndefined();
  });

  it('Sprak ger rätt svar i alla samtalsvarianter', async () => {
    const { phoneCall, SCRIPT_COUNT } = await import('../src/services/quiz.js');
    const question = data.steps[1].kind === 'quiz' ? data.steps[1].questions[1] : null;
    for (let script = 0; script < SCRIPT_COUNT; script++) {
      const lines = phoneCall(question!, { script, decoy: 0 });
      expect(lines.at(-1)!.text).toContain('alternativ D, Dd');
      expect(lines.map((l) => l.text).join(' ')).toContain('alternativ A, Aa');
    }
  });

  it('för få rätt ger nytt försök med nya livlinor, godkänt låser upp paketet', () => {
    let { progress } = play(emptyProgress(), { type: 'next', stepId: 'intro' });
    progress = play(progress, { type: 'lifeline', stepId: 'r1', questionId: 'q1', lifeline: 'albert' }).progress;
    progress = answerRound(progress, 'r1', ['q1', 'q2', 'q3', 'q4'], ['q2', 'q3']);
    expect(adventureView(data, progress, false).current).toBe(2);
    progress = play(progress, { type: 'next', stepId: 'film' }).progress;
    progress = answerRound(progress, 'r2', ['q5', 'q6', 'q7', 'q8'], ['q5']);
    let view = adventureView(data, progress, false);
    expect(view.steps[4]).toMatchObject({ kind: 'score', score: 5, total: 8, passed: false, resultText: 'Försök igen' });
    expect(JSON.stringify(view)).not.toContain('HEMLIG-GODKÄND');
    // Underkänt: vidare går inte.
    expect(adventureView(data, play(progress, { type: 'next', stepId: 'res' }).progress, false).current).toBe(4);

    progress = play(progress, { type: 'retry', stepId: 'res' }).progress;
    view = adventureView(data, progress, false);
    expect(view.current).toBe(1);
    expect(view.quiz).toMatchObject({ score: 0, answered: 0, attempt: 2, lifelines: { albert: { left: 2 } } });

    progress = answerRound(progress, 'r1', ['q1', 'q2', 'q3', 'q4'], ['q2']);
    // Filmen är redan sedd och hoppas över.
    expect(adventureView(data, progress, false).current).toBe(3);
    progress = answerRound(progress, 'r2', ['q5', 'q6', 'q7', 'q8'], ['q5']);
    view = adventureView(data, progress, false);
    expect(view.steps[4]).toMatchObject({ score: 6, passed: true, resultText: 'HEMLIG-GODKÄND' });
    // Godkänt går inte att försöka om.
    expect(play(progress, { type: 'retry', stepId: 'res' }).progress.quiz.attempt).toBe(2);
    expect(JSON.stringify(view)).not.toContain('HEMLIG-BELÖNING');

    progress = play(progress, { type: 'next', stepId: 'res' }).progress;
    expect(JSON.stringify(adventureView(data, progress, false))).not.toContain('HEMLIG-BELÖNING');
    progress = play(progress, { type: 'next', stepId: 'paket' }).progress;
    expect(adventureView(data, progress, false).steps[6]).toMatchObject({ kind: 'reward', title: 'HEMLIG-BELÖNING' });
  });

  it('äldre sparade framsteg utan quiz läses in', () => {
    expect(progressSchema.parse({ done: ['intro'] }).quiz).toMatchObject({ attempt: 1, answers: {} });
  });
});
