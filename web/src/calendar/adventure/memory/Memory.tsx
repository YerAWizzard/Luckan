import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { mediaUrl } from '../../../api';
import type { AdventureAction, AdventureStepView } from '../../../types';
import { Paragraphs } from '../../Paragraphs';
import { playEffect } from '../../sound';
import { useSaved } from '../progress/Saved';
import { Message } from '../quiz/QuizParts';
import { StepTitle } from '../StepTitle';
import { SymbolIcon } from '../symbols/Symbols';
import { useTestHandle } from '../testing/TestTools';

interface Props {
  step: AdventureStepView;
  busy: boolean;
  last: boolean;
  act: (a: AdventureAction) => Promise<boolean | null>;
  onNext: () => void;
  storageKey: string;
}

type Card = NonNullable<AdventureStepView['cards']>[number];
/** Bilden på en bricka: en sökväg i public (/…) eller en bild i biblioteket (id). */
const imageSrc = (image: string) => (image.startsWith('/') ? image : mediaUrl(image));
const reducedMotion = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
/** Så länge två olika brickor ligger uppvända innan de vänds tillbaka. */
const PEEK_MS = 1150;

/** Antal kolumner efter antal brickor (mobil: en färre via CSS när det behövs). */
const columnsFor = (n: number) => (n <= 6 ? 3 : n <= 16 ? 4 : 5);

/**
 * Minnespussel (stegtypen memory, generell): brickorna ligger med baksidan upp i den ordning servern bestämt (deck).
 * Vänd två i taget; lika symboler stannar uppe med sitt eget ljud (cards[].sound) och ett gnistrande sken, olika vänds
 * tillbaka. När alla par är hittade skickas paren till servern, som godkänner steget (svarsljudet via answerSound).
 * Tema via CSS (`.mem-*`, t.ex. baksidans bild i --mem-back-image). Paren sparas i webbläsaren.
 */
export function Memory({ step, busy, last, act, onNext, storageKey }: Props) {
  const cards = step.cards ?? [];
  const deck = step.deck ?? [];
  const [pairs, setPairs] = useSaved<[number, number][]>(storageKey, []);
  const [moves, setMoves] = useSaved<number>(`${storageKey}:drag`, 0);
  const [open, setOpen] = useState<number[]>([]);
  const [fresh, setFresh] = useState<number[]>([]);
  const [wrong, setWrong] = useState(false);
  const timer = useRef(0);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  const matched = new Set(pairs.flat());
  const allFound = step.done || matched.size === deck.length;
  const shown = (pos: number) => step.done || matched.has(pos) || open.includes(pos);

  async function submit(found: [number, number][]) {
    const ok = await act({ type: 'answer', stepId: step.id, answer: found.map((p) => p.join('-')).join(',') });
    if (ok === false) setWrong(true);
  }

  function flip(pos: number) {
    if (step.done || busy || open.length >= 2 || shown(pos)) return;
    playEffect(step.flipSound);
    const now = [...open, pos];
    setOpen(now);
    if (now.length < 2) return;
    setMoves((m) => m + 1);
    const [a, b] = now;
    if (deck[a] === deck[b]) {
      const found: [number, number][] = [...pairs, [a, b]];
      setPairs(found);
      setOpen([]);
      setFresh([a, b]);
      playEffect(cards[deck[a]]?.sound, { duck: true });
      if (found.length * 2 === deck.length) void submit(found);
      return;
    }
    timer.current = window.setTimeout(() => setOpen([]), reducedMotion() ? 700 : PEEK_MS);
  }

  // Testverktyg: Autofyll vänder upp alla par utom det sista, Slutför vänder upp alla och skickar in dem som vanligt.
  const solution = (s: Record<string, unknown>) => (Array.isArray(s.pairs) ? (s.pairs as [number, number][]) : []);
  useTestHandle({
    fill: (s) => {
      const all = solution(s);
      setPairs(all.slice(0, Math.max(0, all.length - 1)));
      setOpen([]);
    },
    submit: (s) => {
      const all = solution(s);
      if (!all.length || step.done) return;
      setPairs(all);
      setOpen([]);
      setFresh(all[all.length - 1]);
      playEffect(cards[deck[all[all.length - 1][0]]]?.sound, { duck: true });
      return submit(all);
    },
  });

  function restart() {
    window.clearTimeout(timer.current);
    setPairs([]);
    setMoves(0);
    setOpen([]);
    setFresh([]);
    setWrong(false);
  }

  const cols = columnsFor(deck.length);
  const rows = Math.ceil(deck.length / cols);
  return (
    <>
      <StepTitle text={step.title} />
      {!step.done && <Paragraphs text={step.text} />}
      <p className="mem-status" aria-live="polite">
        {step.done ? `Alla ${cards.length} par är hittade.` : `Par: ${pairs.length} av ${cards.length} · Drag: ${moves}`}
      </p>
      <div className={`mem-board ${allFound ? 'is-complete' : ''}`} style={{ '--cols': cols, '--rows': rows, '--cols-mobile': Math.min(cols, deck.length > 12 ? 4 : 3) } as CSSProperties}>
        {deck.map((c, pos) => {
          const card: Card | undefined = cards[c];
          const up = shown(pos);
          return (
            <button
              key={pos}
              type="button"
              className={`mem-card ${up ? 'is-up' : ''} ${matched.has(pos) || step.done ? 'is-matched' : ''} ${fresh.includes(pos) ? 'is-fresh' : ''}`}
              style={{ '--i': pos } as CSSProperties}
              disabled={step.done || busy || (up && !open.includes(pos))}
              aria-label={up ? (card?.label ?? 'Bricka') : `Bricka ${pos + 1}, baksidan upp`}
              aria-pressed={up}
              onClick={() => flip(pos)}
            >
              <span className="mem-card__inner" aria-hidden="true">
                <span className="mem-card__back" />
                <span className="mem-card__face">
                  {card?.image ? <img src={imageSrc(card.image)} alt="" draggable={false} /> : card?.icon ? <SymbolIcon symbol={card.icon} /> : null}
                  <span className="mem-card__label">{card?.label?.replace(/(\p{L}{6,}s)(?=\p{L}{5,}$)/u, '$1\u00AD')}</span>
                </span>
              </span>
            </button>
          );
        })}
      </div>
      {wrong && <Message tone="error">Något gick fel när paren skulle sparas. Försök igen.</Message>}
      {step.done ? (
        <>
          {step.found && (
            <div className="mem-found">
              <Paragraphs text={step.found} />
            </div>
          )}
          {!last && (
            <button className="btn btn--primary btn--big" onClick={onNext}>
              {step.button || 'Fortsätt'}
            </button>
          )}
        </>
      ) : (
        pairs.length > 0 &&
        !allFound && (
          <button type="button" className="btn btn--ghost" disabled={busy} onClick={restart}>
            ↻ Vänd tillbaka alla och börja om
          </button>
        )
      )}
    </>
  );
}
