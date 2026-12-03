import { useEffect, useState, type CSSProperties } from 'react';
import type { AdventureStepView } from '../../../types';
import { Paragraphs } from '../../Paragraphs';
import { hogwarts } from './hogwartsAudio';
import { usePrefersReducedMotion } from '../../stage';
import { useSaved } from '../progress/Saved';

interface Props {
  step: AdventureStepView;
  busy: boolean;
  last: boolean;
  onNext: () => void;
  storageKey: string;
}

/** Resultatet med flest svar. Vid lika vinner det man valde senast. */
function verdict(step: AdventureStepView, answers: number[]) {
  const prompts = step.prompts ?? [];
  const count = new Map<string, number>();
  let lastPick = '';
  answers.forEach((a, q) => {
    const r = prompts[q]?.options[a]?.result;
    if (!r) return;
    count.set(r, (count.get(r) ?? 0) + 1);
    lastPick = r;
  });
  const best = Math.max(0, ...count.values());
  const tied = [...count.entries()].filter(([, n]) => n === best).map(([r]) => r);
  const id = tied.includes(lastPick) ? lastPick : tied[0];
  return (step.results ?? []).find((r) => r.id === id) ?? null;
}

const burst = Array.from({ length: 22 }, (_, i) => ({
  '--a': `${(i * 360) / 22}deg`,
  '--d': `${70 + (i % 4) * 18}px`,
  '--delay': `${(i % 5) * 0.05}s`,
}) as CSSProperties);

/**
 * Sorteringshatten (återanvändbar): några frågor utan rätt svar, en i taget. Hatten funderar en stund och ropar ut
 * resultatet. Svaren sparas i webbläsaren, så resultatet finns kvar när man kommer tillbaka.
 */
export function SortingHat({ step, busy, last, onNext, storageKey }: Props) {
  const reduced = usePrefersReducedMotion();
  const prompts = step.prompts ?? [];
  const [answers, setAnswers] = useSaved<number[]>(storageKey, []);
  const complete = answers.length >= prompts.length;
  const [thinking, setThinking] = useState(false);
  const result = complete ? verdict(step, answers) : null;

  useEffect(() => {
    if (!thinking) return;
    const t = window.setTimeout(() => {
      setThinking(false);
      hogwarts.effect('fanfare');
      hogwarts.effect('sparkle', 0.8);
    }, reduced ? 300 : 2600);
    return () => window.clearTimeout(t);
  }, [thinking, reduced]);

  function pick(option: number) {
    const next = [...answers, option];
    setAnswers(next);
    if (next.length >= prompts.length) {
      setThinking(true);
      hogwarts.effect('drumroll');
    }
  }

  const q = prompts[answers.length];
  const speech = thinking
    ? 'Hmm … svårt. Mycket svårt. Jag ser mod, och klokskap också …'
    : result
      ? `Det blir … ${result.title.toUpperCase()}!`
      : answers.length === 0
        ? 'Sätt mig på huvudet, så ska vi se var du hör hemma!'
        : ['Intressant …', 'Aha! Jag anar något …', 'Hmm, nu börjar det klarna …'][(answers.length - 1) % 3];

  return (
    <>
      <header className="hw-sort__head">
        {step.title && <h3>{step.title}</h3>}
        {answers.length === 0 && <Paragraphs text={step.text} />}
      </header>
      <div className={`hw-hat ${thinking ? 'is-thinking' : ''} ${result && !thinking ? 'is-shouting' : ''}`} style={result && !thinking ? ({ '--house': result.color } as CSSProperties) : undefined}>
        <SortingHatArt />
        <p className="hw-hat__speech" role="status">
          {speech}
        </p>
        {result && !thinking && burst.map((s, i) => <span key={i} className="hw-hat__spark" style={s} />)}
      </div>

      {!complete && q && (
        <div className="hw-sort">
          <p className="hw-sort__count">
            Fråga {answers.length + 1} av {prompts.length}
          </p>
          <p className="hw-sort__question">{q.text}</p>
          <div className="hw-sort__options">
            {q.options.map((o, i) => (
              <button key={i} type="button" className="hw-option" onClick={() => pick(i)}>
                {o.text}
              </button>
            ))}
          </div>
        </div>
      )}

      {result && !thinking && (
        <div className="hw-house" style={{ '--house': result.color } as CSSProperties}>
          <span className="hw-house__crest" aria-hidden="true">
            {result.icon || '★'}
          </span>
          <strong>{result.title}</strong>
          {result.text && <p>{result.text}</p>}
        </div>
      )}

      {result && !thinking && (
        <div className="hw-actions">
          {!last && (
            <button className="btn btn--primary btn--big" disabled={busy} onClick={onNext}>
              {step.button || 'Fortsätt'}
            </button>
          )}
          <button type="button" className="btn btn--ghost" onClick={() => setAnswers([])}>
            ↻ Sortera mig igen
          </button>
        </div>
      )}
    </>
  );
}

/**
 * Den gamla, lappade och skrynkliga trollkarlshatten: hög, sliten kulle som knäcks och hänger åt sidan, djupa veck
 * som bildar buskiga bryn, kisande ögon och en reva till mun som öppnas när den pratar. Egen teckning.
 */
