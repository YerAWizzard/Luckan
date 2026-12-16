import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { mediaUrl } from '../../../api';
import type { AdventureAction, AdventureStepView } from '../../../types';
import { Paragraphs } from '../../Paragraphs';
import { playEffect } from '../../sound';
import { usePrefersReducedMotion } from '../../stage';
import { Conversation } from '../Conversation';
import { useSpeaker } from '../speak';
import { ActionRow, Message, QuestionIndicator } from '../quiz/QuizParts';
import { StepSpeech } from '../StepSpeech';
import { StepTitle } from '../StepTitle';
import { testMark, useTestHandle } from '../testing/TestTools';
import './toss.css';

interface Props {
  step: AdventureStepView;
  busy: boolean;
  last: boolean;
  act: (a: AdventureAction) => Promise<boolean | null>;
  onNext: () => void;
}

type Kind = 'short' | 'hit' | 'long';
/** Mätarens svängningstakt (radianer per sekund) för speed 1–3. */
const RATE = [1.5, 2.3, 3.4];
const FLY_MS = 1250;
const wait = (ms: number) => new Promise<void>((r) => window.setTimeout(r, ms));
/** Standardrepliker när steget saknar egna. */
const FALLBACK: Record<Kind, string> = { short: 'För kort! Försök igen.', hit: 'Fullträff!', long: 'Långt över – men det räknas!' };

/**
 * Kastspel (stegtypen toss, generell modul, docs/MODULES.md): en kraftmätare pendlar mellan 0 och 100. Klick på Kasta eller
 * mellanslag kastar saken i en båge över bilden med snurr. Fullträff (zone) och för långt räknas som lyckade kast (längd
 * och poäng visas); för kort ger bara en ny chans, det går inte att misslyckas. Servern prövar kraften (part) och räknar
 * de lyckade kasten; klart efter goal lyckade. Vid reducerad rörelse går mätaren långsamt och kastet visas som direkt
 * resultat. Temat styr färgerna via --toss-*.
 */
