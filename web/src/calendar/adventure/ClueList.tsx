/**
 * Numrerade ledtrådar som kan bockas av (gemensam för logikrutnätet och parpusslet).
 * En tryckning bockar av ledtråden (✓, genomstruken och nedtonad), en till tar bort bocken.
 * Markeringen är bara ett minnesstöd för spelaren och påverkar aldrig rättningen.
 * Tillståndet ägs av anroparen, som också bestämmer om det sparas och när det nollställs.
 */
export function ClueList({ clues, used, onToggle, disabled, className = '' }: { clues: string[]; used: number[]; onToggle: (i: number) => void; disabled?: boolean; className?: string }) {
  if (!clues.length) return null;
  return (
    <ol className={`logic-clues ${className}`.trim()}>
      {clues.map((c, i) => (
        <li key={i}>
          <button type="button" className={used.includes(i) ? 'is-used' : ''} aria-pressed={used.includes(i)} onClick={() => onToggle(i)} disabled={disabled}>
            {c}
          </button>
        </li>
      ))}
    </ol>
  );
}

/** Lägger till eller tar bort en ledtråd i listan över avbockade. */
export const toggled = (used: number[], i: number) => (used.includes(i) ? used.filter((u) => u !== i) : [...used, i]);
