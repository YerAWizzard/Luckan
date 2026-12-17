import { createContext, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { mediaUrl } from '../../api';
import type { AdventureStepView, ReplayButtonMode } from '../../types';
import { Dialog } from './quiz/QuizParts';
import { effectEnded, leaveEffect, playEffect, sound, type Playback } from '../sound';
import { voiceUrl } from '../voice';
/** [undertext: …] sist i stycket: översättning som visas under repliken (rösten läser repliken, inte undertexten). */
import { SUB, Subtitle } from './subtitle';

/** {namn} ersätts med den inloggade spelarens namn (spelarens avatar, t.ex. Amy Pond i lucka 6). */
const PLAYER = '{namn}';
const named = (text: string, player: string) => text.replaceAll(PLAYER, player);

type Cue = { name: string; loop: boolean; together: boolean; background?: boolean };
type Line = { speaker: string | null; text: string; cues: Cue[]; image?: string; portrait?: string; swell?: 'fram' | 'stig' | 'svag' | 'tyst'; scene: string[]; hold: number; show?: number; sub?: string };
/**
 * [bild: id] visar en bild ur biblioteket med repliken; [musik: fram] låter musiken ta plats (ingen sänkning) under
 * repliken, [musik: stig] gör samma sak men låter den växa fram långsamt (STIG_MS), [musik: svag] håller den extra låg (för musik som ska växa fram) och [musik: tyst] tvärstannar den (komisk tystnad); [scen: namn] skickar en händelse
 * till scenen (onCue), t.ex. att staden vaknar. [vänta: 10] väntar så många sekunder (högst 60) efter repliken innan nästa
 * replik, eller knapparna, kommer – t.ex. för att låta musiken eller ett ljud höras ensamt en stund.
 */
/** [visa: n]: repliken visas n sekunder (i stället för beräknad lästid) innan nästa kommer. */
const TAG = /\s*\[(bild|porträtt|musik|scen|vänta|visa):\s*([A-Za-z0-9_.-]+)\]\s*$/;
/** Ljudeffekt när repliken visas: [ljud: namn] sist i stycket (namn ur ljudbiblioteket, EFFECTS). */
const CUE = /\s*\[ljud:\s*([a-z0-9-]+)(\s*,\s*upprepa)?(\s*,\s*samtidigt)?(\s*,\s*bakgrund)?\]\s*$/;

/** Lästakt: 1,35 s grundtid plus ca 25 tecken per sekund, minst 2 s per replik. */
const readingTime = (text: string) => Math.max(2025, 1350 + text.length * 40.5);
/** Musiken sänks (men hörs) medan replikerna visas. */
const DIALOG_DUCK = 0.45;
/** [musik: svag]: musiken hörs bara svagt, t.ex. i början av en sång som ska växa. */
const FAINT_DUCK = 0.18;
/** [musik: tyst]: musiken (och atmosfären) tvärstannar under repliken, t.ex. för en komisk tystnad; tillbaka på nästa replik. */
const STOP_MS = 90;
/** [musik: stig]: musiken växer fram så här långsamt, t.ex. när ett brus övergår i musik. */
const STIG_MS = 2600;
/** [ljud: paus] mellan två effekter. */
const PAUSE_MS = 600;

/** "Namn: replik" per stycke; stycken utan känd talare är berättartext. */
function parse(text: string, names: string[]): Line[] {
  return text
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean)
    .map((raw) => {
      // En eller flera ljudtaggar sist i stycket spelas efter varandra, t.ex. landning och sedan dörr.
      const cues: Cue[] = [];
      let p = raw;
      let image: string | undefined;
      let portrait: string | undefined;
      let swell: Line['swell'];
      const scene: string[] = [];
      let hold = 0;
      let show: number | undefined;
      let sub: string | undefined;
      for (let found = true; found; ) {
        const u = SUB.exec(p);
        const c = u ? null : CUE.exec(p);
        const t = u || c ? null : TAG.exec(p);
        found = !!(u || c || t);
        if (u) {
          sub = u[1];
          p = p.replace(SUB, '');
        } else if (c) {
          cues.unshift({ name: c[1], loop: !!c[2], together: !!c[3], background: !!c[4] });
          p = p.replace(CUE, '');
        } else if (t) {
          if (t[1] === 'bild') image = t[2];
          else if (t[1] === 'porträtt') portrait = t[2];
          else if (t[1] === 'scen') scene.unshift(t[2]);
          else if (t[1] === 'vänta') hold = Math.min(60, Number(t[2]) || 0) * 1000;
          else if (t[1] === 'visa') show = Math.min(60, Math.max(0, Number(t[2]) || 0)) * 1000;
          else if (t[2] === 'fram' || t[2] === 'stig' || t[2] === 'svag' || t[2] === 'tyst') swell = t[2];
          p = p.replace(TAG, '');
        }
      }
      const m = /^([^:\n]{1,40}):\s*([\s\S]+)$/.exec(p);
      return m && names.includes(m[1].trim()) ? { speaker: m[1].trim(), text: m[2], cues, image, portrait, swell, scene, hold, show, sub } : { speaker: null, text: p, cues, image, swell, scene, hold, show, sub };
    });
}

