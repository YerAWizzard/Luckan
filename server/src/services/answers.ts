/** Snäll rättning av fria svar: gemener, skiljetecken, böjning, artikel, prickar och små stavfel förlåts. */

const ARTICLE = /^(en|ett|den|det|de)\s+(?=\S)/u;
const ENDINGS = ['n', 'en', 'et', 't', 'r', 'ar', 'er', 'or', 'na', 'arna', 'erna', 'orna'];
/** Kortare ord än så här måste stavas rätt, annars kan ett annat ord slinka igenom. */
const TYPO_LENGTH = 7;
const TWO_TYPOS_LENGTH = 10;

const clean = (v: string) =>
  v
    .trim()
    .toLocaleLowerCase('sv-SE')
    .replace(ARTICLE, '')
    .normalize('NFD')
    .replace(/[^\p{L}\p{N}]/gu, '');

/** Ordet och dess vanliga böjningar, även med s i genitiv: timme, timmen, timmar, timmarnas. */
function forms(word: string) {
  const out = new Set([word]);
  if (/\p{N}/u.test(word) || word.length < 3) return out;
  const stems = [word];
  if (/[ae]$/.test(word)) stems.push(word.slice(0, -1));
  if (/[^aeiouy]e[lnr]$/.test(word)) stems.push(word.slice(0, -2) + word.slice(-1));
  for (const s of stems) for (const e of ENDINGS) out.add(s + e);
  for (const f of [...out]) out.add(f + 's');
  return out;
}

/** Antal fel att tillåta: tillägg, bortfall, byte eller två omkastade tecken räknas som ett. */
function distance(a: string, b: string) {
  const d = Array.from({ length: a.length + 1 }, (_, i) => Array.from({ length: b.length + 1 }, (_, j) => (i && j ? 0 : i + j)));
  for (let i = 1; i <= a.length; i++)
    for (let j = 1; j <= b.length; j++) {
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
    }
  return d[a.length][b.length];
}

export function sameAnswer(given: string, expected: string): boolean {
  const a = clean(given);
  const b = clean(expected);
  if (a === '' || b === '') return false;
  // Åt båda hållen, så att facit lika gärna kan stå i bestämd form.
  if (a === b || forms(b).has(a) || forms(a).has(b)) return true;
  if (b.length < TYPO_LENGTH || /\p{N}/u.test(a + b)) return false;
  const allowed = b.length >= TWO_TYPOS_LENGTH ? 2 : 1;
  if (Math.abs(a.length - b.length) > allowed + 5) return false;
  return [...forms(b)].some((f) => distance(a, f) <= allowed);
}
