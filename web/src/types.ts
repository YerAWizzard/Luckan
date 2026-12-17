export interface Me {
  id: string;
  displayName: string;
  username: string | null;
  role: 'admin' | 'member';
  isAdmin: boolean;
  authMethod: 'password' | 'code';
  /** Spelarens figur i äventyren: '' (inte valt), 'man' eller 'kvinna' (Inställningar i menyn). */
  playerGender?: PlayerGender;
  /** Visa svenska översättningar under engelska texter (sparas per konto, av som standard). */
  showTranslations?: boolean;
}

export type PlayerGender = '' | 'man' | 'kvinna';

export interface MediaRef {
  id: string;
  url: string;
  width: number | null;
  height: number | null;
}

export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export type Layout = 'desktop' | 'mobile';

export interface DoorStyle {
  shape?: 'rect' | 'rounded' | 'arch' | 'circle';
  color?: string;
  labelColor?: string;
  labelSize?: 's' | 'm' | 'l';
  /** Hemlig bonuslucka (bara i admin; servern skickar den aldrig till mottagaren). Se docs/MODULES.md. */
  secret?: SecretConfig | null;
}

export interface SecretConfigLine {
  set?: 'A' | 'B';
  speaker?: string;
  text: string;
  mediaId?: string | null;
  side?: 'left' | 'right';
  voice?: string;
  sound?: string;
}

export interface SecretConfig {
  afterDoor: string;
  delay?: number;
  notBefore?: string;
  minHoursAfterOpen?: number;
  surprise?: { flyerMediaId?: string | null; sound?: string; arriveSound?: string; music?: string; petMediaId?: string | null; button?: string; lines?: SecretConfigLine[] };
  countdown?: { title?: string; lines?: SecretConfigLine[] };
}

export type ParadeActId = 'train' | 'sleigh';
export interface ParadeSettings {
  mode?: 'mixed' | 'off' | ParadeActId;
  enabled?: Partial<Record<ParadeActId, boolean>>;
  frequency?: 'rare' | 'normal' | 'often';
}

export interface Theme {
  doorStyle?: DoorStyle;
  backdrop?: 'night' | 'snow' | 'forest' | 'warm' | 'drawn';
  parade?: ParadeSettings;
}

export type DoorState = 'opened' | 'openable' | 'locked';

export interface SecretLine {
  set?: 'A' | 'B';
  speaker: string;
  text: string;
  side: 'left' | 'right';
  voice: string;
  sound: string;
  seconds?: number;
  image: string | null;
}

/** Överraskningen som avslöjar en hemlig bonuslucka. */
export interface Surprise {
  doorId: string;
  flyer: string | null;
  sound: string;
  arriveSound: string;
  music?: string;
  petMediaId?: string | null;
  button: string;
  lines: SecretLine[];
}

/** En ruta i årsåterblicken (stegtypen recap). */
export interface RecapSlide {
  mediaId: string | null;
  video: string;
  videoSound: boolean;
  date: string;
  title: string;
  caption: string;
  group: string;
  seconds: number;
  fit: 'contain' | 'cover';
  focusX: number;
  focusY: number;
}

export interface ViewDoor {
  id: string;
  seq: number;
  label: string;
  openDate: string;
  isBonus: boolean;
  style: DoorStyle;
  front: MediaRef | null;
  back: MediaRef | null;
  positions: { desktop: Rect | null; mobile: Rect | null };
  state: DoorState;
  lockReason: 'date' | 'time' | null;
  /** Bara på en avslöjad hemlig lucka: nedräkningen vid för tidigt klick. */
  secret?: { waitSeconds: number; title: string; lines: SecretLine[] };
  openedAt: string | null;
}

export interface CalendarView {
  calendar: {
    id: string;
    name: string;
    description: string;
    year: number;
    timezone: string;
    theme: Theme;
    background: { desktop: MediaRef | null; mobile: MediaRef | null };
  };
  today: string;
  doors: ViewDoor[];
}

export type BlockType = 'greeting' | 'youtube' | 'rebus' | 'giftcard' | 'gallery' | 'audio' | 'quiz' | 'coupon' | 'link' | 'adventure';

