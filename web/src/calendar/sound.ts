import { useSyncExternalStore } from 'react';
import { get, mediaUrl } from '../api';
import { castle } from './adventure/greveholm/castleAudio';
import { albert } from './adventure/albert/albertAudio';
import type { AdventureMusic, DoorContent } from '../types';
import { soundLevels } from './soundSettings';

/** Färdiga inspelningar i /julljud. Källor och licenser: docs/SOUND-CREDITS.md. */
const file = (name: string) => `/julljud/${name}.mp3`;
/**
 * Doctor Who-ljud som är © BBC utan fri licens (docs/SOUND-CREDITS.md): ligger i skyddad lagring (protected/doctorwho/,
 * gitignorerad, skickas till PROD med tar-steget i docs/DEPLOYMENT.md) och kräver inloggning. Aldrig i web/public.
 */
const PROTECTED_EFFECTS = new Set(['cyberman-fotsteg', 'cyberman-rost', 'dalek-aktivering', 'dalek-brum', 'dovt-pip', 'hjartslag', 'is-spricker', 'katt-andning', 'katt-spinn', 'katt-vaknar', 'klocktorn-slag', 'klonk', 'knackning', 'nodsignal', 'platkrasch', 'snosteg', 'sonic', 'tardis-avfard', 'tardis-dorr', 'tardis-larm', 'tardis-materialisering', 'tardis-spakar', 'trott-pip']);
const effectFile = (name: string) => (PROTECTED_EFFECTS.has(name) ? `/api/protected/doctorwho/${name}.mp3` : file(name));
/** Upphovsrättsskyddad musik (egna köpta kopior) ligger i skyddad lagring och kräver inloggning, se CLAUDE.md. */
const own = (name: string) => `/api/protected/hp/${name}.mp3`;
/** Ensam hemma-musiken (lucka 9), samma regler som ovan. */
const homeAlone = (name: string) => `/api/protected/homealone/${name}.mp3`;
export const CALENDAR_MUSIC = file('bjallerklang');
const DOOR_MUSIC = ['god-jul', 'sockerfen', 'o-tannenbaum', 'bjallerklang'].map(file);
/** Slottet har egen musik, vind och effekter, se castleAudio. */
const CASTLE = 'castle:';
const VOLUME = 0.3;
const DUCK = 0.2;

/**
 * Ljudhanterarens spår: fil och volym per musikval. Alla luckor väljer musik per steg (step.music) eller laddar upp
 * egen musik (step.audioId), och övergångarna tonas mjukt. Spår med own: true är upphovsrättsskyddad musik som inte
 * följer med projektet (Harry Potter-filmmusiken): användaren lägger in sin egen kopia. Saknas filen är det tyst och
 * det syns i konsolen och i admin – ingen annan musik spelas i stället.
 */
