import { useShowTranslations } from '../translationPref';

/**
 * Undertexter för repliker på ett annat språk än svenska.
 * En replik skrivs "Oh dear! [undertext: Åh nej!]": rösten läser bara själva repliken
 * (röstnyckeln beräknas utan taggen) och undertexten visas under repliken.
 */
export const SUB = /\s*\[undertext:\s*([^\]]+?)\s*\]\s*$/;

export function splitSub(text: string): { text: string; sub?: string } {
  const m = SUB.exec(text);
  return m ? { text: text.replace(SUB, ''), sub: m[1] } : { text };
}

/** Visas bara när användaren har slagit på "Visa svenska översättningar" (av som standard). */
export function Subtitle({ text }: { text?: string }) {
  const [show] = useShowTranslations();
  return text && show ? <span className="ds-line__sub">{text}</span> : null;
}