export type AdventureScene = 'workshop' | 'night' | 'cave' | 'celebration' | 'castle' | 'corridor' | 'cellar' | 'haga' | 'studio' | 'palace' | 'moonlight' | 'santashop' | 'ballroom' | 'salon' | 'treasury' | 'bedchamber' | 'hogwarts' | 'greathall' | 'potions' | 'library' | 'corridor-hw' | 'christmastree' | 'sortinghall' | 'hw-night' | 'hw-stairs' | 'requirement' | 'greathall-lit';
export type AdventureMusic = 'none' | 'magic' | 'sneaky' | 'triumph' | 'circus' | 'castle' | 'accordion' | 'tension' | 'waltz' | 'oratorio' | 'wizard' | 'bells' | 'valley' | 'weasel' | 'midnight' | 'dreams' | 'journey' | 'frost' | 'hp-hedwig' | 'hp-sorting' | 'hp-potions' | 'hp-wondrous' | 'hp-christmas' | 'shrek-fairytale' | 'shrek-donkey' | 'shrek-guests' | 'shrek-starry' | 'shrek-end' | 'shrek-eating-alone' | 'shrek-wrapping' | 'holiday-weasel' | 'sugarplum-dark' | 'frankincense' | 'merry-christmas' | 'haga-jul' | 'ha-memory' | 'ha-scammed' | 'ha-trap' | 'ha-attack' | 'ha-carol' | 'ha-finale' | 'hp-cloak' | 'kr-bergakungen' | 'kj-vakt' | 'kj-soldat' | 'kj-fluff' | 'kr-deck' | 'kr-stilla-natt' | 'kr-jodler' | 'lu-midnatt' | 'lu-helga-natt' | 'lu-tipp-tapp' | 'hp-xmas' | 'hp-expecto' | 'lu-sankta-lucia' | 'lu-sankta-lucia-mjuk' | 'sv-jul-igen' | 'sv-juldagsmorgon' | 'wz-vinter' | 'wz-dromsk' | 'wz-sagovals' | 'cc-marley' | 'cc-coverley' | 'cc-holly' | 'verkstad-swing' | 'verkstad-hot' | 'verkstad-quiz' | 'verkstad-piano';
export type AdventureTheme = 'standard' | 'greveholm' | 'albert' | 'royal' | 'hogwarts' | 'tardis' | 'liseberg' | 'shrek' | 'trolltider' | 'bean' | 'homealone' | 'krampus' | 'lucia' | 'kattjul' | 'burrow' | 'dickens' | 'cartoon' | 'nightmare' | 'grinch';

/** En symbol till kistans symbollås: ikonnamn (se symbols.tsx) eller emoji, och vad den betyder. */
export interface AdventureSymbol {
  icon: string;
  name: string;
}

/** En del av en bildrebus: bild eller tecken, med en liten anvisning under (t.ex. "−S"). */
export type SpellEffect = 'light' | 'levitate' | 'unlock' | 'summon' | 'disarm' | 'sparkle';

export interface RebusGlyph {
  /** Emoji, eller en bild i public (sökväg som börjar med /). */
  pic: string;
  text: string;
  mark: string;
  /** Beskrivning av en bild, för skärmläsare. */
  alt?: string;
}
export type Lifeline = 'fifty' | 'phone' | 'albert';

export interface PhoneLine {
  text: string;
  pause: number;
  sound: 'compute' | 'glitch' | 'beep' | null;
}

/** En quizfråga. Facit och kommentar kommer först med svaret. */
export interface QuizQuestionView {
  id: string;
  question: string;
  /** Ljudklipp med spelknapp (musikquiz); null = inget. */
  audio?: { src: string; start: number; end: number } | null;
  /** null = borttaget av 50/50. */
  options: (string | null)[];
  removed: number[];
  picked: number | null;
  correct: number | null;
  comment: string | null;
  albert: string | null;
  phone: PhoneLine[] | null;
}

