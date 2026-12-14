import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  adventureCompleted,
  adventureSchema,
  adventureView,
  applyAction,
  completeAdventure,
  emptyProgress,
  quizPassed,
  quizScore,
  readAdventure,
  rewardReached,
} from '../src/services/adventure.js';

/** Öppningsstatus i admin: när ett äventyr räknas som slutfört, och Öppna och slutför (completeAdventure). */
const q = (id: string, correct: number) => ({ id, question: `Fråga ${id}?`, options: ['Aa', 'Bb', 'Cc', 'Dd'], correct, albert: 'Albert', right: 'Rätt!', wrong: 'Fel!' });
const quizData = adventureSchema.parse({
  title: 'Quiz',
  theme: 'albert',
  steps: [
    { id: 'intro', kind: 'story', title: 'Hej' },
    { id: 'r1', kind: 'quiz', questions: [q('q1', 1), q('q2', 3)] },
    { id: 'res', kind: 'score', pass: 1, passText: 'Godkänd', failText: 'Försök igen' },
    { id: 'pris', kind: 'reward', title: 'Belöning' },
    { id: 'slut', kind: 'story', title: 'Efteråt' },
  ],
});
const noReward = adventureSchema.parse({
  title: 'Utan belöning',
  steps: [
    { id: 'a', kind: 'story', title: 'A' },
    { id: 'b', kind: 'story', title: 'B' },
  ],
});

describe('slutförd lucka', () => {
  it('slutförd när belöningssteget är nått, även om steg efter det återstår', () => {
    const p = emptyProgress();
    expect(adventureCompleted(quizData, p)).toBe(false);
    p.done = ['intro', 'r1', 'res'];
    expect(adventureCompleted(quizData, p)).toBe(true);
  });

  it('utan belöningssteg: slutförd när sista steget är aktuellt', () => {
    const p = emptyProgress();
    expect(adventureCompleted(noReward, p)).toBe(false);
    p.done = ['a'];
    expect(adventureCompleted(noReward, p)).toBe(true);
  });
});

describe('Öppna och slutför', () => {
  it('fyller i obesvarade frågor rätt, behåller givna svar och ledtrådar och rör inte testmarkeringen', () => {
    let p = emptyProgress();
    p = applyAction(quizData, p, { type: 'next', stepId: 'intro' }).progress;
    p = applyAction(quizData, p, { type: 'pick', stepId: 'r1', questionId: 'q1', option: 0 }, () => 0).progress; // fel svar
    p.hints.r1 = 1;
    const done = completeAdventure(quizData, p);
    expect(adventureCompleted(quizData, done)).toBe(true);
    expect(rewardReached(quizData, done)).toBe(true);
    expect(done.quiz.answers).toEqual({ q1: 0, q2: 3 });
    expect(quizScore(quizData, done).score).toBe(1);
    expect(quizPassed(quizData, done)).toBe(true);
    expect(done.hints.r1).toBe(1);
    expect(done.test).toBe(false);
    expect(done.done).not.toContain('pris'); // belöningen blir aktuell, inget efter den
    expect(completeAdventure(quizData, { ...p, test: true }).test).toBe(true);
    // Originalet ändras inte, och ett slutfört äventyr lämnas som det är.
    expect(p.done).toEqual(['intro']);
    expect(completeAdventure(quizData, done)).toEqual(done);
  });

  it('ett resultat under gränsen efter tidigare fel svar räknas ändå som klart', () => {
    const strict = adventureSchema.parse({ ...quizData, steps: quizData.steps.map((s) => (s.kind === 'score' ? { ...s, pass: 2 } : s)) });
    let p = emptyProgress();
    p.done = ['intro'];
    p = applyAction(strict, p, { type: 'pick', stepId: 'r1', questionId: 'q1', option: 0 }, () => 0).progress;
    const done = completeAdventure(strict, p);
    expect(adventureCompleted(strict, done)).toBe(true);
    expect(done.quiz.answers.q1).toBe(0);
  });

  // Alla luckor i TEST (data/ är inte versionshanterad; finns filerna inte hoppas testet över).
  const dir = join(import.meta.dirname, '..', '..', 'data');
  const doors = existsSync(dir) ? readdirSync(dir).filter((f) => /^lucka\d+.*\.json$/.test(f)) : [];
  it.skipIf(doors.length === 0)('varje lucka i data/ slutförs och belöningen kan visas', () => {
    for (const file of doors) {
      const raw = JSON.parse(readFileSync(join(dir, file), 'utf8')) as { blocks?: { type?: string; data?: unknown }[] };
      for (const block of raw.blocks ?? []) {
        if (block.type !== 'adventure') continue;
        const data = readAdventure(block.data);
        const done = completeAdventure(data, emptyProgress());
        expect(adventureCompleted(data, done), file).toBe(true);
        expect(done.test, file).toBe(false);
        // Quiz med resultatsteg ska vara godkända på riktigt (alla svar rätt), inte bara överhoppade.
        if (data.steps.some((s) => s.kind === 'quiz')) expect(quizScore(data, done).score, file).toBe(quizScore(data, done).total);
        const view = adventureView(data, done, false, null, 'preview');
        expect(view.steps.length, file).toBeGreaterThan(0);
      }
    }
  });
});
