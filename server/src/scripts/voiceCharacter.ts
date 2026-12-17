/**
 * Läser in en karaktärs repliker med karaktärens sparade ElevenLabs-röst (röst-id, modell och inställningar i
 * server/src/voice/characters.ts). Bara lokalt; kräver ELEVENLABS_API_KEY i .env. Befintliga filer läses aldrig in
 * igen. Använder inte Voice Design.
 *
 *   npm run voice:character -- --character hatten --sample "Repliken"   ett prov i data/local/rostprov/
 *   npm run voice:character -- --character hatten                      alla repliker som saknar fil
 *   npm run voice:character -- --character hatten --post-only          bara efterbearbetningen (post) på befintliga filer
 *
 * Efterbearbetning (c.post, kräver ffmpeg i PATH): tonhöjd utan tempoändring och ljudnivå som en annan karaktär.
 * Bearbetade filer noteras i data/local/voice-post.json och bearbetas aldrig två gånger. Utan ffmpeg: varning, filen lämnas orörd.
 */
import fs from 'node:fs';
import path from 'node:path';
import { parseArgs } from 'node:util';
import { execFileSync, spawnSync } from 'node:child_process';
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
const { values } = parseArgs({ options: { character: { type: 'string' }, sample: { type: 'string' }, lucka: { type: 'string' }, 'post-only': { type: 'boolean' } } });
const stop = (m: string): never => {
  console.error(m);
  process.exit(1);
};
const key = process.env.ELEVENLABS_API_KEY ?? stop('ELEVENLABS_API_KEY saknas i .env.');
const c = CHARACTERS[values.character ?? ''] ?? stop(`Okänd karaktär: ${values.character}`);
if (!c.voiceId) stop(`${c.name} har ingen sparad röst (voiceId).`);

/** --- Efterbearbetning (c.post) --- */
const DONE = path.resolve('data/local/voice-post.json');
const hasFfmpeg = () => spawnSync('ffmpeg', ['-version'], { stdio: 'ignore' }).status === 0;
/** Integrerad ljudnivå (LUFS) med ffmpeg ebur128. */
function lufs(file: string) {
  const r = spawnSync('ffmpeg', ['-hide_banner', '-nostats', '-i', file, '-af', 'ebur128', '-f', 'null', '-'], { encoding: 'utf8' });
  const m = /I:\s+(-?[\d.]+) LUFS\s*\n\s*Threshold/.exec(r.stderr ?? '') ?? /I:\s+(-?[\d.]+) LUFS/.exec(r.stderr ?? '');
  return m ? Number(m[1]) : null;
}
function postProcess(keys: string[]) {
  const post = c.post;
  if (!post || !keys.length) return;
  if (!hasFfmpeg()) {
    console.warn(`OBS: ffmpeg saknas – efterbearbetningen (${JSON.stringify(post)}) är INTE gjord. Kör igen med --post-only när ffmpeg finns.`);
    return;
  }
  const done: Record<string, string> = fs.existsSync(DONE) ? JSON.parse(fs.readFileSync(DONE, 'utf8')) : {};
  // Målnivån: medelvärdet av referenskaraktärens filer.
  let target: number | null = null;
  const ref = post.levelOf ? CHARACTERS[post.levelOf] : undefined;
  if (ref) {
    const vals = (ref.lines ?? []).map((t) => path.join(OUT, `${voiceKey(t)}.mp3`)).filter((f) => fs.existsSync(f)).map(lufs).filter((v): v is number => v !== null);
    if (vals.length) target = vals.reduce((a, b) => a + b, 0) / vals.length;
  }
  for (const k of keys) {
    if (done[k]) continue;
    const file = path.join(OUT, `${k}.mp3`);
    if (!fs.existsSync(file)) continue;
    const tmp = path.join(OUT, `${k}.post.mp3`);
    const filters: string[] = [];
    if (post.pitch && post.pitch !== 1) filters.push(`asetrate=44100*${post.pitch}`, 'aresample=44100', `atempo=${(1 / post.pitch).toFixed(6)}`);
    execFileSync('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', '-i', file, ...(filters.length ? ['-af', filters.join(',')] : []), '-b:a', '128k', tmp]);
    if (target !== null) {
      const now = lufs(tmp);
      if (now !== null) {
        const tmp2 = path.join(OUT, `${k}.post2.mp3`);
        execFileSync('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', '-i', tmp, '-af', `volume=${(target - now).toFixed(2)}dB`, '-b:a', '128k', tmp2]);
        fs.renameSync(tmp2, tmp);
      }
    }
    fs.renameSync(tmp, file);
    done[k] = `${values.character} ${JSON.stringify(post)} ${new Date().toISOString()}`;
    console.log(`post ${k}`);
  }
  fs.mkdirSync(path.dirname(DONE), { recursive: true });
  fs.writeFileSync(DONE, JSON.stringify(done, null, 1) + '\n');
}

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
    body: JSON.stringify({ text, model_id: c.model ?? 'eleven_multilingual_v2', voice_settings: c.settings, ...(c.language && c.model !== 'eleven_multilingual_v2' ? { language_code: c.language } : {}) }),
  });
  if (!r.ok) stop(`ElevenLabs: ${r.status} ${await r.text()}`);
  bokfor(lucka!, typ, namn, faktisk(r, rostCredits(text, c.model ?? 'eleven_multilingual_v2')), c.model ?? 'eleven_multilingual_v2');
  return Buffer.from(await r.arrayBuffer());
}

if (values['post-only']) {
  postProcess((c.lines ?? []).map(voiceKey));
} else if (values.sample) {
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
  postProcess(saknas.map(voiceKey));
  const files = fs.readdirSync(OUT).filter((f) => /^[0-9a-f]{8}\.(wav|mp3)$/.test(f)).sort();
  fs.writeFileSync(path.join(OUT, 'index.json'), JSON.stringify(files) + '\n');
  console.log(`${n} nya filer (${chars} tecken), ${files.length} filer totalt.`);
}
