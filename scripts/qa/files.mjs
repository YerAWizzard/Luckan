/**
 * Gemensam del för qa:changes, qa:status och hookarna: vilka filer som påverkar det som syns eller hörs, vad som ändrats
 * sedan senaste godkända QA, och vilka luckor och steg varje ändring berör. Inga luckor är hårdkodade: luckor, teman och
 * stegtyper läses ur data/lucka<N>-*.json. Okända nya filer räknas som gemensamma (alla luckor), så att inget missas.
 */
import { execFileSync } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
export const QA = path.join(ROOT, 'data/local/qa');
const BASE = path.join(QA, 'baseline.json');
const STATUS = path.join(QA, 'status.json');
export const DOMAINS = ['visual', 'audio'];
export const readJson = (f, none = null) => {
  try {
    return JSON.parse(fs.readFileSync(f, 'utf8'));
  } catch {
    return none;
  }
};
/** Skrivs via en temporär fil: visual-qa, audio-qa och hookarna kan läsa samtidigt. */
export const writeJson = (f, data) => {
  fs.mkdirSync(path.dirname(f), { recursive: true });
  const tmp = `${f}.${process.pid}`;
  fs.writeFileSync(tmp, JSON.stringify(data));
  fs.renameSync(tmp, f);
};
const sha = (b) => crypto.createHash('sha256').update(b).digest('hex').slice(0, 12);
/** Text utan CR, så att radslut inte räknas som en ändring. Media: storlek och de första 64 kB. */
const hash = (file) => {
  if (/\.(tsx?|css|json)$/.test(file)) return sha(fs.readFileSync(file, 'utf8').replaceAll('\r', ''));
  const fd = fs.openSync(file);
  const b = Buffer.alloc(65536);
  const n = fs.readSync(fd, b);
  fs.closeSync(fd);
  return sha(Buffer.concat([b.subarray(0, n), Buffer.from(String(fs.statSync(file).size))]));
};

/** Alla filer som syns eller hörs: gränssnittet (utom admin), luckornas innehåll och media. Värdet är innehållets hash. */
export function currentFiles() {
  const out = {};
  const walk = (dir, ok) => {
    for (const e of fs.existsSync(dir) ? fs.readdirSync(dir, { withFileTypes: true }) : []) {
      const p = path.join(dir, e.name);
      const rel = path.relative(ROOT, p).replaceAll('\\', '/');
      if (e.isDirectory()) ok(`${rel}/`) && walk(p, ok);
      else if (ok(rel)) out[rel] = hash(p);
    }
  };
  walk(path.join(ROOT, 'web/src'), (f) => f.endsWith('/') ? !f.startsWith('web/src/admin/') : /\.(tsx?|css)$/.test(f) && !/\.test\.|\.d\.ts$|\/(admin|test-tools)\.css$/.test(f));
  // Replikfilerna (julljud/rost) följer av texten i luckans JSON och räknas inte för sig.
  const media = (f) => (f.endsWith('/') ? !f.endsWith('/rost/') : /\.(png|jpe?g|webp|avif|svg|gif|mp4|webm|mp3|wav|ogg|m4a|woff2?)$/i.test(f));
  walk(path.join(ROOT, 'web/public'), media);
  walk(path.join(ROOT, 'protected'), media);
  for (const n of fs.readdirSync(path.join(ROOT, 'data'))) if (/^lucka\d+-.*\.json$/.test(n)) out[`data/${n}`] = hash(path.join(ROOT, 'data', n));
  return out;
}

/** Luckorna i data/: nummer, tema, steg och JSON-texten. */
export function doors() {
  return fs.readdirSync(path.join(ROOT, 'data')).filter((n) => /^lucka\d+-.*\.json$/.test(n)).map((n) => {
    const raw = fs.readFileSync(path.join(ROOT, 'data', n), 'utf8');
    const data = JSON.parse(raw).blocks?.find((b) => b.type === 'adventure')?.data ?? {};
    return { door: Number(n.match(/\d+/)[0]), file: `data/${n}`, theme: data.theme, steps: data.steps ?? [], data, raw };
  }).sort((a, b) => a.door - b.door);
}

