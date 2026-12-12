import { useSyncExternalStore } from 'react';

/**
 * Gemensam ljudmotor för repliker (voicelines) i alla luckor: en enda AudioContext för hela kalendern, upplåst vid
 * användarens första klick (iOS/Safari släpper fram Web Audio först när något spelats inom en användarhändelse).
 *
 * Varför: en replik startas efter asynkrona anrop (voiceUrl, väntan på föregående replik), alltså utanför klicket.
 * Ett nytt HTMLAudioElement som startas så spärras på iOS (play() avvisas), och då räknades repliken som färdig direkt
 * och hela dialogen visades på en gång. En upplåst AudioContext kan däremot spela när som helst.
 *
 * VoicePlayer beter sig som ett HTMLAudioElement för anroparna (paused, ended, volume, pause(), händelserna ended,
 * pause och error), så att dialoger, reaktioner och sekvenser fungerar som förut. Repliken tar alltid sin riktiga
 * längd: är ljudet spärrat (AudioContext suspended eller interrupted) går dialogen ändå i samma takt, tyst, och
 * rösten kommer in mitt i repliken så snart ljudet släpps fram igen (ett klick var som helst, eller knappen från
 * useAudioBlocked). Musik, atmosfär och ljudeffekter spelas som förut (HTMLAudioElement i sound.ts).
 */

type Ctor = typeof AudioContext;
let ctx: AudioContext | null = null;
let primed = false;
let blocked = false;
const listeners = new Set<() => void>();

function context(): AudioContext | null {
  if (ctx) return ctx;
  if (typeof window === 'undefined') return null;
  const C: Ctor | undefined = window.AudioContext ?? (window as unknown as { webkitAudioContext?: Ctor }).webkitAudioContext;
  if (!C) return null;
  try {
    ctx = new C();
  } catch {
    return null;
  }
  ctx.addEventListener('statechange', () => {
    if (ctx?.state === 'running') setBlocked(false);
  });
  return ctx;
}

function setBlocked(on: boolean) {
  if (blocked === on) return;
  blocked = on;
  listeners.forEach((l) => l());
}

/**
 * Låser upp ljudmotorn. Anropas i användarhändelser (installeras globalt nedan, och av knappen för spärrat ljud).
 * iOS: ljudsessionen sätts till uppspelning (repliker hörs även med ljudlöst-läget, som musiken), och en tyst buffert
 * spelas inom klicket.
 */
export function unlockAudio() {
  const c = context();
  if (!c) return;
  try {
    const session = (navigator as unknown as { audioSession?: { type: string } }).audioSession;
    if (session && session.type !== 'playback') session.type = 'playback';
  } catch {
    /* äldre webbläsare saknar audioSession */
  }
  if (c.state !== 'running') void c.resume().catch(() => undefined);
  if (!primed) {
    primed = true;
    try {
      const s = c.createBufferSource();
      s.buffer = c.createBuffer(1, 1, 22050);
      s.connect(c.destination);
      s.start(0);
    } catch {
      primed = false;
    }
  }
}

if (typeof window !== 'undefined') {
  // touchend behövs på äldre iOS, där pointerdown inte räknas som en användarhändelse för ljud.
  for (const ev of ['pointerdown', 'touchend', 'click', 'keydown']) window.addEventListener(ev, unlockAudio, { capture: true, passive: true });
  // Tillbaka från en annan flik eller app: försök återuppta (iOS kan kräva nästa klick; då visas knappen).
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden && ctx && ctx.state !== 'running') void ctx.resume().catch(() => undefined);
  });
}

/** Sant medan en replik borde höras men ljudmotorn är spärrad (visa en knapp som återupptar ljudet). */
export const useAudioBlocked = () =>
  useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => blocked,
  );

/** Avkodade repliker (samma replik spelas ofta igen, t.ex. Spela upp igen). */
const buffers = new Map<string, Promise<AudioBuffer>>();
function load(c: AudioContext, url: string) {
  let p = buffers.get(url);
  if (!p) {
    p = fetch(url)
      .then((r) => {
        if (!r.ok) throw new Error(`${r.status} ${url}`);
        return r.arrayBuffer();
      })
      .then((data) => c.decodeAudioData(data));
    p.catch(() => buffers.delete(url));
    buffers.set(url, p);
    if (buffers.size > 80) buffers.delete(buffers.keys().next().value!);
  }
  return p;
}

/** Tyst väntan när en fil inte kan läsas, så att dialogen inte rusar förbi repliken. */
const FAILED_MS = 1800;

/** En replik genom den gemensamma ljudmotorn (GainNode för volymen). Se kommentaren överst. */
export class VoicePlayer extends EventTarget {
  paused = false;
  ended = false;
  private vol: number;
  private buffer: AudioBuffer | null = null;
  private src: AudioBufferSourceNode | null = null;
  private gain: GainNode | null = null;
  private began = 0;
  private timer = 0;

  constructor(url: string, volume: number) {
    super();
    this.vol = volume;
    void this.start(url);
  }

  get volume() {
    return this.vol;
  }
  set volume(v: number) {
    this.vol = v;
    if (this.gain) this.gain.gain.value = v;
  }

