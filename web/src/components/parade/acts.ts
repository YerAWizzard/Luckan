import type { ComponentType } from 'react';
import type { ParadeActId } from '../../types';
import { TrainAct } from '../ChristmasTrain';
import { SleighAct } from '../sleigh/SleighAct';
import type { ActProps } from './loop';

export interface ParadeAct {
  id: ParadeActId;
  label: string;
  description: string;
  Component: ComponentType<ActProps>;
  /** Visa räls längst ner när animationen kan förekomma. */
  rails?: boolean;
}

/**
 * Alla animationer längst ner på sidan. Ny animationstyp:
 * 1. Gör en komponent som tar ActProps, rör sig över remsan och anropar onDone när den är ute.
 * 2. Lägg till den här och id:t i ParadeActId (web/src/types.ts) och PARADE_ACTS (server/src/services/calendars.ts).
 * Inställningarna i administrationen byggs från listan.
 */
export const ACTS: ParadeAct[] = [
  { id: 'train', label: 'Jultåg', description: 'Ångtåg på räls som ibland stannar för ett djur eller en tomte.', Component: TrainAct, rails: true },
  { id: 'sleigh', label: 'Tomtesläde', description: 'Tomten i släde dragen av flygande renar, med ett glitterspår.', Component: SleighAct },
];

export const ACT_IDS = ACTS.map((a) => a.id);
export const actById = (id: ParadeActId) => ACTS.find((a) => a.id === id)!;
