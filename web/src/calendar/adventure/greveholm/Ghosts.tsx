import { useEffect, useState } from 'react';
import { usePrefersReducedMotion } from '../../stage';
import { JeanFigure, SprakFigure, StaffanFigure } from './Art';

/** Figurerna ovanför rutan. Den som talar är tydligast. */
export function GhostPair({ speaker, small }: { speaker?: string; small: boolean }) {
  const who = (speaker ?? '').toLocaleLowerCase('sv-SE');
  const dim = (name: string) => (who && !who.includes(name) ? 'is-quiet' : '');
  return (
    <div className={`gh-cast ${small ? 'gh-cast--small' : ''}`} aria-hidden="true">
      <span className={`gh-cast__one gh-cast__one--jean ${dim('jean')}`}>
        <JeanFigure />
      </span>
      {who.includes('sprak') && (
        <span className="gh-cast__one gh-cast__one--sprak">
          <SprakFigure />
        </span>
      )}
      <span className={`gh-cast__one gh-cast__one--staffan ${dim('staffan')}`}>
        <StaffanFigure />
      </span>
    </div>
  );
}

/** Då och då svävar ett genomskinligt spöke förbi i bakgrunden. */
export function Haunting() {
  const reduced = usePrefersReducedMotion();
  const [n, setN] = useState(0);
  useEffect(() => {
    if (reduced) return;
    const t = window.setTimeout(() => setN(n + 1), n ? 17000 + Math.random() * 12000 : 6000);
    return () => window.clearTimeout(t);
  }, [n, reduced]);
  if (!n || reduced) return null;
  return (
    <div className="scene" aria-hidden="true">
      <div key={n} className={`gh-passing ${n % 2 ? '' : 'gh-passing--back'}`}>{n % 2 ? <StaffanFigure /> : <JeanFigure />}</div>
    </div>
  );
}

export function DigitBar({ digits }: { digits: (number | null)[] }) {
  const found = digits.filter((d) => d !== null).length;
  return (
    <div className="gh-digits" role="status" aria-label={`Du har samlat ${found} av ${digits.length} siffror`}>
      {digits.map((d, i) => (
        <span key={i} className={d === null ? '' : 'is-found'} aria-hidden="true">
          {d ?? '?'}
        </span>
      ))}
      <small aria-hidden="true">
        {found} av {digits.length} siffror
      </small>
    </div>
  );
}

export function DigitFound({ digit }: { digit?: number | null }) {
  if (digit === null || digit === undefined) return null;
  return (
    <p className="gh-found" role="status">
      <span>Du hittade siffran</span>
      <strong>{digit}</strong>
    </p>
  );
}
