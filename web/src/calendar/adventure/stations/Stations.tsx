import { useEffect, useMemo, useRef, useState, type CSSProperties, type HTMLAttributes, type PointerEvent as ReactPointerEvent, type ReactNode, type RefObject } from 'react';
import { mediaUrl } from '../../../api';
import type { AdventureAction, AdventureStepView, StationView } from '../../../types';
import { Paragraphs } from '../../Paragraphs';
import { playEffect, sound } from '../../sound';
import { usePrefersReducedMotion } from '../../stage';
import { CastLine, spokenText } from '../castLine';
import { Conversation } from '../Conversation';
import { ActionRow, QuestionIndicator } from '../quiz/QuizParts';
import { StepSpeech } from '../StepSpeech';
import { useSpeaker } from '../speak';
import { StepTitle } from '../StepTitle';
import { testMark, useTestHandle } from '../testing/TestTools';
import './stations.css';

type Act = (a: AdventureAction, opts?: { deferSound?: boolean }) => Promise<boolean | null>;
const wait = (ms: number) => new Promise<void>((r) => window.setTimeout(r, ms));
/** Pausen efter ett klart moment innan nästa börjar (klarbilden och repliken hinner synas). */
const SETTLE_MS = 1500;
/** Så stor andel av snön som ska vara borta (sweep) innan resten tonas bort. */
const SWEEP_DONE = 0.7;
const GRID_W = 24;
const GRID_H = 14;
/** Gungningens period i timing (ms). */
const SWING_MS = 2800;

interface MomentProps {
  step: AdventureStepView;
  st: StationView;
  index: number;
  total: number;
  act: Act;
  reduced: boolean;
  /** Momentet är klart: nästa börjar. */
  onAdvance: () => void;
  /** Slutför alla: hoppa till sista momentet, som avslutas av sig självt med detta svar. */
  onJump: (index: number, answer: string) => void;
  /** Svaret som sista momentet avslutas med direkt (Slutför alla). */
  auto?: string;
}

/**
 * Handgrepp (stegtypen stations, generell modul, docs/MODULES.md): en följd av små fysiska moment på stegets bild:
 * drag (dra sakerna till målet, sedan verktyget), stir (rör om), timing (tryck när visaren är i zonen) och sweep (borsta
 * bort snön). Varje moment är en del (part) som servern räknar; klart när alla är klara. Ingen nedräkning och inga straff.
 * Stegets text är ett inledande samtal (cast) som spelas före momenten; afterDialog spelas när allt är klart, och knappen
 * vidare kommer när den är färdig. Repliker kan skrivas "Namn: text" (porträtt ur cast; rösten slås upp på texten utan
 * namnet). Temat byter färger via --stations-*.
 */
