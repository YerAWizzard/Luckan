export function Text({ label, value, onChange, multiline, placeholder, type }: { label: string; value: string; onChange: (v: string) => void; multiline?: boolean; placeholder?: string; type?: string }) {
  return (
    <label className="field">
      <span>{label}</span>
      {multiline ? (
        <textarea rows={4} value={value ?? ''} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} />
      ) : (
        <input type={type ?? 'text'} value={value ?? ''} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} />
      )}
    </label>
  );
}

/** Äldre sparat innehåll saknar värdet och har rutan. */
export function Redeemable({ value, onChange }: { value?: boolean; onChange: (v: boolean) => void }) {
  return (
    <label className="check span-all">
      <input type="checkbox" checked={value !== false} onChange={(e) => onChange(e.target.checked)} />
      <span>Visa rutan ”Markera som använt” för mottagaren</span>
    </label>
  );
}
