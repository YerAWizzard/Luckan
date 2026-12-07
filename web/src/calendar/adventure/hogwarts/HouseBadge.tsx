import { useEffect, type CSSProperties } from 'react';
import { post } from '../../../api';
import type { AdventureHouse } from '../../../types';
import { readSaved } from '../progress/Saved';

/**
 * Elevhemmet från en tidigare lucka (sorteringshatten) som ett märke överst i ett berättelsesteg (stegets house).
 * Utan sparat elevhem visas Hogwarts vapen och texten "Hogwarts", så att steget fungerar för alla.
 */
export function HouseBadge({ house }: { house: AdventureHouse | null }) {
  const style = house ? ({ '--house': house.color } as CSSProperties) : undefined;
  return (
    <div className={`hw-house-badge ${house ? 'is-sorted' : 'is-unsorted'}`} style={style}>
      <img className="hw-house-badge__crest" src={house?.crest || '/hogwarts/vapen.svg'} alt="" />
      <span className="hw-house-badge__name">{house ? house.title : 'Hogwarts'}</span>
    </div>
  );
}

/**
 * Äldre sorteringar sparades bara i webbläsaren (localStorage, nyckeln sorting:<kalender>:<block>:<steg>). Finns
 * en sådan sortering i den här kalendern skickas svaren till sitt äventyr, så att servern kan räkna fram elevhemmet;
 * därefter anropas onSynced (t.ex. för att hämta vyn igen). Körs bara när vyn saknar elevhem (house === null).
 */
export function useLegacyHouseSync(calendarId: string, blockId: string, needed: boolean, onSynced: () => void) {
  useEffect(() => {
    if (!needed) return;
    let alive = true;
    const prefix = `sorting:${calendarId}:`;
    const found: { block: string; step: string; answers: number[] }[] = [];
    try {
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        if (!k?.startsWith(prefix)) continue;
        const [, , block, step] = k.split(':');
        const answers = readSaved<unknown>(k, null);
        if (block && step && block !== blockId && Array.isArray(answers) && answers.length && answers.every((a) => Number.isInteger(a))) found.push({ block, step, answers });
      }
    } catch {
      return;
    }
    if (!found.length) return;
    void Promise.allSettled(found.map((f) => post(`/api/calendars/${calendarId}/blocks/${f.block}/adventure`, { type: 'answer', stepId: f.step, answer: f.answers.join(',') }))).then(() => {
      if (alive) onSynced();
    });
    return () => {
      alive = false;
    };
  }, [calendarId, blockId, needed]); // eslint-disable-line react-hooks/exhaustive-deps
}