function SortingHatArt() {
  return (
    <svg className="hw-hat__art" viewBox="0 0 240 230" aria-hidden="true">
      <defs>
        <linearGradient id="hw-hat-cloth" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#7d5a36" />
          <stop offset=".35" stopColor="#6a4a2b" />
          <stop offset=".75" stopColor="#4a321c" />
          <stop offset="1" stopColor="#2f1f11" />
        </linearGradient>
        <linearGradient id="hw-hat-brim" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#6e4e2f" />
          <stop offset="1" stopColor="#2c1c0f" />
        </linearGradient>
        <radialGradient id="hw-hat-shade" cx=".3" cy=".35" r=".8">
          <stop offset="0" stopColor="#fff2d0" stopOpacity=".18" />
          <stop offset="1" stopColor="#000" stopOpacity="0" />
        </radialGradient>
      </defs>
      <ellipse cx="120" cy="218" rx="92" ry="9" fill="#000" opacity=".35" />
      {/* bakre brättet */}
      <path d="M18 186 C34 168 80 162 120 164 C162 162 208 168 224 184 C210 176 170 172 120 174 C72 174 34 178 18 186 Z" fill="#24170b" />
      <g className="hw-hat__crown">
        {/* kullen, som knäcks och hänger över åt höger */}
        <path
          d="M58 182 C60 156 66 134 76 116 C84 100 86 86 92 70 C98 52 108 36 124 26 C140 16 162 14 178 22 C192 29 200 42 198 54 C196 63 188 68 180 66 C184 56 180 46 170 42 C158 38 146 46 142 60 C138 76 144 96 154 114 C164 132 176 152 184 182 Z"
          fill="url(#hw-hat-cloth)"
          stroke="#1e1309"
          strokeWidth="2.5"
          strokeLinejoin="round"
        />
        {/* den hängande spetsen */}
        <path className="hw-hat__tip" d="M180 66 C188 68 196 63 198 54 C204 60 208 70 206 80 C204 88 198 92 194 88 C198 80 194 72 186 70 Z" fill="#4a321c" stroke="#1e1309" strokeWidth="2" strokeLinejoin="round" />
        <path d="M58 182 C60 156 66 134 76 116 C84 100 86 86 92 70 C98 52 108 36 124 26 C140 16 162 14 178 22" fill="url(#hw-hat-shade)" />
        {/* skrynklor */}
        <path d="M96 64 C110 58 124 60 138 66" stroke="#2a1a0c" strokeWidth="2.5" fill="none" strokeLinecap="round" />
        <path d="M104 50 C114 44 124 44 132 48" stroke="#2a1a0c" strokeWidth="2" fill="none" strokeLinecap="round" opacity=".8" />
        <path d="M150 30 C160 26 170 28 176 34" stroke="#2a1a0c" strokeWidth="2" fill="none" strokeLinecap="round" opacity=".7" />
        <path d="M72 160 C90 154 106 156 118 162 M128 160 C142 154 160 154 176 162" stroke="#2a1a0c" strokeWidth="2.5" fill="none" strokeLinecap="round" opacity=".75" />
        <path d="M98 66 C110 61 124 62 136 68" stroke="#a07a4c" strokeWidth="1" fill="none" opacity=".6" transform="translate(0 -3)" />
        {/* lapp med stygn */}
        <path d="M150 120 l20 -6 6 22 -20 6 z" fill="#5e4026" stroke="#1e1309" strokeWidth="1.5" />
        <path d="M152 122 l18 -5 M154 129 l18 -5 M156 136 l18 -5" stroke="#d2ae74" strokeWidth="1.1" strokeDasharray="2.5 2" />
        <path d="M80 128 l16 1 -1 14 -16 -1 z" fill="#57391f" stroke="#1e1309" strokeWidth="1.4" />
        <path d="M80 130 l-3 -2 M80 136 l-3 0 M80 142 l-3 2" stroke="#d2ae74" strokeWidth="1.1" />
        {/* buskiga bryn av tygveck */}
        <path className="hw-hat__brow" d="M78 98 C88 86 104 84 116 94 C106 92 92 94 82 102 Z" fill="#2a1a0c" />
        <path className="hw-hat__brow" d="M128 92 C140 82 158 84 168 96 C158 92 142 92 132 98 Z" fill="#2a1a0c" />
        {/* kisande ögon */}
        <path className="hw-hat__eye" d="M84 108 C92 102 104 102 112 108 C104 112 92 112 84 108 Z" fill="#120a04" />
        <path className="hw-hat__eye" d="M132 106 C140 100 152 100 160 106 C152 110 140 110 132 106 Z" fill="#120a04" />
        <path d="M86 114 C96 118 104 118 112 114 M132 112 C142 116 150 116 158 112" stroke="#2a1a0c" strokeWidth="1.6" fill="none" opacity=".7" />
        {/* näsveck */}
        <path d="M120 110 C116 120 116 128 124 132" stroke="#2a1a0c" strokeWidth="2.2" fill="none" strokeLinecap="round" />
        {/* revan till mun */}
        <g className="hw-hat__mouth">
          <path d="M88 142 C98 138 108 146 118 140 C128 146 140 136 154 142 C146 156 130 162 120 160 C106 162 94 154 88 142 Z" fill="#0d0703" stroke="#1e1309" strokeWidth="2" strokeLinejoin="round" />
          <path d="M96 146 l4 4 4 -4 4 4 M134 146 l4 4 4 -4" stroke="#3a2614" strokeWidth="1.2" fill="none" />
        </g>
      </g>
      {/* främre brättet, vågigt och slitet */}
      <path
        d="M14 188 C26 180 46 176 62 180 C80 172 102 176 120 176 C140 174 160 172 178 180 C196 176 218 180 228 188 C222 200 196 206 170 204 C150 210 128 208 110 206 C88 210 62 206 44 202 C26 202 12 198 14 188 Z"
        fill="url(#hw-hat-brim)"
        stroke="#1e1309"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      <path d="M30 190 C60 186 90 192 120 188 C150 192 186 186 214 190" stroke="#8a6a44" strokeWidth="1.2" fill="none" strokeDasharray="4 3" opacity=".7" />
    </svg>
  );
}
