import { randomInt } from 'node:crypto';
import { z } from 'zod';

/**
 * Frågesport i flerstegsluckor ("Vem vill bli julmiljonär"): frågor med fyra alternativ i en eller flera rundor,
 * livlinor som delas av alla rundor och ett resultatsteg med gräns för godkänt. Facit, ledtrådar och Spraks
 * telefonsamtal stannar på servern tills de behövs. Allt sparas i mottagarens framsteg, så en omladdning
 * ger varken nya livlinor eller nya chanser.
 */
export const LIFELINES = ['fifty', 'phone', 'albert'] as const;
export type Lifeline = (typeof LIFELINES)[number];
export const OPTION_COUNT = 4;
export const LETTERS = ['A', 'B', 'C', 'D'] as const;

const id = z.string().regex(/^[A-Za-z0-9_-]{1,40}$/);
const str = (max: number) => z.string().trim().max(max).default('');

export const questionSchema = z.object({
  id,
  question: z.string().trim().min(1, 'en fråga saknar text').max(300),
  options: z.array(z.string().trim().min(1, 'ett svarsalternativ är tomt').max(120)).length(OPTION_COUNT, 'varje fråga ska ha fyra alternativ'),
  correct: z.number().int().min(0).max(OPTION_COUNT - 1),
  /** Alberts ledtråd. Hjälper utan att säga svaret. */
  albert: z.string().trim().min(1, 'en fråga saknar Alberts ledtråd').max(400),
  /** Kommentarer efter svaret. Tomma ger en slumpad kommentar i appen. */
  right: str(300),
  wrong: str(300),
  /** Egen replik från Sprak (Ring en vän) om just den här frågan, sägs före hans slutgiltiga svar. Tom = bara standardsamtalet. */
  sprak: str(300),
  /**
   * Ljudklipp till frågan (musikquiz, lucka 13): adress till en ljudfil (t.ex. /julljud/x.mp3 eller /api/media/<id>/file).
   * Tom = ingen spelknapp (alla äldre frågor). audioStart och audioEnd i sekunder; audioEnd 0 = 20 sekunder.
   */
  audio: z.string().trim().max(300).regex(/^(\/[^\s]*)?$/, 'ljudklippet ska vara en adress som börjar med /').default(''),
  audioStart: z.number().min(0).max(3600).default(0),
  audioEnd: z.number().min(0).max(3600).default(0),
});
export type Question = z.output<typeof questionSchema>;

const uses = z.number().int().min(0).max(5);
export const lifelineConfigSchema = z
  .object({ fifty: uses.default(2), phone: uses.default(1), albert: uses.default(2) })
  .default({ fifty: 2, phone: 1, albert: 2 });
export type LifelineConfig = z.output<typeof lifelineConfigSchema>;

/** Egna kommentarer för en lucka: spänning när svaret är låst, och efter rätt eller fel svar. Blandas i webbläsaren med temats och de globala standardkommentarerna. */
const commentList = z.array(z.string().trim().min(1).max(160)).max(20).default([]);
export const quizCommentsSchema = z.object({ suspense: commentList, right: commentList, wrong: commentList }).optional();
export type QuizComments = z.output<typeof quizCommentsSchema>;

export const quizProgressSchema = z.object({
  attempt: z.number().int().min(1).max(9999).default(1),
  /** Valt alternativ per fråga. Ett svar kan inte ändras. */
  answers: z.record(z.string().max(40), z.number().int().min(0).max(OPTION_COUNT - 1)).default({}),
  used: z.object({ fifty: uses.default(0), phone: uses.default(0), albert: uses.default(0) }).default({ fifty: 0, phone: 0, albert: 0 }),
  /** Alternativ som 50/50 tagit bort. */
  removed: z.record(z.string().max(40), z.array(z.number().int().min(0).max(OPTION_COUNT - 1)).max(2)).default({}),
  /** Vilket samtal Sprak höll och vilket fel alternativ han tvekade på. */
  phone: z.record(z.string().max(40), z.object({ script: z.number().int().min(0).max(50), decoy: z.number().int().min(0).max(OPTION_COUNT - 1) })).default({}),
  albert: z.array(z.string().max(40)).max(100).default([]),
});
export type QuizProgress = z.output<typeof quizProgressSchema>;
export const emptyQuiz = (attempt = 1): QuizProgress => ({ attempt, answers: {}, used: { fifty: 0, phone: 0, albert: 0 }, removed: {}, phone: {}, albert: [] });

/** Slumpen kan bytas ut i tester. */
export type Random = (n: number) => number;
export const secureRandom: Random = (n) => randomInt(n);