export interface QuizSummary {
  score: number;
  answered: number;
  total: number;
  pass: number | null;
  attempt: number;
  lifelines: Record<Lifeline, { left: number; total: number }>;
  /** Luckans egna kommentarer, om några. */
  comments: QuizComments | null;
  /** Samtal före Ring en vän (samma syntax som vyvarianten conversation). */
  phoneIntro?: { text: string; cast: NonNullable<AdventureStepView['cast']> } | null;
}

export type QuizCommentKind = 'suspense' | 'right' | 'wrong';
export type QuizComments = Partial<Record<QuizCommentKind, string[]>>;

/** Ett steg så som mottagaren får det. Fälten beror på kind. */
/** Öppettider: en rad per dag, med en markerad dag och länk till källan. */
/** Belöningens alternativ (offers): kort att välja bland, se adventure.ts. */
export interface OffersConfig {
  label: string;
  heading: string;
  text: string;
  other: string;
  otherText: string;
  items: { name: string; place: string; text: string; dates: string; times: string; from: string | null; until: string | null; url: string; price: string; mediaId: string | null }[];
}
export interface ScheduleConfig {
  label: string;
  title: string;
  text: string;
  mediaId: string | null;
  days: { date: string; status: 'open' | 'closed' | 'limited'; hours: string; note: string }[];
  highlight: string | null;
  highlightLabel: string;
  url: string;
  urlLabel: string;
  checked: string | null;
}
/** Ett handgrepp i stegtypen stations (se server stationSchema). */
export interface StationView {
  type: 'drag' | 'stir' | 'timing' | 'sweep';
  title: string;
  prompt: string;
  mediaId: string | null;
  doneMediaId: string | null;
  targetMediaId: string | null;
  toolMediaId: string | null;
  coverMediaId: string | null;
  items: { name: string; mediaId: string | null; line: string }[];
  count: number;
  zone: { from: number; to: number };
  lines: { start: string; done: string; misses: string[] };
  sounds: { drop: string; work: string; done: string; miss: string };
}
export interface AdventureStepView {
  id: string;
  kind: 'story' | 'rebus' | 'puzzle' | 'logic' | 'video' | 'chest' | 'reward' | 'quiz' | 'score' | 'gift' | 'sorting' | 'potion' | 'spells' | 'map' | 'sequence' | 'choice' | 'memory' | 'guess' | 'find' | 'explore' | 'toss' | 'bins' | 'melody' | 'recap' | 'wheel' | 'stations';
  /** Årsåterblicken: rutorna och standardtiden per bild. */
  slides?: RecapSlide[];
  tracks?: AdventureMusic[];
  seconds?: number;
  /** Rutans utseende: vanlig ruta, brev med kuvert eller pergament. */
  look?: 'box' | 'letter' | 'parchment';
  /** Vyvariant (visuell mall) för stegtypen, se calendar/adventure/variants.ts. Tomt = temats standardvy. */
  variant?: string;
  /** Svarsljud: '' = globalt standardljud, 'off' = inget, annars ett ljud ur EFFECTS (calendar/sound.ts). */
  okSound?: string;
  enterSound?: string;
  leaveSound?: string;
  declineButton?: string;
  declineText?: string;
  entrance?: '' | 'portal' | 'gate';
  /** Staden vaknar: ljuset sprids från x, y (procent av bakgrunden), figurerna reser sig ur snön ([scen: ljus], [scen: figurer]). */
  awaken?: { x: number; y: number; figures: string[] } | null;
  /** Frost som spricker vid [scen: spricka]. */
  frost?: { x: number; y: number; size: number } | null;
  /** Levande scen överst i steget (story.stage, se StageConfig). */
  stage?: StageConfig | null;
  /** Tidsstyrd filmscen i stället för bildramen (stage/FilmClip.tsx): tyst film som spelas en gång, ljud och textning efter filmens tid. */
  film?: { mediaId: string; seconds: number; stills: { t: number; mediaId: string }[]; cues: { t: number; sound: string; line: string; volume?: number }[]; after: string[] } | null;
  /** Ljusslinga runt rutan ([scen: slinga]), se LightGarland. */
  garland?: { seconds: number; lamps?: number; click?: string; rise?: string; finish?: string } | null;
  /** Tonsekvensen: en följd per omgång, antal reglage, figurens repliker och musiken när allt är löst. */
  sequences?: number[][];
  tones?: number;
  lines?: { intro: string; rounds: string[]; wrong: string; done: string; wrongs?: string[] };
  doneAudioId?: string | null;
  /** Tonsekvensens klang, felmeddelande och effekter ('' = standard). */
  toneStyle?: 'sonic' | 'klocka' | 'ljud';
  /** Tonsekvens med toneStyle ljud: reglagen (etikett, bild som studsar, effekt ur EFFECTS). */
  pads?: { label: string; mediaId: string | null; sound: string; move?: '' | 'left' | 'right' | 'clap' | 'spin' | 'hop' | 'bow' }[];
  /** Tonsekvens, vyvarianten dance: takten i ms per steg (0 = standard). */
  beatMs?: number;
  /** Tonsekvens, vyvarianten dance: danspartner bredvid figuren och åskådare i kanten (valfria bilder). */
  partnerMediaId?: string | null;
  guestMediaId?: string | null;
  /** Handgrepp (stations): momenten. */
  stations?: StationView[];
  wrongText?: string;
  wrongSound?: string;
  roundSound?: string;
  cast?: { name: string; mediaId: string | null; side: 'left' | 'right'; appear?: boolean; alias?: string; cue?: string }[];
  /** Samtal och minispelens texter (bins, sequence, quiz, map, melody, toss, video): berättarrader läses också upp om en inspelning finns (standard: tysta). */
  narratorVoice?: boolean;
  /** Text på knappen Spela upp dialogen igen (tomt = standard). */
  replayLabel?: string;
  /** Dialog som startar av sig själv när utmaningen är klar (toss m.fl.), med figurerna afterCast. */
  afterDialog?: string;
  afterCast?: { name: string; mediaId: string | null; side: 'left' | 'right'; appear?: boolean; alias?: string; cue?: string }[];
  failSound?: string;
  /** Uggleposten: adressen på kuvertet ({namn} = mottagarens förnamn) och titlar per förnamn. */
  envelope?: { titles: Record<string, string>; lines: string[]; crest?: string } | null;
  /** Sorteringshatten. */
  prompts?: { text: string; options: { text: string; result: string }[] }[];
  results?: { id: string; title: string; text: string; color: string; icon: string; crest?: string }[];
  /** Quiz och sorteringshatt: svarsalternativen i slumpad, stabil ordning. */
  shuffle?: boolean;
  /** Quiz: dansande granar runt rutan, ett eget dekorval (standard på). */
  firs?: boolean;
  /** Sorteringshatten: bild på hatten. */
  hatImage?: string;
  /** Trolldrycken: recept, ingredienser och tidigare försök. solution är rätt ordning när den är bryggd. */
  recipe?: string;
  ingredients?: { id: string; name: string; icon: string; color: string }[];
  tries?: { order: string[]; hits: number }[];
  /** Hur många ingredienser receptet har. */
  size?: number;
  /** Trollformler: correct finns för lösta situationer. */
  rounds?: { situation: string; icon: string; options: string[]; effect: SpellEffect; correct: number | null }[];
  /** Magisk karta. */
  unlock?: { prompt: string; options: string[]; correct: number | null } | null;
  awake?: boolean;
  places?: { id: string; name: string; x: number; y: number; who: string; outside: boolean }[];
  trails?: { who: string; points: [number, number][] }[];
  found?: string;
  provider?: 'youtube' | 'dailymotion' | 'svtplay';
  /** Video: höjdanpassad startyta (useFitHeight). Saknas = av. */
  fit?: boolean;
  /** Video: valfritt utsnitt i sekunder (YouTube). Saknas = hela filmen. */
  clipStart?: number | null;
  clipEnd?: number | null;
  clipFade?: number | null;
  /** Videosteg: filmen och knappen visas först när dialogen är klar. */
  afterTalk?: boolean;
  /** Video: valfri extralänk under filmrutan (t.ex. ett längre klipp), spelas i samma biograf. */
  bonus?: { kicker: string; text: string; videoId: string; provider: 'youtube' | 'dailymotion' | 'svtplay' } | null;
  questions?: QuizQuestionView[];
  count?: number;
  offset?: number;
  round?: number;
  score?: number;
  total?: number;
  pass?: number;
  passed?: boolean;
  resultText?: string;
  /** Quizresultat med intervall: vilka knappar som visas. */
  choices?: { retry: boolean; next: boolean } | null;
  /** Quizresultat: genomgång av frågorna. */
  answers?: { question: string; right: boolean; answer: string }[] | null;
  retryButton?: string;
  title: string;
  text: string;
  scene: AdventureScene;
  music: AdventureMusic;
  /** Atmosfärsljud under scenen (AMBIENCES i calendar/sound.ts). Tomt = inget. */
  ambience?: string;
  /** Musikens startposition (sekunder) och nivå i steget (procent av spårets volym). Valfria, se sound.play. */
  musicStart?: number;
  musicVolume?: number;
  mediaId: string | null;
  /** Egen sidbakgrund bakom bilden (valfri); saknas den används mediaId. */
  backdropMediaId?: string | null;
  endMediaId?: string | null;
  exit?: '' | 'gold' | 'mist';
  audioId: string | null;
  figureMediaId?: string | null;
  /** Animation i en bildram med scenens bild överst i steget. */
  banner?: string;
  done: boolean;
  speaker?: string;
  button?: string;
  parts?: { picture: string; caption: string; pick: number; answer: string | null; letter: string | null }[];
  hints?: string[];
  hintCount?: number;
  digit?: number | null;
  symbol?: AdventureSymbol | null;
  glyphs?: RebusGlyph[];
  /** Logikrutnät: kategorierna, och facit (en rad per sak i första kategorin) när pusslet är löst. */
  categories?: { name: string; items: string[] }[];
  /** Symbollås på kistan: en etikett per hjul och symbolerna på hjulen. */
  lock?: { labels: string[]; options: string[] } | null;
  clues?: string[];
  /** Parpusslets layout (admin): split = ledtrådarna till vänster och pusslet till höger på desktop. Tomt = under varandra. */
  layout?: '' | 'split';
  /** Parpusslets figurrepliker (admin): när pusslet löses och vid fel försök. */
  okLine?: string;
  failLines?: string[];
  slots?: string[];
  items?: string[];
  /** Parpusslets bilder per sak (namn → bild-id), valfria. */
  itemMedia?: Record<string, string>;
  order?: string[] | null;
  videoId?: string | null;
  /** Filmklippets observationsfråga. correct (index) skickas först när den är besvarad. */
  question?: string;
  options?: string[];
  correct?: number | null;
  /** Rebus: lösningen. Logikpussel: facit per rad. Kista: koden (symbollås: symbolerna med |). Först när steget är löst. */
  solution?: string | string[] | string[][] | null;
  kicker?: string;
  /** Belöning: underrubrik under rubriken. */
  subtitle?: string;
  value?: string;
  code?: string;
  footer?: string;
  validUntil?: string | null;
  giftMediaId?: string | null;
  gift?: { label: string; title: string; text: string; note?: string } | null;
  /** Julhälsning: kortets bild öppnar en popup med bilden mediaId, slumpade röstrepliker och effektytor (procent). */
  greeting?: { mediaId: string | null; stillMediaId?: string | null; title: string; button: string; lines: string[]; lights: { x: number; y: number; w: number; h: number } | null; snow: { x: number; y: number; w: number; h: number } | null; stage?: StageConfig | null; speaker?: string; effects?: GreetingEffect[]; intro?: { text: string; sound: string; pause: number; speaker?: string }[]; ambience?: string; sounds?: string[]; hotspot?: (Area & { label: string; sounds: string[]; lines: string[] }) | null } | null;
  quote?: { name: string; text: string; mediaId: string | null } | null;
  /** Leveransnotis efter presenten: dyker upp efter delay sekunder, stämplas och följs av en figurs kommentar. */
  notice?: { title: string; text: string; status: string; details: string; stamp: string; delay: number; sound: string; stampSound: string; quote: { name: string; text: string; mediaId: string | null } | null } | null;
  /** Vyvarianten hogwarts-card: musiken när kuvertet med julkortet visas. */
  cardMusic?: AdventureMusic | null;
  /** Rekvisita bredvid julkortet: klick skakar bilden och spelar nästa replik (ljud, röst, text). */
  prop?: { mediaId: string | null; label: string; hint: string; lines: { text: string; sound: string; voice: string }[] } | null;
  /** Specialgåva under rekvisitan: paket som öppnar en festlig popup med egen musik. onlyFor finns bara i admin (servern filtrerar). */
  special?: { mediaId: string | null; label: string; title: string; heading: string; text: string; emoji: string; music: AdventureMusic | null; onlyFor?: string[] } | null;
  closing?: string;
  redeemed?: boolean;
  redeemable?: boolean;
  confetti?: boolean;
  /** Mina vouchers: gåvans namn och kort beskrivning (tomt = härleds). */
  voucherTitle?: string;
  voucherText?: string;
  voucherSubtitle?: string;
  voucherMediaId?: string | null;
  validFrom?: string | null;
  bookedDate?: string | null;
  /** Val: alternativen (etikett, svar, beskrivning och värde i belöningen) och det valda (index), null tills något valts. Svar och värde är tomma för de ovalda. */
  alternatives?: { label: string; reply: string; text?: string; value?: string }[];
  chosen?: number | null;
  /** Vem är det? (guess): figurerna att välja mellan. Omgångarna (cases) har facit och avslöjande först när de är lösta. */
  cases?: { clues: string[]; correct: number | null; reply: string; mediaId: string | null; sound: string; motion: 'hop' | 'sway' | 'shake' | 'glow' }[];
  people?: { name: string; mediaId: string | null; wrong: string }[];
  /** Hitta prydnaderna (find): prydnaderna (svar och ljud först när de är hittade), de hittade (index), finalen och sluttexten (found). */
  ornaments?: { name: string; mediaId: string | null; x: number; y: number; w: number; hint: string; reply: string; sound: string }[];
  got?: number[];
  /** Find: läget (tomt = ljussken, drift = svävande saker), avledare, bilden som följer ljuset och inledningen före start. */
  mode?: '' | 'drift';
  decoys?: { name: string; mediaId: string | null; x: number; y: number; w: number; hint: string; reply: string; sound: string }[];
  glowMediaId?: string | null;
  intro?: string;
  /** Utforska (explore): platserna (namn, samtal, ljud och ledtråd först när de besökts), om namnen syns och slutfrågan. */
  spots?: { id: string; name: string; mediaId: string | null; x: number; y: number; text: string; sound: string; clue: string; required: boolean }[];
  labels?: boolean;
  finalQ?: { question: string; options: string[]; correct: number | null; wrong: string; right: string } | null;
  /** Kastspelet (toss): bilderna, antal kast, mål, fullträffszon, repliker, ljud, enhet, längd vid full kraft och mätarens fart. */
  itemMediaId?: string | null;
  throws?: number;
  goal?: number;
  zone?: { from: number; to: number };
  quips?: { short: string[]; hit: string[]; long: string[] };
  sounds?: { throw: string; hit: string; miss: string };
  unit?: string;
  range?: number;
  speed?: number;
  /** Lyckohjul (wheel): fälten, fältet hjulet senast stannade på (null = inte snurrat) och ledtråden (tom tills man snurrat). */
  segments?: { label: string; prize: string }[];
  spun?: number | null;
  clue?: string;
  figureLines?: { before: string; spinning: string };
  tickSound?: string;
  winSound?: string;
  reveal?: string;
  heading?: string;
  /** Parpusslet, vyvarianten ride: tända lampor per sak (den visuella ledtråden). */
  itemLamps?: Record<string, number>;
  /** Belöning: banner med öppettider. */
  schedule?: ScheduleConfig | null;
  /** Belöning: helskärmsvisning av figuren (showcase). */
  showcase?: { label: string; lines: string[] } | null;
  /** Belöning: alternativ att välja bland (offers). */
  offers?: OffersConfig | null;
  /** Belöning, vyvarianten premium: paketet och biljetterna (vouchern är den vanliga). */
  premium?: {
    from: string;
    figureMediaId: string | null;
    openMediaId: string | null;
    intro: string;
    openButton: string;
    tickets: number;
    ticketMediaId: string | null;
    voucherImageId?: string | null;
    ticketLabel: string;
    ticketDate: string;
    openSound: string;
    winSound: string;
    reveal?: string;
  heading?: string;
  } | null;
  /** Bandet (bins) och kastspelet (toss): saker. På bandet visas bin (lådan) och svar först för sorterade. */
  things?: { name: string; mediaId: string | null; bin?: number | null; reply?: string; sound?: string }[];
  bins?: { name: string; mediaId: string | null }[];
  belt?: number[];
  wrongLines?: string[];
  beltSound?: string;
  /** Bandet (bins): valfri sömlös bandtextur och rund rulle (bild-id). */
  beltMediaId?: string | null;
  rollerMediaId?: string | null;
  /** Melodin (melody): klangen och omgångarna (facit och svar först när de är lösta). */
  tone?: 'speldosa' | 'orgel' | 'pizzicato';
  tunes?: { notes: [number, number][]; tempo: number; options: string[]; correct: number | null; reply: string; hint: string }[];
  lights?: { x: number; y: number; c: string; s: number }[];
  finale?: boolean;
  /** Filmsteget med en tv (variant tv): spela-knappens plats på scenen. */
  playAt?: { x: number; y: number };
  /** Rebus: text som visas, tillsammans med bokstäverna och svarsfältet, först när alla bildledtrådar är lösta. */
  afterText?: string;
  /** Berättelse: visa spelarens elevhem (sorteringsresultatet) med vapen. */
  house?: boolean;
  /** Sorteringshatten: svaren finns sparade på servern. */
  saved?: boolean;
  /** Kartans vägval (vyvariant route): startplats, gångar (par av platsernas id) och vägen när den är hittad. */
  start?: string;
  links?: [string, string][];
  routed?: boolean;
  route?: string[] | null;
  /** Minnespussel: symbolerna, brickornas ordning (index i cards per position) och ljudet när en bricka vänds. */
  cards?: { id: string; label: string; image: string; icon: string; sound: string }[];
  deck?: number[];
  flipSound?: string;
}