/**
 * Baslinjen: innehållet vid senaste godkända QA. Första gången: det senast committade (git) och, för luckornas JSON som inte
 * versionshanteras, en kopia av nuläget utom för luckorna i fresh.
 */
export function baseline(fresh = []) {
  const b = readJson(BASE);
  if (b) return b;
  const files = currentFiles();
  const git = (...a) => execFileSync('git', a, { cwd: ROOT, maxBuffer: 1e9 });
  const dirty = new Set(git('status', '--porcelain', '-uall', '-z').toString().split('\0').map((l) => l.slice(3)));
  for (const f of dirty) if (files[f]) {
    try {
      files[f] = sha(git('show', `HEAD:${f}`).toString().replaceAll('\r', ''));
    } catch {
      delete files[f];
    }
  }
  const json = {};
  for (const d of doors()) fresh.includes(d.door) ? delete files[d.file] : (json[d.file] = d.data);
  const made = { files, json };
  writeJson(BASE, made);
  return made;
}

/** Stegtyper (kind) per komponentmapp. Komponenter som inte finns här räknas som gemensamma. */
const KINDS = [
  [/quiz\/|styles\/quiz\.css|adventure\/Reaction/, ['quiz', 'sorting', 'score']],
  [/adventure\/guess\//, ['guess']], [/adventure\/logic\//, ['logic']], [/adventure\/memory\//, ['memory']],
  [/adventure\/sequence\//, ['sequence']], [/adventure\/find\//, ['find']], [/adventure\/explore\//, ['explore']], [/adventure\/toss\//, ['toss']], [/adventure\/stations\//, ['stations']], [/adventure\/bins\//, ['bins']], [/adventure\/wheel\//, ['wheel']], [/adventure\/ride\//, ['puzzle']], [/adventure\/premium\//, ['reward']], [/adventure\/melody\//, ['melody']], [/adventure\/recap\//, ['recap']], [/greveholm\/Puzzle/, ['puzzle']], [/greveholm\/Chest/, ['chest']],
  [/greveholm\/Video/, ['video']], [/hogwarts\/Potion|hogwarts\/Ingredients/, ['potion']], [/hogwarts\/Spells/, ['spells']],
  [/hogwarts\/MagicMap/, ['map']], [/hogwarts\/SortingHat/, ['sorting']], [/RebusGlyphs/, ['rebus']],
  [/adventure\/greeting\/|VoucherCard/, ['reward']], [/albert\/Show/, ['gift', 'score', 'story']],
  [/styles\/puzzles\.css/, ['puzzle', 'logic', 'memory', 'sequence', 'map', 'guess', 'rebus', 'chest']],
];
const FOLDER_THEMES = { greveholm: 'greveholm', albert: 'albert', hogwarts: 'hogwarts', royal: 'royal' };
const nr = (steps, test) => steps.flatMap((s, i) => (test(s) ? [i + 1] : []));
const first = (d, test) => nr(d.steps, test).slice(0, 1);

/** Steg som skiljer sig mellan baslinjen och nu. Ändras luckans egna inställningar räknas alla steg. */
function changedSteps(d, old) {
  if (!old) return d.steps.map((_, i) => i + 1);
  const { steps: a = [], ...restA } = old;
  const { steps: b, ...restB } = d.data;
  if (JSON.stringify(restA) !== JSON.stringify(restB)) return b.map((_, i) => i + 1);
  return nr(b, (s) => JSON.stringify(a.find((x) => x.id === s.id)) !== JSON.stringify(s));
}

/**
 * Vad en ändrad fil berör: { domains, changed: {lucka: [steg]}, regression: {lucka: [steg]} }. Lucka 0 = kalendersidan.
 * Regression är ett representativt steg per lucka.
 */
function impact(file, list, base, full = false) {
  const r = impactFull(file, list, base);
  if (full || !Object.keys(r.regression).length) return r;
  const mine = list.filter((d) => base.json[d.file] === undefined || JSON.stringify(base.json[d.file]) !== JSON.stringify(d.data));
  // Register och testverktyg: högst ett steg i en lucka som själv har ändrats, annars inget.
  if (/web\/src\/(types\.ts|main\.tsx)$|adventure\/(testing\/|variants\.ts)|quiz\/themes\.tsx$/.test(file)) {
    const d = mine.find((x) => r.regression[x.door]);
    return { ...r, regression: d ? { [d.door]: [1] } : {} };
  }
  if (/adventure\/credits\//.test(file)) return { ...r, regression: {} };
  // Gemensamma filer: några representativa luckor (olika teman) med ett steg var i stället för alla.
  const max = /design-system\.css|step-layout\.css|audioEngine\.ts/.test(file) ? 4 : 2;
  const seen = new Set();
  const pick = Object.entries(r.regression).sort(([a], [b]) => a - b);
  const chosen = [...pick.filter(([k]) => !seen.has(list.find((d) => d.door == k)?.theme) && seen.add(list.find((d) => d.door == k)?.theme)), ...pick].filter((e, i, l) => l.indexOf(e) === i).slice(0, max);
  return { ...r, regression: Object.fromEntries(chosen.map(([k, st]) => [k, st.slice(0, 1)])) };
}
/** Ljudkod: anrop och importer mot ljudmotorn, inte bara ett ord som råkar förekomma. */
const SOUND_RE = /\bsound\b|playVoice|[aA]udio/;
/**
 * Rör ändringen ljud? Layoutändringar i en komponent som också spelar ljud kräver inte audio-QA. Bedöms på de rader som
 * ändrats de två senaste commitsen och i arbetskatalogen; kan det inte avgöras (ny fil, ingen historik) räknas ljud med.
 */
function touchesSound(file) {
  try {
    const diff = execFileSync('git', ['diff', '-U0', 'HEAD~2', '--', file], { cwd: ROOT, maxBuffer: 1e9, stdio: ['ignore', 'pipe', 'ignore'] }).toString();
    const lines = diff.split('\n').filter((l) => /^[+-](?![+-])/.test(l));
    return !lines.length || lines.some((l) => SOUND_RE.test(l));
  } catch {
    return true;
  }
}
function impactFull(file, list, base) {
  const own = list.find((d) => d.file === file);
  if (own) return { domains: DOMAINS, changed: { [own.door]: changedSteps(own, base.json[file]) }, regression: {} };
  const regress = (f) => Object.fromEntries(list.map((d) => [d.door, f(d)]).filter(([, s]) => s.length));
  const text = /\.(tsx?|css)$/.test(file) && fs.existsSync(path.join(ROOT, file)) ? fs.readFileSync(path.join(ROOT, file), 'utf8') : '';
  let domains = ['visual'];
  if (/(sound\w*|audioEngine|\w*Audio|voice)\.ts$|\.(mp3|wav|ogg|m4a)$/i.test(file)) domains = ['audio'];
  else if (/\.tsx?$/.test(file) && SOUND_RE.test(text) && touchesSound(file)) domains = DOMAINS;

  if (!text) {
    // Media: luckor vars innehåll nämner filen, direkt eller genom namnet i ljudregistret (sound.ts).
    const stem = path.basename(file).replace(/\.\w+$/, '');
    const uses = (s) => JSON.stringify(s).includes(stem);
    const hit = regress((d) => nr(d.steps, uses));
    return { domains, changed: hit, regression: {} };
  }
  if (file.endsWith('.css')) {
    const themes = [...text.matchAll(/adventure--([a-z0-9]+)/g)].map((m) => m[1]);
    const mine = list.filter((d) => themes.includes(d.theme));
    if (mine.length && !/design-system|step-layout|styles\/adventure/.test(file)) return { domains, changed: Object.fromEntries(mine.map((d) => [d.door, d.steps.map((_, i) => i + 1)])), regression: {} };
  }
  if (/live-stage|adventure\/stage\//.test(file)) return { domains, changed: {}, regression: regress((d) => nr(d.steps, (s) => s.stage).slice(0, 2)) };
  if (/adventure\/Conversation/.test(file)) return { domains, changed: {}, regression: regress((d) => first(d, (s) => s.variant === 'conversation')) };
  const kinds = KINDS.find(([re]) => re.test(file))?.[1];
  if (kinds) return { domains, changed: {}, regression: regress((d) => first(d, (s) => kinds.includes(s.kind))) };
  const folder = file.match(/calendar\/adventure\/(\w+)\//)?.[1];
  if (FOLDER_THEMES[folder]) return { domains, changed: {}, regression: regress((d) => (d.theme === FOLDER_THEMES[folder] ? [1] : [])) };
  // Utanför äventyren: kalendersidan och en lucka. Allt annat (designsystem, ljudmotor, Adventure.tsx …): alla luckor.
  if (/web\/src\/(components|pages)\/|styles\/(base|calendar|festive|train|sleigh|door-opening)\.css|calendar\/(Door|Festive|CalendarExperience|opening|Vouchers)/.test(file)) return { domains, changed: {}, regression: { 0: [1], [list[0]?.door ?? 1]: [1] } };
  return { domains, changed: {}, regression: regress(() => [1]) };
}

/** Ändringar sedan senaste godkända QA och vad som återstår att granska. only = begränsa till dessa filer. */
export function pending(only, full = false) {
  const now = currentFiles();
  const base = baseline();
  const status = readJson(STATUS, {});
  const list = doors();
  const files = [...new Set([...Object.keys(now), ...Object.keys(base.files)])].filter((f) => now[f] !== base.files[f] && (!only || only.includes(f))).map((file) => ({ file, hash: now[file] ?? 'borta', ...impact(file, list, base, full) }));
  /** todo[område][lucka] = { changed: [steg], regression: [steg], files } för luckor utan giltigt PASS. */
  const todo = { visual: {}, audio: {} };
  for (const f of files) {
    f.left = [];
    for (const dom of f.domains) for (const kind of ['changed', 'regression']) for (const [door, steps] of Object.entries(f[kind])) {
      const r = status[dom]?.[door];
      // SNABB = snabbkontrollen före användarens manuella godkännande (2026-12-17); räcker för hooken, inte för publicering.
      if ((r?.verdict === 'PASS' || r?.verdict === 'SNABB') && r.files[f.file] === f.hash) continue;
      f.left.push(`${dom}:${door}`);
      const t = (todo[dom][door] ??= { changed: [], regression: [], files: [] });
      t[kind] = [...new Set([...t[kind], ...steps])].sort((a, b) => a - b);
      t.files.push(f.file);
    }
  }
  for (const dom of DOMAINS) for (const t of Object.values(todo[dom])) t.regression = t.regression.filter((s) => !t.changed.includes(s));
  return { now, base, status, files, todo, list };
}

/** Sparar ett omdöme per lucka för exakt de ändringar som finns nu. Helt granskade filer flyttas in i baslinjen. */
export function saveStatus(domain, verdict, doorList, note) {
  const p = pending();
  const status = p.status;
  for (const door of doorList) {
    const files = Object.fromEntries(p.files.filter((f) => f.domains.includes(domain) && (f.changed[door] || f.regression[door])).map((f) => [f.file, f.hash]));
    (status[domain] ??= {})[door] = { verdict, note, at: new Date().toISOString(), files };
  }
  writeJson(STATUS, status);
  if (verdict !== 'PASS') return;
  const after = pending();
  const done = after.files.filter((f) => !f.left.length);
  for (const f of done) {
    f.hash === 'borta' ? delete after.base.files[f.file] : (after.base.files[f.file] = f.hash);
    const d = after.list.find((x) => x.file === f.file);
    if (d) after.base.json[f.file] = d.data;
  }
  if (done.length) writeJson(BASE, after.base);
}
/** "1,2,3,7" → "1–3, 7" */
export const span = (l) => {
  const out = [];
  for (const n of l) out.at(-1)?.[1] === n - 1 ? (out.at(-1)[1] = n) : out.push([n, n]);
  return out.map(([a, b]) => (a === b ? a : b === a + 1 ? `${a},${b}` : `${a}-${b}`)).join(',');
};
