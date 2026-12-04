/**
 * Quizmotorn: logiken som alla frågesporter delar, oavsett lucka och tema.
 *
 * - Kunskapsquiz (stegtypen quiz): facit, poäng och livlinor avgörs på servern; klienten visar bara.
 * - Personlighetsquiz (stegtypen sorting, t.ex. Sorteringshatten): svaren räknas ihop till en kategori.
 * - Slumpad ordning på svarsalternativen, stabil per fråga så att den inte hoppar vid omritning eller återbesök.
 *
 * UI-delarna (frågeindikator, svarsrutnät, dialogruta, knapprad) finns i quiz/QuizParts.tsx och temats utseende i
 * quiz/themes.tsx och temats CSS. Skapa aldrig en egen quizmotor för en lucka; konfigurera den här.
 */

/** Enkel, deterministisk hash av en sträng (FNV-1a). */
function hash(text: string) {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/**
 * Visningsordningen för n alternativ: index i den ursprungliga listan, i den ordning de ska visas. Samma frö ger
 * alltid samma ordning. Utan shuffle behålls ordningen.
 */
export function displayOrder(n: number, seed: string, shuffle = true): number[] {
  const order = Array.from({ length: n }, (_, i) => i);
  if (!shuffle) return order;
  let state = hash(seed) || 1;
  const random = () => {
    // xorshift32
    state ^= state << 13;
    state ^= state >>> 17;
    state ^= state << 5;
    return (state >>> 0) / 4294967296;
  };
  for (let i = n - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }
  return order;
}

/** Personlighetsquiz: kategorin med flest svar. Vid lika vinner den man valde senast. */
export function categoryResult<R extends { id: string }>(prompts: { options: { result: string }[] }[], results: R[], answers: number[]): R | null {
  const count = new Map<string, number>();
  let lastPick = '';
  answers.forEach((a, q) => {
    const r = prompts[q]?.options[a]?.result;
    if (!r) return;
    count.set(r, (count.get(r) ?? 0) + 1);
    lastPick = r;
  });
  if (!count.size) return null;
  const best = Math.max(...count.values());
  const tied = [...count.entries()].filter(([, n]) => n === best).map(([r]) => r);
  const id = tied.includes(lastPick) ? lastPick : tied[0];
  return results.find((r) => r.id === id) ?? null;
}

/** Poängbaserat resultat: godkänt om man nått gränsen (utan gräns krävs alla rätt). */
export function scoreResult(score: number, total: number, pass: number | null) {
  const needed = pass ?? total;
  return { passed: score >= needed, needed, left: Math.max(0, needed - score) };
}