  private async start(url: string) {
    const c = context();
    let buffer: AudioBuffer;
    try {
      if (!c) throw new Error('Web Audio saknas');
      buffer = await load(c, url);
    } catch {
      if (this.paused) return;
      this.timer = window.setTimeout(() => {
        if (this.paused) return;
        this.paused = true;
        this.dispatchEvent(new Event('error'));
      }, FAILED_MS);
      return;
    }
    if (this.paused) return;
    this.buffer = buffer;
    this.began = performance.now();
    // Klockan räknar alltid replikens längd, hörs den eller inte: dialogen går i samma takt även med spärrat ljud.
    this.timer = window.setTimeout(() => this.finish(), buffer.duration * 1000 + 60);
    c.addEventListener('statechange', this.onState);
    if (c.state === 'running') this.sound(0);
    else {
      setBlocked(true);
      void c.resume().catch(() => undefined);
    }
    this.dispatchEvent(new Event('play'));
  }

  /** Ljudet släpptes fram mitt i repliken: rösten kommer in där repliken är just nu. */
  private onState = () => {
    if (ctx?.state !== 'running' || this.src || this.paused || !this.buffer) return;
    const at = (performance.now() - this.began) / 1000;
    if (at < this.buffer.duration - 0.25) this.sound(at);
  };

  private sound(offset: number) {
    const c = ctx!;
    const g = c.createGain();
    g.gain.value = this.vol;
    const s = c.createBufferSource();
    s.buffer = this.buffer;
    s.connect(g).connect(c.destination);
    s.start(0, offset);
    this.src = s;
    this.gain = g;
  }

  private stop() {
    window.clearTimeout(this.timer);
    ctx?.removeEventListener('statechange', this.onState);
    try {
      this.src?.stop();
    } catch {
      /* redan stoppad */
    }
    this.src?.disconnect();
    this.gain?.disconnect();
    this.src = null;
    this.gain = null;
  }

  private finish() {
    if (this.paused) return;
    this.paused = true;
    this.ended = true;
    this.stop();
    this.dispatchEvent(new Event('ended'));
  }

  pause() {
    if (this.paused) return;
    this.paused = true;
    this.stop();
    this.dispatchEvent(new Event('pause'));
  }
}

/**
 * Den gemensamma AudioContext, för moduler som skapar egna toner eller ljud med Web Audio (t.ex. tonsekvensen). En egen
 * AudioContext som skapas utanför ett klick låses aldrig upp på iOS och förblir tyst; den här låses upp av unlockAudio.
 */
export function audioContext(): AudioContext | null {
  const c = context();
  if (c && c.state !== 'running') void c.resume().catch(() => undefined);
  return c;
}

/**
 * Volym på ljudelement (musik, atmosfär, effekter). iOS låter inte sidan ändra volume på ett HTMLAudioElement (värdet
 * ligger kvar på 1): musiken spelades då alltid på full styrka och sänktes aldrig under repliker, och uttoningar som
 * väntade på volymen 0 tog aldrig slut. Där styrs volymen i stället med en GainNode i den gemensamma ljudmotorn (samma
 * lösning som castleAudio och sleighAudio). Övriga webbläsare använder volume precis som förut.
 *
 * iOS känns igen på enheten, inte genom att läsa tillbaka volymen: nyare WebKit visar det nya värdet direkt och
 * återställer det först efteråt (HTMLMediaElement::setVolume), så provet nedan ser olåst ut på en iPhone. iPadOS
 * uppger sig vara en Mac men har pekskärm. Provet finns kvar för äldre webbläsare som avvisar värdet direkt.
 */
export const volumeLocked = (() => {
  try {
    if (typeof Audio === 'undefined') return false;
    const ua = navigator.userAgent;
    if (/iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1)) return true;
    const a = new Audio();
    a.volume = 0.5;
    return Math.abs(a.volume - 0.5) > 0.01;
  } catch {
    return false;
  }
})();
const routed = new WeakMap<HTMLMediaElement, { node: MediaElementAudioSourceNode; gain: GainNode }>();
const levels = new WeakMap<HTMLMediaElement, number>();

function route(el: HTMLMediaElement): GainNode | null {
  if (!volumeLocked) return null;
  const hit = routed.get(el);
  if (hit) return hit.gain;
  const c = context();
  if (!c) return null;
  try {
    const node = c.createMediaElementSource(el);
    const gain = c.createGain();
    node.connect(gain).connect(c.destination);
    routed.set(el, { node, gain });
    return gain;
  } catch {
    return null;
  }
}

/** Sätter ljudelementets volym (0–1), via GainNode där volume inte går att ändra (iOS). */
export function setVolume(el: HTMLMediaElement, v: number) {
  const x = Math.max(0, Math.min(1, v));
  levels.set(el, x);
  const g = route(el);
  if (g) g.gain.value = x;
  else el.volume = x;
}

/** Ljudelementets volym som senast satt med setVolume (eller elementets egen). */
export const getVolume = (el: HTMLMediaElement) => levels.get(el) ?? el.volume;

/** Kopplar loss ett ljudelement som inte ska spelas mer (effekt som spelat klart, musik som tonats ut). */
export function releaseMedia(el: HTMLMediaElement) {
  const r = routed.get(el);
  if (!r) return;
  routed.delete(el);
  try {
    r.node.disconnect();
    r.gain.disconnect();
  } catch {
    /* redan losskopplad */
  }
}

/**
 * Musik eller atmosfär ska höras: går ljudet genom ljudmotorn (iOS) och den är spärrad, visas uppmaningen på
 * ljudknappen tills nästa klick släpper fram ljudet.
 */
export function mediaWantsSound() {
  if (!volumeLocked || !ctx || ctx.state === 'running') return;
  setBlocked(true);
  void ctx.resume().catch(() => undefined);
}

/** Startar en replik (eller null utan Web Audio, då anroparen räknar lästid). */
export function playVoice(url: string, volume: number) {
  return context() ? new VoicePlayer(url, volume) : null;
}
