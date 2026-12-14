import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { adventureSchema, adventureView, applyAction, completeAdventure, emptyProgress, readAdventure, testFillable, testSolution, type AdventureData, type Progress } from '../src/services/adventure.js';

/**
 * Gemensam grund för lucka 16–20: de nya modulerna (explore, toss, bins, melody) löses med sin testlösning, facit skickas inte
 * före löst, utökningarna (find, sequence, stage) har säkra standardvärden och äldre luckors data läses in oförändrad.
 */
const reachedAt = (data: AdventureData, stepId: string): Progress => {
  const p = emptyProgress();
  p.done = data.steps.slice(0, data.steps.findIndex((s) => s.id === stepId)).map((s) => s.id);
  return p;
};
const act = (data: AdventureData, p: Progress, a: Parameters<typeof applyAction>[2]) => applyAction(data, p, a, () => 0);

const data = adventureSchema.parse({
  title: 'Grund',
  theme: 'burrow',
  steps: [
    { id: 'intro', kind: 'story', title: 'Hej' },
    {
      id: 'ex',
      kind: 'explore',
      places: [
        { id: 'a', name: 'Köket', x: 20, y: 40, text: 'Pelle: Här luktar det gott.', clue: 'Kanel', required: true },
        { id: 'b', name: 'Vinden', x: 70, y: 30, clue: 'Damm', required: false },
        { id: 'c', name: 'Källaren', x: 50, y: 80, clue: 'Kall luft', required: true },
      ],
      final: { question: 'Vad luktade?', options: ['Kanel', 'Fisk'], correct: 0, wrong: 'Nej', right: 'Ja' },
    },
    { id: 'ex2', kind: 'explore', places: [{ id: 'a', name: 'A', x: 1, y: 1 }, { id: 'b', name: 'B', x: 2, y: 2 }] },
    { id: 'ts', kind: 'toss', throws: 3, goal: 2, zone: { from: 50, to: 70 } },
    {
      id: 'bn',
      kind: 'bins',
      bins: [{ name: 'Röd' }, { name: 'Blå' }],
      items: [0, 1, 1, 0].map((bin, i) => ({ name: `S${i}`, bin, reply: `Svar ${i}` })),
    },
    { id: 'md', kind: 'melody', tone: 'orgel', rounds: [{ notes: [[60, 1], [62, 2]], options: ['A', 'B', 'C'], correct: 2, reply: 'Rätt' }, { notes: [[64, 1], [65, 1]], options: ['A', 'B'], correct: 1 }] },
    { id: 'pris', kind: 'reward', title: 'Belöning' },
  ],
});
const step = (id: string) => data.steps.find((s) => s.id === id)!;

describe('grund 16–20: nya moduler', () => {
  it('alla är ifyllbara och har en testlösning', () => {
    for (const id of ['ex', 'ex2', 'ts', 'bn', 'md']) {
      expect(testFillable(step(id)), id).toBe(true);
      expect(testSolution(data, step(id)), id).not.toBeNull();
    }
  });

  it('luckan går att slutföra genom de vanliga åtgärderna', () => {
    const p = completeAdventure(data, emptyProgress());
    for (const id of ['intro', 'ex', 'ex2', 'ts', 'bn', 'md']) expect(p.done, id).toContain(id);
  });

  it('utforska: slutfrågan väntar på de obligatoriska platserna och facit visas först när den är löst', () => {
    let p = reachedAt(data, 'ex');
    expect(act(data, p, { type: 'part', stepId: 'ex', index: 10, answer: '0' }).correct).toBeNull();
    const first = adventureView(data, p, false).steps.at(-1) as { spots: { name: string; clue: string; text: string }[]; finalQ: unknown };
    expect(first.finalQ).toBeNull();
    expect(first.spots.map((s) => s.name)).toEqual(['', '', '']);
    expect(first.spots.every((s) => s.clue === '' && s.text === '')).toBe(true);
    p = act(data, p, { type: 'part', stepId: 'ex', index: 0, answer: '0' }).progress;
    p = act(data, p, { type: 'part', stepId: 'ex', index: 2, answer: '2' }).progress;
    let v = adventureView(data, p, false).steps.at(-1) as { spots: { name: string; clue: string }[]; finalQ: { correct: number | null; right: string } };
    expect(v.spots[0]).toMatchObject({ name: 'Köket', clue: 'Kanel' });
    expect(v.spots[1].clue).toBe('');
    expect(v.finalQ.correct).toBeNull();
    expect(act(data, p, { type: 'next', stepId: 'ex' }).progress.done).not.toContain('ex');
    expect(act(data, p, { type: 'part', stepId: 'ex', index: 10, answer: '1' }).correct).toBe(false);
    p = act(data, p, { type: 'part', stepId: 'ex', index: 10, answer: '0' }).progress;
    v = adventureView(data, p, false).steps.at(-1) as typeof v;
    expect(v.finalQ).toMatchObject({ correct: 0, right: 'Ja' });
    expect(act(data, p, { type: 'next', stepId: 'ex' }).progress.done).toContain('ex');
  });

  it('kastspel: för kort kast räknas inte, fullträff och för långt räknas', () => {
    let p = reachedAt(data, 'ts');
    let r = act(data, p, { type: 'part', stepId: 'ts', index: 0, answer: '20' });
    expect(r.correct).toBe(false);
    expect(r.progress.parts.ts ?? []).toEqual([]);
    r = act(data, p, { type: 'part', stepId: 'ts', index: 1, answer: '60' });
    expect(r.correct).toBeNull();
    p = act(data, p, { type: 'part', stepId: 'ts', index: 0, answer: '60' }).progress;
    expect(act(data, p, { type: 'next', stepId: 'ts' }).progress.done).not.toContain('ts');
    p = act(data, p, { type: 'part', stepId: 'ts', index: 1, answer: '95' }).progress;
    expect(p.parts.ts).toEqual([0, 1]);
    expect(act(data, p, { type: 'next', stepId: 'ts' }).progress.done).toContain('ts');
  });

  it('bandet: lådan avslöjas först när saken är sorterad', () => {
    let p = reachedAt(data, 'bn');
    const before = adventureView(data, p, false).steps.at(-1) as { things: { bin: number | null; reply: string }[]; belt: number[] };
    expect(before.things.every((t) => t.bin === null && t.reply === '')).toBe(true);
    expect([...before.belt].sort()).toEqual([0, 1, 2, 3]);
    expect(act(data, p, { type: 'part', stepId: 'bn', index: 0, answer: '1' }).correct).toBe(false);
    p = act(data, p, { type: 'part', stepId: 'bn', index: 0, answer: '0' }).progress;
    const after = adventureView(data, p, false).steps.at(-1) as { things: { bin: number | null; reply: string }[] };
    expect(after.things[0]).toMatchObject({ bin: 0, reply: 'Svar 0' });
    expect(after.things[1].bin).toBeNull();
  });

  it('melodin: facit och svar skickas först när omgången är löst', () => {
    let p = reachedAt(data, 'md');
    let v = adventureView(data, p, false).steps.at(-1) as { tunes: { correct: number | null; reply: string; notes: unknown[] }[] };
    expect(v.tunes.map((t) => t.correct)).toEqual([null, null]);
    expect(v.tunes[0].notes).toHaveLength(2);
    expect(act(data, p, { type: 'part', stepId: 'md', index: 0, answer: '0' }).correct).toBe(false);
    p = act(data, p, { type: 'part', stepId: 'md', index: 0, answer: '2' }).progress;
    v = adventureView(data, p, false).steps.at(-1) as typeof v;
    expect(v.tunes[0]).toMatchObject({ correct: 2, reply: 'Rätt' });
    expect(v.tunes[1].correct).toBeNull();
  });
});

