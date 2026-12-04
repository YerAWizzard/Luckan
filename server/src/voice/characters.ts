/**
 * Röstprofiler för karaktärer som får en designad röst i ElevenLabs (Voice Design). Återanvändbart: lägg till en
 * karaktär här, kör npm run voice:design -- --character <id>, lyssna på proven och godkänn ett med --approve.
 * Sprak och Albert har kvar sina Piper-röster (scripts/robot-voice.py) och påverkas inte.
 */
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
  settings?: { stability: number; similarity_boost: number; style: number; use_speaker_boost: boolean; speed: number };
  /** Repliker som läses in som separata filer i /julljud/rost (namn = textens kontrollsumma). */
  lines?: string[];
  /** Svensk provtext (ElevenLabs kräver 100–1000 tecken). */
  sample: string;
  variants: VoiceVariant[];
}

const HAT_BASE =
  'Inspired by the Sorting Hat: an ancient magical hat that reads students’ minds. Natural human voice, not robotic, not demonic, no electronic effects. Speaks natural, fluent Swedish with a native Swedish accent.';

export const CHARACTERS: Record<string, Character> = {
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
};