/** Spelarens elevhem från sorteringen i en tidigare lucka. */
export interface AdventureHouse {
  id: string;
  title: string;
  color: string;
  crest: string;
}

/** När knappen Spela upp dialogen igen visas i luckans samtal (luckans inställning, se Conversation). */
export type ReplayButtonMode = 'after' | 'always' | 'never';

export interface AdventureView {
  title: string;
  theme: AdventureTheme;
  /** Saknas i äldre svar = after. */
  replayButton?: ReplayButtonMode;
  digits: (number | null)[];
  /** Symboler till symbollåset; null tills de hittats. Äldre svar saknar fältet. */
  symbols?: (AdventureSymbol | null)[];
  total: number;
  current: number;
  steps: AdventureStepView[];
  quiz?: QuizSummary | null;
  /** Elevhemmet (finns bara när äventyret använder det; null = inget sparat). */
  house?: AdventureHouse | null;
}

export type AdventureAction =
  | { type: 'next' | 'hint' | 'retry'; stepId: string }
  | { type: 'pick'; stepId: string; questionId: string; option: number }
  | { type: 'lifeline'; stepId: string; questionId: string; lifeline: Lifeline }
  | { type: 'part'; stepId: string; index: number; answer: string }
  | { type: 'arrange'; stepId: string; order: string[] }
  | { type: 'choose'; stepId: string; place: string }
  | { type: 'logic'; stepId: string; rows: string[][] }
  | { type: 'answer'; stepId: string; answer: string };