export function Stations({ step, busy, last, act, onNext }: { step: AdventureStepView; busy: boolean; last: boolean; act: Act; onNext: () => void }) {
  const reduced = usePrefersReducedMotion();
  const speak = useSpeaker();
  const stations = step.stations ?? [];
  const total = stations.length;
  const wasAll = useRef(!!step.done || (step.got ?? []).length >= total);
  const [cur, setCur] = useState(wasAll.current ? total : Math.min((step.got ?? []).length, total));
  const [auto, setAuto] = useState<string | undefined>(undefined);
  const hasText = !!step.text?.trim();
  /** Stegets text är ett samtal (med figurer eller berättarröst): momenten börjar när det är färdigspelat. */
  const voiced = hasText && (!!step.cast?.length || !!step.narratorVoice);
  const [introDone, setIntroDone] = useState(!voiced || wasAll.current || cur > 0);
  const after = !!step.afterDialog?.trim();
  /** [scen: tona] i avslutningsdialogen: bilden, musiken och atmosfären tonar långsamt ner (inte vid återbesök). */
  const [fading, setFading] = useState(false);
  const cue = (name: string) => {
    if (wasAll.current) return;
    if (name === 'tona') {
      setFading(true);
      sound.duck(true, 0, 'tona', 5000);
    } else {
      setFading(false);
      sound.duck(false, 0, 'tona');
    }
  };
  useEffect(() => () => sound.duck(false, 0, 'tona'), []);
  const [talked, setTalked] = useState(wasAll.current);
  const all = cur >= total;
  const afterStep = useMemo(
    () => ({ ...step, text: step.afterDialog ?? '', declineText: '', cast: step.afterCast ?? [], done: wasAll.current }),
    [step.afterDialog, step.afterCast, step.narratorVoice], // eslint-disable-line react-hooks/exhaustive-deps
  );
  // Slutraden (found) läses upp när allt är klart, om det inte följs av en dialog.
  useEffect(() => {
    if (all && !wasAll.current && step.found && !after) void speak(spokenText(step.found));
  }, [all]); // eslint-disable-line react-hooks/exhaustive-deps
  const lastStation = stations[total - 1];
  const finalImage = step.endMediaId || lastStation?.doneMediaId || lastStation?.mediaId || step.mediaId;
  return (
    <>
      <StepTitle text={step.title} />
      {hasText && !voiced && <Paragraphs text={step.text} />}
      {voiced && !introDone && (
        <StepSpeech step={step} text={step.text} revisit={wasAll.current} onDone={() => window.setTimeout(() => setIntroDone(true), 700)}>
          <Paragraphs text={step.text} />
        </StepSpeech>
      )}
      {introDone && !all && stations[cur] && (
        <Moment
          key={cur}
          step={step}
          st={stations[cur]}
          index={cur}
          total={total}
          act={act}
          reduced={reduced}
          auto={auto}
          onAdvance={() => setCur(cur + 1)}
          onJump={(i, answer) => {
            setAuto(answer);
            setCur(i);
          }}
        />
      )}
      {all && (
        <>
          <div className={`stn-scene is-final${fading ? ' is-fading' : ''}`}>
            {finalImage && <img className="stn-bg" src={mediaUrl(finalImage)} alt="" draggable={false} />}
          </div>
          {step.found && (
            <div className="stn-line">
              <CastLine line={step.found} cast={step.cast} />
            </div>
          )}
          {after && <Conversation step={afterStep} player="" onDone={() => setTalked(true)} onCue={cue} />}
        </>
      )}
      <ActionRow>
        {all && !last && (!after || talked) && (
          <button type="button" className="btn btn--primary btn--big" disabled={busy} onClick={onNext}>
            {step.button || 'Fortsätt'}
          </button>
        )}
      </ActionRow>
    </>
  );
}