export interface PhoneLine {
  text: string;
  /** Paus efter repliken, i millisekunder. */
  pause: number;
  /** Robotljud som spelas före repliken. */
  sound: 'compute' | 'glitch' | 'beep' | null;
}

/**
 * Spraks samtal. {D} är ett fel alternativ som han tvekar på, {R} är alltid rätt svar.
 * Den sista repliken innehåller alltid {R}, så slutsvaret blir rätt oavsett variant.
 */
const SCRIPTS: [string, number, PhoneLine['sound']][][] = [
  [
    ['Ja du... Det här var en mycket svår fråga...', 900, 'beep'],
    ['Låt mig bearbeta informationen...', 2600, 'compute'],
    ['Kanske kan det vara {D}... Ja, men det är nog den...', 1200, null],
    ['Nej, vänta! Jag har räknat fel!', 1400, 'glitch'],
    ['Det är faktiskt {R}. Det är mitt slutgiltiga svar!', 0, 'beep'],
  ],
  [
    ['Bzzt... Sprak här, i tornet på Greveholm. Vem ringer så här dags?', 900, 'beep'],
    ['Jaså, ett quiz hos Albert och Herbert! Ett ögonblick, jag smörjer kugghjulen.', 2400, 'compute'],
    ['Mina beräkningar säger {D}... sjuttiotre procent säkert...', 1300, null],
    ['Ojdå. Jean satt visst på min antenn. Ny beräkning...', 2200, 'glitch'],
    ['Nu är jag hundra procent säker: {R}. Det är mitt slutgiltiga svar!', 0, 'beep'],
  ],
  [
    ['Hallå, hallå! Sprak svarar. Batteriet är laddat till fyrtio procent.', 900, 'beep'],
    ['Frågan är... registrerad. Jag söker i minnesbanken...', 2600, 'compute'],
    ['Jag hittade en julskinka, tre spöken och... {D}? Nej, det låter inte rätt.', 1300, null],
    ['Jag frågar min inre miniräknare...', 2000, 'compute'],
    ['Pling! Svaret är {R}. Det är mitt slutgiltiga svar!', 0, 'beep'],
  ],
  [
    ['Pip pip. Robotlinjen, Sprak i luren. Ställ din fråga efter pipet. Piiip.', 1000, 'beep'],
    ['Hmm. Hmm hmm. Jag tänker mycket snabbt, men det tar ändå en stund.', 2400, 'compute'],
    ['Det kan vara {D}... eller... nej...', 1200, null],
    ['Staffan viskar något i bakgrunden. Jag bortser från Staffan.', 1500, 'glitch'],
    ['Mitt slutgiltiga svar är {R}. Hälsa Herbert!', 0, 'beep'],
  ],
];
export const SCRIPT_COUNT = SCRIPTS.length;

/**
 * Hur Sprak svarar i telefon (luckans phoneStyle). standard = de långa samtalen ovan (luckorna 1–8 och 11, oförändrat);
 * kort = tre korta, generiska repliker som fungerar i alla luckor och teman och bara säger bokstaven, så att samma
 * sex inspelningar räcker överallt (PHONE_SHORT_LINES). lucia = fyra lugna, mysiga luciasamtal (LUCIA_SCRIPTS, lucka 13),
 * och katt = fyra kattiga samtal (KATT_SCRIPTS, lucka 14), båda byggda som standard med {D} och {R}.
 */