/**
 * Luckans inställning för knappen Spela upp dialogen igen (äventyrets replayButton, väljs i admin under luckans
 * övergripande inställningar). Gäller alla samtal i luckan; Adventure sätter värdet. Utan värde: after.
 */
export const ReplayButtonSetting = createContext<ReplayButtonMode>('after');

/**
 * Vyvarianten conversation för berättelsesteget (variants.ts): figurerna i stegets cast till vänster och höger,
 * replikerna visas en i taget i designsystemets dialogruta och den som talar rör sig lätt. Klick visar nästa
 * replik direkt. Återanvändbar för alla luckor och teman. onDone anropas när allt visats.
 */
export function Conversation({ step, player, playerAvatar, onDone, delay = 0, declined = false, onRestart, onCue }: { step: AdventureStepView; player: string; playerAvatar?: string; onDone: () => void; delay?: number; declined?: boolean; onRestart?: () => void; onCue?: (name: string) => void }) {
  const cast = useMemo(() => step.cast ?? [], [step.cast]);
  // Nej-svaret (declineText) fortsätter samma samtal när spelaren har valt nej.
  const lines = useMemo(() => {
    const names = cast.map((c) => c.name);
    return [...parse(step.text ?? '', names), ...(declined ? parse(step.declineText ?? '', names) : [])];
  }, [step.text, step.declineText, declined, cast]);
  const [shown, setShown] = useState(step.done ? lines.length : delay ? 0 : 1);
  /** Ökar vid Spela upp igen: replikerna monteras om (animationer) och timer, ljud och autoscroll startar om. */
  const [run, setRun] = useState(0);
  /** Sant när hela dialogen är färdigspelad (sista repliken uppläst och dess [vänta: n] passerad), även vid återbesök. */
  const [complete, setComplete] = useState(!!step.done);
  const replayMode = useContext(ReplayButtonSetting);
  const latest = useRef<HTMLElement | null>(null);
  const finished = shown >= lines.length;
  // Talaren lyser tills repliken är uppläst, även den sista (complete sätts när sista repliken har talat klart).
  const current = complete ? null : lines[shown - 1]?.speaker;

  const replay = useRef(!!step.done);
  /** Effekt som upprepas ([ljud: namn, upprepa]) tills steget lämnas eller dialogen spelas om. */
  const looping = useRef<HTMLAudioElement | null>(null);
  useEffect(() => () => looping.current?.pause(), []);
  // Nej-grenen tystar ett upprepat larm innan samtalet fortsätter.
  useEffect(() => {
    if (declined) looping.current?.pause();
  }, [declined]);
  // Scenhändelser ([scen: namn]) för alla repliker som visas, även direkt vid återbesök.
  useEffect(() => {
    for (const l of lines.slice(0, shown)) for (const c of l.scene) onCue?.(c);
  }, [shown, lines]); // eslint-disable-line react-hooks/exhaustive-deps
  /** Senast spelade replik (run-index), så att samma replik inte spelar sitt ljud två gånger. */
  const played = useRef('');
  useEffect(() => {
    let cancelled = false;
    let t = 0;
    let spoken: Playback | null = null;
    const started: { name: string; audio: HTMLAudioElement | null }[] = [];
    // Start i nästa tick: React kör effekter två gånger vid montering i utvecklingsläget (StrictMode). Den första,
    // avbrutna körningen hinner då aldrig starta, så första repliken får sin röst och sina ljud även i TEST.
    const begin = window.setTimeout(() => {
      // Replikens ljudeffekt spelas när den visas (inte vid återbesök, då allt visas direkt); musiken sänks under effekten.
      const key = `${run}-${shown}`;
      const line = shown > 0 && !replay.current && played.current !== key ? lines[shown - 1] : undefined;
      played.current = key;
      let audio: Playback | null = null;
      // Ljudtaggarna spelas i tur och ordning; en upprepad effekt (sist) väntar man inte på.
      const effects = (async () => {
        // ", samtidigt" startar effekten tillsammans med föregående i stället för efter den.
        const playing: Promise<void>[] = [];
        for (const c of line?.cues ?? []) {
          if (!c.together) await Promise.all(playing.splice(0));
          // [ljud: paus] ger en kort tystnad mellan två effekter.
          if (c.name === 'paus') {
            await new Promise((r) => window.setTimeout(r, PAUSE_MS));
            continue;
          }
          if (cancelled) return;
          const a = playEffect(c.name, { duck: true, loop: c.loop });
          audio ??= a;
          started.push({ name: c.name, audio: a });
          if (c.loop) {
            looping.current = a;
            return;
          }
          // ", bakgrund": stämningsljud som får klinga under dialogen; nästa replik väntar inte på det.
          if (!c.background) playing.push(effectEnded(a));
        }
        await Promise.all(playing);
      })();
      // Repliken läses upp med inspelad röst om en finns (voiceUrl), samtidigt som ljudeffekten.
      const startedAt = Date.now();
      const voice = line?.speaker || (step.narratorVoice && line)
        ? voiceUrl(line.text).then((url) => {
            if (cancelled || !url) return;
            spoken = sound.voice(url);
            return effectEnded(spoken);
          })
        : Promise.resolve();
      if (finished) {
        // Knapparna kommer när sista repliken har lästs upp (en upprepad effekt, t.ex. larmet, fortsätter under tiden).
        // [vänta: n] på sista repliken skjuter upp knapparna.
        void voice.then(() => {
          if (!cancelled)
            t = window.setTimeout(() => {
              setComplete(true);
              onDone();
            }, line?.hold ?? 0);
        });
        return;
      }
      // Nästa replik kommer först när rösten och ljudeffekten har spelat klart och repliken hunnit läsas.
      void Promise.all([voice, effects]).then(() => {
        if (cancelled) return;
        const read = shown === 0 ? delay : (spoken ? 500 : (lines[shown - 1]?.show ?? readingTime(lines[shown - 1]?.text ?? ''))) - (Date.now() - startedAt);
        // Med [visa: n] bestämmer repliken själv sin tid: ingen extra halv sekund efter ljudet (t.ex. [visa: 0] [vänta: 0.1]).
        const floor = lines[shown - 1]?.show !== undefined ? 0 : audio || spoken ? 500 : 0;
        t = window.setTimeout(() => setShown((n) => n + 1), Math.max(floor, read) + (lines[shown - 1]?.hold ?? 0));
      });
    }, 0);
    return () => {
      cancelled = true;
      window.clearTimeout(begin);
      window.clearTimeout(t);
      // Klick till nästa replik: rösten tystnar i stället för att prata i munnen på nästa (sista repliken får tala klart).
      if (!finished) (spoken as Playback | null)?.pause();
      for (const s of started) leaveEffect(s.name, s.audio);
    };
  }, [shown, run, declined]); // eslint-disable-line react-hooks/exhaustive-deps
  // Autoscroll: den senaste repliken glider mjukt in mitt i bild.
  useEffect(() => {
    if (shown > 1 || run > 0) latest.current?.scrollIntoView({ block: 'center', behavior: 'smooth' });
  }, [shown, run]);
  // Musiken sänks medan samtalet pågår och höjs igen när det är klart.
  useEffect(() => {
    const swell = lines[shown - 1]?.swell;
    sound.duck(!finished && shown > 0 && swell !== 'fram' && swell !== 'stig', swell === 'tyst' ? 0 : swell === 'svag' ? FAINT_DUCK : DIALOG_DUCK, 'dialog', swell === 'tyst' ? STOP_MS : swell === 'stig' ? STIG_MS : 500);
  }, [finished, shown, lines]);
  useEffect(() => () => sound.duck(false, DIALOG_DUCK, 'dialog'), []);
  // Fortsätter samtalet (t.ex. nej-grenen) är dialogen inte längre färdigspelad.
  useEffect(() => {
    if (!finished) setComplete(false);
  }, [finished]);

  /** Spela upp dialogen igen från första repliken. Rör inte äventyrets framsteg. */
  const restart = () => {
    sound.stopEffects();
    onRestart?.();
    replay.current = false;
    setComplete(false);
    setShown(1);
    setRun((r) => r + 1);
  };
  /** Figurer med appear syns först när en visad replik nämner dem eller de själva talar, och kliver då fram. */
  /** alias: figuren heter t.ex. "Katten" tills en replik nämner hennes riktiga namn (hon presenterar sig). */
  const revealAt = (name: string) => lines.findIndex((l) => l.text.includes(name));
  const shownName = (name: string, i: number) => {
    const alias = cast.find((c) => c.name === name)?.alias;
    const at = alias ? revealAt(name) : -1;
    return named(alias && (at < 0 || i < at) ? alias : name, player);
  };
  /** cue: figuren kliver i stället fram vid scenhändelsen [scen: <cue>] (t.ex. när någon hämtas), inte när den nämns. */
  const visible = (name: string) => {
    const cue = cast.find((c) => c.name === name)?.cue;
    return lines.slice(0, shown).some((l) => (cue ? l.scene.includes(cue) || l.speaker === name : l.speaker === name || l.text.includes(name)));
  };
  /** Talare i casten utan bild (och inte spelaren): en röst utan figur, t.ex. en berättare. Temat kan stilsätta .ds-line--unseen. */
  const unseen = (name: string) => name !== PLAYER && cast.some((c) => c.name === name && !c.mediaId);
  const side = (name: string | null) => cast.find((c) => c.name === name)?.side ?? 'left';
  /** [porträtt: id] på en replik byter talarens bild från och med den repliken (t.ex. arg → snäll); annars castens bild. */
  const portrait = (name: string, fallback: string) => lines.slice(0, shown).reduce((id, l) => (l.speaker === name && l.portrait ? l.portrait : id), fallback);
  /** [bild: id] på en replik eller berättarrad. När bilden laddats växer raden, så den senaste raden centreras igen. */
  const picture = (l: Line, i: number) =>
    l.image && (
      <img
        className="ds-line__image"
        src={mediaUrl(l.image)}
        alt=""
        onLoad={() => {
          if (i === shown - 1 && !replay.current) latest.current?.scrollIntoView({ block: 'center', behavior: 'smooth' });
        }}
      />
    );
  return (
    <div className="ds-conversation" onClick={() => !finished && setShown((n) => n + 1)}>
      <div className="ds-conversation__cast">
        {cast.filter((c) => !c.appear || visible(c.name)).map((c) => (
          <figure key={`${run}-${c.name}`} data-figure={c.name} className={`ds-avatar ds-avatar--${c.side} ${c.appear ? 'is-appearing' : ''} ${current === c.name ? 'is-talking' : ''}`}>
            {/* Spelarens figur ({namn}) följer användarens val av avatar; övriga figurer har bild ur biblioteket. */}
            {c.name === PLAYER && playerAvatar ? (
              <img src={playerAvatar} alt="" />
            ) : c.mediaId ? (
              <img src={mediaUrl(portrait(c.name, c.mediaId))} alt="" />
            ) : (
              // Platshållare tills en riktig bild läggs in i admin (stegets cast).
              <span className="ds-avatar__placeholder" title="Bild saknas">
                {shownName(c.name, shown - 1).charAt(0)}
              </span>
            )}
            <figcaption>{shownName(c.name, shown - 1)}</figcaption>
          </figure>
        ))}
      </div>
      <div className="ds-conversation__lines" aria-live="polite" hidden={!lines.length}>
        {lines.slice(0, shown).map((l, i) =>
          l.speaker ? (
            <Dialog key={`${run}-${i}`} ref={i === shown - 1 ? (el) => void (latest.current = el) : undefined} speaker={shownName(l.speaker, i)} className={`ds-line ds-line--${side(l.speaker)} ${unseen(l.speaker) ? 'ds-line--unseen' : ''}`}>
              {named(l.text, player)}
              {l.sub && <Subtitle text={named(l.sub, player)} />}
              {picture(l, i)}
            </Dialog>
          ) : !l.text.trim() && !l.image ? null : (
            // Ett stycke som bara består av taggar ([scen:], [ljud:], [vänta:]) får ingen tom berättarruta; taggarna fungerar som vanligt.
            <div key={`${run}-${i}`} ref={i === shown - 1 ? (el) => void (latest.current = el) : undefined} className="ds-line ds-line--narration">
              {named(l.text, player)}
              {picture(l, i)}
            </div>
          ),
        )}
      </div>
      {/* after (standard): helt dold medan dialogen pågår, även under återuppspelning; always: från första repliken; never: aldrig. */}
      {/* Utan repliker (t.ex. en filmscen där textningen står i FilmClip) finns inget att spela upp igen. */}
      {lines.length > 0 && (replayMode === 'always' ? shown > 0 : replayMode === 'after' && complete) && (
        <button
          type="button"
          className="btn btn--ghost btn--small ds-conversation__replay"
          onClick={(e) => {
            e.stopPropagation();
            restart();
          }}
        >
          <span aria-hidden="true">↻</span> {step.replayLabel || 'Spela upp dialogen igen'}
        </button>
      )}
    </div>
  );
}