export function Toss({ step, busy, last, act, onNext }: Props) {
  const reduced = usePrefersReducedMotion();
  const speak = useSpeaker();
  /** Kastets replik som läses upp just nu; slutraden (found) väntar på den. */
  const speaking = useRef<Promise<void>>(Promise.resolve());
  const zone = step.zone ?? { from: 55, to: 75 };
  const goal = step.goal ?? step.throws ?? 5;
  const got = step.got ?? [];
  const things = step.things ?? [];
  const quips = step.quips ?? { short: [], hit: [], long: [] };
  const sounds = step.sounds ?? { throw: '', hit: '', miss: '' };
  const range = step.range ?? 50;
  const unit = step.unit ?? 'meter';
  const all = got.length >= goal;
  const kindOf = (p: number): Kind => (p < zone.from ? 'short' : p <= zone.to ? 'hit' : 'long');
  const [phase, setPhase] = useState<'aim' | 'fly' | 'result'>('aim');
  const [shot, setShot] = useState<{ power: number; kind: Kind } | null>(null);
  const [text, setText] = useState('');
  const [points, setPoints] = useState(0);
  const [marked, setMarked] = useState(false);
  const mark = useRef<HTMLSpanElement>(null);
  const power = useRef(0);
  /** Antal kast hittills i den här vyn, för att växla mellan replikerna. */
  const thrown = useRef(0);
  // Dialog efter sista kastet (afterDialog): startar av sig själv; knappen vidare kommer när den är färdig.
  const after = !!step.afterDialog?.trim();
  /** Sant om utmaningen redan var klar när vyn öppnades: dialogen visas då direkt (återbesök). */
  const wasAll = useRef(all);
  const [talked, setTalked] = useState(all);
  useEffect(() => {
    if (all) return;
    wasAll.current = false;
    setTalked(false);
  }, [all]);
  const afterStep = useMemo(
    () => ({ ...step, text: step.afterDialog ?? '', declineText: '', cast: step.afterCast ?? [], done: wasAll.current }),
    [step.afterDialog, step.afterCast, step.narratorVoice, all], // eslint-disable-line react-hooks/exhaustive-deps
  );
  const ready = !after || talked;
  const item = things.length ? things[got.length % things.length] : null;
  const itemImage = item?.mediaId ?? step.itemMediaId ?? null;

  // Pendeln: 0–100 fram och tillbaka (sinus), skrivs direkt i DOM. Vid reducerad rörelse långsamt.
  useEffect(() => {
    if (phase !== 'aim' || all) return;
    let raf = 0;
    const t0 = performance.now();
    const rate = (RATE[(step.speed ?? 2) - 1] ?? RATE[1]) * (reduced ? 0.3 : 1);
    const tick = (now: number) => {
      power.current = 50 - 50 * Math.cos(((now - t0) / 1000) * rate);
      mark.current?.style.setProperty('--p', `${power.current.toFixed(1)}%`);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [phase, all, reduced, step.speed]);

  async function toss(p: number, instant = false) {
    if (busy || phase === 'fly' || all) return;
    const kind = kindOf(p);
    setShot({ power: p, kind });
    setText('');
    setMarked(false);
    setPhase('fly');
    if (sounds.throw) playEffect(sounds.throw, { duck: true });
    const request = act({ type: 'part', stepId: step.id, index: got.length, answer: p.toFixed(1) });
    const [ok] = await Promise.all([request, instant || reduced ? Promise.resolve() : wait(FLY_MS)]);
    if (ok === null) return setPhase('aim');
    const list = quips[kind];
    const line = list.length ? list[thrown.current % list.length] : FALLBACK[kind];
    thrown.current++;
    setText(line);
    speaking.current = speak(line);
    const sound = kind === 'hit' ? sounds.hit : sounds.miss;
    if (sound) playEffect(sound, { duck: true });
    if (kind !== 'short') setPoints((n) => n + (kind === 'hit' ? 100 : Math.max(10, 100 - Math.round((p - zone.to) * 2))));
    setPhase('result');
  }
  useTestHandle({
    fill: () => setMarked(true),
    // Ett kast i taget; Slutför alla gör resten.
    submit: async (s) => {
      const list = Array.isArray(s.throws) ? (s.throws as number[]) : [];
      if (got.length < list.length) await act({ type: 'part', stepId: step.id, index: got.length, answer: String(list[got.length]) });
    },
    submitAll: async (s) => {
      const list = Array.isArray(s.throws) ? (s.throws as number[]) : [];
      for (let i = got.length; i < list.length; i++) await act({ type: 'part', stepId: step.id, index: i, answer: String(list[i]) });
    },
  });
  // Mellanslag kastar (inte när fokus ligger på en knapp eller ett fält, som hanterar tangenten själva).
  useEffect(() => {
    if (phase !== 'aim' || all) return;
    const on = (e: KeyboardEvent) => {
      if (e.code !== 'Space' || (e.target instanceof HTMLElement && e.target.closest('button, input, textarea, select, a'))) return;
      e.preventDefault();
      void toss(power.current);
    };
    window.addEventListener('keydown', on);
    return () => window.removeEventListener('keydown', on);
  });

  const flying = phase === 'fly' && shot && !reduced;
  const length = shot ? Math.round(((shot.power / 100) * range) * 10) / 10 : 0;
  return (
    <>
      <StepTitle text={step.title} />
      {!all && (
        <StepSpeech step={step} text={step.text} quiet={got.length > 0 || phase !== 'aim'}>
          <Paragraphs text={step.text} />
        </StepSpeech>
      )}
      {!all && <QuestionIndicator current={Math.min(got.length + 1, goal)} total={goal} label="Kast" />}
      <div className="toss-scene" style={{ '--tx': `${(10 + (shot?.power ?? 0) * 0.72).toFixed(1)}%`, '--fly': `${FLY_MS}ms` } as CSSProperties}>
        {step.mediaId && <img className="toss-bg" src={mediaUrl(step.mediaId)} alt="" draggable={false} />}
        <span className="toss-zone-flag" style={{ left: `${(zone.from + zone.to) / 2 * 0.72 + 10}%` }} aria-hidden="true" />
        {!all && (
          <span className={`toss-item ${flying ? 'is-flying' : ''} ${phase === 'result' && shot && !reduced ? 'is-landed' : ''} ${phase === 'result' && shot && reduced ? 'is-instant' : ''}`} aria-hidden="true">
            <span className="toss-item__arc">
              {itemImage ? <img src={mediaUrl(itemImage)} alt="" draggable={false} /> : <span className="toss-item__name">{item?.name}</span>}
            </span>
          </span>
        )}
      </div>
      {!all && (
        <div className="toss-meter" role="img" aria-label={`Kraftmätare, fullträff mellan ${zone.from} och ${zone.to}`}>
          <span className="toss-meter__zone" style={{ left: `${zone.from}%`, width: `${zone.to - zone.from}%` }} />
          <span ref={mark} className="toss-meter__mark" />
        </div>
      )}
      <div className="toss-msg" role="status">
        {phase === 'result' && shot && !all && (
          <>
            <Message tone={shot.kind === 'short' ? 'hint' : 'ok'}>{text}</Message>
            {shot.kind !== 'short' && (
              <p className="toss-result">
                {length.toLocaleString('sv-SE')} {unit} · {points} poäng
              </p>
            )}
          </>
        )}
        {all && (
          <>
            <p className="toss-result">
              {got.length} av {goal} kast klara{points > 0 ? ` · ${points} poäng` : ''}
            </p>
            {step.found && !after && (
              <StepSpeech step={step} text={step.found} revisit={wasAll.current} after={() => speaking.current}>
                <p>{step.found}</p>
              </StepSpeech>
            )}
          </>
        )}
      </div>
      {all && after && <Conversation step={afterStep} player="" onDone={() => setTalked(true)} />}
      <ActionRow>
        {!all && phase !== 'result' && (
          <button type="button" className={`btn btn--primary btn--big ${testMark(marked)}`} disabled={busy || phase === 'fly'} onClick={() => void toss(power.current)}>
            Kasta
          </button>
        )}
        {!all && phase === 'result' && (
          <button type="button" className="btn btn--primary btn--big" disabled={busy} onClick={() => setPhase('aim')}>
            {shot?.kind === 'short' ? 'Försök igen' : 'Nästa kast'}
          </button>
        )}
        {all && !last && ready && (
          <button type="button" className="btn btn--primary btn--big" disabled={busy} onClick={onNext}>
            {step.button || 'Fortsätt'}
          </button>
        )}
      </ActionRow>
    </>
  );
}