interface Track {
  src: string | null;
  volume?: number;
  own?: boolean;
}
const TRACKS: Record<AdventureMusic, Track> = {
  none: { src: null },
  magic: { src: file('sockerfen') },
  sneaky: { src: file('smygande') },
  triumph: { src: file('jubel') },
  circus: { src: file('cirkus'), volume: 0.15 },
  castle: { src: CASTLE },
  accordion: { src: file('bjallerklang') },
  tension: { src: file('o-tannenbaum') },
  waltz: { src: file('kv-blomstervals') },
  oratorio: { src: file('kv-jauchzet'), volume: 0.22 },
  wizard: { src: file('hw-trollkarl') },
  bells: { src: file('hw-klockor'), volume: 0.22 },
  valley: { src: file('hw-dalen') },
  weasel: { src: file('hw-vessla') },
  midnight: { src: '/api/protected/musik/midnatt.mp3', volume: 0.24 },
  dreams: { src: '/api/protected/musik/drommar.mp3', volume: 0.24 },
  journey: { src: '/api/protected/musik/fard.mp3', volume: 0.24 },
  frost: { src: '/api/protected/musik/frostvals.mp3', volume: 0.24 },
  'hp-hedwig': { src: own('hedwig'), volume: 0.22, own: true },
  'hp-sorting': { src: own('sorting'), volume: 0.26, own: true },
  'hp-potions': { src: own('potions'), volume: 0.28, own: true },
  'hp-wondrous': { src: own('wondrous'), volume: 0.22, own: true },
  'hp-christmas': { src: own('christmas'), volume: 0.24, own: true },
  // Ensam hemma (lucka 9): John Williams originalmusik, användarens egna köpta kopior i protected/homealone/ (docs/SOUND-CREDITS.md).
  'ha-memory': { src: homeAlone('somewhere-in-my-memory'), volume: 0.24, own: true },
  'ha-scammed': { src: homeAlone('scammed-by-a-kindergartener'), volume: 0.24, own: true },
  'ha-trap': { src: homeAlone('setting-the-trap'), volume: 0.24, own: true },
  'ha-attack': { src: homeAlone('the-attack-on-the-house'), volume: 0.22, own: true },
  'ha-carol': { src: homeAlone('carol-of-the-bells'), volume: 0.22, own: true },
  'ha-finale': { src: homeAlone('mom-returns-and-finale'), volume: 0.24, own: true },
};
const volumeOf = (src: string) => Object.values(TRACKS).find((t) => t.src === src)?.volume ?? VOLUME;
const MUTE_KEY = 'adventure-muted';