export interface Block {
  id?: string;
  type: BlockType;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  data: any;
}

export interface DoorContent {
  door: { id: string; label: string; openDate: string; isBonus: boolean; back: MediaRef | null };
  blocks: Block[];
  preview?: boolean;
}

export interface MediaItem {
  id: string;
  url: string;
  kind: 'image' | 'audio';
  category: string;
  title: string;
  originalName: string | null;
  mime: string;
  size: number;
  width: number | null;
  height: number | null;
  source: string | null;
  author: string | null;
  sourceUrl: string | null;
  license: string | null;
  attribution: string | null;
  builtIn: boolean;
  createdAt: string;
}

export type CalendarStatus = 'draft' | 'published' | 'unpublished' | 'archived';

export const STATUS_LABEL: Record<CalendarStatus, string> = {
  draft: 'Utkast',
  published: 'Publicerad',
  unpublished: 'Avpublicerad',
  archived: 'Arkiverad',
};

export interface AdminDoor {
  id: string;
  seq: number;
  label: string;
  openDate: string;
  isBonus: boolean;
  frontMediaId: string | null;
  backMediaId: string | null;
  style: DoorStyle;
  positions: { desktop: Rect | null; mobile: Rect | null };
  blocks: Block[];
}

export interface AdminCalendar {
  calendar: {
    id: string;
    name: string;
    description: string;
    year: number;
    startDate: string;
    endDate: string;
    timezone: string;
    status: CalendarStatus;
    bgDesktopMediaId: string | null;
    bgMobileMediaId: string | null;
    defaultFrontMediaId: string | null;
    defaultBackMediaId: string | null;
    theme: Theme;
    publishedAt: string | null;
    updatedAt: string;
  };
  doors: AdminDoor[];
  media: Record<string, MediaRef>;
  assignments: { userIds: string[]; groupIds: string[] };
  /** Användare med Testverktyg i kalendern (Autofyll, Slutför, Nollställ). Saknas i äldre svar = inga. */
  testUserIds?: string[];
}

