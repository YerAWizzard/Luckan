import { useEffect, useRef, useState, type ReactNode } from 'react';
import type { AdventureStepView } from '../../types';
import { effectEnded, sound, type Playback } from '../sound';
import { voiceUrl } from '../voice';
import { Conversation } from './Conversation';

/** Berättarstycken i texten: avslutande [taggar] bort, trimmat. Samma nyckeltexter som narrator_lines i scripts/english-voice.py. */
function paragraphs(text: string): string[] {
  return text
    .split(/\n\s*\n/)
    .map((raw) => {
      let p = raw.trim();
      while (/\s*\[[^\]]*\]\s*$/.test(p)) p = p.replace(/\s*\[[^\]]*\]\s*$/, '');
      return p;
    })
    .filter(Boolean);
}

interface Props {
  step: AdventureStepView;
  /** Stegets text eller slutrad (found). */
  text: string | undefined;
  /** Stegets vanliga visning av texten, används utan cast. */
  children: ReactNode;
  /** Spelaren har gått vidare till själva momentet: uppläsningen tystnar och en dialog visas färdig. */
  quiet?: boolean;
  /** Visas utan uppläsning (återbesök). */
  revisit?: boolean;
  /** Väntas in först, t.ex. svaret på sista saken, så att slutraden inte talar i munnen på det. */
  after?: () => Promise<void>;
  /** Uppläsningen är färdig (inte om den avbröts). */
  onDone?: () => void;
}

/**
 * Text i ett äventyrssteg (bins, sequence, quiz, map, melody, toss, video) med valfri röst. Utan cast och narratorVoice
 * visas bara children, som förut. Med narratorVoice läses texten upp stycke för stycke. Med cast visas och läses texten
 * som dialog (Conversation, "Namn: replik"), som svaren i find.
 */
export function StepSpeech({ step, text, children, quiet = false, revisit = false, after, onDone }: Props) {
  const talk = (step.cast ?? []).length > 0;
  const on = !!text?.trim() && (talk || !!step.narratorVoice);
  const [ready, setReady] = useState(!after || revisit);
  const finished = useRef(false);
  const latest = useRef({ after, onDone });
  latest.current = { after, onDone };
  useEffect(() => {
    if (!on || revisit || quiet || finished.current) return;
    let cancelled = false;
    let spoken: Playback | null = null;
    // Kort fördröjning: StrictMode kör effekten två gånger, och förälderns svarsreplik ska hinna starta före after().
    const begin = window.setTimeout(
      async () => {
        await latest.current.after?.();
        if (cancelled) return;
        setReady(true);
        if (talk) return;
        for (const line of paragraphs(text!)) {
          const url = await voiceUrl(line);
          if (cancelled) return;
          spoken = url ? sound.voice(url) : null;
          if (spoken) await effectEnded(spoken);
          if (cancelled) return;
        }
        finished.current = true;
        latest.current.onDone?.();
      },
      after ? 300 : 0,
    );
    return () => {
      cancelled = true;
      window.clearTimeout(begin);
      spoken?.pause();
    };
  }, [on, revisit, quiet, text, talk]); // eslint-disable-line react-hooks/exhaustive-deps
  // Dialogens sista replik talar annars vidare när den göms eller steget lämnas.
  useEffect(() => {
    if (!on || !talk || revisit || quiet) return;
    return () => {
      if (!finished.current) sound.stopEffects();
    };
  }, [on, talk, revisit, quiet]);
  if (!on || !talk) return <>{children}</>;
  if (!ready && !quiet) return null;
  return (
    <Conversation
      key={quiet ? 'tyst' : 'tal'}
      step={{ ...step, text: text!, declineText: '', done: quiet || revisit }}
      player="Du"
      onDone={() => {
        if (finished.current || quiet || revisit) return;
        finished.current = true;
        latest.current.onDone?.();
      }}
    />
  );
}
