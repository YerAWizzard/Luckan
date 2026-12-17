/**
 * Röstprofiler för karaktärer som får en designad röst i ElevenLabs (Voice Design). Återanvändbart: lägg till en
 * karaktär här, kör npm run voice:design -- --character <id>, lyssna på proven och godkänn ett med --approve.
 * Sprak och Albert har kvar sina Piper-röster (scripts/robot-voice.py) och påverkas inte.
 */
import { LUCKA6_CYBER, LUCKA6_DOKTORN, LUCKA6_MIRRNYX, LUCKA6_KONSOL_DOKTORN, LUCKA6_RINGVAN_DOKTORN, LUCKA6_RESULTAT_DOKTORN, LUCKA6_RINGVAN_SPELAREN, LUCKA6_SPELAREN } from './lucka6.js';
import { LUCKA10_HATTEN, LUCKA10_SPELAREN } from './lucka10.js';
import { LUCKA11_ASNAN, LUCKA11_PEPPARKAKSGUBBEN, LUCKA11_SHREK, LUCKA11_SPELAREN } from './lucka11.js';
import { LUCKA7_DORABELLA, LUCKA7_KLEVA, LUCKA7_SPELAREN, LUCKA7_VATTEN } from './lucka7.js';
import { LUCKA8_BEAN_EN, LUCKA8_IRMA_EN, LUCKA8_TEDDY } from './lucka8.js';
import { LUCKA12_KRAMPUS, LUCKA12_NIKOLAUS } from './lucka12.js';
import { LUCKA15_BASKERN, LUCKA15_FLYGAREN, LUCKA15_HATTEN, LUCKA15_KANINEN, LUCKA15_KOCKEN } from './lucka15.js';
import { LUCKA13_LUCIA, LUCKA13_NISSE } from './lucka13.js';
import { LUCKA16_ARTHUR, LUCKA16_BERATTARE, LUCKA16_BERATTARE_SEN, LUCKA16_GAST, LUCKA16_GAST_SV, LUCKA16_FRED, LUCKA16_GEORGE, LUCKA16_KAPSYLOPPNAREN, LUCKA16_MOLLY, LUCKA16_NAGON, LUCKA16_DORRHANDTAG, LUCKA16_VALNADEN, LUCKA16_SPEGEL } from './lucka16.js';
import { LUCKA17_BERATTARE, LUCKA17_SCROOGE, LUCKA17_BOB, LUCKA17_FRED, LUCKA17_MARLEY, LUCKA17_FORR, LUCKA17_NUTID, LUCKA17_MRS, LUCKA17_TIM, LUCKA17_POJKE, LUCKA17_FEZZIWIG } from './lucka17.js';
import { LUCKA19_TOMTEN, LUCKA19_NISSE, LUCKA19_KNUT, LUCKA19_BERATTARE } from './lucka19.js';
import { LUCKA9_BUZZ, LUCKA9_HARRY, LUCKA9_KEVIN, LUCKA9_MARV } from './lucka9.js';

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
  /**
   * Efterbearbetning av nya filer i voice:character (kräver ffmpeg i PATH, annars hoppas den över med en varning):
   * pitch = tonhöjd som faktor (1.04 = +4 %) utan ändrat tempo; levelOf = karaktär vars filer anger ljudnivån (medelvärdet i LUFS).
   */
  post?: { pitch?: number; levelOf?: string };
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
  // Lucka 10 (Mysteriet i Hogwarts hemliga korridorer): Sorteringshattens befintliga röst och spelarens röst (som lucka 6 och 11).
  'hatten-10': {
    name: 'Sorteringshatten (lucka 10)',
    voiceId: 'qHsZ5ZYl4gJQdCsKnJe2',
    model: 'eleven_v3',
    language: 'sv',
    settings: { stability: 0.5, similarity_boost: 0.75, style: 0, use_speaker_boost: true, speed: 1 },
    lines: LUCKA10_HATTEN.map(([t]) => t),
    say: Object.fromEntries(LUCKA10_HATTEN),
    sample: '',
    variants: [],
  },
  'spelaren-10': {
    name: 'Spelaren (kvinnlig, lucka 10)',
    voiceId: 'GxhG48btAIgw0y07fBFh',
    model: 'eleven_v3',
    lines: LUCKA10_SPELAREN.map(([t]) => t),
    say: Object.fromEntries(LUCKA10_SPELAREN),
    sample: '',
    variants: [],
  },
  // Lucka 11 (Shrek – Julkaos i träsket): designade svenska röster (Voice Design), en variant var. Inga imitationer av
  // filmens skådespelare, bara karaktärstyper. Sparade i användarens ElevenLabs-konto 2026-12-06 (--approve).
  shrek: {
    name: 'Shrek (lucka 11)',
    voiceId: 'DE5SA8LII7Avwl4ILqg3',
    model: 'eleven_v3',
    language: 'sv',
    lines: LUCKA11_SHREK.map(([t]) => t),
    say: Object.fromEntries(LUCKA11_SHREK),
    sample: 'Ingen hemma! Det här är ett tomt träsk. Väldigt tomt. Väldigt ekande. Jag har en enda liten plan i år: julafton i lugn och ro. Ingen sång, inga gäster, inget glitter. Bara jag, en brasa och en kopp varmt snigelte. Är det för mycket begärt?',
    variants: [
      {
        id: 'brummig',
        label: 'Stor, djup och brummig med torr humor',
        description: 'A huge, deep, warm but grumpy male voice of a big gentle swamp giant in a cartoon comedy. Gruff, slightly rough and rumbling, middle-aged, dry sarcastic humor, often sighing, unhurried; underneath it a soft heart. Not an imitation of any real actor. Speaks natural, fluent Swedish with a native Swedish accent.',
      },
    ],
  },
  asnan: {
    name: 'Åsnan (lucka 11)',
    voiceId: 'Le06c80fB0GCmrI4rhUg',
    model: 'eleven_v3',
    language: 'sv',
    lines: LUCKA11_ASNAN.map(([t]) => t),
    say: Object.fromEntries(LUCKA11_ASNAN),
    sample: 'God juuul! Gissa vem som är här! Det är jag! Jag har gjort en lista: julklappar, julmat, julgran, julsånger, julbak, juldans, julmys och jul-jul! Vad är jul-jul? Det är som jul, fast två gånger! Ha ha ha!',
    variants: [
      {
        id: 'pratig',
        label: 'Snabbpratande, överentusiastisk och fnissig',
        description: 'A fast-talking, hyperactive, high-energy adult male voice of a cartoon comedy sidekick: cheerful, bouncy, slightly raspy and nasal, cracks into giggles and squeals of excitement, talks a mile a minute. Not an imitation of any real actor. Speaks natural, fluent Swedish with a native Swedish accent.',
      },
    ],
  },
  pepparkaksgubben: {
    name: 'Pepparkaksgubben (lucka 11)',
    voiceId: 'dTd3X96T1WYq283Jz1ay',
    model: 'eleven_v3',
    language: 'sv',
    lines: LUCKA11_PEPPARKAKSGUBBEN.map(([t]) => t),
    say: Object.fromEntries(LUCKA11_PEPPARKAKSGUBBEN),
    sample: 'Hallå! Släpp ut mig! Det är trångt här inne! Tack, främling, du har varma händer och inga tänder på väg mot mig. Men vänta nu, vänta, vänta, vänta! Något fattas. Jag känner det ända in i degen! Jag är en kaka med principer!',
    variants: [
      {
        id: 'pipig',
        label: 'Liten, ljus, pipig och kaxig',
        description: 'A tiny, very high-pitched, squeaky male voice of a small, feisty cartoon cookie man: quick, nasal, bossy and dramatic, with sudden outbursts and a brave little attitude. Not an imitation of any real actor. Speaks natural, fluent Swedish with a native Swedish accent.',
      },
    ],
  },
  'spelaren-11': {
    name: 'Spelaren (kvinnlig, lucka 11)',
    // Samma röst som spelaren i lucka 6 ("Kvinnlig player", befintlig svensk röst i användarens ElevenLabs-konto).
    voiceId: 'GxhG48btAIgw0y07fBFh',
    model: 'eleven_v3',
    lines: LUCKA11_SPELAREN.map(([t]) => t),
    say: Object.fromEntries(LUCKA11_SPELAREN),
    sample: '',
    variants: [],
  },
  // Lucka 7 (Trolltider – En trollsk jul): befintliga röster ur kontot och ElevenLabs bibliotek (användarens beslut 2026-12-06:
  // inga nya anpassade röster). Inga imitationer av seriens skådespelare. Varianterna nedan är bara de oanvända Voice Design-proven. Repliker i lucka7.ts (egen dialog, inget ur serien).
  vatten: {
    name: 'Vätten (lucka 7)',
    // Befintlig röst "Sorting hat - svenska" (äldre, varm och sagolik mansröst; samma som Sorteringshatten i lucka 5).
    voiceId: 'qHsZ5ZYl4gJQdCsKnJe2',
    model: 'eleven_v3',
    language: 'sv',
    lines: LUCKA7_VATTEN.map(([t]) => t),
    say: Object.fromEntries(LUCKA7_VATTEN),
    sample: 'Nämen, se där. En besökare i gläntan, mitt i december! Välkommen. Stampa av snön, så blir det inga blöta fotspår på min trappa. Det här är gläntan. Här bor trollen, fast de är inte större än en kotte. Man får titta noga, och man får vara lite tyst.',
    variants: [
      {
        id: 'gammal',
        label: 'Gammal, vänlig och lite knarrig husvätte',
        description: 'A small, very old and kind Swedish household gnome who lives under the stairs: a warm, slightly creaky and soft-spoken elderly male voice, unhurried, gently humorous and a little fussy, like a grandfather telling a fairy tale by the fire. Not an imitation of any real actor.',
      },
    ],
  },
  kleva: {
    name: 'Kleva (lucka 7)',
    // Befintlig biblioteksröst "Jessica - Playful, Bright, Warm" (ljus, lekfull och busig), talar svenska via language sv.
    voiceId: 'cgSgspJ2msm6clMCkdW9',
    model: 'eleven_v3',
    language: 'sv',
    lines: LUCKA7_KLEVA.map(([t]) => t),
    say: Object.fromEntries(LUCKA7_KLEVA),
    sample: 'Hallå där! Är det du som ska hjälpa oss? Säg att det är du! Varje år tänder fen gläntans julljus med ett trollord, men i natt blåste det så förskräckligt att ordet flög sin väg. Och nu får du en julklapp. Det har jag bestämt!',
    variants: [
      {
        id: 'busig',
        label: 'Liten, busig och ivrig trollflicka',
        description: 'A tiny, lively and mischievous little female forest troll in a cosy Swedish fairy tale: bright, quick and eager, a bit bossy and full of giggles, warm-hearted and playful. Adult voice actress playing a small cartoon troll. Not an imitation of any real actor.',
      },
    ],
  },
  dorabella: {
    name: 'Dorabella (lucka 7)',
    // Befintlig biblioteksröst "Lily - Velvety Actress" (mjuk, vänlig och sagolik kvinnoröst), talar svenska via language sv.
    voiceId: 'pFZP5JQG7iQjIQuC4Bku',
    model: 'eleven_v3',
    language: 'sv',
    lines: LUCKA7_DORABELLA.map(([t]) => t),
    say: Object.fromEntries(LUCKA7_DORABELLA),
    sample: 'Ljus! Där var det ju. Tack, kära vän. Jag har letat efter det ordet sedan i går kväll. Ljus över gläntan, ljus över snön, ljus i varje litet trollfönster. Den är lite magisk, din julklapp. Och det ingår fika.',
    variants: [
      {
        id: 'skimrande',
        label: 'Ljus, mild och skimrande fe',
        description: 'A gentle, sweet and luminous female fairy voice from a Swedish winter fairy tale: soft, melodic and kind, slightly breathy with a sparkle of wonder and warmth, calm and graceful. Not an imitation of any real actor or singer.',
      },
    ],
  },
  'spelaren-7': {
    name: 'Spelaren (kvinnlig, lucka 7)',
    // Samma röst som spelaren i lucka 6 och 11 ("Kvinnlig player", befintlig svensk röst i användarens ElevenLabs-konto).
    voiceId: 'GxhG48btAIgw0y07fBFh',
    model: 'eleven_v3',
    lines: LUCKA7_SPELAREN.map(([t]) => t),
    say: Object.fromEntries(LUCKA7_SPELAREN),
    sample: '',
    variants: [],
  },
  // Lucka 8 (Merry Christmas, Mr. Bean!): befintliga röster ur kontot (inga nya anpassade röster, ingen imitation av
  // Rowan Atkinson eller Matilda Ziegler). Alla repliker är engelska med svenska undertexter; berättarraderna läses inte
  // upp och spelaren har inga repliker. Repliker i lucka8.ts.
  'irma-en': {
    name: 'Irma Gobb, engelska (lucka 8)',
    // Befintlig biblioteksröst "Alice - Clear, Engaging Educator" (tydlig brittisk kvinnoröst).
    voiceId: 'Xb7hH8MSUJpSbSDYk0k2',
    model: 'eleven_v3',
    language: 'en',
    lines: LUCKA8_IRMA_EN.map(([t]) => t),
    say: Object.fromEntries(LUCKA8_IRMA_EN),
    sample: '',
    variants: [],
  },
  // Mr. Bean: befintlig biblioteksröst "Callum - Husky Trickster" (lite hes och busig brittisk mansröst).
  'bean-en': {
    name: 'Mr. Bean, engelska (lucka 8)',
    voiceId: 'N2lVS1w4EtoT3dr4eOWO',
    model: 'eleven_v3',
    language: 'en',
    lines: LUCKA8_BEAN_EN.map(([t]) => t),
    say: Object.fromEntries(LUCKA8_BEAN_EN),
    sample: '',
    variants: [],
  },
  // Teddy talar inte: det är Bean som piper med tillgjord nallröst (samma röst, falsett via känslotaggar).
  teddy: {
    name: 'Teddy (Bean med nallröst, lucka 8)',
    voiceId: 'N2lVS1w4EtoT3dr4eOWO',
    model: 'eleven_v3',
    language: 'en',
    lines: LUCKA8_TEDDY.map(([t]) => t),
    say: Object.fromEntries(LUCKA8_TEDDY),
    sample: '',
    variants: [],
  },
  // Lucka 9 (Ensam hemma): amerikanska röster ur ElevenLabs röstbibliotek (tillagda i kontot 2026-12-07), engelska repliker
  // med svenska undertexter som i lucka 8. Repliker i lucka9.ts. (De designade svenska rösterna från 2026-12-06 används inte längre.)
  kevin: {
    name: 'Kevin, engelska (lucka 9)',
    // Biblioteksrösten "Valf - Young, Playful & Sarcastic": ung amerikansk pojke, busig och självsäker.
    voiceId: 'loY1uopAz31XyhAEhNSa',
    model: 'eleven_v3',
    language: 'en',
    lines: LUCKA9_KEVIN.map(([t]) => t),
    say: Object.fromEntries(LUCKA9_KEVIN),
    sample: '',
    variants: [],
  },
  harry: {
    name: 'Harry, engelska (lucka 9)',
    // Biblioteksrösten "Jerry B. - New York Italian Mobster": grinig, otålig och självsäker.
    voiceId: 'QzTKubutNn9TjrB7Xb2Q',
    model: 'eleven_v3',
    language: 'en',
    lines: LUCKA9_HARRY.map(([t]) => t),
    say: Object.fromEntries(LUCKA9_HARRY),
    sample: '',
    variants: [],
  },
  marv: {
    name: 'Marv, engelska (lucka 9)',
    // Biblioteksrösten "Hugo - Loyal Henchman": förvirrad, klantig och komisk.
    voiceId: 'lAqElvydqyTzitpwAdj6',
    model: 'eleven_v3',
    language: 'en',
    lines: LUCKA9_MARV.map(([t]) => t),
    say: Object.fromEntries(LUCKA9_MARV),
    sample: '',
    variants: [],
  },
  buzz: {
    name: 'Buzz, engelska (lucka 9)',
    // Biblioteksrösten "Anatoly": amerikansk tonåring (storebror Buzz, hörs från övervåningen).
    voiceId: 'UgMQ92GJ3C3bUAtHUKyd',
    model: 'eleven_v3',
    language: 'en',
    lines: LUCKA9_BUZZ.map(([t]) => t),
    say: Object.fromEntries(LUCKA9_BUZZ),
    sample: '',
    variants: [],
  },
  // Lucka 12 (Den missförstådda Krampus): befintliga förinställda röster (kontot har nått gränsen på 10 egna röster
  // 2026-12-07, Voice Design-proven i data/local/rostprov/ kunde inte sparas). Karaktären bärs av känslotaggarna.
  krampus: {
    name: 'Krampus (lucka 12)',
    // Brian – Deep, Resonant and Comforting (förinställd röst): djup, mjuk under ytan.
    voiceId: 'nPczCjzI2devNBz1zQrb',
    model: 'eleven_v3',
    language: 'sv',
    lines: LUCKA12_KRAMPUS.map(([t]) => t),
    say: Object.fromEntries(LUCKA12_KRAMPUS),
    sample: '',
    variants: [],
  },
  nikolaus: {
    name: 'Sankt Nikolaus (lucka 12)',
    // Bill – Wise, Mature, Balanced (förinställd röst): gammal, lugn och värdig.
    voiceId: 'pqHfZKP75CvOlQylNhV4',
    model: 'eleven_v3',
    language: 'sv',
    lines: LUCKA12_NIKOLAUS.map(([t]) => t),
    say: Object.fromEntries(LUCKA12_NIKOLAUS),
    sample: '',
    variants: [],
  },
  lucia: {
    name: 'Lucia (lucka 13)',
    // Sarah – Mature, Reassuring, Confident (förinställd röst): lugn, varm och ung.
    voiceId: 'EXAVITQu4vr4xnSDxMaL',
    model: 'eleven_v3',
    language: 'sv',
    lines: LUCKA13_LUCIA.map(([t]) => t),
    say: Object.fromEntries(LUCKA13_LUCIA),
    sample: '',
    variants: [],
  },
  nisse: {
    name: 'Tomtenissen Nisse (lucka 13)',
    // Laura – Enthusiast, Quirky Attitude (förinställd röst): pigg, busig och lite ivrig.
    voiceId: 'FGY2WhTYpPnrIDTdsKH5',
    model: 'eleven_v3',
    language: 'sv',
    lines: LUCKA13_NISSE.map(([t]) => t),
    say: Object.fromEntries(LUCKA13_NISSE),
    sample: '',
    variants: [],
  },
  // Lucka 15 (Jul på Liseberg): förinställda röster, svenska via language sv.
  'li-kaninen': {
    name: 'Kaninen (lucka 15)',
    // Jessica: ljus och lekfull.
    voiceId: 'cgSgspJ2msm6clMCkdW9',
    model: 'eleven_v3',
    language: 'sv',
    lines: LUCKA15_KANINEN.map(([t]) => t),
    say: Object.fromEntries(LUCKA15_KANINEN),
    sample: '',
    variants: [],
  },
  'li-hatten': {
    name: 'Hatten (lucka 15)',
    // Ola Paulakoski: svensk, torr humor.
    voiceId: '7UMEOkIJdI4hjmR2SWNq',
    model: 'eleven_v3',
    language: 'sv',
    lines: LUCKA15_HATTEN.map(([t]) => t),
    say: Object.fromEntries(LUCKA15_HATTEN),
    sample: '',
    variants: [],
  },
  'li-flygaren': {
    name: 'Flygaren (lucka 15)',
    // Liam: energisk.
    voiceId: 'TX3LPaxmHKxFdv7VOQHJ',
    model: 'eleven_v3',
    language: 'sv',
    lines: LUCKA15_FLYGAREN.map(([t]) => t),
    say: Object.fromEntries(LUCKA15_FLYGAREN),
    sample: '',
    variants: [],
  },
  'li-kocken': {
    name: 'Kocken (lucka 15)',
    // Callum: hes och busig.
    voiceId: 'N2lVS1w4EtoT3dr4eOWO',
    model: 'eleven_v3',
    language: 'sv',
    lines: LUCKA15_KOCKEN.map(([t]) => t),
    say: Object.fromEntries(LUCKA15_KOCKEN),
    sample: '',
    variants: [],
  },
  'li-baskern': {
    name: 'Baskern (lucka 15)',
    // Lily: mjuk och vänlig.
    voiceId: 'pFZP5JQG7iQjIQuC4Bku',
    model: 'eleven_v3',
    language: 'sv',
    lines: LUCKA15_BASKERN.map(([t]) => t),
    say: Object.fromEntries(LUCKA15_BASKERN),
    sample: '',
    variants: [],
  },
  // Lucka 16 (Christmas at the Weasleys): brittiska biblioteksröster, engelska repliker. Repliker i lucka16.ts.
  'weasley-molly': {
    name: 'Molly Weasley (lucka 16)',
    // Beth - Calm, Gentle and Nurturing (biblioteksröst, tillagd i kontot): varm, moderlig brittisk kvinnoröst.
    voiceId: '8N2ng9i2uiUWqstgmWlH',
    model: 'eleven_v3',
    language: 'en',
    lines: LUCKA16_MOLLY.map(([t]) => t),
    say: Object.fromEntries(LUCKA16_MOLLY),
    sample: '',
    variants: [],
  },
  'weasley-arthur': {
    name: 'Arthur Weasley (lucka 16)',
    // George - Warm, Captivating Storyteller (förinställd): varm, brittisk, lite äldre mansröst.
    voiceId: 'JBFqnCBsd6RMkjVDRZzb',
    model: 'eleven_v3',
    language: 'en',
    lines: LUCKA16_ARTHUR.map(([t]) => t),
    say: Object.fromEntries(LUCKA16_ARTHUR),
    sample: '',
    variants: [],
  },
  'weasley-fred': {
    name: 'Fred Weasley (lucka 16)',
    // Samma röst som George (Northern Terry) enligt användaren 2026-12-16, något ljusare (+4 % tonhöjd, samma tempo) och på
    // Georges ljudnivå. Busigare och livligare genom känslotaggarna i lucka16.ts. Tidigare röst: James (yBXjgyIwt8fF3slvxWZi);
    // originalfilerna ligger i data/rost-original/.
    voiceId: 'wo6udizrrtpIxWGp2qJk',
    post: { pitch: 1.04, levelOf: 'weasley-george' },
    model: 'eleven_v3',
    language: 'en',
    lines: LUCKA16_FRED.map(([t]) => t),
    say: Object.fromEntries(LUCKA16_FRED),
    sample: '',
    variants: [],
  },
  'weasley-george': {
    name: 'George Weasley (lucka 16)',
    // Northern Terry (biblioteksröst, tillagd i kontot): ung, hes och nordengelsk. Godkänd 2026-12-16 och ska inte ändras:
    // inga voice_settings skickas (röstens egna standardvärden), eleven_v3, engelska. Fred använder samma röst (se ovan).
    voiceId: 'wo6udizrrtpIxWGp2qJk',
    model: 'eleven_v3',
    language: 'en',
    lines: LUCKA16_GEORGE.map(([t]) => t),
    say: Object.fromEntries(LUCKA16_GEORGE),
    sample: '',
    variants: [],
  },
  'weasley-kapsyl': {
    name: 'Kapsylöppnaren (lucka 16)',
    // Daniel - Steady Broadcaster (förinställd): torr, artig brittisk reseguide.
    voiceId: 'onwK4e9ZLuTAKqWW03F9',
    model: 'eleven_v3',
    language: 'en',
    lines: LUCKA16_KAPSYLOPPNAREN.map(([t]) => t),
    say: Object.fromEntries(LUCKA16_KAPSYLOPPNAREN),
    sample: '',
    variants: [],
  },
  'weasley-nagon': {
    name: 'Någon (lucka 16)',
    // Daniel - Steady Broadcaster (förinställd, ledig efter kapsylöppnaren): torr brittisk röst, skild från Fred och George.
    voiceId: 'onwK4e9ZLuTAKqWW03F9',
    model: 'eleven_v3',
    language: 'en',
    lines: LUCKA16_NAGON.map(([t]) => t),
    say: Object.fromEntries(LUCKA16_NAGON),
    sample: '',
    variants: [],
  },
  'weasley-dorrhandtag': {
    name: 'Dörrhandtaget (lucka 16)',
    // Lily - Velvety Actress (förinställd): brittisk, överdrivet artig och retsam.
    voiceId: 'pFZP5JQG7iQjIQuC4Bku',
    model: 'eleven_v3',
    language: 'en',
    lines: LUCKA16_DORRHANDTAG.map(([t]) => t),
    say: Object.fromEntries(LUCKA16_DORRHANDTAG),
    sample: '',
    variants: [],
  },
  'weasley-valnaden': {
    name: 'Vålnaden (lucka 16)',
    // Harriet - British Actress (biblioteksröst i kontot): äldre, dramatisk brittisk röst.
    voiceId: 'aAsWcN5jdLdiYG7Hq0YL',
    model: 'eleven_v3',
    language: 'en',
    lines: LUCKA16_VALNADEN.map(([t]) => t),
    say: Object.fromEntries(LUCKA16_VALNADEN),
    sample: '',
    variants: [],
  },
  'weasley-spegel': {
    name: 'Spegeln (lucka 16)',
    // Lady Penelope (biblioteksröst i kontot): förnäm, lätt förnärmad brittisk röst.
    voiceId: 'zrqsh6pldVPsh0XysNNZ',
    model: 'eleven_v3',
    language: 'en',
    lines: LUCKA16_SPEGEL.map(([t]) => t),
    say: Object.fromEntries(LUCKA16_SPEGEL),
    sample: '',
    variants: [],
  },
  'weasley-berattare': {
    name: 'Berättaren (lucka 16)',
    // Ola Paulakoski (samma svenska berättarröst som lucka 14): lugn och varm, läser de svenska berättarraderna.
    voiceId: '7UMEOkIJdI4hjmR2SWNq',
    model: 'eleven_v3',
    language: 'sv',
    lines: LUCKA16_BERATTARE.map(([t]) => t),
    say: Object.fromEntries(LUCKA16_BERATTARE),
    sample: '',
    variants: [],
  },
  'carol-berattare': {
    name: 'Berättaren (lucka 17)',
    // Ola Paulakoski, samma svenska berättarröst som lucka 14 och 16.
    voiceId: '7UMEOkIJdI4hjmR2SWNq',
    model: 'eleven_v3',
    language: 'sv',
    lines: LUCKA17_BERATTARE.map(([t]) => t),
    say: Object.fromEntries(LUCKA17_BERATTARE),
    sample: '',
    variants: [],
  },
  // Lucka 19 (Tomtens verkstad): röstprov, repliker läggs till efter godkänt prov. Svenska tvingas med language_code.
  'verkstad-tomten': {
    name: 'Tomten (lucka 19)',
    // Voice Design "varm" (godkänd 2026-12-17): äldre, varm, mörk, torr humor.
    voiceId: '38bb4ztsQzaVphuTrtdy',
    model: 'eleven_v3',
    language: 'sv',
    lines: LUCKA19_TOMTEN.map(([t]) => t),
    say: Object.fromEntries(LUCKA19_TOMTEN),
    sample: 'Jaha, Nisse. Hur ligger vi till? Redan? Då kanske jag till och med hinner äta gröten medan den är varm. Det hoppas jag verkligen, för det har varit en lång kväll.',
    variants: [
      { id: 'varm', label: 'Varm och lugn', description: 'An elderly man, native Swedish speaker with a natural Swedish accent, speaking fluent Swedish. Warm, calm, deep and slightly gravelly voice, kind grandfatherly Santa Claus, dry understated humor, unhurried pace.' },
      { id: 'torr', label: 'Mörk och torr', description: 'A very old Swedish man, native Swedish speaker with a Swedish accent, speaking Swedish. Dark, low, mellow voice, gentle and weary, dry humor, patient and wise, like a kindly Swedish tomte.' },
    ],
  },
  'verkstad-nisse': {
    name: 'Nisse (lucka 19)',
    // Godkänd 2026-12-17 (prov nisse-alv-d): vänlig, ljus, försiktig och smått bekymrad, naturlig samtalsvolym.
    voiceId: '5RMMHgDPyGvQyflWmJ3P',
    model: 'eleven_v3',
    language: 'sv',
    settings: { stability: 0.65, similarity_boost: 0.75, style: 0.1, use_speaker_boost: true, speed: 0.95 },
    lines: LUCKA19_NISSE.map(([t]) => t),
    say: Object.fromEntries(LUCKA19_NISSE),
    sample: '',
    variants: [],
  },
  'verkstad-knut': {
    name: 'Knut (lucka 19)',
    // Godkänd 2026-12-17 (prov knut-alv-f): varm, finurlig, busig och lite självsäker. eleven_multilingual_v2: inga taggar, inget language_code.
    voiceId: 'JQTwRFNyoA2UiBp1uUOj',
    model: 'eleven_multilingual_v2',
    settings: { stability: 0.7, similarity_boost: 0.75, style: 0, use_speaker_boost: true, speed: 0.95 },
    lines: LUCKA19_KNUT.map(([t]) => t),
    say: Object.fromEntries(LUCKA19_KNUT),
    sample: '',
    variants: [],
  },
  'verkstad-berattare': {
    name: 'Berättaren (lucka 19)',
    // Ola Paulakoski, samma svenska berättarröst som lucka 14, 16 och 17.
    voiceId: '7UMEOkIJdI4hjmR2SWNq',
    model: 'eleven_v3',
    language: 'sv',
    lines: LUCKA19_BERATTARE.map(([t]) => t),
    say: Object.fromEntries(LUCKA19_BERATTARE),
    sample: '',
    variants: [],
  },
  'carol-scrooge': {
    name: 'Scrooge (lucka 17)',
    voiceId: 'jAW0IMxOTz75sgLAYWp6',
    model: 'eleven_v3',
    language: 'en',
    lines: LUCKA17_SCROOGE.map(([t]) => t),
    say: Object.fromEntries(LUCKA17_SCROOGE),
    sample: '',
    variants: [],
  },
  'carol-bob': {
    name: 'Bob Cratchit (lucka 17)',
    voiceId: 'onwK4e9ZLuTAKqWW03F9',
    model: 'eleven_v3',
    language: 'en',
    lines: LUCKA17_BOB.map(([t]) => t),
    say: Object.fromEntries(LUCKA17_BOB),
    sample: '',
    variants: [],
  },
  'carol-fred': {
    name: 'Fred (lucka 17)',
    voiceId: 'yBXjgyIwt8fF3slvxWZi',
    model: 'eleven_v3',
    language: 'en',
    lines: LUCKA17_FRED.map(([t]) => t),
    say: Object.fromEntries(LUCKA17_FRED),
    sample: '',
    variants: [],
  },
  'carol-marley': {
    name: 'Marley (lucka 17)',
    voiceId: 'NwyAvGnfbFoNNEi4UuTq',
    model: 'eleven_v3',
    language: 'en',
    lines: LUCKA17_MARLEY.map(([t]) => t),
    say: Object.fromEntries(LUCKA17_MARLEY),
    sample: '',
    variants: [],
  },
  'carol-forr': {
    name: 'Den gångna julens ande (lucka 17)',
    voiceId: 'pFZP5JQG7iQjIQuC4Bku',
    model: 'eleven_v3',
    language: 'en',
    lines: LUCKA17_FORR.map(([t]) => t),
    say: Object.fromEntries(LUCKA17_FORR),
    sample: '',
    variants: [],
  },
  'carol-nutid': {
    name: 'Den nuvarande julens ande (lucka 17)',
    voiceId: 'JBFqnCBsd6RMkjVDRZzb',
    model: 'eleven_v3',
    language: 'en',
    lines: LUCKA17_NUTID.map(([t]) => t),
    say: Object.fromEntries(LUCKA17_NUTID),
    sample: '',
    variants: [],
  },
  'carol-mrs': {
    name: 'Mrs Cratchit (lucka 17)',
    voiceId: '8N2ng9i2uiUWqstgmWlH',
    model: 'eleven_v3',
    language: 'en',
    lines: LUCKA17_MRS.map(([t]) => t),
    say: Object.fromEntries(LUCKA17_MRS),
    sample: '',
    variants: [],
  },
  'carol-tim': {
    name: 'Tiny Tim (lucka 17)',
    voiceId: 'wo6udizrrtpIxWGp2qJk',
    post: { pitch: 1.16 },
    model: 'eleven_v3',
    language: 'en',
    lines: LUCKA17_TIM.map(([t]) => t),
    say: Object.fromEntries(LUCKA17_TIM),
    sample: '',
    variants: [],
  },
  'carol-pojke': {
    name: 'Pojken (lucka 17)',
    voiceId: 'wo6udizrrtpIxWGp2qJk',
    post: { pitch: 1.07 },
    model: 'eleven_v3',
    language: 'en',
    lines: LUCKA17_POJKE.map(([t]) => t),
    say: Object.fromEntries(LUCKA17_POJKE),
    sample: '',
    variants: [],
  },
  'carol-fezziwig': {
    name: 'Fezziwig (lucka 17)',
    voiceId: 'fGIZlgPQ75MMlvQ6WxgY',
    model: 'eleven_v3',
    language: 'en',
    lines: LUCKA17_FEZZIWIG.map(([t]) => t),
    say: Object.fromEntries(LUCKA17_FEZZIWIG),
    sample: '',
    variants: [],
  },
  'weasley-berattare-sen': {
    name: 'Berättaren, senare rader (lucka 16)',
    // Samma röst som weasley-berattare (Ola Paulakoski): steg 10, 12 och 16.
    voiceId: '7UMEOkIJdI4hjmR2SWNq',
    model: 'eleven_v3',
    language: 'sv',
    lines: LUCKA16_BERATTARE_SEN.map(([t]) => t),
    say: Object.fromEntries(LUCKA16_BERATTARE_SEN),
    sample: '',
    variants: [],
  },
  'weasley-gast': {
    name: 'Spelaren, engelska (lucka 16)',
    // Samma röst som spelaren i lucka 6, 10 och 11 ("Kvinnlig player", se 'spelaren').
    voiceId: 'GxhG48btAIgw0y07fBFh',
    model: 'eleven_v3',
    language: 'en',
    lines: LUCKA16_GAST.map(([t]) => t),
    say: Object.fromEntries(LUCKA16_GAST),
    sample: '',
    variants: [],
  },
  'weasley-gast-sv': {
    name: 'Spelaren, svenska (lucka 16)',
    // Samma röst som 'spelaren' (Kvinnlig player), svenska repliker.
    voiceId: 'GxhG48btAIgw0y07fBFh',
    model: 'eleven_v3',
    language: 'sv',
    lines: LUCKA16_GAST_SV.map(([t]) => t),
    say: Object.fromEntries(LUCKA16_GAST_SV),
    sample: '',
    variants: [],
  },
};
