import { useEffect, useRef, useState, type CSSProperties, type PointerEvent } from 'react';
import { mediaUrl } from '../../../api';
import type { AdventureAction, AdventureStepView } from '../../../types';
import { Paragraphs } from '../../Paragraphs';
import { playEffect } from '../../sound';
import { ActionRow, Message } from '../quiz/QuizParts';
import { StepTitle } from '../StepTitle';
import { useTestHandle } from '../testing/TestTools';
import { useSpeaker } from '../speak';
import { Conversation } from '../Conversation';

interface Props {
  step: AdventureStepView;
  busy: boolean;
  last: boolean;
  act: (a: AdventureAction) => Promise<boolean | null>;
  onNext: () => void;
}

const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
/** Mjuk bana för en sak i läget drift: lite olika sträcka, fart och start per sak (fast, ingen slump). */
const drift = (i: number, salt: number): CSSProperties => {
  const f = (k: number) => (((i + 1) * k + salt) % 1 + 1) % 1;
  return { '--dx': `${(1.5 + f(0.618) * 3.5).toFixed(2)}cqh`, '--dy': `${(1.5 + f(0.382) * 3.5).toFixed(2)}cqh`, '--dur': `${(5 + f(0.732) * 4).toFixed(1)}s`, '--del': `${(-f(0.5) * 6).toFixed(1)}s` } as CSSProperties;
};

/**
 * Hitta prydnaderna (stegtypen find, generell modul, docs/MODULES.md): bilden (stegets mediaId) är mörk utom ett ljussken
 * som följer musen eller fingret. Prydnaderna är riktiga knappar som syns i ljusskenet; varje fynd lyser kvar, ger sin
 * text och sitt ljud en gång och gör scenen ljusare. Är finale satt går den sista prydnaden att hitta först när alla
 * andra är hittade (servern avgör). Ljuset flyttas rakt i DOM (CSS-variabler), inga omritningar av React. Temat styr
 * färgerna via --find-*.
 * Läget drift (step.mode): ljus bild där sakerna svävar i mjuka banor runt sin plats och fångas med klick. decoys är avledare
 * som går att klicka på och svarar, men inte räknas. glowMediaId är en liten bild som följer ljusskenet. intro visas före start.
 */
