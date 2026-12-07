/**
 * Röstprofiler för karaktärer som får en designad röst i ElevenLabs (Voice Design). Återanvändbart: lägg till en
 * karaktär här, kör npm run voice:design -- --character <id>, lyssna på proven och godkänn ett med --approve.
 * Sprak och Albert har kvar sina Piper-röster (scripts/robot-voice.py) och påverkas inte.
 */
import { LUCKA6_CYBER, LUCKA6_DOKTORN, LUCKA6_MIRRNYX, LUCKA6_KONSOL_DOKTORN, LUCKA6_RINGVAN_DOKTORN, LUCKA6_RESULTAT_DOKTORN, LUCKA6_RINGVAN_SPELAREN, LUCKA6_SPELAREN } from './lucka6.js';
import { LUCKA9_HARRY, LUCKA9_KEVIN, LUCKA9_MARV, LUCKA9_SPELAREN } from './lucka9.js';

export interface VoiceVariant {
  id: string;
  label: string;
  description: string;
}
export interface Character {
  name: string;
  /** Sparad röst i ElevenLabs (användarens konto). Används av npm run voice:character. */
  voiceId?: string;
  model?: string;
  /** Språkkod som skickas till ElevenLabs (t.ex. sv), när röstens eget språk är ett annat. */
  language?: string;
  settings?: { stability: number; similarity_boost: number; style: number; use_speaker_boost: boolean; speed: number };
  /** Repliker som läses in som separata filer i /julljud/rost (namn = textens kontrollsumma). */
  lines?: string[];
  /** Det som skickas till ElevenLabs per replik (t.ex. med känslotaggar för eleven_v3); filnamnet följer den visade texten. */
  say?: Record<string, string>;
  /** Svensk provtext (ElevenLabs kräver 100–1000 tecken). */
  sample: string;
  variants: VoiceVariant[];
}

const HAT_BASE =
  'Inspired by the Sorting Hat: an ancient magical hat that reads students’ minds. Natural human voice, not robotic, not demonic, no electronic effects. Speaks natural, fluent Swedish with a native Swedish accent.';

