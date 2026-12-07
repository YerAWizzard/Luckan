import { sound } from '../../sound';
import { soundLevels } from '../../soundSettings';
import { refreshVoices, voiceUrl } from '../../voice';
import { audioContext, getVolume, playVoice, releaseMedia, setVolume, type VoicePlayer } from '../../audioEngine';

/**
 * Hogwarts ljudeffekter (återanvändbart): korta CC0-inspelningar i /julljud/hw-*.mp3, källor i docs/SOUND-CREDITS.md.
 * Följer den globala ljudknappen och är tyst medan en film spelas. Högst två effekter hörs samtidigt, och en ny
 * effekt sänker de som redan spelar, så att de aldrig överröstar varandra.
 */
export type HogwartsEffect = 'owl' | 'wings' | 'swoosh' | 'land' | 'paper' | 'unfold' | 'seal' | 'sparkle' | 'celesta' | 'wand' | 'drumroll' | 'fanfare';

interface Clip {
  file: string;
  from?: number;
  len?: number;
  vol: number;
}
/**
 * Naturliga inspelningar för Uggleposten: vingslag (duva som flyger iväg), ett kort, lågt kattugglehoande (inspelat
 * i Molkom), tungt papper som landar, en krispig brytning för sigillet och papper som vecklas ut. from och len väljer
 * den bästa delen av inspelningen (uppmätt ljudnivå), så att inget onödigt brus hörs.
 */
const CLIPS: Record<HogwartsEffect, Clip> = {
  owl: { file: 'hw-kattuggla', from: 1.9, len: 1.3, vol: 0.55 },
  wings: { file: 'hw-vingslag', from: 0.3, len: 2.2, vol: 0.55 },
  swoosh: { file: 'hw-swoosh', vol: 0.6 },
  land: { file: 'hw-kuvert', vol: 0.8 },
  paper: { file: 'hw-utveckling', vol: 0.7 },
  unfold: { file: 'hw-utveckling', vol: 0.85 },
  seal: { file: 'hw-sigill-bryts', from: 2.82, len: 0.5, vol: 0.85 },
  sparkle: { file: 'hw-gnistor', vol: 0.45 },
  celesta: { file: 'hw-celesta', vol: 0.5 },
  wand: { file: 'hw-trollstav', vol: 0.6 },
  // Används inte i sorteringen (krockar med hattens röst). Filen är tyst 0–2,35 s; virveln slutar i ett cymbalslag vid ca 4,7 s.
  drumroll: { file: 'hw-trumvirvel', from: 2.35, len: 2.2, vol: 0.45 },
  fanfare: { file: 'hw-fanfar', vol: 0.55 },
};

const playing = new Set<HTMLAudioElement>();

function fadeOut(a: HTMLAudioElement, ms = 250) {
  const start = getVolume(a);
  const t0 = performance.now();
  const tick = () => {
    const k = Math.min(1, (performance.now() - t0) / ms);
    setVolume(a, start * (1 - k));
    if (k < 1) requestAnimationFrame(tick);
    else {
      a.pause();
      playing.delete(a);
      releaseMedia(a);
    }
  };
  requestAnimationFrame(tick);
}

let ctx: AudioContext | null = null;
let noise: AudioBuffer | null = null;
let wingsOut: GainNode | null = null;

/**
 * Mjuka vingslag för ugglan: ugglor flyger nästan ljudlöst, och fritt licensierade inspelningar av ugglevingar finns
 * inte. Varje slag är ett kort, lågpassfiltrerat sus (som luft genom fjädrar) i takt med animationens vingslag.
 * gain(t) ger styrkan vid tiden t sekunder (in- och utflygning).
 */