describe('grund 16–20: utökningar och nya teman', () => {
  it('find, sequence och stage har säkra standardvärden', () => {
    const d = adventureSchema.parse({
      title: 'x',
      steps: [
        { id: 'f', kind: 'find', items: [{ name: 'a', x: 1, y: 1 }, { name: 'b', x: 2, y: 2 }] },
        { id: 's', kind: 'sequence', sequences: [[0, 1]] },
        { id: 'st', kind: 'story', stage: { effects: [{ kind: 'ghost', x: 0, y: 0, w: 50, h: 50 }, { kind: 'warm', x: 0, y: 0, w: 100, h: 100 }, { kind: 'portal', x: 0, y: 0, w: 50, h: 50 }, { kind: 'grain', x: 0, y: 0, w: 100, h: 100 }] } },
      ],
    });
    const f = d.steps[0] as Extract<(typeof d.steps)[number], { kind: 'find' }>;
    expect(f).toMatchObject({ mode: '', decoys: [], glowMediaId: null, intro: '' });
    expect((d.steps[1] as { toneStyle: string; pads: unknown[] }).pads).toEqual([]);
    expect((d.steps[1] as { toneStyle: string }).toneStyle).toBe('sonic');
  });

  it('find med avledare och drift, sequence med ljudreglage', () => {
    const d = adventureSchema.parse({
      title: 'x',
      steps: [
        { id: 'f', kind: 'find', mode: 'drift', glowMediaId: 'bild', intro: 'Leta', items: [{ name: 'a', x: 1, y: 1 }, { name: 'b', x: 2, y: 2 }], decoys: [{ name: 'd', x: 3, y: 3, reply: 'Nej' }] },
        { id: 's', kind: 'sequence', toneStyle: 'ljud', sequences: [[0, 2, 1]], pads: [{ label: 'A', sound: 'pip' }, { label: 'B', sound: 'pip' }, { label: 'C', sound: 'pip' }] },
      ],
    });
    expect(testSolution(d, d.steps[0])).toEqual({ items: [0, 1] });
    const bad = adventureSchema.safeParse({ title: 'x', steps: [{ id: 's', kind: 'sequence', toneStyle: 'ljud', sequences: [[0, 4]], pads: [{ label: 'A' }, { label: 'B' }, { label: 'C' }] }] });
    expect(bad.success).toBe(false);
  });

  it('de fyra nya teman godtas', () => {
    for (const theme of ['burrow', 'dickens', 'cartoon', 'nightmare']) expect(adventureSchema.safeParse({ title: 'x', theme, steps: [{ id: 'a', kind: 'story' }] }).success, theme).toBe(true);
  });

  // Äldre luckor (data/ är inte versionshanterad; finns filerna inte hoppas testet över).
  const dir = join(import.meta.dirname, '..', '..', 'data');
  const doors = existsSync(dir) ? readdirSync(dir).filter((f) => /^lucka\d+.*\.json$/.test(f)) : [];
  it.skipIf(doors.length === 0)('äldre luckors JSON läses in oförändrat och adventureView fungerar för varje steg', () => {
    for (const file of doors) {
      const raw = JSON.parse(readFileSync(join(dir, file), 'utf8')) as { blocks?: { type?: string; data?: unknown }[] };
      for (const block of raw.blocks ?? []) {
        if (block.type !== 'adventure') continue;
        const old = readAdventure(block.data);
        old.steps.forEach((s, i) => {
          const p = emptyProgress();
          p.done = old.steps.slice(0, i).map((x) => x.id);
          expect(() => adventureView(old, p, false), `${file}: ${s.id} (${s.kind})`).not.toThrow();
        });
      }
    }
  });
});
