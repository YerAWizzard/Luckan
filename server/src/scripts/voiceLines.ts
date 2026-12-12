/**
 * Listar alla repliker som Sprak (Ring en vän) och Albert kan säga i frågesportluckor och läser in dem som färdiga
 * ljudfiler med Piper (offline, svensk röst sv_SE-nst-medium). Ingen talsyntes körs i PROD: webbläsaren spelar filen
 * vars namn är textens kontrollsumma (voiceKey i albertAudio.ts). Saknas filen används webbläsarens talsyntes.
 *
 *   npm run voice:lines -- --file data/lucka3-albert.json             visar replikerna
 *   npm run voice:lines -- --file data/lucka3-albert.json --generate  läser in de filer som saknas
 *
 * --generate kräver Piper i PIPER_HOME (standard %LOCALAPPDATA%/adventskalendern-piper: venv/ och model/), se
 * docs/SOUND-CREDITS.md. Filerna hamnar i web/public/julljud/rost/ med index.json. Samma text ger samma fil, så
 * repliker återanvänds mellan luckor; ändras en fråga läses bara de nya replikerna in.
 */
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { parseArgs } from 'node:util';
import { z } from 'zod';
import { questionSchema, phoneCall, displayOrder, SCRIPT_COUNT, OPTION_COUNT, PHONE_SHORT_LINES, type PhoneStyle, type Question } from '../services/quiz.js';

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
// Med blandade alternativ säger Sprak den bokstav som visas, så replikerna följer stegets visningsordning.
// Luckor med det korta samtalet (phoneStyle kort) använder bara de generiska replikerna nedan, inte de långa samtalen.
const questions: { q: Question; order: number[]; style: PhoneStyle }[] = input.blocks
  .filter((b) => b.type === 'adventure' && b.data.phoneStyle !== 'kort')
  .flatMap((b) => ((b.data.steps ?? []) as { id: string; kind: string; shuffle?: boolean; questions?: unknown[] }[]).map((s) => ({ s, style: (b.data.phoneStyle ?? 'standard') as PhoneStyle })))
  .filter(({ s }) => s.kind === 'quiz')
  .flatMap(({ s, style }) =>
    (s.questions ?? []).map((raw) => {
      const q = questionSchema.parse(raw);
      return { q, order: displayOrder(q.options.length, `${s.id}:${q.id}`, !!s.shuffle), style };
    }),
  );

type Line = { text: string; who: 'sprak' | 'albert' | 'hatten'; sfx?: 'hello' | 'happy' };
const lines = new Map<string, Line>();
for (const { q, order, style } of questions) {
  for (let script = 0; script < SCRIPT_COUNT; script++) {
    for (let decoy = 0; decoy < OPTION_COUNT; decoy++) {
      if (decoy === q.correct) continue;
      const call = phoneCall(q, { script, decoy }, order, style);
      // Bip-bop när Sprak svarar, glada pip efter det slutgiltiga svaret.
      call.forEach((l, i) => lines.set(voiceKey(l.text), { text: l.text, who: 'sprak', sfx: i === 0 ? 'hello' : i === call.length - 1 ? 'happy' : undefined }));
    }
  }
}
for (const text of ALBERT_LINES) lines.set(voiceKey(text), { text, who: 'albert' });
// Det korta samtalet (phoneStyle kort): samma sex generiska repliker i alla luckor, läses alltid in.
PHONE_SHORT_LINES.forEach((text, i) => lines.set(voiceKey(text), { text, who: 'sprak', sfx: i === 0 ? 'hello' : i >= 2 ? 'happy' : undefined }));

// Sorteringshatten (lucka 5) har en egen, designad röst (ElevenLabs): replikerna är inspelade och klippta till
// /julljud/rost (se docs/SOUND-CREDITS.md) och läses inte in med Piper.

console.log(`${lines.size} repliker, ${questions.length} frågor.`);
if (!values.generate) {
  for (const [key, l] of lines) console.log(`${key}  ${l.who.padEnd(6)} ${l.text}`);
  process.exit(0);
}

// Karaktärer med egen ElevenLabs-röst (t.ex. Sorteringshatten) läses in med npm run voice:character.
fs.mkdirSync(OUT, { recursive: true });
const home = process.env.PIPER_HOME ?? path.join(process.env.LOCALAPPDATA ?? '', 'adventskalendern-piper');
const python = path.join(home, 'venv', process.platform === 'win32' ? 'Scripts/python.exe' : 'bin/python');
const model = path.join(home, 'model', 'sv_SE-nst-medium.onnx');
if (!fs.existsSync(python) || !fs.existsSync(model)) {
  console.error(`Piper saknas i ${home} (venv/ och model/sv_SE-nst-medium.onnx).`);
  process.exit(1);
}
fs.mkdirSync(OUT, { recursive: true });
const missing = [...lines].filter(([key]) => !fs.existsSync(path.join(OUT, `${key}.wav`))).map(([key, l]) => ({ key, ...l }));
if (missing.length) {
  const job = path.join(os.tmpdir(), `robot-voice-${process.pid}.json`);
  fs.writeFileSync(job, JSON.stringify({ model, out: OUT, lines: missing }));
  const run = spawnSync(python, ['-I', path.resolve('scripts/robot-voice.py'), job], { stdio: 'inherit' });
  fs.rmSync(job, { force: true });
  if (run.status !== 0) process.exit(run.status ?? 1);
}
const files = fs.readdirSync(OUT).filter((f) => /^[0-9a-f]{8}\.(wav|mp3)$/.test(f)).sort();
fs.writeFileSync(path.join(OUT, 'index.json'), JSON.stringify(files) + '\n');
console.log(`${missing.length} nya filer, ${files.length} filer i ${OUT}.`);
