/**
 * npm run qa:changes: vad som ändrats sedan senaste godkända QA, vilka luckor och steg som berörs och vad som återstår
 * för visual-qa respektive audio-qa. --json ger samma sak maskinläsbart. --files a,b begränsar till vissa filer.
 * Regressionen är avgränsad (få representativa luckor); --full ger den fulla, för release.
 */
import { parseArgs } from 'node:util';
import { DOMAINS, pending, span } from './files.mjs';

const { values: o } = parseArgs({ options: { json: { type: 'boolean' }, files: { type: 'string' }, full: { type: 'boolean' } } });
const { files, todo } = pending(o.files?.split(','), o.full);
if (o.json) console.log(JSON.stringify({ files: files.map(({ file, domains, changed, regression, left }) => ({ file, domains, changed, regression, left })), todo }));
else if (!files.length) console.log('Inga ändringar sedan senaste godkända QA.');
else {
  const shown = files.filter((f) => f.left.length);
  console.log(`Ändrade filer som inte är färdiggranskade (${shown.length}):`);
  for (const f of shown.slice(0, 30)) console.log(`  ${f.file} [${f.domains.join('+')}]`);
  if (shown.length > 30) console.log(`  … och ${shown.length - 30} till (--json visar alla)`);
  for (const dom of DOMAINS) {
    console.log(`\n${dom}-qa:`);
    const l = Object.entries(todo[dom]);
    if (!l.length) console.log('  inget att granska');
    for (const [door, t] of l) console.log(`  ${door === '0' ? 'kalendersidan (--door 0)' : `lucka ${door}`}:${t.changed.length ? ` ändrade steg ${span(t.changed)}` : ''}${t.regression.length ? ` regression steg ${span(t.regression)}` : ''}`);
  }
}