/** Det som alla typer av moment delar: repliken, klarbilden, klarsignalen och testverktygen. */
function useMoment({ step, st, index, total, act, reduced, onAdvance, onJump, auto }: MomentProps) {
  const speak = useSpeaker();
  const [said, setSaid] = useState('');
  /** 0–1: hur långt momentet har kommit (klarbilden tonas in). */
  const [progress, setProgress] = useState(0);
  const [marked, setMarked] = useState(false);
  const finishing = useRef(false);
  const lastWork = useRef(0);
  const talk = useRef(0);
  /** En rad, eller flera (radbrytning) som sägs i tur och ordning; en ny replik avbryter. */
  const say = async (text: string): Promise<void> => {
    const id = ++talk.current;
    const lines = text.split('\n').filter((l) => l.trim());
    for (const line of lines) {
      if (talk.current !== id) return;
      setSaid(line);
      const spoken = speak(spokenText(line));
      if (lines.length < 2) return spoken;
      await Promise.all([spoken, wait(900 + line.length * 40)]);
    }
  };
  useEffect(() => {
    if (!st.lines.start) return;
    const t = window.setTimeout(() => void say(st.lines.start), 350);
    return () => window.clearTimeout(t);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  /** Arbetsljudet (mosning, rörning, borstning), högst ett per 350 ms. */
  const work = () => {
    const now = performance.now();
    if (now - lastWork.current < 350) return;
    lastWork.current = now;
    playEffect(st.sounds.work);
  };
  /** Momentet är klart: delen skickas (om den inte redan är det), klarbilden tonas in, replik och ljud, sedan nästa moment. */
  async function finish(answer: string, sent = false) {
    if (finishing.current) return;
    finishing.current = true;
    setProgress(1);
    if (!sent) {
      const ok = await act({ type: 'part', stepId: step.id, index, answer });
      if (ok === null) {
        finishing.current = false;
        setProgress(0);
        return;
      }
    }
    playEffect(st.sounds.done, { duck: true });
    await Promise.all([say(st.lines.done), wait(reduced ? 700 : SETTLE_MS)]);
    onAdvance();
  }
  useEffect(() => {
    if (auto !== undefined) void finish(auto);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  useTestHandle({
    fill: () => setMarked(true),
    // Slutför del: momentet avslutas som när spelaren klarar det själv.
    submit: (s) => finish(String((s.answers as string[])[index] ?? 'ok')),
    // Slutför alla: tidigare moment klaras tyst, det sista avslutas genom det vanliga flödet.
    submitAll: async (s) => {
      const answers = s.answers as string[];
      for (let i = index; i < total - 1; i++) await act({ type: 'part', stepId: step.id, index: i, answer: answers[i] }, { deferSound: true });
      if (index < total - 1) onJump(total - 1, answers[total - 1]);
      else await finish(answers[index]);
    },
  });
  return { said, say, progress, setProgress, marked, work, finish, finishing };
}

/** Rubrik, uppmaning och indikator för momentet. */
function Heading({ st, index, total }: { st: StationView; index: number; total: number }) {
  return (
    <>
      {total > 1 && <QuestionIndicator current={index + 1} total={total} label="Moment" />}
      {st.title && <h4 className="ds-subtitle stn-title">{st.title}</h4>}
      {st.prompt && <p className="stn-prompt">{st.prompt}</p>}
    </>
  );
}

/** Spelytan: bakgrunden för momentet och klarbilden, som tonas in. touch-action: none bara här. */
function Frame({ step, st, progress, sceneRef, className = '', handlers, children }: { step: AdventureStepView; st: StationView; progress: number; sceneRef?: RefObject<HTMLDivElement | null>; className?: string; handlers?: HTMLAttributes<HTMLDivElement>; children?: ReactNode }) {
  const bg = st.mediaId || step.mediaId;
  return (
    <div ref={sceneRef} className={`stn-scene ${className}`} style={{ '--stn-p': progress } as CSSProperties} {...handlers}>
      {bg && <img className="stn-bg" src={mediaUrl(bg)} alt="" draggable={false} />}
      {st.doneMediaId && <img className="stn-done" src={mediaUrl(st.doneMediaId)} alt="" draggable={false} />}
      {children}
    </div>
  );
}

function Moment(props: MomentProps) {
  const { st, index, total, step } = props;
  const m = useMoment(props);
  const body =
    st.type === 'drag' ? <DragMoment {...props} m={m} /> : st.type === 'stir' ? <StirMoment {...props} m={m} /> : st.type === 'timing' ? <TimingMoment {...props} m={m} /> : <SweepMoment {...props} m={m} />;
  return (
    <div className={`stn stn--${st.type}`}>
      <Heading st={st} index={index} total={total} />
      {body}
      <div className="stn-line">{m.said && <CastLine line={m.said} cast={step.cast} />}</div>
    </div>
  );
}
type M = ReturnType<typeof useMoment>;
type Sub = MomentProps & { m: M };

/** drag: dra sakerna till målet (eller tryck så flyger de dit), sedan verktyget: tryck eller dra count gånger. */
function DragMoment({ step, st, reduced, m }: Sub) {
  const { say, setProgress, work, finish } = m;
  const sceneRef = useRef<HTMLDivElement>(null);
  const targetRef = useRef<HTMLDivElement>(null);
  const [landed, setLanded] = useState<number[]>([]);
  const [mash, setMash] = useState(0);
  const [bump, setBump] = useState(0);
  const flying = useRef(false);
  const drag = useRef<{ i: number; x: number; y: number; moved: boolean } | null>(null);
  const suppress = useRef(false);
  const stroke = useRef<{ x: number; y: number; acc: number } | null>(null);
  const left = st.items.map((_, i) => i).filter((i) => !landed.includes(i));
  const tooling = left.length === 0;

  const overTarget = (x: number, y: number) => {
    const r = targetRef.current?.getBoundingClientRect();
    if (!r) return false;
    const padX = r.width * 0.15;
    const padY = r.height * 0.15;
    return x >= r.left - padX && x <= r.right + padX && y >= r.top - padY && y <= r.bottom + padY;
  };
  /** Saken flyger till målets mitt och landar; dess replik sägs. */
  async function land(i: number, el: HTMLElement) {
    if (flying.current || landed.includes(i)) return;
    flying.current = true;
    const slot = el.parentElement!.getBoundingClientRect();
    const t = targetRef.current!.getBoundingClientRect();
    el.style.transition = reduced ? 'none' : 'transform 420ms cubic-bezier(0.3, 0.7, 0.4, 1), opacity 420ms ease-in';
    el.style.transform = `translate(${t.left + t.width / 2 - (slot.left + slot.width / 2)}px, ${t.top + t.height * 0.4 - (slot.top + slot.height / 2)}px) scale(0.5)`;
    el.style.opacity = '0.2';
    playEffect(st.sounds.drop);
    await wait(reduced ? 0 : 420);
    setLanded((l) => [...l, i]);
    setBump((b) => b + 1);
    flying.current = false;
    if (st.items[i].line) void say(st.items[i].line);
  }
  const down = (e: ReactPointerEvent<HTMLButtonElement>, i: number) => {
    if (flying.current) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = { i, x: e.clientX, y: e.clientY, moved: false };
    suppress.current = false;
  };
  const move = (e: ReactPointerEvent<HTMLButtonElement>) => {
    const d = drag.current;
    if (!d) return;
    const dx = e.clientX - d.x;
    const dy = e.clientY - d.y;
    if (!d.moved && Math.hypot(dx, dy) < 8) return;
    d.moved = true;
    e.currentTarget.style.transition = 'none';
    e.currentTarget.style.transform = `translate(${dx}px, ${dy}px) scale(1.15)`;
    e.currentTarget.classList.add('is-dragging');
  };
  const up = (e: ReactPointerEvent<HTMLButtonElement>) => {
    const d = drag.current;
    drag.current = null;
    const el = e.currentTarget;
    el.classList.remove('is-dragging');
    if (!d?.moved) return;
    suppress.current = true;
    if (overTarget(e.clientX, e.clientY)) void land(d.i, el);
    else {
      el.style.transition = reduced ? 'none' : 'transform 260ms ease-out';
      el.style.transform = '';
    }
  };
  /** Ett tryck med verktyget: bilden går mot klar. */
  const press = () => {
    if (m.finishing.current) return;
    const n = mash + 1;
    setMash(n);
    setProgress(Math.min(1, n / st.count));
    work();
    if (n >= st.count) void finish('ok');
  };
  const toolDown = (e: ReactPointerEvent) => {
    if (!tooling) return;
    stroke.current = { x: e.clientX, y: e.clientY, acc: 0 };
    press();
  };
  const toolMove = (e: ReactPointerEvent) => {
    const s = stroke.current;
    if (!s || !tooling) return;
    s.acc += Math.hypot(e.clientX - s.x, e.clientY - s.y);
    s.x = e.clientX;
    s.y = e.clientY;
    if (s.acc >= 56) {
      s.acc = 0;
      press();
    }
  };
  return (
    <>
      <div className="stn-play">
        <Frame step={step} st={st} progress={tooling ? mash / st.count : 0} sceneRef={sceneRef} className="is-touch" handlers={{ onPointerDown: toolDown, onPointerMove: toolMove, onPointerUp: () => (stroke.current = null), onPointerCancel: () => (stroke.current = null) }}>
          <div ref={targetRef} data-bump={bump ? bump % 2 : undefined} className={`stn-target ${st.targetMediaId ? '' : 'is-empty'}`}>
            {st.targetMediaId && <img src={mediaUrl(st.targetMediaId)} alt="" draggable={false} />}
          </div>
          {tooling && st.toolMediaId && (
            <span className="stn-tool" data-hit={mash % 2}>
              <img src={mediaUrl(st.toolMediaId)} alt="" draggable={false} />
            </span>
          )}
        </Frame>
        {!tooling && (
          <div className="stn-tray" role="group" aria-label="Sakerna">
            {left.map((i, n) => {
              const it = st.items[i];
              return (
                <span key={i} className="stn-slot">
                  <button
                    type="button"
                    className={`stn-item ${testMark(m.marked && n === 0)}`}
                    aria-label={`${it.name}: dra till målet eller tryck`}
                    onPointerDown={(e) => down(e, i)}
                    onPointerMove={move}
                    onPointerUp={up}
                    onPointerCancel={up}
                    onClick={(e) => {
                      if (suppress.current) suppress.current = false;
                      else void land(i, e.currentTarget);
                    }}
                  >
                    {it.mediaId ? <img src={mediaUrl(it.mediaId)} alt="" draggable={false} /> : <span>{it.name}</span>}
                  </button>
                </span>
              );
            })}
          </div>
        )}
        {tooling && (
          <div className="stn-meter" role="progressbar" aria-valuemin={0} aria-valuemax={st.count} aria-valuenow={mash}>
            <span style={{ width: `${(mash / st.count) * 100}%` }} />
          </div>
        )}
      </div>
      <ActionRow>
        {tooling && (
          <button type="button" className={`btn btn--primary btn--big ${testMark(m.marked)}`} onClick={press}>
            Mosa
          </button>
        )}
      </ActionRow>
    </>
  );
}

/** stir: dra i cirklar runt målet (eller håll in Rör om); mätaren går från klumpig till slät. */
function StirMoment({ step, st, reduced, m }: Sub) {
  const { setProgress, progress, work, finish } = m;
  const sceneRef = useRef<HTMLDivElement>(null);
  const targetRef = useRef<HTMLDivElement>(null);
  const spoonRef = useRef<HTMLSpanElement>(null);
  const turns = useRef(0);
  const last = useRef<number | null>(null);
  const pressed = useRef(false);
  const hold = useRef(0);
  const usedPointer = useRef(false);

  const add = (t: number) => {
    if (m.finishing.current) return;
    turns.current += t;
    const p = Math.min(1, turns.current / st.count);
    setProgress(p);
    spoonRef.current?.style.setProperty('--a', `${turns.current * 360}deg`);
    work();
    if (p >= 1) void finish('ok');
  };
  const angle = (e: ReactPointerEvent) => {
    const r = targetRef.current?.getBoundingClientRect() ?? sceneRef.current!.getBoundingClientRect();
    const dx = e.clientX - (r.left + r.width / 2);
    const dy = e.clientY - (r.top + r.height / 2);
    return Math.hypot(dx, dy) < 8 ? null : Math.atan2(dy, dx);
  };
  const down = (e: ReactPointerEvent) => {
    pressed.current = true;
    e.currentTarget.setPointerCapture(e.pointerId);
    last.current = angle(e);
  };
  const release = () => {
    pressed.current = false;
    last.current = null;
  };
  const move = (e: ReactPointerEvent) => {
    if (!pressed.current) return;
    const a = angle(e);
    if (a === null) return;
    if (last.current !== null) {
      let d = a - last.current;
      if (d > Math.PI) d -= 2 * Math.PI;
      if (d < -Math.PI) d += 2 * Math.PI;
      add(Math.abs(d) / (2 * Math.PI));
    }
    last.current = a;
  };
  /** Håll in Rör om: slev och mätare går framåt så länge knappen hålls. */
  const startHold = () => {
    usedPointer.current = true;
    let t0 = performance.now();
    const tick = (now: number) => {
      add(((now - t0) / 1000) * 0.8);
      t0 = now;
      hold.current = requestAnimationFrame(tick);
    };
    hold.current = requestAnimationFrame(tick);
  };
  const stopHold = () => cancelAnimationFrame(hold.current);
  useEffect(() => stopHold, []);
  return (
    <>
      <div className="stn-play">
        <Frame step={step} st={st} progress={progress} sceneRef={sceneRef} className="is-touch" handlers={{ onPointerDown: down, onPointerMove: move, onPointerUp: release, onPointerCancel: release }}>
          <div ref={targetRef} className={`stn-target ${st.targetMediaId ? '' : 'is-empty'}`}>
            {st.targetMediaId && <img src={mediaUrl(st.targetMediaId)} alt="" draggable={false} />}
          </div>
          {st.toolMediaId && (
            <span ref={spoonRef} className={`stn-spoon ${reduced ? 'is-still' : ''}`}>
              <img src={mediaUrl(st.toolMediaId)} alt="" draggable={false} />
            </span>
          )}
        </Frame>
        <div className="stn-meter stn-meter--labels" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(progress * 100)}>
          <span style={{ width: `${progress * 100}%` }} />
          <em>Klumpig</em>
          <em>Slät</em>
        </div>
      </div>
      <ActionRow>
        <button
          type="button"
          className={`btn btn--primary btn--big ${testMark(m.marked)}`}
          onPointerDown={startHold}
          onPointerUp={stopHold}
          onPointerLeave={stopHold}
          onPointerCancel={stopHold}
          onClick={() => {
            // Tangentbord: ett tryck är en kvarts varv. Ett tryck med mus eller finger har redan räknats av håll-in-funktionen.
            if (usedPointer.current) usedPointer.current = false;
            else add(0.25);
          }}
        >
          Rör om
        </button>
      </ActionRow>
    </>
  );
}

/** timing: saken gungar på målet och visaren går över en zon; Stjälp! (eller mellanslag) när den är i zonen. Miss = ny chans. */
function TimingMoment({ step, st, index, act, reduced, m }: Sub) {
  const { say, finish } = m;
  const posRef = useRef(50);
  const markRef = useRef<HTMLSpanElement>(null);
  const sceneRef = useRef<HTMLDivElement>(null);
  const [misses, setMisses] = useState(0);
  const [turned, setTurned] = useState(false);
  const busy = useRef(false);
  const thing = st.toolMediaId || st.items[0]?.mediaId || null;
  // Visaren och saken svänger i en sinus; vid reducerad rörelse långsamt. Skrivs direkt i DOM.
  useEffect(() => {
    if (turned) return;
    let raf = 0;
    const t0 = performance.now();
    const w = ((2 * Math.PI) / SWING_MS) * (reduced ? 0.4 : 1);
    const tick = (now: number) => {
      posRef.current = 50 + 50 * Math.sin((now - t0) * w);
      markRef.current?.style.setProperty('--pos', `${posRef.current.toFixed(1)}%`);
      sceneRef.current?.style.setProperty('--tilt', `${((posRef.current - 50) / 50).toFixed(3)}`);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [turned, reduced]);
  async function press() {
    if (busy.current || m.finishing.current) return;
    busy.current = true;
    const p = posRef.current;
    const hit = p >= st.zone.from && p <= st.zone.to;
    // Servern prövar zonen. En miss ger bara en ny chans (och ingen svarssignal).
    const ok = await act({ type: 'part', stepId: step.id, index, answer: p.toFixed(1) }, hit ? undefined : { deferSound: true });
    busy.current = false;
    if (ok === null) return;
    if (ok) {
      setTurned(true);
      void finish(p.toFixed(1), true);
      return;
    }
    playEffect(st.sounds.miss, { duck: true });
    const line = st.lines.misses.length ? st.lines.misses[misses % st.lines.misses.length] : '';
    setMisses((n) => n + 1);
    if (line) void say(line);
  }
  const pressRef = useRef(press);
  pressRef.current = press;
  useEffect(() => {
    const on = (e: KeyboardEvent) => {
      if (e.code !== 'Space' || (e.target instanceof HTMLElement && e.target.closest('button, input, textarea, select, a'))) return;
      e.preventDefault();
      void pressRef.current();
    };
    window.addEventListener('keydown', on);
    return () => window.removeEventListener('keydown', on);
  }, []);
  return (
    <>
      <div className="stn-play">
        <Frame step={step} st={st} progress={turned ? 1 : 0} sceneRef={sceneRef} className={`is-timing ${turned ? 'is-turned' : ''}`}>
          <div className={`stn-target ${st.targetMediaId ? '' : 'is-empty'}`}>{st.targetMediaId && <img src={mediaUrl(st.targetMediaId)} alt="" draggable={false} />}</div>
          {thing && (
            <span className="stn-thing" style={{ '--tilt-max': `${Math.min(26, 9 + misses * 4)}deg` } as CSSProperties}>
              <img src={mediaUrl(thing)} alt="" draggable={false} />
            </span>
          )}
        </Frame>
        <div className="stn-timing" role="img" aria-label={`Träffzon mellan ${st.zone.from} och ${st.zone.to}`}>
          <span className="stn-timing__zone" style={{ left: `${st.zone.from}%`, width: `${st.zone.to - st.zone.from}%` }} />
          <span ref={markRef} className="stn-timing__mark" />
        </div>
      </div>
      <ActionRow>
        <button type="button" className={`btn btn--primary btn--big ${testMark(m.marked)}`} disabled={turned} onClick={() => void press()}>
          Stjälp!
        </button>
      </ActionRow>
    </>
  );
}

/** sweep: snön (coverMediaId) ligger över bilden och suddas bort med finger eller mus, eller med Borsta (ett band per tryck). */
function SweepMoment({ step, st, reduced, m }: Sub) {
  const { setProgress, work, finish } = m;
  const sceneRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const cells = useRef(new Uint8Array(GRID_W * GRID_H));
  const covered = useRef(0);
  const pen = useRef<{ x: number; y: number } | null>(null);
  const [taps, setTaps] = useState(0);
  const [gone, setGone] = useState(false);
  const brush = (w: number) => Math.max(36, w * 0.13);

  // Täcker hela ytan med snön: bilden ritas som "cover" i en canvas, som sedan suddas med destination-out.
  useEffect(() => {
    const c = canvasRef.current!;
    const rect = c.getBoundingClientRect();
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    c.width = Math.max(2, Math.round(rect.width * dpr));
    c.height = Math.max(2, Math.round(rect.height * dpr));
    const ctx = c.getContext('2d')!;
    if (!st.coverMediaId) {
      ctx.fillStyle = '#eef3f8';
      ctx.fillRect(0, 0, c.width, c.height);
      return;
    }
    let live = true;
    const img = new Image();
    img.onload = () => {
      if (!live) return;
      const s = Math.max(c.width / img.naturalWidth, c.height / img.naturalHeight);
      const w = img.naturalWidth * s;
      const h = img.naturalHeight * s;
      ctx.drawImage(img, (c.width - w) / 2, (c.height - h) / 2, w, h);
    };
    img.src = mediaUrl(st.coverMediaId);
    return () => {
      live = false;
    };
  }, [st.coverMediaId]);

  /** Märker rutorna som en cirkel täcker och räknar hur stor del av ytan som är borta. */
  const mark = (cx: number, cy: number, r: number, w: number, h: number) => {
    for (let gy = 0; gy < GRID_H; gy++)
      for (let gx = 0; gx < GRID_W; gx++) {
        const i = gy * GRID_W + gx;
        if (cells.current[i]) continue;
        const x = ((gx + 0.5) / GRID_W) * w;
        const y = ((gy + 0.5) / GRID_H) * h;
        if (Math.hypot(x - cx, y - cy) <= r) {
          cells.current[i] = 1;
          covered.current++;
        }
      }
    const p = covered.current / (GRID_W * GRID_H);
    setProgress(Math.min(1, p / SWEEP_DONE));
    if (p >= SWEEP_DONE && !m.finishing.current) {
      // Resten av snön tonas bort.
      setGone(true);
      void finish('ok');
    }
  };
  const scrub = (x0: number, y0: number, x1: number, y1: number) => {
    const c = canvasRef.current!;
    const ctx = c.getContext('2d')!;
    ctx.globalCompositeOperation = 'destination-out';
    ctx.lineCap = 'round';
    ctx.lineWidth = brush(c.width);
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.lineTo(x1, y1);
    ctx.stroke();
    const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) / (ctx.lineWidth / 3)));
    for (let k = 0; k <= steps; k++) mark(x0 + ((x1 - x0) * k) / steps, y0 + ((y1 - y0) * k) / steps, ctx.lineWidth / 2, c.width, c.height);
  };
  const at = (e: ReactPointerEvent) => {
    const c = canvasRef.current!;
    const r = c.getBoundingClientRect();
    return { x: ((e.clientX - r.left) / r.width) * c.width, y: ((e.clientY - r.top) / r.height) * c.height };
  };
  const down = (e: ReactPointerEvent) => {
    if (m.finishing.current) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    pen.current = at(e);
    scrub(pen.current.x, pen.current.y, pen.current.x, pen.current.y);
    work();
  };
  const move = (e: ReactPointerEvent) => {
    if (!pen.current || m.finishing.current) return;
    const p = at(e);
    scrub(pen.current.x, pen.current.y, p.x, p.y);
    pen.current = p;
    work();
  };
  /** Borsta: ett band tas bort per tryck (ovanifrån och ned), count tryck rensar allt. */
  const sweepBand = async () => {
    if (m.finishing.current || taps >= st.count) return;
    const i = taps;
    setTaps(i + 1);
    work();
    const c = canvasRef.current!;
    const y = ((i + 0.5) / st.count) * c.height;
    const dur = reduced ? 0 : 280;
    const t0 = performance.now();
    let from = -brush(c.width);
    // Bandets tjocklek täcker raden med marginal; borstningen löper över bilden.
    const thick = (c.height / st.count) * 1.25;
    while (!m.finishing.current) {
      const f = dur ? Math.min(1, (performance.now() - t0) / dur) : 1;
      const x = -brush(c.width) + f * (c.width + 2 * brush(c.width));
      const ctx = c.getContext('2d')!;
      ctx.globalCompositeOperation = 'destination-out';
      ctx.lineCap = 'butt';
      ctx.lineWidth = Math.max(thick, 20);
      ctx.beginPath();
      ctx.moveTo(from, y);
      ctx.lineTo(x, y);
      ctx.stroke();
      const n = Math.max(1, Math.ceil(Math.abs(x - from) / (ctx.lineWidth / 2)));
      for (let k = 0; k <= n; k++) mark(from + ((x - from) * k) / n, y, ctx.lineWidth / 2, c.width, c.height);
      from = x;
      if (f >= 1) break;
      await new Promise((r) => requestAnimationFrame(r));
    }
  };
  return (
    <>
      <div className="stn-play">
        <Frame step={step} st={st} progress={0} sceneRef={sceneRef} className="is-touch" handlers={{ onPointerDown: down, onPointerMove: move, onPointerUp: () => (pen.current = null), onPointerCancel: () => (pen.current = null) }}>
          <canvas ref={canvasRef} className={`stn-cover ${gone ? 'is-gone' : ''}`} aria-hidden="true" />
        </Frame>
        <div className="stn-meter" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(m.progress * 100)}>
          <span style={{ width: `${m.progress * 100}%` }} />
        </div>
      </div>
      <ActionRow>
        <button type="button" className={`btn btn--primary btn--big ${testMark(m.marked)}`} onClick={() => void sweepBand()}>
          Borsta
        </button>
      </ActionRow>
    </>
  );
}