/** Gemensamma ljudeffekter (web/public/julljud/<namn>.mp3) med etikett för admin, valbara i alla luckor. Se docs/MODULES.md. */
export const EFFECTS = {
  ratt: 'Rätt svar (klassisk)',
  fel: 'Fel svar (klassisk)',
  magi: 'Magi',
  riv: 'Riv',
  'trollstav-ratt': 'Trollstav: lyckad trollformel',
  'trollstav-fel': 'Trollstav: misslyckad trollformel',
  materialisering: 'Materialisering (pulserande sci-fi-sus)',
  'tardis-materialisering': 'TARDIS: materialisering (Matt Smith-eran)',
  'tardis-dorr': 'TARDIS: dörren öppnas (trädörr)',
  'tardis-avfard': 'TARDIS: avfärd (dematerialisering)',
  'tardis-larm': 'TARDIS: varningsklocka (cloister bell)',
  'tardis-larm-stark': 'TARDIS: varningsklocka, intensiv',
  nodsignal: 'Nödsignal: svagt elektroniskt pipande',
  'cyberman-fotsteg': 'Cyberman: metalliska fotsteg som närmar sig',
  'cyberman-rost': 'Cyberman: Upgrade in progress (röst)',
  'tardis-spakar': 'TARDIS-konsolen: spakar och reglage',
  snosteg: 'Fotsteg i snö',
  klonk: 'Mekaniskt klonk',
  'trott-pip': 'Trött elektroniskt pip',
  platkrasch: 'Plåt som rasar ihop',
  knackning: 'Knackning (ihålig)',
  hjartslag: 'Hjärtslag med maskinbrum',
  'dovt-pip': 'Dovt pip-pip-pip',
  sonic: 'Sonic screwdriver',
  'metall-fjarran': 'Avlägset metalliskt ljud',
  'dalek-aktivering': 'Dalek: elektronisk aktivering',
  'dalek-brum': 'Dalek: hotfullt mekaniskt brum',
  'katt-andning': 'Katt: svag andning',
  'katt-vaknar': 'Katt: försiktigt mjau och spinnande',
  'sno-knae': 'Kort knaster i snön (sätter sig på knä)',
  kladprassel: 'Prasslande vinterkläder',
  'tardis-brum': 'TARDIS: motorbrum under flygning (upprepas)',
  'katt-spinn': 'Katt: spinner',
  'katter-spinner': 'Många katter vaknar: spinnande och mjau',
  'klocktorn-slag': 'Klocktorn: klockan slår',
  'is-spricker': 'Is som knakar och spricker',
  stenport: 'Tung stenport som skrapar upp',
  vind: 'Kall vind',
  'sigill-bryts': 'Sigill som bryts',
  dorrklocka: 'Dörrklocka (ding-dong)',
  tjuvsteg: 'Tunga steg i snö som närmar sig',
  dorrknack: 'Hårda knackningar på ytterdörren',
  fras: 'Komiskt fräsande (glödhett handtag)',
  strykjarn: 'Strykjärn som rasar ner och bonkar (komiskt)',
  blaslampa: 'Blåslampa som flammar upp',
  fargburk: 'Färgburk som träffar (komiskt bonk)',
  polissiren: 'Polissirener som närmar sig',
  skapbil: 'Skåpbil på tomgång och bildörrar som slår igen',
  penna: 'Penna som bockar av på papper (kort)',
} as const;
export type Effect = keyof typeof EFFECTS;
const isEffect = (name: string): name is Effect => name in EFFECTS;
/** Volym per effekt (före ljudinställningen); standard 0.7. Lägre för effekter som spelas över musik. */
const EFFECT_VOLUME: Partial<Record<Effect, number>> = { 'trollstav-ratt': 0.5, 'trollstav-fel': 0.45, materialisering: 0.5, 'tardis-materialisering': 0.6, 'tardis-avfard': 0.6, 'tardis-dorr': 0.8, 'tardis-larm': 0.55, 'tardis-larm-stark': 0.85, nodsignal: 0.35, 'cyberman-fotsteg': 0.8, 'cyberman-rost': 0.9, 'tardis-spakar': 0.6, snosteg: 0.5, klonk: 0.7, 'trott-pip': 0.5, platkrasch: 0.6, knackning: 0.7, hjartslag: 0.8, 'dovt-pip': 0.35, sonic: 0.6, 'metall-fjarran': 0.3, 'dalek-aktivering': 0.6, 'dalek-brum': 0.45, 'katt-andning': 0.35, 'katt-vaknar': 0.45, 'sno-knae': 0.5, kladprassel: 0.6, 'tardis-brum': 0.35, 'katt-spinn': 0.5, 'katter-spinner': 0.55, 'klocktorn-slag': 0.7, 'is-spricker': 0.6, stenport: 0.7, vind: 0.4, 'sigill-bryts': 0.6, dorrklocka: 0.6, tjuvsteg: 0.6, dorrknack: 0.75, fras: 0.6, strykjarn: 0.65, blaslampa: 0.55, fargburk: 0.65, polissiren: 0.4, skapbil: 0.55, penna: 0.45 };
/** Effekter som delar ljudfil med en annan (annan volym eller takt). */
const EFFECT_FILE: Partial<Record<Effect, string>> = { 'tardis-larm-stark': 'tardis-larm', 'metall-fjarran': 'klonk', 'sno-knae': 'snosteg', vind: 'gh-vind', 'sigill-bryts': 'hw-sigill-bryts' };
/** Uppspelningstakt: snabbare = mer intensivt. */
const EFFECT_RATE: Partial<Record<Effect, number>> = { 'tardis-larm-stark': 1.25, 'dovt-pip': 0.7, 'metall-fjarran': 0.6 };
let effectRuns = 0;

export function adventureTrack(music: AdventureMusic, audioId: string | null) {
  return audioId ? mediaUrl(audioId) : (TRACKS[music]?.src ?? null);
}

/** Spår som inte gick att spela (filen saknas). */
const missing = new Set<string>();
export const missingTracks = () => [...missing];

/** Musik i en vanlig lucka. Har luckan eget ljud eller film är det tyst i bakgrunden. */
export function doorTrack({ door, blocks }: DoorContent) {
  if (blocks.some((b) => b.type === 'youtube' || b.type === 'audio')) return null;
  const n = /^\d+$/.test(door.label) ? Number(door.label) : door.label.length;
  return DOOR_MUSIC[n % DOOR_MUSIC.length];
}

