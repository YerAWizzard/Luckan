import type { AdventureTheme } from '../../types';

/**
 * Vyvarianter (visuella mallar) per stegtyp. Samma spellogik och designsystem, olika presentation.
 * Tomt val i admin = temats standardvy, så befintliga luckor ser ut som förut. Se docs/MODULES.md.
 */
export const VARIANTS = {
  chest: { wood: 'Träkista med kodlås (Greveholm)', royal: 'Kunglig kista med guld och damm' },
  video: { popup: 'Filmruta med popup', hogwarts: 'Hogwarts: höjdanpassad med pergamentfråga', tv: 'Gammal tv som slås på (levande scen, stage)' },
  quiz: { standard: 'Standard', albert: 'Tv-studio med Albert och Herbert' },
  story: { standard: 'Standard', materialize: 'Figuren materialiseras (blinkar, skakar till, texten kommer efter)', conversation: 'Samtal: figurer till vänster och höger, repliker en i taget', dematerialize: 'Figuren dematerialiseras (tonar bort med blinkande sken, texten kommer efter)' },
  puzzle: { doors: 'Dörrar i en korridor (Greveholm)', tree: 'Julgran: pynt på grenarna', shelf: 'Hylla: paket i en numrerad rad (med bilder)', house: 'Hus: våningar i ett högt hus, första paret överst (figuren bredvid)', ride: 'Karusell: sakerna åker runt med olika många tända lampor' },
  logic: { grid: 'Rutnät med ✓ och ✗ och lösningstabell', floorplan: 'Planritning: placera saker i rum (anteckningsrutnätet finns kvar)' },
  map: { standard: 'Hitta gömstället (peka ut en plats)', route: 'Följ fotspåren: gå rätt väg genom slottet, plats för plats' },
  choice: { standard: 'Standard', ticket: 'Biobiljetter' },
  sequence: { standard: 'Reglage och toner (standard)', dance: 'Dansgolv: stegets bild som golv, rörelserna som knappar och en figur som dansar' },
  reward: { standard: 'Kort (temats standard)', 'hogwarts-card': 'Hogwarts: ljusen tänds, guldglitter, julkort i kuvert med sigill och dagens present', premium: 'Premium: ett paket öppnas, biljetter och julkort från en figur' },
} as const;

type Variants = typeof VARIANTS;
export type VariantKind = keyof Variants;

/** Temats standardvy per stegtyp, oförändrad från före vyvarianterna. */
const DEFAULTS: { [K in VariantKind]: (theme: AdventureTheme) => keyof Variants[K] } = {
  chest: (t) => (t === 'royal' ? 'royal' : 'wood'),
  video: (t) => (t === 'hogwarts' ? 'hogwarts' : 'popup'),
  quiz: (t) => (t === 'albert' ? 'albert' : 'standard'),
  story: () => 'standard',
  puzzle: () => 'doors',
  logic: () => 'grid',
  map: () => 'standard',
  choice: () => 'standard',
  reward: () => 'standard',
  sequence: () => 'standard',
};

export const hasVariants = (kind: string): kind is VariantKind => kind in VARIANTS;

/** Den vy som visas: stegets valda variant om den finns för stegtypen, annars temats standard. */
export function variantOf<K extends VariantKind>(kind: K, variant: string | undefined, theme: AdventureTheme): keyof Variants[K] {
  return variant && variant in VARIANTS[kind] ? (variant as keyof Variants[K]) : DEFAULTS[kind](theme);
}
