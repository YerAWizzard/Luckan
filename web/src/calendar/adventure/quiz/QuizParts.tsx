import type { ReactNode, Ref } from 'react';

/**
 * Gemensamma UI-delar för frågesporter och andra val (designsystemet, se styles/design-system.css och CLAUDE.md).
 * Temat ändrar bara färger, typsnitt och dekor via sina egna klasser; mått, linjering och rytm kommer härifrån.
 */

/** Frågeindikatorn: "Fråga 2 av 4" och en prick per fråga. */
export function QuestionIndicator({ current, total, label = 'Fråga', className = '' }: { current: number; total: number; label?: string; className?: string }) {
  return (
    <div className={`ds-indicator ${className}`} role="status" aria-label={`${label} ${current} av ${total}`}>
      <span className="ds-indicator__text" aria-hidden="true">
        {label} {current} av {total}
      </span>
      <ol className="ds-indicator__dots" aria-hidden="true">
        {Array.from({ length: total }, (_, i) => (
          <li key={i} className={i + 1 < current ? 'is-done' : i + 1 === current ? 'is-now' : ''} />
        ))}
      </ol>
    </div>
  );
}

export interface Choice {
  /** Index i den ursprungliga listan (det som skickas till servern eller räknas). */
  index: number;
  content: ReactNode;
  /** Temats klass för knappen, t.ex. ah-option eller hw-option. */
  className?: string;
  disabled?: boolean;
  label?: string;
  pressed?: boolean;
}

/**
 * Svarsalternativen. Alla rutor får samma bredd och höjd (den högsta rutans), även när texterna har olika antal
 * rader, så att layouten inte hoppar mellan frågor. Standard ('auto') är det dynamiska rutnätet (global regel,
 * CLAUDE.md): 2 svar två kolumner, 3 svar tre kolumner, 4 svar två gånger två; på mobil en kolumn. columns=2 ger
 * två kolumner från 520 px, 'pair' alltid två (för korta alternativ).
 */
export function ChoiceGrid({ choices, onPick, columns = 'auto', label = 'Svarsalternativ', className = '' }: { choices: Choice[]; onPick: (index: number) => void; columns?: 'auto' | 1 | 2 | 'pair'; label?: string; className?: string }) {
  const layout = columns === 'auto' ? `auto ds-choices--n${Math.min(choices.length, 5)}` : columns;
  return (
    <div className={`ds-choices ds-choices--${layout} ${className}`} role="group" aria-label={label}>
      {choices.map((c) => (
        <button key={c.index} type="button" className={`ds-choice ${c.className ?? ''}`} disabled={c.disabled} aria-label={c.label} aria-pressed={c.pressed} onClick={() => onPick(c.index)}>
          {c.content}
        </button>
      ))}
    </div>
  );
}

/**
 * Dialogrutan för en figur som pratar (Sorteringshatten, programledaren m.fl.). Samma storlek genom hela sekvensen:
 * rutan har en fast minsta höjd, så att kortare och längre repliker inte flyttar innehållet under.
 */
export function Dialog({ children, speaker, tone = '', className = '', ref }: { children: ReactNode; speaker?: string; tone?: string; className?: string; ref?: Ref<HTMLParagraphElement> }) {
  return (
    <p ref={ref} className={`ds-dialog ${tone ? `ds-dialog--${tone}` : ''} ${className}`} role="status">
      {speaker ? (
        // Ett enda flexbarn: annars blir namnet en egen smal kolumn som bryts mitt i ordet.
        <span className="ds-dialog__line">
          <strong className="ds-dialog__speaker">{speaker}:</strong> {children}
        </span>
      ) : (
        children
      )}
    </p>
  );
}

/** En rad med knappar: lika breda, lika höga, centrerade och på samma vertikala nivå. */
export function ActionRow({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <div className={`ds-actions ${className}`}>{children}</div>;
}

/**
 * Gemensamt meddelande (designsystemet, .ds-message): fel, varning, ledtråd eller bekräftelse. Kontrast, avstånd,
 * padding och hörn kommer från design-system.css; temat byter bara färgparen.
 */
export function Message({ tone, children, className = '' }: { tone: 'error' | 'warning' | 'hint' | 'ok'; children: ReactNode; className?: string }) {
  return (
    <p className={`ds-message ds-message--${tone} ${className}`} role={tone === 'error' || tone === 'warning' ? 'alert' : 'status'}>
      {children}
    </p>
  );
}

/**
 * Gemensam voucher-footer (designsystemet, .ds-voucher-footer): rutan Markera som använt, centrerad med lika mycket
 * luft ovanför och nedanför. Används av alla vouchers (äventyrens belöning, kupong, presentkort). Visas inte när
 * vouchern har redeemable: false; det avgör anroparen.
 */
export function VoucherFooter({ checked, onToggle, label = 'Markera som använt', className = '' }: { checked: boolean; onToggle: () => void; label?: string; className?: string }) {
  return (
    <div className={`ds-voucher-footer ${className}`}>
      <label className="check ds-voucher-footer__check">
        <input type="checkbox" checked={checked} onChange={onToggle} />
        <span>{label}</span>
      </label>
    </div>
  );
}