class Sound {
  muted = readMuted();
  private music: HTMLAudioElement | null = null;
  private src: string | null = null;
  private held = false;
  /** Aktiva sänkningar (t.ex. dialog, ljudeffekt): musiken följer den lägsta nivån. */
  private duckers = new Map<string, number>();
  private ramp = 0;
  /** Ljudeffekter som spelas just nu (stopEffects). */
  private active = new Set<HTMLAudioElement>();
  private listeners = new Set<() => void>();

  constructor() {
    // Webbläsare släpper fram ljud först efter ett klick; då startar den väntande musiken.
    albert.setAudible(!this.muted && !document.hidden);
    // Inställningarna (Inställningar i menyn) gäller direkt: volymen ändras och musiken pausas vid Av.
    soundLevels.subscribe(() => {
      if (this.music && this.src) this.music.volume = this.target(this.src);
      if (soundLevels.music() === 0) this.music?.pause();
      else this.resume();
      this.listeners.forEach((l) => l());
    });
    const unlock = () => this.resume();
    window.addEventListener('pointerdown', unlock);
    window.addEventListener('keydown', unlock);
    document.addEventListener('visibilitychange', () => (document.hidden ? this.silence() : this.resume()));
  }

  play(src: string | null) {
    if (src === this.src) return;
    this.src = src;
    this.fadeOut();
    if (src === CASTLE) castle.start();
    else castle.stop();
    if (!src) return;
    if (src === CASTLE) return this.resume();
    this.music = new Audio(src);
    this.music.loop = true;
    // Saknas filen blir det tyst; ingen annan musik spelas i stället.
    this.music.addEventListener('error', () => {
      if (missing.has(src)) return;
      missing.add(src);
      console.warn(`Musiken saknas: ${src}. Lägg in en egen kopia (admin: Egen musik, eller filen i web/public${src}).`);
    });
    // Musiken tonas in mjukt, och den förra tonas ut (fadeOut).
    this.music.volume = 0;
    this.fadeIn(this.music, this.target(src));
    this.resume();
  }

  /** Musikens volym: spårets egen nivå × inställd musikvolym där man är × sänkning medan någon pratar. */
  private target(src: string) {
    return volumeOf(src) * soundLevels.music() * (this.duckers.size ? Math.min(...this.duckers.values()) : 1);
  }

  private fadeIn(el: HTMLAudioElement, target: number) {
    let steps = 20;
    const step = target / steps;
    const tick = () => {
      if (this.music !== el) return;
      el.volume = Math.min(target, el.volume + step);
      if (--steps > 0) window.setTimeout(tick, 60);
    };
    window.setTimeout(tick, 60);
  }

  /** Musiken sänks medan någon pratar, t.ex. Sprak i telefonen. */
  duck(on: boolean, level = DUCK, key = 'main') {
    if (on ? this.duckers.get(key) === level : !this.duckers.has(key)) return;
    if (on) this.duckers.set(key, level);
    else this.duckers.delete(key);
    // Mjukt, på en halv sekund, så att musiken inte hoppar när någon börjar eller slutar prata.
    const el = this.music;
    if (!el || !this.src) return;
    const from = el.volume;
    const to = this.target(this.src);
    const t0 = performance.now();
    const run = ++this.ramp;
    const tick = () => {
      if (this.music !== el || this.ramp !== run) return;
      const k = Math.min(1, (performance.now() - t0) / 500);
      el.volume = from + (to - from) * k;
      if (k < 1) requestAnimationFrame(tick);
    };
    tick();
  }

