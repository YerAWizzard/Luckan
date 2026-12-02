/**
 * Listar alla repliker som Sprak (Ring en vän) och Albert kan säga i en frågesportlucka och kan låta en extern
 * talsyntes läsa in dem som färdiga ljudfiler. Webbläsaren spelar filen vars namn är textens kontrollsumma
 * (voiceKey i web/src/calendar/adventure/albert/albertAudio.ts); saknas filen används talsyntesen som reserv.
 *
 *   npm run voice:lines -- --file data/lucka3-albert.json            visar replikerna och antalet tecken
 *   npm run voice:lines -- --file data/lucka3-albert.json --generate läser in de filer som saknas
 *
 * --generate kräver ELEVENLABS_API_KEY och ELEVENLABS_VOICE_ID i .env (ELEVENLABS_ALBERT_VOICE_ID valfritt).
 * Filerna hamnar i web/public/julljud/rost/ tillsammans med index.json. Ändras en fråga behöver bara den
 * frågans repliker läsas in på nytt.
 */
import fs from 'node:fs';
import path from 'node:path';
import { parseArgs } from 'node:util';
import { z } from 'zod';
import { questionSchema, phoneCall, SCRIPT_COUNT, OPTION_COUNT, type Question } from '../services/quiz.js';

const OUT = path.resolve('web/public/julljud/rost');
const ALBERT_LINES = ['Hebbe lille!'];

/** Samma kontrollsumma som voiceKey i webbläsaren (FNV-1a, 32 bitar). */
export function voiceKey(text: string) {
  let h = 0x811c9dc5;
  for (const c of text.normalize('NFC')) {
    h ^= c.codePointAt(0)!;
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h.toString(16).padStart(8, '0');
}

const { values } = parseArgs({ options: { file: { type: 'string' }, generate: { type: 'boolean' } } });
if (!values.file) {
  console.error('--file krävs');
  process.exit(1);
}

const input = z
  .object({ blocks: z.array(z.object({ type: z.string(), data: z.any() })) })
  .parse(JSON.parse(fs.readFileSync(values.file, 'utf8')));
const questions: Question[] = input.blocks
  .filter((b) => b.type === 'adventure')
  .flatMap((b) => (b.data.steps ?? []) as { kind: string; questions?: unknown[] }[])
  .filter((s) => s.kind === 'quiz')
  .flatMap((s) => (s.questions ?? []).map((q) => questionSchema.parse(q)));

const lines = new Map<string, { text: string; who: 'sprak' | 'albert' }>();
for (const q of questions) {
  for (let script = 0; script < SCRIPT_COUNT; script++) {
    for (let decoy = 0; decoy < OPTION_COUNT; decoy++) {
      if (decoy === q.correct) continue;
      for (const l of phoneCall(q, { script, decoy })) lines.set(voiceKey(l.text), { text: l.text, who: 'sprak' });
    }
  }
}
for (const text of ALBERT_LINES) lines.set(voiceKey(text), { text, who: 'albert' });

const chars = [...lines.values()].reduce((n, l) => n + l.text.length, 0);
console.log(`${lines.size} repliker, ${chars} tecken, ${questions.length} frågor.`);

if (!values.generate) {
  for (const [key, l] of lines) console.log(`${key}  ${l.who.padEnd(6)} ${l.text}`);
  process.exit(0);
}

const apiKey = process.env.ELEVENLABS_API_KEY;
const voices = { sprak: process.env.ELEVENLABS_VOICE_ID, albert: process.env.ELEVENLABS_ALBERT_VOICE_ID ?? process.env.ELEVENLABS_VOICE_ID };
if (!apiKey || !voices.sprak) {
  console.error('ELEVENLABS_API_KEY och ELEVENLABS_VOICE_ID saknas i .env.');
  process.exit(1);
}
fs.mkdirSync(OUT, { recursive: true });

// Sprak: jämn och mekanisk, med pauser där texten har tre punkter. Albert: varmare och mer levande.
const SETTINGS = {
  sprak: { stability: 0.9, similarity_boost: 0.6, style: 0, use_speaker_boost: false, speed: 0.9 },
  albert: { stability: 0.45, similarity_boost: 0.75, style: 0.35, use_speaker_boost: true, speed: 0.95 },
};
let made = 0;
for (const [key, l] of lines) {
  const file = path.join(OUT, `${key}.mp3`);
  if (fs.existsSync(file)) continue;
  const res = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${voices[l.who]}?output_format=mp3_44100_128`, {
    method: 'POST',
    headers: { 'xi-api-key': apiKey, 'content-type': 'application/json', accept: 'audio/mpeg' },
    body: JSON.stringify({ text: l.text, model_id: 'eleven_multilingual_v2', voice_settings: SETTINGS[l.who] }),
  });
  if (!res.ok) {
    console.error(`Misslyckades (${res.status}) för "${l.text}": ${(await res.text()).slice(0, 300)}`);
    process.exit(1);
  }
  fs.writeFileSync(file, Buffer.from(await res.arrayBuffer()));
  made++;
  console.log(`${key}  ${l.text}`);
}
const present = [...lines.keys()].filter((k) => fs.existsSync(path.join(OUT, `${k}.mp3`)));
fs.writeFileSync(path.join(OUT, 'index.json'), JSON.stringify(present) + '\n');
console.log(`${made} nya filer, ${present.length} av ${lines.size} finns.`);