export function Find({ step, busy, last, act, onNext }: Props) {
  const items = step.ornaments ?? [];
  const lights = step.lights ?? [];
  const got = step.got ?? [];
  const total = items.length;
  const all = total > 0 && got.length >= total;
  const canvas = useRef<HTMLDivElement>(null);
  const played = useRef(new Set<number>());
  /** Nyss hittad sak vars ljud ska spelas: servern skickar ljudet först med fyndet, alltså i nästa vy. */
  const toPlay = useRef<number | null>(null);
  useEffect(() => {
    const i = toPlay.current;
    if (i === null || !got.includes(i)) return;
    toPlay.current = null;
    if (played.current.has(i)) return;
    played.current.add(i);
    const sound = items[i]?.sound;
    if (sound) playEffect(sound, { duck: true });
  });
  const [said, setSaid] = useState<number | null>(null);
  const [tip, setTip] = useState<string | null>(null);
  const [early, setEarly] = useState(false);
  const decoys = step.decoys ?? [];
  const floating = step.mode === 'drift';
  /** Inledningen (step.intro) visas före start; har något redan hittats visas den inte. */
  const [started, setStarted] = useState(!step.intro || got.length > 0 || !!step.done);
  const [decoy, setDecoy] = useState<number | null>(null);
  /** Repliker i inledning, svar och slutrad läses upp om de har en inspelning (nyckel = hela texten, som i toss och bins); annars bara text. */
  const speak = useSpeaker();
  const replyText = said !== null ? items[said]?.reply : decoy !== null ? decoys[decoy]?.reply : '';
  useEffect(() => {
    if (!started) speak(step.intro);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [started]);
  /** Med cast visas svaret på en hittad sak som dialog (Conversation, egen röst per replik) i stället för en rad. */
  const talk = (step.cast ?? []).length > 0;
  /** Ökar vid varje val av en sak så att dialogen startar om även när samma sak väljs igen. */
  const [run, setRun] = useState(0);
  useEffect(() => {
    if (replyText && !(talk && said !== null)) speak(replyText);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [replyText, said, decoy]);
  useEffect(() => {
    if (all && step.found && !replyText) speak(step.found);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [all]);

  // Utsnittet: på smala skärmar ett högre utsnitt kring prydnaderna (alla ska synas), annars hela 16:9-bilden.
  const left = Math.min(...items.map((o) => o.x - o.w / 2));
  const right = Math.max(...items.map((o) => o.x + o.w / 2));
  const visible = clamp((right - left) / 100 + 0.14, 0.5, 1);
  const ratio = clamp(visible * (16 / 9), 1, 16 / 9);
  const focus = clamp((left + right) / 200, 0, 1);
  const frac = total ? got.length / total : 0;
  const litCount = all ? lights.length : Math.floor(lights.length * frac);

  /** Flyttar ljuset (procent av bilden). */
  function moveLight(x: number, y: number) {
    canvas.current?.style.setProperty('--lx', `${x.toFixed(1)}%`);
    canvas.current?.style.setProperty('--ly', `${y.toFixed(1)}%`);
  }
  function follow(e: PointerEvent) {
    const r = canvas.current?.getBoundingClientRect();
    if (r) moveLight(((e.clientX - r.left) / r.width) * 100, ((e.clientY - r.top) / r.height) * 100);
  }
  const needsOthers = (i: number) => !!step.finale && i === total - 1 && !all && got.length < total - 1;

  async function pick(i: number, force = false) {
    if ((busy && !force) || !items[i]) return;
    setTip(null);
    setDecoy(null);
    setRun((n) => n + 1);
    if (got.includes(i)) {
      setSaid(i);
      setEarly(false);
      return;
    }
    if (needsOthers(i)) {
      setEarly(true);
      setSaid(null);
      return;
    }
    toPlay.current = i;
    const ok = await act({ type: 'part', stepId: step.id, index: i, answer: String(i) });
    if (ok !== true) {
      toPlay.current = null;
      return;
    }
    setEarly(false);
    setSaid(i);
  }
  /** En avledare: svarar med sin replik och sitt ljud, men räknas inte. */
  function pickDecoy(i: number) {
    setTip(null);
    setEarly(false);
    setSaid(null);
    setDecoy(i);
    const sound = decoys[i]?.sound;
    if (sound) playEffect(sound, { duck: true });
  }
  function hint() {
    const i = items.findIndex((_, n) => !got.includes(n) && !needsOthers(n));
    if (i < 0) return;
    moveLight(items[i].x, items[i].y);
    setSaid(null);
    setDecoy(null);
    setEarly(false);
    setTip(items[i].hint || 'Ljuset visar var du ska titta. Leta i närheten!');
    if (step.narratorVoice && items[i].hint) speak(items[i].hint);
  }
  useTestHandle({
    fill: () => {
      const i = items.findIndex((_, n) => !got.includes(n));
      setStarted(true);
      if (i >= 0) moveLight(items[i].x, items[i].y);
    },
    submit: () => {
      const i = items.findIndex((_, n) => !got.includes(n));
      setStarted(true);
      return i >= 0 ? pick(i) : undefined;
    },
    // Delarna skickas direkt i ordning (pick läser annars en gammal got och stannar före sista); slutläget visas.
    submitAll: async () => {
      setStarted(true);
      const rest = items.flatMap((_, n) => (got.includes(n) ? [] : [n]));
      for (const i of rest) {
        toPlay.current = i;
        if ((await act({ type: 'part', stepId: step.id, index: i, answer: String(i) })) !== true) return;
      }
      setEarly(false);
      setDecoy(null);
      if (rest.length) setSaid(rest[rest.length - 1]);
    },
  });

  if (!total) return null;
  const reply = said !== null ? items[said]?.reply : '';
  if (!started) {
    return (
      <>
        <StepTitle text={step.title} />
        <Paragraphs text={step.intro ?? ''} />
        <ActionRow>
          <button className="btn btn--primary btn--big" onClick={() => setStarted(true)}>
            Börja
          </button>
        </ActionRow>
      </>
    );
  }
  return (
    <>
      <StepTitle text={step.title} />
      {!all && <Paragraphs text={step.text} />}
      <div className={`find-scene ${all ? 'is-all' : ''} ${floating ? 'find-scene--drift' : ''}`} style={{ '--find-ar-m': ratio.toFixed(3), '--find-fx': focus.toFixed(3) } as CSSProperties} onPointerMove={follow} onPointerDown={follow}>
        <div ref={canvas} className="find-canvas" style={{ '--find-dk': (0.94 * (1 - frac)).toFixed(3) } as CSSProperties}>
          {step.mediaId && <img className="find-bg" src={mediaUrl(step.mediaId)} alt="" draggable={false} />}
          {items.map((o, i) => (
            <button
              key={i}
              type="button"
              className={`find-item ${got.includes(i) ? 'is-found' : ''}`}
              style={{ left: `${o.x}%`, top: `${o.y}%`, '--w': o.w, ...(floating ? drift(i, 0) : null) } as CSSProperties}
              aria-label={got.includes(i) ? `${o.name} (hittad)` : o.name}
              aria-disabled={needsOthers(i) || undefined}
              onFocus={() => moveLight(o.x, o.y)}
              onClick={() => void pick(i)}
            >
              {o.mediaId && <img src={mediaUrl(o.mediaId)} alt="" draggable={false} />}
            </button>
          ))}
          {decoys.map((o, i) => (
            <button key={`d${i}`} type="button" className="find-item find-item--decoy" style={{ left: `${o.x}%`, top: `${o.y}%`, '--w': o.w, ...(floating ? drift(i, 0.37) : null) } as CSSProperties} aria-label={o.name} onFocus={() => moveLight(o.x, o.y)} onClick={() => pickDecoy(i)}>
              {o.mediaId && <img src={mediaUrl(o.mediaId)} alt="" draggable={false} />}
            </button>
          ))}
          {!floating && <div className="find-dark" aria-hidden="true" />}
          {step.glowMediaId && <img className="find-glowimg" src={mediaUrl(step.glowMediaId)} alt="" draggable={false} />}
          {lights.map((l, i) => (
            <span key={i} className={`find-light ${i < litCount ? 'is-on' : ''}`} style={{ left: `${l.x}%`, top: `${l.y}%`, '--c': l.c, '--s': l.s } as CSSProperties} aria-hidden="true" />
          ))}
        </div>
      </div>
      <div className="find-bar">
        <span className="find-count" role="status" aria-label={`${got.length} av ${total} hittade`}>
          {got.length} av {total}
        </span>
        {!all && (
          <button type="button" className="btn btn--ghost" disabled={busy} onClick={hint}>
            Ledtråd
          </button>
        )}
      </div>
      <div className="find-msg">
        {tip && !all && <Message tone="hint">{tip}</Message>}
        {early && <Message tone="hint">Den där går inte att nå än. Hitta de andra först!</Message>}
        {decoy !== null && !all && decoys[decoy]?.reply && <Message tone="hint">{decoys[decoy].reply}</Message>}
        {reply && talk && <Conversation key={`${said}-${run}`} step={{ ...step, text: reply, declineText: '', done: false }} player="Du" onDone={() => undefined} />}
        {reply && !talk && <Message tone="ok">{reply}</Message>}
        {all && step.found && <p>{step.found}</p>}
      </div>
      {all && !last && (
        <ActionRow>
          <button className="btn btn--primary btn--big" disabled={busy} onClick={onNext}>
            {step.button || 'Fortsätt'}
          </button>
        </ActionRow>
      )}
    </>
  );
}
