import { useRef, useState, type FormEvent } from 'react';
import { errorText, mediaUrl, post, put } from '../api';
import type { Block } from '../types';
import { formatDate } from './stage';

interface Ctx {
  calendarId: string;
  preview: boolean;
}

function Paragraphs({ text }: { text: string }) {
  if (!text) return null;
  return (
    <>
      {text.split(/\n{2,}/).map((p, i) => (
        <p key={i}>
          {p.split('\n').map((line, j, arr) => (
            <span key={j}>
              {line}
              {j < arr.length - 1 && <br />}
            </span>
          ))}
        </p>
      ))}
    </>
  );
}

const norm = (v: string) => v.toLocaleLowerCase('sv-SE').replace(/[^\p{L}\p{N}]+/gu, ' ').trim();

export function BlockView({ block, calendarId, preview }: { block: Block } & Ctx) {
  const ctx = { calendarId, preview };
  const d = block.data;
  switch (block.type) {
    case 'greeting':
      return (
        <section className="block block--greeting">
          {d.title && <h3>{d.title}</h3>}
          {d.mediaId && <img className="block__image" src={mediaUrl(d.mediaId)} alt="" loading="lazy" />}
          <Paragraphs text={d.text} />
        </section>
      );
    case 'youtube':
      return <YouTubeBlock block={block} />;
    case 'rebus':
      return <RebusBlock block={block} {...ctx} />;
    case 'giftcard':
      return <RedeemableBlock block={block} {...ctx} variant="giftcard" />;
    case 'coupon':
      return <RedeemableBlock block={block} {...ctx} variant="coupon" />;
    case 'gallery':
      return <GalleryBlock block={block} />;
    case 'audio':
      return (
        <section className="block block--audio">
          {d.title && <h3>{d.title}</h3>}
          <Paragraphs text={d.description} />
          {d.mediaId ? <audio controls preload="metadata" src={mediaUrl(d.mediaId)} /> : <p className="muted">Ingen ljudfil vald.</p>}
        </section>
      );
    case 'quiz':
      return <QuizBlock block={block} {...ctx} />;
    case 'link':
      return (
        <section className="block block--link">
          <a href={d.url} target="_blank" rel="noopener noreferrer" className="link-card">
            <strong>{d.title || d.url}</strong>
            {d.description && <span>{d.description}</span>}
            <small>{safeHost(d.url)} ↗</small>
          </a>
        </section>
      );
    default:
      return null;
  }
}

function safeHost(url: string) {
  try {
    return new URL(url).host;
  } catch {
    return url;
  }
}

function YouTubeBlock({ block }: { block: Block }) {
  const { videoId, title, url } = block.data;
  const [failed, setFailed] = useState(!videoId);
  return (
    <section className="block block--youtube">
      {title && <h3>{title}</h3>}
      {!failed ? (
        <div className="video">
          <iframe
            src={`https://www.youtube-nocookie.com/embed/${videoId}?rel=0&playsinline=1`}
            title={title || 'YouTube-video'}
            allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
            allowFullScreen
            referrerPolicy="strict-origin-when-cross-origin"
            loading="lazy"
            onError={() => setFailed(true)}
          />
        </div>
      ) : (
        <p className="muted">Videon kan inte visas här.</p>
      )}
      <a className="small-link" href={videoId ? `https://www.youtube.com/watch?v=${videoId}` : url} target="_blank" rel="noopener noreferrer">
        Fungerar inte videon? Öppna den på YouTube ↗
      </a>
    </section>
  );
}

