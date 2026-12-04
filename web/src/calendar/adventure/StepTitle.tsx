import { createContext, useContext, type ReactNode } from 'react';

/** Hur stegrubriker skrivs ut. Temat kan byta det (Hogwarts: Harry P, som saknar Å, Ä och Ö, se hogwarts/Diacritics.tsx). */
export const TitleRender = createContext<(text: string) => ReactNode>((t) => t);

/** Stegets rubrik (h3), gemensam för alla stegtyper. */
export function StepTitle({ text }: { text?: string | null }) {
  const render = useContext(TitleRender);
  return text ? <h3>{render(text)}</h3> : null;
}