function softWings(beats: number, every: number, gain: (t: number) => number) {
  const level = soundLevels.effects();
  if (sound.quiet || level === 0) return;
  // Den gemensamma, upplåsta ljudmotorn: en egen AudioContext skapad utanför klicket förblir tyst på iOS.
  ctx ??= audioContext();
  if (!ctx) return;
  if (!noise) {
    noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const d = noise.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  wingsOut = ctx.createGain();
  wingsOut.connect(ctx.destination);
  const out = wingsOut;
  const t0 = ctx.currentTime + 0.02;
  for (let i = 0; i < beats; i++) {
    const t = t0 + i * every;
    const g = gain(i * every) * level * (0.9 + Math.random() * 0.2);
    if (g <= 0.01) continue;
    const src = ctx.createBufferSource();
    src.buffer = noise;
    const low = ctx.createBiquadFilter();
    low.type = 'lowpass';
    low.frequency.setValueAtTime(900, t);
    low.frequency.linearRampToValueAtTime(380, t + 0.32);
    const band = ctx.createBiquadFilter();
    band.type = 'highpass';
    band.frequency.value = 90;
    const env = ctx.createGain();
    env.gain.setValueAtTime(0, t);
    env.gain.linearRampToValueAtTime(0.22 * g, t + 0.1);
    env.gain.exponentialRampToValueAtTime(0.001, t + 0.38);
    src.connect(low).connect(band).connect(env).connect(out);
    src.start(t, Math.random() * 0.5, 0.42);
  }
}

/** Sorteringshattens röst: inspelade repliker ur den gemensamma röstintegrationen (calendar/voice.ts). */
let voice: VoicePlayer | null = null;
/** Repliken som spelas just nu (löses när den är slut), så att nästa kan vänta in den. */
let speaking: Promise<void> = Promise.resolve();
let latest = 0;

function stopVoice() {
  latest++;
  if (voice) {
    voice.pause();
    voice = null;
  }
  sound.duck(false);
}

/**
 * Läser upp en replik. Följer luckans inställning för effekter (av/på och volym) och sänker musiken mjukt medan
 * rösten hörs. Repliker överlappar aldrig: en ny väntar tills den som spelas är slut, och bara den senast begärda
 * spelas (mellanliggande hoppas över). onStart anropas när ljudet börjar, så att texten kan visas samtidigt.
 * Svar: 'played' (hördes till slut eller avbröts), 'silent' (ljud av eller fil saknas) eller 'skipped'.
 */
async function say(text: string, onStart?: () => void): Promise<'played' | 'silent' | 'skipped'> {
  const id = ++latest;
  const level = soundLevels.effects();
  if (sound.quiet || level === 0) return 'silent';
  const url = await voiceUrl(text);
  if (!url) return 'silent';
  await speaking;
  if (id !== latest) return 'skipped';
  // Gemensamma ljudmotorn (audioEngine.ts): repliken startas efter asynkrona anrop, vilket iOS spärrar för nya
  // HTMLAudioElement. Spärrat ljud ger tyst väntan i replikens längd.
  const a = playVoice(url, Math.min(1, 0.95 * level));
  if (!a) return 'silent';
  voice = a;
  sound.duck(true);
  onStart?.();
  let failed = false;
  speaking = new Promise<void>((resolve) => {
    const done = (e?: Event) => {
      // Filen kunde inte spelas (t.ex. borttagen sedan listan lästes): läs om listan och behandla som tyst.
      if (e?.type === 'error') failed = true;
      window.clearTimeout(guard);
      if (voice === a) {
        voice = null;
        sound.duck(false);
      }
      resolve();
    };
    const guard = window.setTimeout(done, 30_000);
    a.addEventListener('ended', done, { once: true });
    a.addEventListener('error', done, { once: true });
    a.addEventListener('pause', done, { once: true });
  });
  await speaking;
  if (failed) {
    refreshVoices();
    return 'silent';
  }
  return 'played';
}

export const hogwarts = {
  /** Sorteringshattens röst (se say ovan). */
  say,
  /** Avbryter rösten, t.ex. när man lämnar steget. */
  stopVoice,
  /** Ugglans vingslag i takt med animationen (ett slag per vingcykel). */
  owlWings: softWings,
  effect(name: HogwartsEffect, volume = 1) {
    const level = soundLevels.effects();
    if (sound.quiet || level === 0) return;
    const c = CLIPS[name];
    // Den äldsta tonas ut om två redan spelar; de som spelar sänks lite.
    if (playing.size >= 2) fadeOut([...playing][0]);
    playing.forEach((p) => setVolume(p, getVolume(p) * 0.6));
    const a = new Audio(`/julljud/${c.file}.mp3`);
    setVolume(a, Math.min(1, c.vol * volume * level));
    if (c.from) a.addEventListener('loadedmetadata', () => (a.currentTime = c.from ?? 0), { once: true });
    playing.add(a);
    a.addEventListener('ended', () => {
      playing.delete(a);
      releaseMedia(a);
    });
    void a.play().catch(() => playing.delete(a));
    if (c.len) window.setTimeout(() => fadeOut(a), c.len * 1000);
  },
  /** Tystar alla effekter, t.ex. när man hoppar över en sekvens. */
  stopAll() {
    playing.forEach((a) => fadeOut(a, 150));
    if (ctx && wingsOut) wingsOut.gain.setTargetAtTime(0, ctx.currentTime, 0.05);
  },
};