export const PHONE_STYLES = ['standard', 'kort', 'lucia', 'katt'] as const;
export type PhoneStyle = (typeof PHONE_STYLES)[number];
const SHORT_SCRIPT: [string, number, PhoneLine['sound']][] = [
  ['Hej, Sprak här!', 700, 'beep'],
  ['Sprak är trött. Bip bop.', 900, 'compute'],
  ['Det är alternativ {L}.', 0, 'beep'],
];
/** Luciasamtalen (phoneStyle lucia): Sprak en luciamorgon, varm och lugn. Lika många som SCRIPTS (samma slumptal). */
const LUCIA_SCRIPTS: [string, number, PhoneLine['sound']][][] = [
  [
    ['Bip... God morgon, och glad Lucia! Sprak här, i tornet på Greveholm.', 900, 'beep'],
    ['Jag har tänt ett ljus i fönstret och värmt lite glögg i min oljekanna.', 1800, null],
    ['Låt mig tänka i lugn och ro, som man ska en luciamorgon...', 2600, 'compute'],
    ['Kanske {D}... Nej, det var nog bara saffranet som pratade.', 1300, null],
    ['Nu vet jag. Det är {R}. Det är mitt slutgiltiga svar. Ta en lussekatt från mig!', 0, 'beep'],
  ],
  [
    ['Pip pip! Sprak svarar. Jag har ljuskrona på mig i dag. Fem ljus, alla batteridrivna.', 900, 'beep'],
    ['Ett ögonblick, jag letar i minnesbanken bland julsånger och pepparkaksrecept...', 2600, 'compute'],
    ['Det surrar lite... {D}? Hmm, det känns inte helt rätt i kretsarna.', 1300, null],
    ['Oj, en tärna gick förbi min antenn. Ny beräkning, mjukt och försiktigt...', 2000, 'glitch'],
    ['Där! Svaret är {R}. Det är mitt slutgiltiga svar. God Lucia!', 0, 'beep'],
  ],
  [
    ['Hallå, hallå, en varm hälsning från Sprak! Batteriet är laddat, och hjärtat också.', 900, 'beep'],
    ['Albert och Herbert sover fortfarande. Jag viskar, så att vi inte väcker dem.', 1600, null],
    ['Jag bearbetar frågan... i luciatakt... långsamt och vackert...', 2600, 'compute'],
    ['Det kunde vara {D}... Nej, där brann visst en säkring.', 1300, 'glitch'],
    ['Mitt slutgiltiga svar är {R}. Bip bop, och en stor lussekram!', 0, 'beep'],
  ],
  [
    ['Bzzt... Sprak här. Jag sitter vid fönstret och tittar på snön. Vad mysigt att du ringer!', 1000, 'beep'],
    ['Vet du, jag har bakat lussekatter i natt. De blev lite fyrkantiga, men de doftar gott.', 1800, null],
    ['Nu tänker jag. Kugghjulen snurrar, sakta, som en ljuslåga.', 2600, 'compute'],
    ['Kanske {D}... Nej. Mina ljus fladdrar när jag säger så.', 1300, null],
    ['Nu är jag säker. Det är {R}. Det är mitt slutgiltiga svar. Ha en ljus Lucia!', 0, 'beep'],
  ],
];

/** Kattsamtalen (phoneStyle katt): Sprak har fått en katt på antennen, lucka 14. Lika många som SCRIPTS (samma slumptal). */
const KATT_SCRIPTS: [string, number, PhoneLine['sound']][][] = [
  [
    ['Mjau... Förlåt. Bip! Sprak här, i tornet på Greveholm.', 900, 'beep'],
    ['En katt har lagt sig på min antenn. Den spinner på samma frekvens som jag.', 1600, null],
    ['Jag tänker så tyst jag kan, så att den inte vaknar...', 2600, 'compute'],
    ['Kanske {D}... Nej, det var bara en svans i kretsarna.', 1300, 'glitch'],
    ['Nu vet jag. Det är {R}. Det är mitt slutgiltiga svar. Klappa en katt från mig!', 0, 'beep'],
  ],
  [
    ['Pip pip! Sprak svarar. Är det Åsgränd i Uppsala? Jag hör ända hit att det spinner.', 900, 'beep'],
    ['Ett ögonblick. Jag letar i minnesbanken, under K som i katt...', 2600, 'compute'],
    ['Jag hittar en sardin, ett garnnystan och... {D}? Nej, det låter inte rätt.', 1300, null],
    ['Oj, någon drog i min sladd. Jag misstänker en katt. Ny beräkning...', 2000, 'glitch'],
    ['Där! Svaret är {R}. Det är mitt slutgiltiga svar. God jul till hela gränden!', 0, 'beep'],
  ],
  [
    ['Hallå, hallå! Sprak här. Jag har inte heller någon svans, så jag håller på Pelle.', 900, 'beep'],
    ['Jag putsar nosen och spetsar antennerna...', 2400, 'compute'],
    ['Det kan vara {D}... Nej, det där låter som något Måns har hittat på.', 1300, null],
    ['Jag räknar om. En tass, två tassar, tre tassar, fyra...', 2000, 'compute'],
    ['Mitt slutgiltiga svar är {R}. Bip bop, och en varm kram till Pelle!', 0, 'beep'],
  ],
  [
    ['Bzzt... Sprak i luren. Jag skulle precis slå på teven. Vi behöver värma upp, både den och jag.', 1000, 'beep'],
    ['Frågan är mottagen. Kugghjulen tassar igång, ett i taget...', 2600, 'compute'],
    ['Kanske {D}... Nej. Bilden blev alldeles suddig när jag sa det.', 1300, null],
    ['Jag knackar lite på mig själv. Det brukar hjälpa på gamla apparater.', 1600, 'glitch'],
    ['Nu är bilden klar! Det är {R}. Det är mitt slutgiltiga svar. God natt, och mjau!', 0, 'beep'],
  ],
];