function RebusBlock({ block, calendarId, preview }: { block: Block } & Ctx) {
  const d = block.data;
  const hasAnswer = preview ? !!d.answer : d.hasAnswer;
  const [answer, setAnswer] = useState('');
  const [result, setResult] = useState<boolean | null>(null);
  const [showHint, setShowHint] = useState(false);
  const [solution, setSolution] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function check(e: FormEvent) {
    e.preventDefault();
    setError(null);
    try {
      if (preview) setResult(norm(answer) === norm(d.answer ?? ''));
      else setResult((await post<{ correct: boolean }>(`/api/calendars/${calendarId}/blocks/${block.id}/rebus/check`, { answer })).correct);
    } catch (err) {
      setError(errorText(err));
    }
  }
  async function reveal() {
    try {
      setSolution(preview ? d.answer : (await post<{ answer: string }>(`/api/calendars/${calendarId}/blocks/${block.id}/rebus/reveal`)).answer);
    } catch (err) {
      setError(errorText(err));
    }
  }

  return (
    <section className="block block--rebus">
      <h3>{d.title || 'Rebus'}</h3>
      <div className="rebus__puzzle">{d.puzzle}</div>
      {hasAnswer && (
        <form className="rebus__form" onSubmit={check}>
          <input value={answer} onChange={(e) => setAnswer(e.target.value)} placeholder="Ditt svar" aria-label="Ditt svar" />
          <button className="btn btn--primary">Kontrollera</button>
        </form>
      )}
      {result !== null && <p className={result ? 'feedback ok' : 'feedback no'}>{result ? 'Rätt! 🎉' : 'Inte riktigt – försök igen!'}</p>}
      <div className="row">
        {d.hint && !showHint && (
          <button className="btn btn--ghost" onClick={() => setShowHint(true)}>
            Visa ledtråd
          </button>
        )}
        {hasAnswer && solution === null && (
          <button className="btn btn--ghost" onClick={reveal}>
            Visa lösningen
          </button>
        )}
      </div>
      {showHint && <p className="hint">💡 {d.hint}</p>}
      {solution !== null && <p className="solution">Lösning: <strong>{solution}</strong></p>}
      {error && <p className="form-error">{error}</p>}
    </section>
  );
}

function RedeemableBlock({ block, calendarId, preview, variant }: { block: Block; variant: 'giftcard' | 'coupon' } & Ctx) {
  const d = block.data;
  const [redeemed, setRedeemed] = useState<boolean>(!!d.redeemed);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function toggle() {
    const next = !redeemed;
    setError(null);
    if (preview) return setRedeemed(next);
    try {
      await put(`/api/calendars/${calendarId}/blocks/${block.id}/redeemed`, { redeemed: next });
      setRedeemed(next);
    } catch (err) {
      setError(errorText(err));
    }
  }

  return (
    <section className={`block block--${variant} ${redeemed ? 'is-redeemed' : ''}`}>
      <div className={variant === 'giftcard' ? 'giftcard' : 'coupon'}>
        {variant === 'giftcard' && d.mediaId && <img className="giftcard__image" src={mediaUrl(d.mediaId)} alt="" loading="lazy" />}
        <div className="giftcard__body">
          <span className="giftcard__kicker">{variant === 'giftcard' ? 'Presentkort' : 'Kupong'}</span>
          <h3>{d.title || (variant === 'giftcard' ? 'Presentkort' : 'Kupong')}</h3>
          {d.value && <div className="giftcard__value">{d.value}</div>}
          <Paragraphs text={d.description} />
          {d.code && (
            <div className="giftcard__code">
              <code>{d.code}</code>
              <button
                className="btn btn--small"
                onClick={async () => {
                  try {
                    await navigator.clipboard.writeText(d.code);
                    setCopied(true);
                    setTimeout(() => setCopied(false), 1500);
                  } catch {
                    /* urklipp kan vara blockerat */
                  }
                }}
              >
                {copied ? 'Kopierad!' : 'Kopiera'}
              </button>
            </div>
          )}
          {d.validUntil && <small className="muted">Giltig t.o.m. {formatDate(d.validUntil)} {d.validUntil.slice(0, 4)}</small>}
        </div>
        {redeemed && <span className="stamp">Använd</span>}
      </div>
      <label className="check">
        <input type="checkbox" checked={redeemed} onChange={toggle} />
        <span>Markera som använd{variant === 'giftcard' ? 't' : ''}</span>
      </label>
      {error && <p className="form-error">{error}</p>}
    </section>
  );
}

