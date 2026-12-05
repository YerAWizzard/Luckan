import type { ComponentType } from 'react';
import type { AdventureTheme, Lifeline, PhoneLine, QuizComments, QuizQuestionView } from '../../../types';

/**
 * Det som skiljer en frågesport från en annan. Själva quizet (frågestege, livlinor, låst svar, facit och
 * kommentarer) finns i quiz/Quiz.tsx och används av alla luckor; ett tema byter bara namn, figurer, ljud och pynt.
 * Lägg ett nytt tema i quiz/themes.tsx.
 */
export interface QuizTheme {
  /** Namn och ikon på livlinorna. "albert" är livlinan "Fråga programledaren" i datan. */
  lifelines: Record<Lifeline, { icon: string; label: string }>;
  /** Temats egna kommentarer, blandas med luckans och de globala. */
  comments?: QuizComments;
  /** Visar programledarens ledtråd. */
  Hint: ComponentType<{ text: string }>;
  /** Körs när ledtråden begärs, t.ex. en replik. */
  onHint?: () => void;
  /** Telefonsamtalet till vännen. Sista repliken är alltid rätt svar. */
  Call: ComponentType<{ question: QuizQuestionView; lines: PhoneLine[]; onClose: () => void }>;
  /** Vem som svarade i telefon, för anteckningen efter samtalet. */
  friend: string;
  /** Pynt inne i quizrutan. */
  Decor?: ComponentType;
  /** Ljud: låst svar, facit och 50/50. */
  sounds: { lock(): void; /** Pynt när svaret avslöjas; svarsljudet kommer från answerSound. */ reveal(correct: boolean): void; fifty(): void };
  /** Text om julklappen i frågestegen. */
  prize?: string;
}

export type QuizThemes = Partial<Record<AdventureTheme, QuizTheme>>;