/** Alla repliker det korta samtalet kan ge (för röstinspelningen). */
export const PHONE_SHORT_LINES = [SHORT_SCRIPT[0][0], SHORT_SCRIPT[1][0], ...LETTERS.map((l) => SHORT_SCRIPT[2][0].replace('{L}', l))];

/**
 * Visningsordningen för n alternativ (index i den ursprungliga listan). Måste ge exakt samma ordning som
 * displayOrder i web/src/calendar/adventure/quiz/engine.ts (frö `${stegId}:${frågeId}`), så att bokstaven Sprak
 * säger är den som står på skärmen.
 */
export function displayOrder(n: number, seed: string, shuffle = true): number[] {
  const order = Array.from({ length: n }, (_, i) => i);
  if (!shuffle) return order;
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  let state = h >>> 0 || 1;
  const random = () => {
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

/** Hur alternativen visas: utan order (ingen blandning) gäller listans ordning. */
export const optionLabel = (q: Question, i: number, order?: number[]) => `alternativ ${LETTERS[order ? order.indexOf(i) : i]}, ${q.options[i]}`;

/** order: visningsordningen (displayOrder), så att bokstaven följer de alternativ som faktiskt visas. */
export function phoneCall(q: Question, call: { script: number; decoy: number }, order?: number[], style: PhoneStyle = 'standard'): PhoneLine[] {
  if (style === 'kort') {
    const letter = LETTERS[order ? order.indexOf(q.correct) : q.correct];
    return SHORT_SCRIPT.map(([text, pause, sound]) => ({ text: text.replace('{L}', letter), pause, sound }));
  }
  const scripts = style === 'lucia' ? LUCIA_SCRIPTS : style === 'katt' ? KATT_SCRIPTS : SCRIPTS;
  const base = scripts[call.script % scripts.length];
  // Frågans egen Sprak-replik (valfri) läggs in före det slutgiltiga svaret.
  const script: typeof base = q.sprak ? [...base.slice(0, -1), [q.sprak, 1400, null], base[base.length - 1]] : base;
  return script.map(([text, pause, sound]) => ({
    text: text.replace('{D}', optionLabel(q, call.decoy, order)).replace('{R}', optionLabel(q, q.correct, order)),
    pause,
    sound,
  }));
}

const wrongOptions = (q: Question) => Array.from({ length: OPTION_COUNT }, (_, i) => i).filter((i) => i !== q.correct);

/** Använder en livlina på en obesvarad fråga. Returnerar false om den inte får användas. */
export function useLifeline(q: Question, quiz: QuizProgress, lifeline: Lifeline, config: LifelineConfig, random: Random = secureRandom): boolean {
  if (quiz.answers[q.id] !== undefined || quiz.used[lifeline] >= config[lifeline]) return false;
  if (lifeline === 'fifty') {
    if (quiz.removed[q.id]) return false;
    const wrong = wrongOptions(q);
    const keep = wrong[random(wrong.length)];
    quiz.removed[q.id] = wrong.filter((i) => i !== keep);
  } else if (lifeline === 'phone') {
    if (quiz.phone[q.id]) return false;
    const removed = quiz.removed[q.id] ?? [];
    const left = wrongOptions(q).filter((i) => !removed.includes(i));
    quiz.phone[q.id] = { script: random(SCRIPTS.length), decoy: left[random(left.length)] };
  } else {
    if (quiz.albert.includes(q.id)) return false;
    quiz.albert.push(q.id);
  }
  quiz.used[lifeline] += 1;
  return true;
}

export function lifelinesLeft(quiz: QuizProgress, config: LifelineConfig) {
  return Object.fromEntries(LIFELINES.map((l) => [l, { left: Math.max(0, config[l] - quiz.used[l]), total: config[l] }])) as Record<Lifeline, { left: number; total: number }>;
}

/** Frågan så som mottagaren får den. Facit och kommentarer följer först med svaret. */
export function questionView(q: Question, quiz: QuizProgress, order?: number[], phoneStyle: PhoneStyle = 'standard') {
  const picked = quiz.answers[q.id] ?? null;
  const removed = quiz.removed[q.id] ?? [];
  const answered = picked !== null;
  return {
    id: q.id,
    question: q.question,
    audio: q.audio ? { src: q.audio, start: q.audioStart, end: q.audioEnd || q.audioStart + 20 } : null,
    options: q.options.map((o, i) => (!answered && removed.includes(i) ? null : o)),
    removed,
    picked,
    correct: answered ? q.correct : null,
    comment: answered ? (picked === q.correct ? q.right : q.wrong) : null,
    albert: quiz.albert.includes(q.id) ? q.albert : null,
    phone: quiz.phone[q.id] ? phoneCall(q, quiz.phone[q.id], order, phoneStyle) : null,
  };
}