function GalleryBlock({ block }: { block: Block }) {
  const items: { mediaId: string; caption: string }[] = block.data.items ?? [];
  const track = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);
  const go = (i: number) => {
    const el = track.current;
    if (!el) return;
    const next = Math.max(0, Math.min(items.length - 1, i));
    el.scrollTo({ left: next * el.clientWidth, behavior: 'smooth' });
  };
  if (!items.length) return null;
  return (
    <section className="block block--gallery">
      {block.data.title && <h3>{block.data.title}</h3>}
      <div className="gallery">
        <div className="gallery__track" ref={track} onScroll={(e) => setIndex(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth))}>
          {items.map((it, i) => (
            <figure key={i} className="gallery__slide">
              <img src={mediaUrl(it.mediaId)} alt={it.caption || `Bild ${i + 1}`} loading="lazy" />
              {it.caption && <figcaption>{it.caption}</figcaption>}
            </figure>
          ))}
        </div>
        {items.length > 1 && (
          <>
            <button className="gallery__nav prev" onClick={() => go(index - 1)} disabled={index === 0} aria-label="Föregående bild">
              ‹
            </button>
            <button className="gallery__nav next" onClick={() => go(index + 1)} disabled={index >= items.length - 1} aria-label="Nästa bild">
              ›
            </button>
            <div className="gallery__dots" aria-hidden="true">
              {items.map((_, i) => (
                <span key={i} className={i === index ? 'is-active' : ''} />
              ))}
            </div>
          </>
        )}
      </div>
    </section>
  );
}

function QuizBlock({ block, calendarId, preview }: { block: Block } & Ctx) {
  const questions: { question: string; options: string[]; correctIndex?: number; feedback?: string }[] = block.data.questions ?? [];
  const [answers, setAnswers] = useState<number[]>(() => questions.map(() => -1));
  const [results, setResults] = useState<{ correct: boolean; correctIndex: number; feedback: string }[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function check() {
    setError(null);
    try {
      if (preview) setResults(questions.map((q, i) => ({ correct: answers[i] === q.correctIndex, correctIndex: q.correctIndex ?? 0, feedback: q.feedback ?? '' })));
      else setResults((await post<{ results: typeof results }>(`/api/calendars/${calendarId}/blocks/${block.id}/quiz/check`, { answers })).results);
    } catch (err) {
      setError(errorText(err));
    }
  }
  const score = results?.filter((r) => r.correct).length ?? 0;

  return (
    <section className="block block--quiz">
      <h3>{block.data.title || 'Quiz'}</h3>
      {questions.map((q, qi) => (
        <fieldset key={qi} className="quiz__q">
          <legend>{q.question}</legend>
          {q.options.map((opt, oi) => {
            const r = results?.[qi];
            const cls = r ? (oi === r.correctIndex ? 'is-correct' : answers[qi] === oi ? 'is-wrong' : '') : '';
            return (
              <label key={oi} className={`quiz__opt ${cls}`}>
                <input
                  type="radio"
                  name={`${block.id ?? 'q'}-${qi}`}
                  checked={answers[qi] === oi}
                  disabled={!!results}
                  onChange={() => setAnswers((a) => a.map((v, i) => (i === qi ? oi : v)))}
                />
                <span>{opt}</span>
              </label>
            );
          })}
          {results?.[qi]?.feedback && <p className="hint">{results[qi].feedback}</p>}
        </fieldset>
      ))}
      {!results ? (
        <button className="btn btn--primary" onClick={check} disabled={answers.some((a) => a < 0)}>
          Kontrollera svar
        </button>
      ) : (
        <div className="row">
          <p className="feedback ok">
            {score} av {questions.length} rätt
          </p>
          <button className="btn btn--ghost" onClick={() => { setResults(null); setAnswers(questions.map(() => -1)); }}>
            Försök igen
          </button>
        </div>
      )}
      {error && <p className="form-error">{error}</p>}
    </section>
  );
}
