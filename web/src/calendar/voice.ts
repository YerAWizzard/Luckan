/**
 * Inspelade repliker (gemensam röstintegration för Sprak, Albert och Sorteringshatten). Filerna läses in i förväg
 * med Piper (npm run voice:lines, scripts/robot-voice.py) och ligger i /julljud/rost; filnamnet är en kort
 * kontrollsumma av texten (samma som i server/src/scripts/voiceLines.ts). Ingen talsyntes körs i webbläsaren.
 */
export const VOICE_DIR = '/julljud/rost/';

export function voiceKey(text: string) {
  let h = 0x811c9dc5;
  for (const c of text.normalize('NFC')) {
    h ^= c.codePointAt(0)!;
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h.toString(16).padStart(8, '0');
}

/** index.json listar filerna, t.ex. 9465f62a.wav. Nyckeln är filnamnet utan ändelse. */
let clipList: Promise<Map<string, string>> | null = null;
let loadedAt = 0;
export function voiceClips() {
  if (!clipList) loadedAt = Date.now();
  // no-cache: webbläsaren frågar alltid servern, så att nyss inlästa repliker kommer med.
  clipList ??= fetch(VOICE_DIR + 'index.json', { cache: 'no-cache' })
    .then((r) => (r.ok ? r.json() : []))
    .then((files: unknown) => new Map((Array.isArray(files) ? files.map(String) : []).map((f) => [f.replace(/\.\w+$/, ''), f])))
    .catch(() => new Map<string, string>());
  return clipList;
}

/** Glöm listan, t.ex. när en fil i den inte längre finns (den läses om vid nästa replik). */
export function refreshVoices() {
  clipList = null;
}

/** Adressen till repliken, eller null om den inte är inläst. */
export async function voiceUrl(text: string) {
  const key = voiceKey(text);
  let file = (await voiceClips()).get(key);
  // Listan läses en gång per sidladdning. Saknas repliken läses den om (högst var tionde sekund), annars hörs
  // repliker som lagts till efter att sidan öppnades aldrig.
  if (!file && Date.now() - loadedAt > 10_000) {
    clipList = null;
    file = (await voiceClips()).get(key);
  }
  return file ? VOICE_DIR + file : null;
}