  /** duck: musiken sänks medan effekten hörs och återgår sedan (t.ex. larm och signaler i dialogen). */
  effect(name: Effect, opts?: { duck?: boolean; loop?: boolean }): HTMLAudioElement | null {
    const level = soundLevels.effects();
    if (this.muted || this.held || level === 0) return null;
    const a = new Audio(effectFile(EFFECT_FILE[name] ?? name));
    a.volume = Math.min(1, (EFFECT_VOLUME[name] ?? 0.7) * level);
    a.playbackRate = EFFECT_RATE[name] ?? 1;
    a.loop = !!opts?.loop;
    void a.play().catch(() => undefined);
    this.active.add(a);
    const forget = () => this.active.delete(a);
    a.addEventListener('ended', forget);
    a.addEventListener('pause', forget);
    const clip = EFFECT_CLIP[name];
    if (clip && !opts?.loop) window.setTimeout(() => fadeOut(a), clip * 1000);
    if (opts?.duck) {
      const key = `effekt-${++effectRuns}`;
      this.duck(true, DUCK, key);
      const done = () => this.duck(false, DUCK, key);
      a.addEventListener('ended', done);
      a.addEventListener('pause', done);
      a.addEventListener('error', done);
    }
    return a;
  }

  /** En inspelad replik (voiceUrl) med effektvolymen; musiken sänks medan den hörs. Stoppas också av stopEffects. */
  voice(src: string): HTMLAudioElement | null {
    const level = soundLevels.effects();
    if (this.muted || this.held || level === 0) return null;
    const a = new Audio(src);
    a.volume = Math.min(1, level);
    void a.play().catch(() => a.dispatchEvent(new Event('error')));
    // Effekter som redan hörs (t.ex. larmet) sänks medan någon talar, så att rösten aldrig överröstas.
    const lowered = [...this.active].map((e) => [e, e.volume] as const);
    for (const [e, v] of lowered) e.volume = v * VOICE_OVER_EFFECTS;
    this.active.add(a);
    const key = `rost-${++effectRuns}`;
    this.duck(true, DUCK, key);
    const done = () => {
      this.active.delete(a);
      this.duck(false, DUCK, key);
      for (const [e, v] of lowered) e.volume = v;
    };
    for (const ev of ['ended', 'pause', 'error']) a.addEventListener(ev, done);
    return a;
  }

  /** Stoppar alla pågående ljudeffekter (t.ex. när en dialog spelas upp igen), så att inga ljud dubbleras. */
  stopEffects() {
    for (const a of [...this.active]) a.pause();
  }

  toggle = () => {
    this.muted = !this.muted;
    try {
      localStorage.setItem(MUTE_KEY, this.muted ? '1' : '0');
    } catch {
      /* lagring kan vara avstängd */
    }
    if (this.muted) this.silence();
    else this.resume();
    this.listeners.forEach((l) => l());
  };

  subscribe = (l: () => void) => {
    this.listeners.add(l);
    return () => this.listeners.delete(l);
  };

  /** Sant när inga ljud ska höras: avstängt, film spelas eller dold flik. Används av ljudeffekter som styr sig själva. */
  get quiet() {
    return this.muted || this.held || document.hidden;
  }

  /** Tyst så länge en film spelas. */
  hold(on: boolean) {
    if (this.held === on) return;
    this.held = on;
    if (on) this.silence();
    else this.resume();
  }

  private silence() {
    this.music?.pause();
    castle.setAudible(false);
    albert.setAudible(false);
  }

  private resume() {
    if (this.muted || this.held || document.hidden) {
      albert.setAudible(false);
      return castle.setAudible(false);
    }
    castle.setAudible(true);
    albert.setAudible(true);
    if (this.music?.paused && soundLevels.music() > 0) void this.music.play().catch(() => undefined);
  }

  private fadeOut() {
    const old = this.music;
    this.music = null;
    if (!old) return;
    let steps = 8;
    const step = old.volume / steps;
    const fade = () => {
      old.volume = Math.max(0, old.volume - step);
      if (--steps > 0) window.setTimeout(fade, 50);
      else {
        old.pause();
        old.removeAttribute('src');
        old.load();
      }
    };
    fade();
  }
}

function readMuted() {
  try {
    return localStorage.getItem(MUTE_KEY) === '1';
  } catch {
    return false;
  }
}

export const sound = new Sound();

