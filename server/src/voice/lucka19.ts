/**
 * Lucka 19 (Tomtens verkstad): tomtens åtta repliker exakt som i data/lucka19-verkstad.json (utan taggar). Nissarna är ordlösa.
 * Version 1: Piper (scripts/robot-voice.py, 0 credits), ingen karaktär i characters.ts pekar hit ännu. ElevenLabs först i version 2.
 */
export const LUCKA19_TOMTEN: [string, string][] = [
  'Mmm … gröt …',
  'Allt är klart. Nu tar jag en tupplur. Väck mig när ingenting har hänt.',
  'Och nisse sju. Rör inte den stora spaken.',
  'Bra.',
  'Jaha.',
  'Här har visst ingenting alls hänt.',
  'Bra. Men varför är min kaffepanna en spak?',
  'Tack, du där. Den här är till dig.',
].map((t) => [t, `[warm] ${t}`]);
