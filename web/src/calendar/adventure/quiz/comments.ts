import type { QuizCommentKind, QuizComments } from '../../../types';

/**
 * Globala standardkommentarer för alla frågesporter i kalendern. Ett tema (t.ex. Albert & Herbert) och varje lucka
 * kan lägga till egna; alla källor blandas och slumpas, och samma kommentar visas aldrig två gånger i rad.
 */
export const DEFAULT_COMMENTS: Record<QuizCommentKind, string[]> = {
  suspense: [
    'Spänningen är olidlig!',
    'Tror du att du valde rätt?',
    'Nu håller vi tummarna!',
    'Vågar vi hoppas på rätt svar?',
    'Oj, oj, oj... nu gäller det!',
    'Är det ditt slutgiltiga svar?',
    'Hela verkstaden håller andan...',
    'Trumvirvel, tack!',
  ],
  right: ['Helt rätt!', 'Klockrent!', 'Snyggt, det satt!', 'Där satt den!', 'Bravo, du kan det här!', 'Rätt som en julklapp!'],
  wrong: ['Tyvärr, den satt inte.', 'Nära, men inte rätt den här gången.', 'Ojdå! Nästa fråga går bättre.', 'Fel, men det var modigt gissat!', 'Aj då, den var klurig.', 'Inte riktigt, men vi kör vidare!'],
};

const last = new Map<QuizCommentKind, string>();

/** Slumpar en kommentar ur alla källor (luckans, temats och de globala) utan att upprepa den förra. */
export function pickComment(kind: QuizCommentKind, ...sources: (QuizComments | null | undefined)[]) {
  const pool = [...new Set([...sources.flatMap((s) => s?.[kind] ?? []), ...DEFAULT_COMMENTS[kind]].map((c) => c.trim()).filter(Boolean))];
  const choices = pool.length > 1 ? pool.filter((c) => c !== last.get(kind)) : pool;
  const pick = choices[Math.floor(Math.random() * choices.length)] ?? '';
  last.set(kind, pick);
  return pick;
}
