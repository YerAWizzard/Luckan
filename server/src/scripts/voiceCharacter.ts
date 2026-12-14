/**
 * Läser in en karaktärs repliker med karaktärens sparade ElevenLabs-röst (röst-id, modell och inställningar i
 * server/src/voice/characters.ts). Bara lokalt; kräver ELEVENLABS_API_KEY i .env. Befintliga filer läses aldrig in
 * igen. Använder inte Voice Design.
 *
 *   npm run voice:character -- --character hatten --sample "Repliken"   ett prov i data/local/rostprov/
 *   npm run voice:character -- --character hatten                      alla repliker som saknar fil
 */
import fs from 'node:fs';
import path from 'node:path';
import { parseArgs } from 'node:util';
import { CHARACTERS } from '../voice/characters.js';
import { bokfor, faktisk, luckaFran, rostCredits, spärr } from './creditBudget.js';

const OUT = path.resolve('web/public/julljud/rost');
/** Samma kontrollsumma som voiceKey i webbläsaren (calendar/voice.ts) och i voiceLines.ts. */
function voiceKey(text: string) {
  let h = 0x811c9dc5;
  for (const ch of text.normalize('NFC')) {
    h ^= ch.codePointAt(0)!;
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h.toString(16).padStart(8, '0');
}
const { values } = parseArgs({ options: { character: { type: 'string' }, sample: { type: 'string' }, lucka: { type: 'string' } } });
const stop = (m: string): never => {
  console.error(m);
  process.exit(1);
};
const key = process.env.ELEVENLABS_API_KEY ?? stop('ELEVENLABS_API_KEY saknas i .env.');
const c = CHARACTERS[values.character ?? ''] ?? stop(`Okänd karaktär: ${values.character}`);
if (!c.voiceId) stop(`${c.name} har ingen sparad röst (voiceId).`);

let lucka: number | undefined;
try {
  lucka = luckaFran(values.lucka);
} catch (e) {
  stop((e as Error).message);
}

/** Skickar en replik och bokför kostnaden (faktisk från character-cost, annars uppskattad). */
async function tts(text: string, typ: 'rost' | 'prov', namn: string) {
  const r = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${c.voiceId}?output_format=mp3_44100_128`, {
    method: 'POST',
    headers: { 'xi-api-key': key, 'Content-Type': 'application/json' },
    body: JSON.stringify({ text, model_id: c.model ?? 'eleven_multilingual_v2', voice_settings: c.settings, language_code: c.language }),
  });
  if (!r.ok) stop(`ElevenLabs: ${r.status} ${await r.text()}`);
  bokfor(lucka!, typ, namn, faktisk(r, rostCredits(text, c.model ?? 'eleven_multilingual_v2')), c.model ?? 'eleven_multilingual_v2');
  return Buffer.from(await r.arrayBuffer());
}

if (values.sample) {
  spärr(lucka, rostCredits(values.sample, c.model ?? 'eleven_multilingual_v2'));
  const dir = path.resolve('data/local/rostprov');
  fs.mkdirSync(dir, { recursive: true });
  const file = path.join(dir, `${values.character}-prov.mp3`);
  fs.writeFileSync(file, await tts(values.sample, 'prov', values.character!));
  console.log(`Prov: ${file} (${values.sample.length} tecken)`);
} else {
  let n = 0;
  let chars = 0;
  const saknas = (c.lines ?? []).filter((text) => !['mp3', 'wav'].some((e) => fs.existsSync(path.join(OUT, `${voiceKey(text)}.${e}`))));
  // Hela körningen kontrolleras mot budgeten före första anropet.
  spärr(lucka, saknas.reduce((s, t) => s + rostCredits(c.say?.[t] ?? t, c.model ?? 'eleven_multilingual_v2'), 0));
  for (const text of saknas) {
    const k = voiceKey(text);
    fs.writeFileSync(path.join(OUT, `${k}.mp3`), await tts(c.say?.[text] ?? text, 'rost', `${values.character}:${k}`));
    n++;
    chars += text.length;
    console.log(`${k}  ${text}`);
  }
  const files = fs.readdirSync(OUT).filter((f) => /^[0-9a-f]{8}\.(wav|mp3)$/.test(f)).sort();
  fs.writeFileSync(path.join(OUT, 'index.json'), JSON.stringify(files) + '\n');
  console.log(`${n} nya filer (${chars} tecken), ${files.length} filer totalt.`);
}