export interface AdminUser {
  id: string;
  displayName: string;
  username: string | null;
  role: 'admin' | 'member';
  active: boolean;
  hasPassword: boolean;
  activeCodes: number;
  lastCodeUse: string | null;
  groupIds: string[];
  isSelf: boolean;
}

export interface AdminGroup {
  id: string;
  name: string;
  memberIds: string[];
}

/** Levande scen (story.stage, greeting.stage): friställda figurer med rörelser som startar på scenhändelser. */
export type StageMotion = 'none' | 'bob' | 'sway' | 'breathe' | 'hop' | 'dance' | 'wave' | 'run' | 'chuckle' | 'slip' | 'shake' | 'exit-left' | 'exit-right' | 'hide';
export type StageActor = {
  name: string;
  mediaId: string;
  x: number;
  y: number;
  w: number;
  z: number;
  flip: boolean;
  idle: StageMotion;
  frames: string[];
  show: string;
  enter: 'fade' | 'left' | 'right' | 'drop' | 'tumble' | 'rise';
  run: number;
  acts: { cue: string; motion: StageMotion; frames: string[] }[];
};
export type StageEffect = { kind: 'smoke' | 'glow' | 'paws' | 'static' | 'picture' | 'avalanche' | 'burst' | 'snow' | 'dark' | 'quake' | 'ghost' | 'warm' | 'portal' | 'grain' | 'countdown' | 'vortex' | 'hum'; from?: number; seconds?: number; x: number; y: number; w: number; h: number; mediaId: string | null; show: string; hide: string; z: number; skew: number; crt: boolean };
export type StageConfig = { tall?: boolean; actors: StageActor[]; lights: { x: number; y: number; c: string; s: number }[]; snow: boolean; lightsShow?: string; effects?: StageEffect[]; camera?: { cue: string; x: number; y: number; zoom: number; s: number }[] };
type Area = { x: number; y: number; w: number; h: number };
/** Effekt ovanpå julkortets bild (greeting.effects), yta i procent av bilden. */
export type GreetingEffect = Area & { kind: 'snow' | 'flame' | 'fire' | 'steam' | 'twinkle' };
