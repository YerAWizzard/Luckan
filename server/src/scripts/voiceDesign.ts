/**
 * Designade karaktärsröster med ElevenLabs Voice Design (återanvändbart, profiler i server/src/voice/characters.ts).
 * Kräver ELEVENLABS_API_KEY i .env. Kör bara lokalt (TEST); filerna och röstvalen ligger i data/local (inte i git).
 *
 *   npm run voice:design -- --character hatten                    ett röstprov per variant (data/local/rostprov/)
 *   npm run voice:design -- --character hatten --approve finurlig sparar varianten som röst i ElevenLabs
 *
 * Godkända röster listas i data/local/voices.json ({ "hatten": "<voice_id>" }) och används sedan av
 * npm run voice:lines för karaktärens repliker. Inga repliker genereras här.
 */
import fs from 'node:fs';
import path from 'node:path';
import { parseArgs } from 'node:util';
import { CHARACTERS } from '../voice/characters.js';
import { bokfor, designCredits, faktisk, luckaFran, spärr } from './creditBudget.js';

const API = 'https://api.elevenlabs.io/v1';
const OUT = path.resolve('data/local/rostprov');
const VOICES = path.resolve('data/local/voices.json');

const { values } = parseArgs({ options: { character: { type: 'string' }, approve: { type: 'string' }, lucka: { type: 'string' } } });
const key = process.env.ELEVENLABS_API_KEY;
const stop = (m: string): never => {
  console.error(m);
  process.exit(1);
};
if (!key) stop('ELEVENLABS_API_KEY saknas i .env.');
const character = CHARACTERS[values.character ?? ''] ?? stop(`Okänd karaktär. Välj bland: ${Object.keys(CHARACTERS).join(', ')}`);

let lucka: number | undefined;
try {
  lucka = luckaFran(values.lucka);
} catch (e) {
  stop((e as Error).message);
}

async function call(url: string, body: unknown, bokforSom?: { namn: string; credits: number }) {
  const r = await fetch(API + url, { method: 'POST', headers: { 'xi-api-key': key!, 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  if (!r.ok) stop(`ElevenLabs ${url}: ${r.status} ${await r.text()}`);
  if (bokforSom) bokfor(lucka!, 'design', bokforSom.namn, faktisk(r, bokforSom.credits));
  return r.json() as Promise<Record<string, unknown>>;
}

fs.mkdirSync(OUT, { recursive: true });
const metaFile = path.join(OUT, `${values.character}.json`);

if (values.approve) {
  const meta = JSON.parse(fs.readFileSync(metaFile, 'utf8')) as Record<string, { generated_voice_id: string; description: string }>;
  const chosen = meta[values.approve] ?? stop(`Inget prov ${values.approve}. Finns: ${Object.keys(meta).join(', ')}`);
  const res = await call('/text-to-voice', { voice_name: `${character.name} (${values.approve})`, voice_description: chosen.description, generated_voice_id: chosen.generated_voice_id });
  const voices = fs.existsSync(VOICES) ? JSON.parse(fs.readFileSync(VOICES, 'utf8')) : {};
  voices[values.character!] = res.voice_id;
  fs.writeFileSync(VOICES, JSON.stringify(voices, null, 2) + '\n');
  console.log(`${character.name}: rösten ${values.approve} är sparad (${String(res.voice_id)}).`);
} else {
  const meta: Record<string, { generated_voice_id: string; description: string; file: string }> = {};
  // Hela körningen kontrolleras före första anropet (en förhandsvisning per variant, räknat på provtextens längd).
  spärr(lucka, character.variants.length * designCredits(character.sample));
  for (const v of character.variants) {
    // En förhandsvisning per variant räcker för provet (sparar krediter i gratisversionen).
    const res = await call('/text-to-voice/design', { voice_description: v.description, text: character.sample, model_id: 'eleven_multilingual_ttv_v2' }, { namn: `${values.character}-${v.id}`, credits: designCredits(character.sample) });
    const preview = (res.previews as { audio_base_64: string; generated_voice_id: string }[] | undefined)?.[0] ?? stop(`Inget prov för ${v.id}.`);
    const file = path.join(OUT, `${values.character}-${v.id}.mp3`);
    fs.writeFileSync(file, Buffer.from(preview.audio_base_64, 'base64'));
    meta[v.id] = { generated_voice_id: preview.generated_voice_id, description: v.description, file };
    console.log(`${v.label}: ${file}`);
  }
  fs.writeFileSync(metaFile, JSON.stringify(meta, null, 2) + '\n');
  console.log('Lyssna och godkänn med --approve <variant>.');
}