/** Långa effekter tonas ut efter så här många sekunder, så att de inte ligger kvar över nästa steg. */
/** Effekternas nivå (andel) medan en inspelad röst hörs. */
const VOICE_OVER_EFFECTS = 0.35;
const EFFECT_CLIP: Partial<Record<Effect, number>> = { 'tardis-avfard': 9, nodsignal: 5, 'cyberman-fotsteg': 6, 'tardis-spakar': 5, snosteg: 5, 'trott-pip': 2, platkrasch: 4, knackning: 3, hjartslag: 7, 'dovt-pip': 7, 'dalek-aktivering': 1.2, 'dalek-brum': 8, 'katt-andning': 5, 'katt-vaknar': 5, 'sno-knae': 1.5, 'katt-spinn': 6, 'klocktorn-slag': 11, 'is-spricker': 5, vind: 6, tjuvsteg: 5, polissiren: 6, skapbil: 4 };
function fadeOut(a: HTMLAudioElement) {
  const step = a.volume / 10;
  const t = window.setInterval(() => {
    a.volume = Math.max(0, a.volume - step);
    if (a.volume <= 0.001) {
      window.clearInterval(t);
      a.pause();
    }
  }, 80);
}

/** Längd i sekunder för effekter som animationer synkas mot (t.ex. berättelsevarianten materialize). */
const EFFECT_SECONDS: Partial<Record<Effect, number>> = { materialisering: 3, 'tardis-materialisering': 8.6, 'tardis-avfard': 9 };
export const effectSeconds = (name: string) => (isEffect(name) ? EFFECT_SECONDS[name] : undefined);
/** Tidpunkter (s) där effekten pulserar starkast, uppmätta i ljudfilen. Materialiseringen tonar in i takt med dem. */
const EFFECT_PULSES: Partial<Record<Effect, number[]>> = { 'tardis-materialisering': [0.2, 2.6, 3.8, 5.8, 7.5] };
export const effectPulses = (name: string) => (isEffect(name) ? EFFECT_PULSES[name] : undefined);

/** Spelar en effekt ur biblioteket om namnet finns ('' och 'off' ger inget). Följer ljudknappen. */
export function playEffect(name: string | undefined, opts?: { duck?: boolean; loop?: boolean }) {
  return name && isEffect(name) ? sound.effect(name, opts) : null;
}

/** Löses när effekten har spelat klart (eller stoppats). */
export function effectEnded(a: HTMLAudioElement | null) {
  return new Promise<void>((resolve) => {
    if (!a || a.ended || a.paused) return resolve();
    for (const ev of ['ended', 'pause', 'error']) a.addEventListener(ev, () => resolve(), { once: true });
  });
}

/** Provlyssning i admin: spelas oavsett ljudknappen. */
export function previewEffect(name: string) {
  if (!isEffect(name)) return;
  const a = new Audio(effectFile(EFFECT_FILE[name] ?? name));
  a.volume = EFFECT_VOLUME[name] ?? 0.7;
  void a.play().catch(() => undefined);
}

/**
 * Svarsljud (den enda hanteraren för ljud vid rätt och fel svar, alla quiz och pussel). Stegets okSound/failSound:
 * '' = globalt standardljud (Admin → Ljud), 'off' = inget, annars ett ljud ur EFFECTS. Standardljuden hämtas en
 * gång per sidladdning, så ändringar i admin gäller alla steg med standardljud.
 */
export type AnswerSounds = { ok: string; fail: string };
let defaults: AnswerSounds = { ok: 'ratt', fail: 'fel' };
let loading: Promise<void> | null = null;
export const loadAnswerSounds = () =>
  (loading ??= get<AnswerSounds>('/api/settings/answer-sounds')
    .then((d) => void (defaults = d))
    .catch(() => undefined));
export const answerSoundDefaults = () => defaults;

export async function answerSound(step: { okSound?: string; failSound?: string }, correct: boolean) {
  await loadAnswerSounds();
  const chosen = (correct ? step.okSound : step.failSound) || (correct ? defaults.ok : defaults.fail);
  if (chosen !== 'off' && isEffect(chosen)) sound.effect(chosen);
}
export const useMuted = () => useSyncExternalStore(sound.subscribe, () => sound.muted);
