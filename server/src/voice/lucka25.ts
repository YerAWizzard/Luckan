/**
 * Lucka 25 (Christmas Day): tomtens repliker exakt som i data/lucka25-christmasday.json (utan taggar). Nisse sju är ordlös.
 * Version 1: Piper (data/lucka25/roster.py, samma röst som lucka 19, 0 credits), ingen karaktär i characters.ts pekar hit
 * ännu. ElevenLabs först i version 2.
 */
export const LUCKA25_TOMTEN: [string, string][] = [
  'Hemma. Alla paket levererade. Varenda ett.',
  'Inte nu, sjuan. Nu ska tomten sitta. Bara en liten stund.',
  'Mm … en … liten … stund.',
  'Blå låda … i rabatten … igen.',
  'Ugglor … i skorstenen …',
  'Varmt …',
  'Vem … har öppnat ett träsk?',
  'Krampus … snäll … vem kunde tro det.',
  'Vem har lagat speldosan?',
  'En tröja. Ett brev. En klocka. En burk jag inte tänker öppna.',
  'Och tofflor. Med väldigt mycket tejp.',
  'Tack, sjuan. Nu sätter vi på chokladen. Och en film. Ingen av oss ska någonstans i dag.',
  'Det finns en dag om året när tomten inte jobbar. Det är i dag.',
].map((t) => [t, `[warm] ${t}`]);
