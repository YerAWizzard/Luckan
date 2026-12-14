/**
 * Skapar en ljudeffekt med ElevenLabs Sound Effects och sparar den i det gemensamma ljudbiblioteket (web/public/julljud).
 * Registrera sedan effekten i web/src/calendar/sound.ts (Effect, EFFECT_VOLUME) och i docs/MODULES.md och SOUND-CREDITS.md.
 *
 *   npm run sfx -- --name trollstav-ratt --seconds 1.3 --text "magic wand ..." [--influence 0.6] [--loop]
 *   --loop ger en sömlös slinga (atmosfärer i AMBIENCES).
 */
import fs from 'node:fs';
import path from 'node:path';
import { parseArgs } from 'node:util';
import { bokfor, effektCredits, faktisk, luckaFran, spärr } from './creditBudget.js';

const { values } = parseArgs({
  options: { name: { type: 'string' }, text: { type: 'string' }, seconds: { type: 'string' }, influence: { type: 'string' }, loop: { type: 'boolean' }, lucka: { type: 'string' } },
});
const key = process.env.ELEVENLABS_API_KEY;
if (!key) throw new Error('ELEVENLABS_API_KEY saknas i .env');
if (!values.name || !/^[a-z0-9-]{2,40}$/.test(values.name) || !values.text) throw new Error('--name (a-z, 0-9, -) och --text krävs');

// Budgetspärr före anropet (alltid ett betalt anrop).
const planerat = effektCredits(values.seconds ? Number(values.seconds) : undefined);
spärr(luckaFran(values.lucka), planerat);

const r = await fetch('https://api.elevenlabs.io/v1/sound-generation?output_format=mp3_44100_128', {
  method: 'POST',
  headers: { 'xi-api-key': key, 'Content-Type': 'application/json' },
  body: JSON.stringify({
    text: values.text,
    duration_seconds: values.seconds ? Number(values.seconds) : undefined,
    prompt_influence: values.influence ? Number(values.influence) : 0.6,
    ...(values.loop ? { loop: true, model_id: 'eleven_text_to_sound_v2' } : {}),
  }),
});
if (!r.ok) throw new Error(`ElevenLabs svarade ${r.status}: ${(await r.text()).slice(0, 300)}`);
bokfor(luckaFran(values.lucka)!, 'effekt', values.name, faktisk(r, planerat));
const out = path.join('web', 'public', 'julljud', `${values.name}.mp3`);
fs.writeFileSync(out, Buffer.from(await r.arrayBuffer()));
console.log(`Sparad: ${out}`);