export const CHARACTERS: Record<string, Character> = {
  // Lucka 6: Doktorn och spelaren ({namn}) i samtalsdialogerna (Conversation.tsx spelar upp filerna).
  doktorn: {
    name: 'Doktorn',
    voiceId: 'FvPkGum6N8LkqdsYQpKx',
    model: 'eleven_v3',
    lines: [...LUCKA6_DOKTORN, ...LUCKA6_RINGVAN_DOKTORN, ...LUCKA6_KONSOL_DOKTORN, ...LUCKA6_RESULTAT_DOKTORN].map(([t]) => t),
    say: Object.fromEntries([...LUCKA6_DOKTORN, ...LUCKA6_RINGVAN_DOKTORN, ...LUCKA6_KONSOL_DOKTORN, ...LUCKA6_RESULTAT_DOKTORN]),
    sample: '',
    variants: [],
  },
  cyber: {
    name: 'Cyberman/Cyberbot',
    // Biblioteksröst vald av användaren (ersatte "Adam - Robotic" 2026-12-05), läser svenska via language_code. Återanvändbar för robotar och Cybermen.
    voiceId: 'ee2pDOfqzj2pBerZvUCH',
    model: 'eleven_v3',
    language: 'sv',
    lines: LUCKA6_CYBER.map(([t]) => t),
    say: Object.fromEntries(LUCKA6_CYBER),
    sample: '',
    variants: [],
  },
  dalek: {
    name: 'Dalek',
    // "Ian - Strange and Distorted Alien" (biblioteksröst), godkänd av användaren efter röstprov 2026-12-05.
    // Skrikig, aggressiv, metallisk och hackig; läser svenska via language_code.
    voiceId: 'D2jw4N9m4xePLTQ3IHjU',
    model: 'eleven_v3',
    language: 'sv',
    // Upprepade repliker har samma text och därmed samma fil (Dalekarna är inspelningar, avslöjas i nästa scen).
    lines: ['UTROTA! UTROTA!', 'FRÄMMANDE LIVSFORMER IDENTIFIERADE!', 'DOKTORN HAR IDENTIFIERATS! UTROTA! UTROTA!', 'MOTSTÅND ÄR MENINGSLÖST! UTROTA!'],
    say: {
      'UTROTA! UTROTA!': '[shouting] [aggressive] [robotic] UTROTA! UTROTA!',
      'FRÄMMANDE LIVSFORMER IDENTIFIERADE!': '[shouting] [aggressive] [robotic] FRÄMMANDE LIVSFORMER IDENTIFIERADE!',
      'DOKTORN HAR IDENTIFIERATS! UTROTA! UTROTA!': '[shouting] [aggressive] [robotic] DOKTORN HAR IDENTIFIERATS! UTROTA! UTROTA!',
      'MOTSTÅND ÄR MENINGSLÖST! UTROTA!': '[shouting] [aggressive] [robotic] MOTSTÅND ÄR MENINGSLÖST! UTROTA!',
    },
    sample: '',
    variants: [],
  },
  mirrnyx: {
    name: 'Mirrnyx',
    // Användarens egen röst för kattdrottningen (äldre, kunglig, självsäker, lite överlägsen och torr humor).
    voiceId: 'XAXSpFHJiNGWDOwkfm68',
    model: 'eleven_v3',
    language: 'sv',
    lines: LUCKA6_MIRRNYX.map(([t]) => t),
    say: Object.fromEntries(LUCKA6_MIRRNYX),
    sample: '',
    variants: [],
  },
  spelaren: {
    name: 'Spelaren (kvinnlig)',
    // "Kvinnlig player", en befintlig svensk röst i användarens ElevenLabs-konto.
    voiceId: 'GxhG48btAIgw0y07fBFh',
    model: 'eleven_v3',
    lines: [...LUCKA6_SPELAREN, ...LUCKA6_RINGVAN_SPELAREN].map(([t]) => t),
    say: Object.fromEntries([...LUCKA6_SPELAREN, ...LUCKA6_RINGVAN_SPELAREN]),
    sample: '',
    variants: [],
  },
  hatten: {
    name: 'Sorteringshatten',
    // "Sorting hat - svenska", skapad och sparad av användaren i ElevenLabs (inte via Voice Design API).
    voiceId: 'qHsZ5ZYl4gJQdCsKnJe2',
    model: 'eleven_v3',
    // Röstens sparade inställningar i ElevenLabs.
    settings: { stability: 0.5, similarity_boost: 0.75, style: 0, use_speaker_boost: true, speed: 1 },
    lines: [
      'Sätt mig på huvudet, så ska vi se var du hör hemma!',
      'Intressant …',
      'Aha! Jag anar något …',
      'Hmm, nu börjar det klarna …',
      'Låt mig se … låt mig se …',
      'Mod har du gott om, ser jag. Och ett gott huvud också …',
      'Var ska jag placera dig?',
      'Så mycket att välja mellan …',
      'Ah, ett nytt huvud att utforska …',
      'Hmm. Inte illa. Inte illa alls.',
      'Jag ser mod … men också något mer …',
      'Mm-hm. Det här säger mig en hel del.',
      'Nu börjar bitarna falla på plats …',
      'Ett ögonblick … jag funderar.',
      'Igen? Nåväl, jag har gott om tid.',
      'Tillbaka igen? Låt oss se om jag hade rätt.',
      // Lucka 5: uppläsning av vouchern "Julmys i Hogsmeade" (exakt samma text som VOUCHER_LINE i hogwarts/HogsmeadeVoucher.tsx).
      'Ah, en gåva! En förtrollad fikapaus för två, i Hogsmeade. Eller Haga, som mugglarna envisas med att kalla det. Något varmt att dricka och något gott att äta … Och om det blir en smula över, så vet du var du hittar mig. God jul!',
    ],
    sample: 'Sätt mig på huvudet, så ska vi se var du hör hemma! Hmm ... intressant. Mycket intressant. Aha! Jag anar något ... Svårt ... mycket svårt. Det måste bli ... GRYFFINDOR!',
    variants: [
      {
        id: 'mork',
        label: 'Gammal, mörk och raspig',
        description: `A very old, deep, gravelly male wizard voice. Weathered, raspy and dark, with a warm, resonant low tone. Speaks slowly and thoughtfully with long, expressive pauses. ${HAT_BASE}`,
      },
      {
        id: 'finurlig',
        label: 'Gammal, mystisk och finurlig',
        description: `A very old, wise and mysterious male wizard voice, slightly creaky and subtly mischievous, with a knowing, amused smile in the voice. Occasionally mutters to himself while thinking. Slow, playful pauses. ${HAT_BASE}`,
      },
      {
        id: 'kraftfull',
        label: 'Kraftfull, teatralisk och knarrande',
        description: `A powerful, theatrical, creaky old male voice with great resonance, like an old storyteller in a vast stone hall. Thoughtful and dramatic; when announcing a Hogwarts house the voice becomes loud, powerful and triumphant. ${HAT_BASE}`,
      },
    ],
  },
  // Lucka 9 (Ensam hemma): designade svenska röster (npm run voice:design), sparade i ElevenLabs. Repliker i lucka9.ts.
  kevin: {
    name: 'Kevin',
    // Designad med Voice Design 2026-12-06 (lucka 9).
    voiceId: 'uXGWk2cfcLvNxDxc6u5U',
    model: 'eleven_v3',
    language: 'sv',
    lines: LUCKA9_KEVIN.map(([t]) => t),
    say: Object.fromEntries(LUCKA9_KEVIN),
    sample: 'Hej! God jul! Jag heter Kevin, och jag är alldeles ensam hemma. Jag kan äta glass till frukost och titta på vilka filmer jag vill! Fast det är lite läskigt också. Två tjuvar smyger runt huset, men det här är mitt hus, och jag tänker försvara det.',
    variants: [
      { id: 'busig', label: 'Busig och snabbtänkt pojke', description: 'A young adult male voice actor who specialises in playing cartoon characters: light, bright, high-pitched and boyish timbre. Cheeky, quick-witted and confident, full of energy and mischief, sometimes a little nervous but brave. Speaks natural, fluent Swedish with a native Swedish accent. Natural human voice, clean studio recording.' },
    ],
  },
  harry: {
    name: 'Harry',
    // Designad med Voice Design 2026-12-06 (lucka 9).
    voiceId: 'Bx1NQbPad2dsrVudYE4P',
    model: 'eleven_v3',
    language: 'sv',
    lines: LUCKA9_HARRY.map(([t]) => t),
    say: Object.fromEntries(LUCKA9_HARRY),
    sample: 'Det här är huset. Hela familjen har åkt bort över julen. Rör ingenting, Marv! Vi kommer tillbaka klockan nio, när det är mörkt på hela gatan. Och om den där ungen ställer till det, då ska han få se på annat.',
    variants: [
      { id: 'ilsken', label: 'Kort, hetlevrad och raspig ledare', description: 'A short-tempered middle-aged male burglar, the boss of a bumbling duo. Raspy, gravelly, fast-talking voice with a comic, grumpy edge; snaps and shouts easily, then mutters threats. Comedic, not frightening. Speaks natural, fluent Swedish with a native Swedish accent.' },
    ],
  },
  marv: {
    name: 'Marv',
    // Designad med Voice Design 2026-12-06 (lucka 9).
    voiceId: 'F3pAhIuTf9oEymqOvn5A',
    model: 'eleven_v3',
    language: 'sv',
    lines: LUCKA9_MARV.map(([t]) => t),
    say: Object.fromEntries(LUCKA9_MARV),
    sample: 'Snyggt hus! Får jag ta pepparkakorna, Harry? Ska vi kolla om nån är hemma? Klockan nio, då. Jag tar med kofoten. Aj! Ett strykjärn rakt i ansiktet! Harry, jag ser stjärnor. Små, små julstjärnor.',
    variants: [
      { id: 'tokig', label: 'Lång, godmodig och tokig', description: 'A tall, goofy, dim-witted male burglar in his thirties. Higher, nasal, whiny voice that cracks when he is scared or hurt; cheerful, naive and clumsy, yelps comically. Comedic cartoonish energy. Speaks natural, fluent Swedish with a native Swedish accent.' },
    ],
  },
  spelaren9: {
    name: 'Spelaren (kvinnlig), lucka 9',
    // Samma röst som spelaren i lucka 6 ("Kvinnlig player").
    voiceId: 'GxhG48btAIgw0y07fBFh',
    model: 'eleven_v3',
    lines: LUCKA9_SPELAREN.map(([t]) => t),
    say: Object.fromEntries(LUCKA9_SPELAREN),
    sample: '',
    variants: [],
  },
};
