/**
 * Lucka 16 (Christmas at the Weasleys): röstrepliker exakt som i data/lucka16-weasley.json (utan [undertext] och taggar),
 * med känslotaggar för eleven_v3. Prioritet 1) Molly, 2) Arthur om kapsylöppnaren, 3) Mollys extra plats, 4) Fred och George.
 * FÖRBEREDD, EJ GENERERAD: ingen röst har skapats (0 credits) och inget är registrerat i characters.ts förrän användaren
 * godkänt berättelsen och replikerna. Då läggs en karaktär per namn till i characters.ts (efter mönstret för lucka 12 och 13)
 * och `npm run voice:character -- --character <id>` körs.
 */
export const LUCKA16_MOLLY: [string, string][] = [
  [
    "There you are! Oh, you're frozen. Arthur, they're frozen!",
    "[warmly] [fussing] There you are! Oh, you're frozen. Arthur, they're frozen!"
  ],
  [
    "Arthur.",
    "[stern] [fond] Arthur."
  ],
  [
    "Dinner is at seven, and nothing is ready. Nothing!",
    "[flustered] [exasperated] Dinner is at seven, and nothing is ready. Nothing!"
  ],
  [
    "You two. Garden. The gnomes have dug up the potatoes again. No potatoes, no dinner.",
    "[stern] [exasperated] You two. Garden. The gnomes have dug up the potatoes again. No potatoes, no dinner."
  ],
  [
    "More potatoes, dear? You did rescue them, after all.",
    "[warmly] [fussing] More potatoes, dear? You did rescue them, after all."
  ],
  [
    "We always lay one extra place. You never know who might need it. Tonight it was yours.",
    "[softly] [warmly] We always lay one extra place. You never know who might need it. Tonight it was yours."
  ]
];

export const LUCKA16_ARTHUR: [string, string][] = [
  [
    "Never mind that. Did it spin? The bottle opener. Clockwise?",
    "[eager] [curious] Never mind that. Did it spin? The bottle opener. Clockwise?"
  ],
  [
    "Quite right, dear. Welcome! But was it clockwise?",
    "[sheepish] [cheerful] Quite right, dear. Welcome! But was it clockwise?"
  ],
  [
    "A toast! To family, to friends, and to whoever invented the bottle opener.",
    "[cheerful] [warmly] A toast! To family, to friends, and to whoever invented the bottle opener."
  ],
  [
    "Oh! Before you go. There's a parcel. There's always a parcel.",
    "[warmly] [excited] Oh! Before you go. There's a parcel. There's always a parcel."
  ]
];

export const LUCKA16_FRED: [string, string][] = [
  [
    "That wasn't us.",
    "[innocent] [deadpan] That wasn't us."
  ],
  [
    "Come on, then. Can you throw?",
    "[mischievous] [cheerful] Come on, then. Can you throw?"
  ],
  [
    "Crackers, everyone! One, two…",
    "[excited] [mischievous] Crackers, everyone! One, two…"
  ],
  [
    "Only when he's happy.",
    "[amused] [smug] Only when he's happy."
  ]
];

export const LUCKA16_GEORGE: [string, string][] = [
  [
    "It was, but it wasn't supposed to be that loud.",
    "[sheepish] [amused] It was, but it wasn't supposed to be that loud."
  ],
  [
    "Three!",
    "[shouting] [laughs] Three!"
  ],
  [
    "Is Percy still chirping?",
    "[mischievous] [laughs] Is Percy still chirping?"
  ]
];

/** Kapsylöppnaren (Arthurs flyttnyckel, steg 5 resan): låg prioritet, annars bara text. Samma röst som Arthur passar. */
export const LUCKA16_KAPSYLOPPNAREN: [string, string][] = [
  ["Bzzz. Departure in three. Two. One.", "[robotic] [cheerful] Bzzz. Departure in three. Two. One."],
  ["Please keep both hands on the bottle opener at all times.", "[robotic] [polite] Please keep both hands on the bottle opener at all times."],
  ["Geese on your left. Do wave.", "[robotic] [cheerful] Geese on your left. Do wave."],
  ["Landing. Bend your knees.", "[robotic] [calm] Landing. Bend your knees."],
  ["Too late. Welcome to Ottery St Catchpole.", "[robotic] [apologetic] Too late. Welcome to Ottery St Catchpole."]
];
