import type { ParadeActId, ParadeSettings } from '../../types';
import { between } from './loop';

/** Paus mellan två animationer i sekunder vid normal frekvens: oftast kort, ibland lång. */
const REST = [4, 9] as const;
const LONG_REST = [18, 40] as const;
const LONG_REST_CHANCE = 0.35;
const FREQUENCY = { rare: 2.5, normal: 1, often: 0.45 } as const;

/** Vilka animationer som får visas, i registrets ordning. */
export function allowedActs(all: readonly ParadeActId[], settings: ParadeSettings | undefined): ParadeActId[] {
  const mode = settings?.mode ?? 'mixed';
  if (mode === 'off') return [];
  if (mode !== 'mixed') return all.includes(mode) ? [mode] : [];
  return all.filter((id) => settings?.enabled?.[id] !== false);
}

/** Nästa animation. Aldrig samma två gånger i rad när det finns fler att välja på. */
export function nextAct(allowed: readonly ParadeActId[], last: ParadeActId | null): ParadeActId | null {
  const pool = allowed.length > 1 ? allowed.filter((id) => id !== last) : allowed;
  return pool.length ? pool[Math.floor(Math.random() * pool.length)] : null;
}

export function restSeconds(frequency: ParadeSettings['frequency']): number {
  return between(Math.random() < LONG_REST_CHANCE ? LONG_REST : REST) * FREQUENCY[frequency ?? 'normal'];
}
