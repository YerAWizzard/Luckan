/**
 * Lucka 31 (New Year's Eve): tomtens och Spraks repliker exakt som i data/lucka31-newyear.json (utan taggar). Lådornas
 * svar (bins) läses upp med namnet i texten, så filen döps efter hela strängen medan namnet inte uttalas.
 * Version 1: Piper (data/lucka31/ljud.py, 0 credits), samma röster som i lucka 19 (tomten) och Ring en vän (Sprak).
 */
const rader = (texter: string[]): [string, string][] => texter.map((t) => [t, t.replace(/^(Tomten|Sprak): /, '').replace(/[[\]]/g, '')]);

export const LUCKA31_TOMTEN = rader([
  'Och bordet?',
  'Jag har semester, Sprak. Tomten har semester.',
  'Vems regler?',
  'Tomten: Inte i mustaschen, tack.',
  'Tomten: De tänder vi ute. Sist gick brandlarmet.',
  'Tomten: Det är minus åtta. Även tomtar fryser.',
  'Tomten: Vi har ätit den sedan i tisdags.',
  'Tomten: Semester. Den får vila den också.',
  'Tomten: Hm. Nej, det tror jag inte.',
  'Det var ett bra år.',
  'Och nästa?',
  'Semester. Det är ett bra ord.',
  'Nu, Sprak?',
  'Gott nytt år, Sprak.',
]);

export const LUCKA31_SPRAK = rader([
  'Bip. Gästlistan är klar. Musiken är klar. Årsfilmen är klar.',
  'Bordet är … en lista. Jag har inga händer.',
  'Filmen visas när bordet är dukat. Och när gästerna har svarat på mina frågor. Det är reglerna.',
  'Mina. Bip bop.',
  'Sprak: Försiktigt. De är räknade.',
  'Sprak: Jag har skrivit dem. Tomten sitter bredvid fönstret.',
  'Sprak: Jag tänder. Du står långt bort.',
  'Sprak: Fel låda. Jag noterar det.',
  'Jag har räknat bilderna. Det var ett mycket bra år.',
  'Nästa år börjar med något jag har sett fram emot länge. Om två månader är det semester.',
  '[Resmål]. Jag har redan packat. Jag har inga kläder, men jag har packat.',
  'Tio. Nio. Åtta.',
  'Sju. Sex. Fem. Fyra.',
  'Tre. Två. Ett.',
  'Gott nytt år. Bip.',
]);
