/**
 * Claude Code-hookar (C:\Codex\Luckan\.claude\settings.json). Ett fel här stoppar aldrig arbetet.
 * SessionStart  arbetsflödet i korthet + en bild av filerna, så att bara sessionens egna ändringar spärras.
 * PreToolUse    (Agent) kräver uttryckligt modellval när agenttypen annars skulle ärva huvudagentens modell.
 * SubagentStop  loggar modellen som faktiskt kördes (data/local/qa/models.jsonl) och varnar om den avviker från agentfilen.
 * Stop          skickar tillbaka arbetet EN gång per innehåll om ändringar saknar PASS från visual-qa eller audio-qa.
 */
import fs from 'node:fs';
import path from 'node:path';
import { currentFiles, pending, QA, readJson, ROOT, span, writeJson } from './files.mjs';

const AGENTS = path.join(ROOT, '../.claude/agents');
const agentModel = (type) => {
  const f = path.join(AGENTS, `${type}.md`);
  return fs.existsSync(f) ? fs.readFileSync(f, 'utf8').match(/^model:\s*(\S+)/m)?.[1] : undefined;
};
/** Inbyggda agenter som sköter sitt eget modellval, och fork som alltid kör huvudagentens modell. */
const EXEMPT = ['web-fetch', 'claude-code-guide', 'statusline-setup', 'fork'];
const say = (o) => console.log(JSON.stringify(o));

const hooks = {
  SessionStart(input, file) {
    const dir = path.dirname(file);
    // Gamla sessioner städas bort efter 14 dagar.
    for (const f of fs.existsSync(dir) ? fs.readdirSync(dir) : []) if (Date.now() - fs.statSync(path.join(dir, f)).mtimeMs > 14 * 864e5) fs.unlinkSync(path.join(dir, f));
    if (!fs.existsSync(file)) writeJson(file, { files: currentFiles(), asked: null });
    console.log(`Onsdagsluckan: följ "Modellstyrt arbetssätt och obligatorisk QA" i Adventskalendern/CLAUDE.md utan att användaren ber om det. Huvudagenten planerar, delegerar och beslutar. Delegera kodändringar till implementator (Sonnet) och inventering, loggar och enkel research till rutin (Haiku). QA (2026-12-17): före användarens manuella godkännande bara typecheck, import till TEST och en snabb visuell kontroll i 1700x1440 av ändrade sidor (60-90 s, qa:shots --viewports granska, kvitto qa:status -- visual SNABB). Efter godkännandet: riktad mobilkontroll, ljud-QA och automatisk regression inför publicering, högst 3 min per agent, parallellt. Detta är användarens stående begäran om delegering till subagenter.`);
  },

  PreToolUse({ tool_input: t = {} }) {
    const type = t.subagent_type ?? 'general-purpose';
    if (t.model || EXEMPT.includes(type) || agentModel(type)) return;
    say({ hookSpecificOutput: { hookEventName: 'PreToolUse', permissionDecision: 'deny', permissionDecisionReason: `Agenten "${type}" skulle ärva huvudagentens modell. Ange model: "haiku" (inventering, loggar, enkel research) eller "sonnet" (kod, felsökning, QA), eller använd projektets agenter implementator, rutin, visual-qa, audio-qa. Opus bara om uppgiften verkligen kräver det (model: "opus").` } });
  },

  SubagentStop(input) {
    const type = input.agent_type ?? 'okänd';
    const log = input.agent_transcript_path;
    if (!log || !fs.existsSync(log)) return;
    const text = fs.readFileSync(log, 'utf8');
    // Bara agentens egna svar räknas: verktygsdefinitioner i transkriptet kan nämna andra modeller.
    const models = [...new Set(text.split('\n').filter((l) => l.includes('"type":"assistant"')).map((l) => {
      try {
        return JSON.parse(l).message?.model;
      } catch {
        return undefined;
      }
    }).filter((m) => m?.startsWith('claude-')))];
    const want = agentModel(type);
    fs.mkdirSync(QA, { recursive: true });
    fs.appendFileSync(path.join(QA, 'models.jsonl'), `${JSON.stringify({ at: new Date().toISOString(), agent: type, id: input.agent_id, avsedd: want, faktisk: models })}\n`);
    if (want && models.length && !models.every((m) => m.includes(want))) say({ systemMessage: `${type} ska köras med ${want} men kördes med ${models.join(', ')}.` });
    // Ett visuellt PASS kräver att agenten själv har öppnat minst en skärmbild.
    if (type === 'visual-qa' && !input.stop_hook_active && /RESULTAT:\W*PASS/.test(input.last_assistant_message ?? '') && !/"name":"Read","input":\{[^}]*\.png/.test(text)) say({ decision: 'block', reason: 'Du rapporterar PASS men har inte öppnat någon skärmbild med Read. Granska bilderna, eller rapportera BLOCKED.' });
  },

  Stop(input, file) {
    const session = readJson(file);
    if (!session) return void writeJson(file, { files: currentFiles(), asked: null });
    const now = currentFiles();
    const mine = [...new Set([...Object.keys(now), ...Object.keys(session.files)])].filter((f) => now[f] !== session.files[f]);
    if (!mine.length) return;
    const { todo, files } = pending(mine);
    // Före användarens godkännande blockerar bara luckor med ändrade steg; regression av äldre luckor görs inför publicering (2026-12-17).
    for (const dom of Object.keys(todo)) for (const [door, t] of Object.entries(todo[dom])) if (!t.changed.length) delete todo[dom][door];
    const open = new Set(Object.entries(todo).flatMap(([dom, t]) => Object.keys(t).map((d) => `${dom.replace('-qa', '')}:${d}`)));
    const left = files.filter((f) => f.left.some((k) => open.has(k)));
    const key = left.map((f) => `${f.file}:${f.hash}`).join();
    if (!left.length || key === session.asked) return;
    writeJson(file, { ...session, asked: key });
    const need = Object.entries(todo).filter(([, t]) => Object.keys(t).length).map(([dom, t]) => `${dom}-qa: lucka ${span(Object.keys(t).map(Number))}`);
    say({ decision: 'block', reason: `Ändringar som syns eller hörs saknar godkänd QA. ${need.join('. ')}. Filer: ${left.slice(0, 8).map((f) => f.file).join(', ')}${left.length > 8 ? ` och ${left.length - 8} till` : ''}. Följ CLAUDE.md (QA före och efter godkännande): före användarens godkännande räcker snabbkontrollen i 1700x1440 av ändrade sidor med kvittot npm run qa:status -- visual SNABB --doors N. Är den gjord, gjorde en annan session ändringen, har användaren avstått från QA, arbetar agenterna redan i bakgrunden eller är tre rundor gjorda: avsluta, men skriv tydligt vad som INTE är granskat.` });
  },
};

try {
  const input = JSON.parse(fs.readFileSync(0, 'utf8') || '{}');
  const id = String(input.session_id ?? '').replace(/[^\w-]/g, '');
  if (id) hooks[input.hook_event_name]?.(input, path.join(QA, 'sessions', `${id}.json`));
} catch (e) {
  console.error(`QA-hooken kunde inte köras: ${e.message}`);
}
process.exitCode = 0;
