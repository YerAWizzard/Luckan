/**
 * Budgetriktmärke för ElevenLabs: 500 credits per lucka (varning vid överskridande, ingen spärr). Varje betalt anrop bokförs i data/credits.jsonl
 * (en rad per anrop). Skripten kontrollerar hela den planerade körningen före första anropet.
 *
 *   npx tsx server/src/scripts/creditBudget.ts     en rad per lucka: förbrukat och kvar
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const BUDGET = 500;

// OBS: Alla kostnader nedan är UPPSKATTNINGAR (ej verifierade mot ElevenLabs prislista). Faktisk kostnad från
// svarshuvudet character-cost används när den finns. Välj hellre för högt än för lågt.
/** Credits per tecken för röst (eleven_v3, multilingual_v2 m.fl.). */
export const CREDITS_PER_CHAR = 1;
/** Credits per tecken för flash/turbo-modeller (uppskattat 0,5). */
export const CREDITS_PER_CHAR_FLASH = 0.5;
/** Ljudeffekt: konservativt credits per sekund när längd anges. */
export const SFX_CREDITS_PER_SECOND = 40;
/** Ljudeffekt utan angiven längd (automatisk längd). */
export const SFX_CREDITS_DEFAULT = 200;
/** Röstdesign: credits per tecken i provtexten, per variant. */
export const DESIGN_CREDITS_PER_CHAR = 1;

export type Typ = 'rost' | 'prov' | 'design' | 'effekt';
export interface Rad { at: string; lucka: number; typ: Typ; namn: string; credits: number; not?: string }

let ligg = path.resolve('data/credits.jsonl');
/** Åsidosätter liggarens sökväg (används i test). */
export function setLedger(p: string) {
  ligg = p;
}

/** Credits för röstrepliker: 0,5 per tecken för flash/turbo, annars 1 (det försiktiga värdet). */
export function rostCredits(text: string, model?: string) {
  return Math.ceil([...text].length * (/flash|turbo/i.test(model ?? '') ? CREDITS_PER_CHAR_FLASH : CREDITS_PER_CHAR));
}
export const effektCredits = (sekunder?: number) => (sekunder && sekunder > 0 ? Math.ceil(sekunder * SFX_CREDITS_PER_SECOND) : SFX_CREDITS_DEFAULT);
/** Utan provtext skriver ElevenLabs en egen, upp till cirka 1000 tecken: räkna med det, så att spärren aldrig ser 0. */
export const designCredits = (text: string) => Math.ceil(([...text].length || 1000) * DESIGN_CREDITS_PER_CHAR);

/** Läser liggaren. Saknad fil = tom. En trasig rad ger fel (ignoreras aldrig tyst). */
export function lasLiggare(): Rad[] {
  if (!fs.existsSync(ligg)) return [];
  const rader: Rad[] = [];
  fs.readFileSync(ligg, 'utf8').split(/\r?\n/).forEach((rad, i) => {
    if (!rad.trim()) return;
    let r: Rad;
    try {
      r = JSON.parse(rad) as Rad;
    } catch {
      throw new Error(`Trasig rad ${i + 1} i ${ligg}: ${rad.slice(0, 80)}`);
    }
    if (!Number.isInteger(r?.lucka) || typeof r.credits !== 'number' || !Number.isFinite(r.credits)) throw new Error(`Trasig rad ${i + 1} i ${ligg} (lucka eller credits saknas).`);
    rader.push(r);
  });
  return rader;
}

export function forbrukat(lucka: number) {
  return lasLiggare().filter((r) => r.lucka === lucka).reduce((s, r) => s + r.credits, 0);
}

/** 500 credits per lucka är ett riktmärke, inte ett tak: överskrids det skrivs en varning och anropen görs ändå. */
export function kontrollera(lucka: number, planerat: number) {
  const f = forbrukat(lucka);
  if (f + planerat > BUDGET) {
    console.warn(`Varning: lucka ${lucka} överskrider riktmärket ${BUDGET} credits (förbrukat ${f}, planerat ${planerat}, ${f + planerat - BUDGET} över).`);
  }
}

export function bokfor(lucka: number, typ: Typ, namn: string, credits: number, not = '') {
  fs.mkdirSync(path.dirname(ligg), { recursive: true });
  const rad: Rad = { at: new Date().toISOString(), lucka, typ, namn, credits, not };
  fs.appendFileSync(ligg, JSON.stringify(rad) + '\n');
}

/** Tolkar --lucka (heltal ≥ 1). */
export function luckaFran(v: string | undefined): number | undefined {
  if (v === undefined) return undefined;
  const n = Number(v);
  if (!Number.isInteger(n) || n < 1) throw new Error(`Ogiltigt --lucka: ${v}`);
  return n;
}

/** Faktisk kostnad från svarshuvudet character-cost, annars uppskattningen. */
export function faktisk(r: { headers: { get(n: string): string | null } }, uppskattad: number) {
  const h = Number(r.headers.get('character-cost'));
  return Number.isFinite(h) && h > 0 ? h : uppskattad;
}

/** För skripten: kontrollerar planen eller avslutar med felkod utan att något anrop gjorts. */
export function spärr(lucka: number | undefined, planerat: number) {
  if (planerat <= 0) return;
  try {
    if (lucka === undefined) throw new Error('--lucka N krävs när ett betalt anrop ska göras. Inga anrop görs.');
    kontrollera(lucka, planerat);
  } catch (e) {
    console.error((e as Error).message);
    process.exit(1);
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const per = new Map<number, number>();
  for (const r of lasLiggare()) per.set(r.lucka, (per.get(r.lucka) ?? 0) + r.credits);
  if (!per.size) console.log('Inga bokförda anrop.');
  for (const [l, f] of [...per].sort((a, b) => a[0] - b[0])) console.log(`Lucka ${l}: förbrukat ${f}, riktmärke ${BUDGET}, kvar ${BUDGET - f}`);
}
