import type { ReactNode } from 'react';
import type { AdventureSymbol } from '../../../types';

/**
 * Symboler till kistans symbollås och till symbolraden högst upp. Återanvändbara i alla teman:
 * ett känt ikonnamn ritas som en guldikon, allt annat (t.ex. en emoji) visas som det är.
 * Färgen kommer från CSS (currentColor), ädelstenarna har egna färger.
 */
const ICONS: Record<string, { label: string; draw: ReactNode }> = {
  angel: {
    label: 'Ängel',
    draw: (
      <>
        <ellipse cx="24" cy="7" rx="7" ry="2.6" fill="none" stroke="currentColor" strokeWidth="2.2" />
        <circle cx="24" cy="15" r="5" />
        <path d="M21 21h6l9 21H12z" />
        <path d="M20 23C12 18 5 20 3 28c6-2 11 0 14 4zM28 23c8-5 15-3 17 5-6-2-11 0-14 4z" opacity=".85" />
      </>
    ),
  },
  crown: {
    label: 'Krona',
    draw: (
      <>
        <path d="M6 36 3 13l11 10 10-15 10 15 11-10-3 23z" />
        <rect x="6" y="37" width="36" height="5" rx="1.5" />
        <circle cx="3" cy="12" r="2.5" />
        <circle cx="24" cy="7" r="2.8" />
        <circle cx="45" cy="12" r="2.5" />
        <circle cx="24" cy="29" r="3.4" fill="#c8102e" />
        <circle cx="14" cy="31" r="2.2" fill="#1e6fd9" />
        <circle cx="34" cy="31" r="2.2" fill="#1e6fd9" />
      </>
    ),
  },
  tiara: {
    label: 'Tiara',
    draw: (
      <>
        <path d="M4 38q20-12 40 0l-2 4Q24 31 6 42z" />
        <path d="M8 34 10 25l4 6 4-10 3 7 3-14 3 14 3-7 4 10 4-6 2 9q-16-8-32 0z" />
        <path d="M24 9l3.5 6-3.5 6-3.5-6z" fill="#8fd3ff" stroke="currentColor" strokeWidth="1.2" />
        <circle cx="14" cy="26" r="1.6" fill="#f4f8ff" />
        <circle cx="34" cy="26" r="1.6" fill="#f4f8ff" />
        <circle cx="24" cy="30" r="2.4" fill="#d6408a" />
      </>
    ),
  },
  star: {
    label: 'Stjärna',
    draw: <path d="M24 3l6.2 13.6 14.8 1.6-11 10 3.1 14.6L24 35.4l-13.1 7.4L14 28.2 3 18.2l14.8-1.6z" />,
  },
  bell: {
    label: 'Bjällra',
    draw: (
      <>
        <path d="M24 7c-8 0-12 6-12 14v9l-5 6h34l-5-6v-9c0-8-4-14-12-14z" />
        <circle cx="24" cy="40" r="4" />
        <path d="M17 6q7-6 14 0l-3 3q-4-3-8 0z" fill="#c8102e" />
      </>
    ),
  },
  snowflake: {
    label: 'Snöflinga',
    draw: (
      <g fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round">
        {[0, 60, 120].map((a) => (
          <path key={a} transform={`rotate(${a} 24 24)`} d="M24 3v42M24 10l-5-5M24 10l5-5M24 38l-5 5M24 38l5 5" />
        ))}
      </g>
    ),
  },
  tree: {
    label: 'Gran',
    draw: (
      <>
        <path d="M24 3 12 19h6L8 31h8L5 43h38L32 31h8L30 19h6z" />
        <rect x="21" y="43" width="6" height="4" />
      </>
    ),
  },
  key: {
    label: 'Nyckel',
    draw: (
      <>
        <circle cx="13" cy="24" r="9" fill="none" stroke="currentColor" strokeWidth="4" />
        <path d="M21 22h24v5h-4v6h-5v-6h-4v4h-5v-4h-6z" />
      </>
    ),
  },
  candle: {
    label: 'Ljus',
    draw: (
      <>
        <path d="M24 4c4 5 4 9 0 12-4-3-4-7 0-12z" fill="#ffb02e" />
        <rect x="18" y="18" width="12" height="24" rx="2" />
        <rect x="11" y="42" width="26" height="4" rx="2" />
      </>
    ),
  },
  heart: {
    label: 'Hjärta',
    draw: <path d="M24 43S5 31 5 17c0-6 5-11 10.5-11C19.5 6 22 8 24 11c2-3 4.5-5 8.5-5C38 6 43 11 43 17c0 14-19 26-19 26z" />,
  },
};

/** Namnet på en symbol, för skärmläsare och etiketter. */
export const symbolLabel = (key: string) => ICONS[key]?.label ?? key;

export function SymbolIcon({ symbol, className = '' }: { symbol: string; className?: string }) {
  const icon = ICONS[symbol];
  if (!icon) return <span className={`symbol symbol--text ${className}`}>{symbol}</span>;
  return (
    <svg className={`symbol ${className}`} viewBox="0 0 48 48" fill="currentColor" aria-hidden="true">
      {icon.draw}
    </svg>
  );
}

/** Symbolerna man samlat, högst upp i äventyret. */
export function SymbolBar({ symbols }: { symbols: (AdventureSymbol | null)[] }) {
  const found = symbols.filter(Boolean).length;
  return (
    <div className="symbol-bar" role="status" aria-label={`Du har hittat ${found} av ${symbols.length} symboler`}>
      {symbols.map((s, i) => (
        <span key={i} className={s ? 'is-found' : ''} title={s ? s.name || symbolLabel(s.icon) : 'Inte hittad än'}>
          {s ? <SymbolIcon symbol={s.icon} /> : <b aria-hidden="true">?</b>}
          {s?.name && <small>{s.name}</small>}
        </span>
      ))}
    </div>
  );
}

/** Visas när en utmaning är löst och ger en symbol. */
export function SymbolFound({ symbol }: { symbol?: AdventureSymbol | null }) {
  if (!symbol) return null;
  return (
    <p className="symbol-found" role="status">
      <span>Du hittade en symbol</span>
      <SymbolIcon symbol={symbol.icon} className="symbol-found__icon" />
      <strong>{symbol.name || symbolLabel(symbol.icon)}</strong>
    </p>
  );
}
