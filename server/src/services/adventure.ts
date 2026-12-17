import { z } from 'zod';
import { videoSource } from '../lib/youtube.js';
import { sameAnswer } from './answers.js';
import { emptyQuiz, lifelineConfigSchema, quizCommentsSchema, LIFELINES, PHONE_STYLES, lifelinesLeft, questionSchema, questionView, displayOrder, quizProgressSchema, secureRandom, useLifeline, type LifelineConfig, type Random } from './quiz.js';
import { stepSound } from '../routes/settings.js';

/**
 * Flerstegslucka ("äventyr"): en följd av steg av typen story (introduktion/mellansekvens), rebus och belöning.
 * Servern håller reda på hur långt varje mottagare kommit. Ett steg skickas aldrig till klienten
 * innan stegen före är klara, så facit och belöning kan inte läsas i förväg.
 */
export const SCENES = ['workshop', 'night', 'cave', 'celebration', 'castle', 'corridor', 'cellar', 'haga', 'studio', 'palace', 'moonlight', 'santashop', 'ballroom', 'salon', 'treasury', 'bedchamber', 'hogwarts', 'greathall', 'potions', 'library', 'corridor-hw', 'christmastree', 'sortinghall', 'hw-night', 'hw-stairs', 'requirement', 'greathall-lit'] as const;
export const MUSIC = ['none', 'magic', 'sneaky', 'triumph', 'circus', 'castle', 'accordion', 'tension', 'waltz', 'oratorio', 'wizard', 'bells', 'valley', 'weasel', 'midnight', 'dreams', 'journey', 'frost', 'hp-hedwig', 'hp-sorting', 'hp-potions', 'hp-wondrous', 'hp-christmas', 'shrek-fairytale', 'shrek-donkey', 'shrek-guests', 'shrek-starry', 'shrek-end', 'shrek-eating-alone', 'shrek-wrapping', 'holiday-weasel', 'sugarplum-dark', 'frankincense', 'merry-christmas', 'haga-jul', 'ha-memory', 'ha-scammed', 'ha-trap', 'ha-attack', 'ha-carol', 'ha-finale', 'hp-cloak', 'kr-bergakungen', 'kj-vakt', 'kj-soldat', 'kj-fluff', 'kr-deck', 'kr-stilla-natt', 'kr-jodler', 'lu-midnatt', 'lu-helga-natt', 'lu-tipp-tapp', 'hp-xmas', 'hp-expecto', 'lu-sankta-lucia', 'lu-sankta-lucia-mjuk', 'sv-jul-igen', 'sv-juldagsmorgon', 'wz-vinter', 'wz-dromsk', 'wz-sagovals', 'cc-marley', 'cc-coverley', 'cc-holly', 'verkstad-swing', 'verkstad-hot', 'verkstad-quiz', 'verkstad-piano'] as const;
/** Temat byter figurer, ljud och scener men inte reglerna. */
export const THEMES = ['standard', 'greveholm', 'albert', 'royal', 'hogwarts', 'tardis', 'liseberg', 'shrek', 'trolltider', 'bean', 'homealone', 'krampus', 'lucia', 'kattjul', 'burrow', 'dickens', 'cartoon', 'nightmare', 'grinch'] as const;
const DEFAULT_LIFELINES: LifelineConfig = { fifty: 2, phone: 1, albert: 2 };
/** Kodlåset på kistan har tre hjul. */
export const CHEST_DIGITS = 3;

const str = (max: number) => z.string().trim().max(max).default('');
const media = z.string().min(1).max(64).nullable().optional().transform((v) => v ?? null);
/** Figurerna i ett samtal (vyvarianten conversation och quizets phoneIntro). {namn} är spelarens avatar. */
/** En yta i procent av en bild (vänster, topp, bredd, höjd), t.ex. för effekter ovanpå bilden. */
const areaSchema = z.object({ x: z.number().min(0).max(100), y: z.number().min(0).max(100), w: z.number().min(1).max(100), h: z.number().min(1).max(100) });
/**
 * Levande scen (generell, story.stage och reward.greeting.stage): friställda bilder (figurer, föremål) ovanpå stegets
 * eller kortets bild, med en vilorörelse, valfria bildrutor (t.ex. två danssteg som växlar) och handlingar som startar
 * på samtalets scenhändelser ([scen: namn]). x = mitten och y = fötterna, i procent av bilden; w = bredd i procent.
 * lights = punkter som tindrar (granens ljus, fönster). Bara animationer ovanpå riktiga bilder.
 */
export const STAGE_MOTIONS = ['none', 'bob', 'sway', 'breathe', 'hop', 'dance', 'wave', 'run', 'chuckle', 'slip', 'shake', 'exit-left', 'exit-right', 'hide'] as const;
const cueName = z.string().trim().regex(/^[a-z0-9-]{0,40}$/).default('');
const mediaIds = z.array(z.string().min(1).max(64)).max(4).default([]);
const stageSchema = z.object({
  actors: z
    .array(
      z.object({
        name: z.string().trim().regex(/^[a-z0-9-]{1,30}$/),
        mediaId: z.string().min(1).max(64),
        x: z.number().min(-50).max(150).default(50),
        y: z.number().min(0).max(120).default(95),
        w: z.number().min(1).max(100).default(15),
        z: z.number().int().min(0).max(20).default(1),
        flip: z.boolean().default(false),
        idle: z.enum(STAGE_MOTIONS).default('none'),
        frames: mediaIds,
        /** Syns först vid scenhändelsen show ('' = från början) och kommer in på sättet enter. */
        show: cueName,
        enter: z.enum(['fade', 'left', 'right', 'drop', 'tumble', 'rise']).default('fade'),
        /** Sträckan för rörelsen run (procent av bildens bredd). */
        run: z.number().min(0).max(100).default(30),
        acts: z.array(z.object({ cue: cueName, motion: z.enum(STAGE_MOTIONS), frames: mediaIds })).max(8).default([]),
      }),
    )
    .max(12)
    .default([]),
  lights: z.array(z.object({ x: z.number().min(0).max(100), y: z.number().min(0).max(100), c: z.string().regex(/^#[0-9a-fA-F]{6}$/).default('#ffd98a'), s: z.number().min(0.3).max(4).default(1) })).max(80).default([]),
  snow: z.boolean().default(true),
  /** lights tänds först vid den här scenhändelsen, en efter en ('' = tända från början, som förut). */
  lightsShow: cueName,
  /**
   * Effekter ovanpå bilden (yta i procent): smoke = rök ur en skorsten, glow = varmt sken (fönster, lykta, brasa),
   * paws = tassavtryck som trampas fram från ytans ena hörn till det andra, static = tv-brus, picture = en bild
   * (mediaId) som tonas in, t.ex. i en tv-ruta (crt: rutan slås på som en gammal tv), avalanche = snö som rasar,
   * burst = ett glittrande utbrott, dark = ytan mörknar med ett varmt ljussken i mitten (ett tänt stearinljus), quake = hela scenen skakar 0,7 s, hum = scenen vibrerar svagt i stötar och ett magiskt surr slingar så länge effekten syns, snow = snöfall bara inom ytan (utanför ett fönster), ghost = kallt, blekt ljus som svävar, warm = ytan går från kall och mörk till varm på 4 s vid show, portal = en virvel av ljus vid show, grain = filmkorn och repor. Syns från show till hide ('' = från början, till slutet).
   */
  effects: z
    .array(
      z.object({
        kind: z.enum(['smoke', 'glow', 'paws', 'static', 'picture', 'avalanche', 'burst', 'snow', 'dark', 'quake', 'ghost', 'warm', 'portal', 'grain', 'countdown', 'vortex', 'hum']),
        x: z.number().min(-20).max(120),
        y: z.number().min(-20).max(120),
        w: z.number().min(1).max(140),
        h: z.number().min(1).max(140),
        mediaId: media,
        show: cueName,
        hide: cueName,
        /** countdown: starttid i sekunder; vortex: virvelns längd i sekunder. */
        from: z.number().min(1).max(5999).optional(),
        seconds: z.number().min(3).max(12).optional(),
        /** Lager: 0 = under ljus och figurer, högre = ovanför (figurerna ligger på 2 + z). */
        z: z.number().int().min(0).max(30).default(1),
        /** Lutning i grader (en tv som står snett). */
        skew: z.number().min(-30).max(30).default(0),
        crt: z.boolean().default(false),
      }),
    )
    .max(24)
    .default([]),
  /** Högre bildram (ca 42 dvh) i stället för 16:9, så att effekterna och kameran syns bättre. Standard = oförändrat. */
  tall: z.boolean().default(false),
  /** Kameran: vid scenhändelsen cue ('' = från början) åker bilden in mot (x, y) med förstoringen zoom på s sekunder. */
  camera: z
    .array(z.object({ cue: cueName, x: z.number().min(0).max(100), y: z.number().min(0).max(100), zoom: z.number().min(1).max(6).default(1), s: z.number().min(0).max(20).default(3) }))
    .max(12)
    .default([]),
});
export type StageConfig = z.infer<typeof stageSchema>;
export const stageMedia = (st: StageConfig | null | undefined) => [...(st?.actors ?? []).flatMap((a) => [a.mediaId, ...a.frames, ...a.acts.flatMap((x) => x.frames)]), ...(st?.effects ?? []).flatMap((e) => (e.mediaId ? [e.mediaId] : []))];
/**
 * Öppettider (valfritt, generellt): en banner som öppnar en popup med en rad per dag. Tiderna skrivs in efter kontroll
 * mot källan (url); checked är datumet då de kontrollerades. highlight = dagen som markeras (t.ex. det bokade besöket).
 */
const isoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);
const scheduleSchema = z
  .object({
    label: str(80),
    title: str(120),
    text: str(400),
    mediaId: media,
    days: z.array(z.object({ date: isoDate, status: z.enum(['open', 'closed', 'limited']), hours: str(40), note: str(120) })).min(1).max(62),
    highlight: isoDate.nullable().default(null),
    highlightLabel: str(60),
    url: z.string().trim().max(300).refine((v) => v === '' || /^https:\/\//.test(v), 'Länken ska börja med https://').default(''),
    urlLabel: str(80),
    checked: isoDate.nullable().default(null),
  })
  .nullable()
  .default(null);
export type ScheduleConfig = z.infer<typeof scheduleSchema>;
const castSchema = z.array(z.object({ name: z.string().trim().min(1).max(40), mediaId: media, side: z.enum(['left', 'right']).default('left'), appear: z.boolean().default(false), alias: z.string().trim().max(40).default(''), cue: z.string().trim().regex(/^[a-z0-9-]{0,40}$/).default('') })).max(5).default([]);
/** Valfri röst i minispelens texter (web: StepSpeech): cast = "Namn: replik" i text och found spelas som dialog, narratorVoice = berättartexten läses upp. */
const speech = { cast: castSchema, narratorVoice: z.boolean().default(false) };
const base = {
  id: z.string().regex(/^[A-Za-z0-9_-]{1,40}$/),
  title: str(200),
  text: str(4000),
  scene: z.enum(SCENES).default('workshop'),
  music: z.enum(MUSIC).default('magic'),
  /** Egen bakgrundsbild och egen musik ersätter de inbyggda. */
  mediaId: media,
  /** Egen bakgrund bakom bilden (valfri): sidans bakgrund; saknas den används mediaId både som bakgrund och bild. */
  backdropMediaId: media,
  /** Helskärmsövergång när man går vidare från steget (tomt = direkt byte). */
  exit: z.enum(['', 'gold', 'mist']).default(''),
  /** stations: egen scenbild när alla moment är klara (tomt = sista momentets klarbild). */
  endMediaId: media,
  audioId: media,
  /** Egen figur ovanför rutan i stället för scenens animation. */
  figureMediaId: media,
  /** Animation (namn i /julmotiv, t.ex. slade) i en bildram med scenens bild överst i steget. Tomt = ingen. */
  banner: z.string().trim().regex(/^[a-z0-9-]{0,40}$/).default(''),
  /** Utseende på rutan: vanlig ruta eller ett pergamentbrev (med kuvert som landar på första sidan). */
  look: z.enum(['box', 'letter', 'parchment']).default('box'),
  /** Vyvariant (visuell mall) för stegtypen, t.ex. royal för kistan. Tomt = temats standardvy. Se docs/MODULES.md. */
  variant: z.string().trim().regex(/^[a-z0-9-]{0,30}$/).default(''),
  /** Svarsljud vid rätt och fel svar: '' = globalt standardljud, 'off' = inget, annars ett ljud ur biblioteket. Se docs/MODULES.md. */
  okSound: stepSound,
  failSound: stepSound,
  /** Atmosfärsljud under scenen (AMBIENCES i web/src/calendar/sound.ts, t.ex. brasa-stuga). Tomt = inget. */
  ambience: z.string().trim().regex(/^[a-z0-9-]{0,40}$/).default(''),
  /** Musikens startposition i sekunder när stegets spår börjar (valfri, 0 = från början). Samma spår och start fortsätter utan omstart. */
  musicStart: z.number().min(0).max(600).default(0),
  /** Musikens nivå i steget i procent av spårets volym (valfri, 100 = oförändrad), t.ex. för att låta effekter höras tydligt. */
  musicVolume: z.number().int().min(0).max(200).default(100),
};

/** Ett svar ur en lista. Facit lämnar servern först när utmaningen är klar. */
const choiceList = z.array(z.string().trim().min(1).max(120)).min(2).max(5);
const id = z.string().regex(/^[A-Za-z0-9_-]{1,40}$/);

const lettersOf = (answer: string) => [...answer].filter((c) => /[\p{L}\p{N}]/u.test(c));

/** Siffra till kistans kod. Skickas först när utmaningen är löst. */
const digit = z.number().int().min(0).max(9).nullable().optional().transform((v) => v ?? null);
const hints = z.array(z.string().trim().min(1).max(300)).max(10).default([]);
const pct = z.number().min(0).max(100);
/** Typerna av handgrepp i stegtypen stations. */
export const STATION_TYPES = ['drag', 'stir', 'timing', 'sweep'] as const;
/**
 * Ett handgrepp (moment) i stegtypen stations: små fysiska moment på stegets bild. mediaId = bakgrund för momentet (tom =
 * stegets), doneMediaId = bilden efter momentet (tonas in), targetMediaId = gryta eller fat, toolMediaId = stöt, slev eller
 * saken som gungar (timing), items = sakerna som dras till målet (drag), coverMediaId = snön som borstas bort (sweep).
 * count = mosningar, varv respektive borstningar. zone = träffzonen i procent av gungningen (timing).
 * lines (repliker "Namn: text"): start när momentet börjar, done när det är klart, misses vid miss (timing).
 */
const stationSchema = z.object({
  type: z.enum(STATION_TYPES),
  title: str(80),
  prompt: str(300),
  mediaId: media,
  doneMediaId: media,
  targetMediaId: media,
  toolMediaId: media,
  coverMediaId: media,
  items: z.array(z.object({ name: z.string().trim().min(1).max(40), mediaId: media, line: str(300) })).max(6).default([]),
  count: z.number().int().min(1).max(20).default(6),
  zone: z.object({ from: z.number().min(0).max(99), to: z.number().min(1).max(100) }).default({ from: 40, to: 60 }),
  lines: z.object({ start: str(300), done: str(300), misses: z.array(z.string().trim().min(1).max(300)).max(8).default([]) }).default({ start: '', done: '', misses: [] }),
  sounds: z.object({ drop: stepSound, work: stepSound, done: stepSound, miss: stepSound }).default({ drop: '', work: '', done: '', miss: '' }),
});
/** Svaret som klarar ett moment (timing skickar i stället positionen och servern prövar zonen). */
export const STATION_OK = 'ok';
/** En sak att hitta i find (items och decoys). */
const findItem = z.object({
  name: z.string().trim().min(1).max(40),
  mediaId: media,
  x: z.number().min(0).max(100),
  y: z.number().min(0).max(100),
  w: z.number().min(2).max(40).default(10),
  hint: str(240),
  reply: str(900),
  sound: stepSound,
});
const options4 = z.array(z.string().trim().min(1).max(120)).min(2).max(4);

/** En symbol (ikonnamn eller emoji) som en utmaning ger till kistans symbollås. Skickas först när utmaningen är löst. */
const symbolKey = z.string().trim().min(1).max(40);
const symbol = z
  .object({ icon: symbolKey, name: str(80) })
  .nullable()
  .optional()
  .transform((v) => v ?? null);
/** Bildrebusens rad: bilder, tecken och små anvisningar som "−S". Bara utseende; facit ligger i answers. */
const glyphs = z
  .array(z.object({ pic: str(60), text: str(20), mark: str(30), alt: str(60) }).refine((g) => g.pic || g.text, 'en rebusdel saknar bild och text'))
  .max(12)
  .default([]);
/** Symbollås: ett hjul per etikett, samma symboler på varje hjul. Facit lämnar aldrig servern. */
const lockSchema = z
  .object({
    labels: z.array(z.string().trim().min(1).max(40)).min(1).max(6),
    options: z.array(symbolKey).min(2).max(12).refine((o) => new Set(o).size === o.length, 'Två symboler i låset är lika'),
    answer: z.array(symbolKey).min(1).max(6),
  })
  .refine((l) => l.answer.length === l.labels.length, 'Låset behöver ett svar per hjul')
  .refine((l) => l.answer.every((a) => l.options.includes(a)), 'Ett svar i låset finns inte bland symbolerna')
  .nullable()
  .optional()
  .transform((v) => v ?? null);

/** Logikrutnät: första kategorin är raderna, solution säger vad varje rad hör ihop med i de andra kategorierna. */
const categorySchema = z.object({
  name: z.string().trim().min(1).max(40),
  items: z
    .array(z.string().trim().min(1).max(40))
    .min(2)
    .max(6)
    .refine((i) => new Set(i).size === i.length, 'Två saker i samma kategori heter likadant'),
});

const partSchema = z
  .object({ picture: z.string().trim().min(1, 'bildledtråden saknar bild').max(200), caption: str(300), answer: z.string().trim().min(1, 'bildledtråden saknar svar').max(100), pick: z.number().int().min(1).max(100).default(1) })
  .refine((p) => p.pick <= lettersOf(p.answer).length, 'Bokstavens nummer är större än ordets längd');

const stepSchema = z.discriminatedUnion('kind', [
  z.object({
    ...base,
    kind: z.literal('story'),
    speaker: str(80),
    button: str(60),
    /** Ljud ur ljudbiblioteket när steget visas ('' = vyvariantens standard, 'off' = inget) och när knappen trycks ('' = inget). */
    enterSound: stepSound,
    leaveSound: stepSound,
    /** Valfri nej-knapp bredvid huvudknappen: visar declineText i dialogrutan och grånar sedan. */
    declineButton: str(60),
    declineText: str(2000),
    /** Ingång: portal = kameran åker in genom figuren (t.ex. TARDIS-dörren) till stegets bakgrundsbild, sedan kommer texten. */
    entrance: z.enum(['', 'portal', 'gate']).default(''),
    /**
     * Staden vaknar (generellt): bakgrunden börjar kall och mörk; samtalstaggen [scen: ljus] sprider varmt ljus från
     * punkten x, y (procent av bilden) och tänder fönster ett efter ett, [scen: figurer] låter figurerna (friställda
     * bilder, t.ex. katter) resa sig ur snön längst ned.
     */
    awaken: z
      .object({ x: z.number().min(0).max(100).default(50), y: z.number().min(0).max(100).default(40), figures: z.array(z.string().min(1).max(64)).max(4).default([]) })
      .nullable()
      .default(null),
    /**
     * Frost som spricker (generellt): ett frostlager över punkten x, y (procent av bilden, storlek size procent av
     * bredden). Samtalstaggen [scen: spricka] får bilden att skaka svagt och frosten att spricka upp successivt med
     * varmt ljus i sprickorna.
     */
    frost: z
      .object({ x: z.number().min(0).max(100).default(50), y: z.number().min(0).max(100).default(50), size: z.number().min(10).max(100).default(35) })
      .nullable()
      .default(null),
    /** Levande scen överst i steget (stageSchema), med stegets bild som bakgrund. null = ingen (som förut). */
    stage: stageSchema.nullable().default(null),
    /**
     * Tidsstyrd filmscen överst i steget i stället för bildramen (generell, stage/FilmClip.tsx): en tyst film (mediaId, seconds = längd) som
     * spelas en gång när samtalet i steget är klart. cues ger en ljudeffekt (sound, ur EFFECTS) och/eller en replik ("Namn: text") per tid i
     * sekunder; after = repliker på sista bildrutan. stills = stillbilder per tid, för reducerad rörelse eller en film som inte kan spelas.
     * Knappen kommer när allt spelats. null = ingen film (som förut).
     */
    film: z
      .object({
        mediaId: id,
        seconds: z.number().min(1).max(120).default(12),
        stills: z.array(z.object({ t: z.number().min(0).max(120), mediaId: id })).max(6).default([]),
        cues: z.array(z.object({ t: z.number().min(0).max(120), sound: z.string().trim().regex(/^[a-z0-9-]{0,40}$/).default(''), line: z.string().trim().max(300).default(''), volume: z.number().min(0).max(1).optional() })).max(30).default([]),
        after: z.array(z.string().trim().min(1).max(300)).max(6).default([]),
      })
      .nullable()
      .default(null),
    /**
     * Ljusslinga runt rutan (generell): släckt tills samtalstaggen [scen: slinga] (eller direkt om taggen saknas), då
     * tänds första lampan med ett klick och en ljusvåg går medurs runt rutan på seconds sekunder. Ljuden (ur EFFECTS,
     * tomt = standard) och lamporna följer samma tidslinje. lamps = antal lampor (0 = efter rutans storlek).
     */
    garland: z
      .object({
        seconds: z.number().min(2).max(12).default(4),
        lamps: z.number().int().min(0).max(120).default(0),
        click: z.string().trim().max(40).default(''),
        rise: z.string().trim().max(40).default(''),
        finish: z.string().trim().max(40).default(''),
      })
      .nullable()
      .default(null),
    /** Figurerna i vyvarianten conversation. Namnet {namn} är spelarens avatar och visas med spelarens namn. */
    cast: castSchema,
    /** Vyvarianten conversation: berättarrader (utan talare) läses också upp med inspelad röst om en finns. Standard: tysta. */
    narratorVoice: z.boolean().default(false),
    /** Text på knappen Spela upp dialogen igen (tomt = standard). T.ex. 'Lyssna på brevet igen'. */
    replayLabel: z.string().trim().max(60).default(''),
    /** Dialog (samma syntax som berättelsetext) som startar av sig själv när en utmaning (t.ex. toss) är klar (afterDialog); afterCast = figurerna. Tomt = ingen. */
    afterDialog: z.string().max(4000).default(''),
    afterCast: castSchema,
    /**
     * Adressen på kuvertet i Uggleposten. Mottagarens förnamn ersätter {namn}. titles ger en titel per förnamn
     * (t.ex. Frida → Miss); utan titel skrivs bara namnet.
     */
    envelope: z
      .object({ titles: z.record(z.string().max(40), z.string().trim().max(20)).default({}), lines: z.array(z.string().trim().max(80)).max(6).default([]), /** Skolvapnet på brevet och kuvertet (bild). Tomt = /api/protected/hogwarts/vapen-film.png (filmens vapen). */ crest: z.string().trim().max(300).default('') })
      .nullable()
      .optional()
      .transform((v) => v ?? null),
    /**
     * Visa spelarens elevhem (sorteringsresultatet från en tidigare lucka i kalendern) med vapen överst i steget.
     * Utan sparat resultat visas skolans vapen. Se houseOf och {elevhem} i texten.
     */
    house: z.boolean().default(false),
  }),
  z.object({
    ...base,
    kind: z.literal('rebus'),
    narratorVoice: z.boolean().default(false),
    parts: z.array(partSchema).max(20).default([]),
    /** Valfri text som visas först när alla bildledtrådar är lösta, tillsammans med bokstäverna och svarsfältet. Tomt = allt syns från början. */
    afterText: str(1000),
    glyphs,
    answers: z.array(z.string().trim().min(1).max(100)).min(1, 'rebusen behöver minst en godkänd lösning').max(10),
    hints,
    digit,
    symbol,
  }),
  z.object({
    ...base,
    kind: z.literal('puzzle'),
    /** Rätt placering. Mottagaren får platserna i ordning och sakerna blandade. */
    pairs: z
      /** mediaId (valfri): en bild på saken ur biblioteket, visas på saken och på platsen. Saknas = bara namnet. */
      .array(z.object({ slot: z.string().trim().min(1).max(80), item: z.string().trim().min(1).max(80), mediaId: media, /** Tända lampor på saken i vyvarianten ride (den visuella ledtråden). 0 = inga. */ lamps: z.number().int().min(0).max(9).default(0) }))
      .min(2, 'pusslet behöver minst två platser')
      .max(8)
      .refine((p) => new Set(p.map((x) => x.item)).size === p.length, 'Två saker i pusslet heter likadant'),
    clues: z.array(z.string().trim().min(1).max(300)).max(12).default([]),
    /** Layout: '' = ledtrådar och pussel under varandra (standard), split = ledtrådarna till vänster och pusslet till höger på desktop. */
    layout: z.enum(['', 'split']).default(''),
    /** Valfri figur som kommenterar försöken (första i listan). okLine = när pusslet löses, failLines = en per fel försök i tur och ordning. [undertext: …] stöds. */
    cast: castSchema,
    /** okLine kan vara en hel sekvens (stycken med "Namn: replik", [undertext], [ljud], [vänta]); Fortsätt visas när den spelats klart. */
    okLine: str(1500),
    /** Berättarrader (utan talare) i okLine läses upp med inspelad röst, som i berättelsestegen. */
    narratorVoice: z.boolean().default(false),
    failLines: z.array(z.string().trim().min(1).max(300)).max(6).default([]),
    hints,
    digit,
    symbol,
  }),
  z.object({
    ...base,
    kind: z.literal('logic'),
    /** Stegets text läses upp med inspelad röst (StepSpeech). Standard: tyst. */
    narratorVoice: z.boolean().default(false),
    categories: z.array(categorySchema).min(2).max(4),
    /** En rad per sak i första kategorin: det den hör ihop med i kategori 2, 3 … */
    solution: z.array(z.array(z.string().trim().min(1).max(40))),
    clues: z.array(z.string().trim().min(1).max(300)).min(1, 'logikpusslet behöver ledtrådar').max(12),
    hints,
    digit,
    symbol,
  }),
  z.object({ ...base, kind: z.literal('chest'), button: str(60), hints, lock: lockSchema }),
  z.object({
    ...base,
    kind: z.literal('video'),
    ...speech,
    button: str(60),
    /** Höjdanpassning (useFitHeight i Video.tsx): startytan får höjden som blir över. Saknas = av (äldre steg oförändrade). */
    fit: z.boolean().default(false),
    /** Filmen och knappen visas först när stegets dialog är klar (false = som förut). */
    afterTalk: z.boolean().default(false),
    /**
     * Vyvarianten tv: en levande scen med en tv i stället för den vanliga startytan. Teven slås på när steget visas
     * (scenhändelserna teve och sedan bild) och spela-knappen ligger i rutan. null = vanlig startyta (som förut).
     */
    stage: stageSchema.nullable().default(null),
    /** Var spela-knappen ligger på scenen (procent av bilden). */
    playAt: z.object({ x: z.number().min(0).max(100), y: z.number().min(0).max(100) }).default({ x: 50, y: 50 }),
    /** Valfritt utsnitt (sekunder): klippet börjar vid clipStart och slutar vid clipEnd (bara YouTube). Saknas = hela filmen. */
    clipStart: z.number().int().min(0).max(36000).nullable().optional().transform((v) => v ?? null),
    clipEnd: z.number().int().min(1).max(36000).nullable().optional().transform((v) => v ?? null),
    /** Valfri uttoning (sekunder) av filmens ljud före clipEnd (bara YouTube). Saknas = ingen uttoning (som förut). */
    clipFade: z.number().min(0).max(30).nullable().optional().transform((v) => v ?? null),
    /** Valfri extralänk mellan filmrutan och knappen vidare (t.ex. ett längre klipp): rubrikrad, länktext och film som spelas i samma biograf. Tom länk = ingen. */
    bonus: z
      .object({ kicker: str(120), text: str(200), url: z.string().trim().max(500).refine((v) => v === '' || (videoSource(v) !== null && videoSource(v)?.provider !== 'svtplay'), 'Extraklippet ska vara en länk till YouTube eller Dailymotion') })
      .nullable()
      .optional()
      .transform((v) => v ?? null),
    url: z.string().trim().max(500).refine((v) => videoSource(v) !== null, 'Ogiltig länk till YouTube, Dailymotion eller SVT Play'),
    /** Valfri observationsfråga om klippet. Rätt svar krävs för att gå vidare. */
    question: str(300),
    options: z.array(z.string().trim().min(1).max(120)).max(4).default([]),
    correct: z.number().int().min(0).max(3).nullable().optional().transform((v) => v ?? null),
  }),
  z.object({
    ...base,
    kind: z.literal('quiz'),
    ...speech,
    /** Visa svarsalternativen i slumpad (men stabil) ordning. Facit och 50/50 påverkas inte. */
    shuffle: z.boolean().default(false),
    /** De dansande granarna på var sida om quizrutan. Ett eget dekorval, oberoende av temat. */
    firs: z.boolean().default(true),
    questions: z.array(questionSchema).min(1, 'quizrundan behöver minst en fråga').max(15),
  }),
  z.object({
    ...base,
    kind: z.literal('score'),
    /** Minsta antal rätt i alla rundor för att gå vidare. */
    pass: z.number().int().min(1).max(100).default(6),
    passText: str(2000),
    failText: str(2000),
    button: str(60),
    retryButton: str(60),
    /**
     * Resultatintervall (valfritt): antal rätt min–max ger en egen reaktion (med röst) och vilka knappar som visas,
     * retry = Försök igen, next = gå vidare. Med intervall ersätter de pass, passText och failText. Figurens avatar
     * tas från stegets cast (första figuren).
     */
    bands: z
      .array(z.object({ min: z.number().int().min(0).max(100), max: z.number().int().min(0).max(100), text: str(2000), retry: z.boolean().default(true), next: z.boolean().default(false) }))
      .max(10)
      .default([]),
    /** Visa vilka frågor som blev rätt och fel; rätt svar på de felbesvarade visas när man klickar på Visa rätt svar. */
    review: z.boolean().default(false),
    /** Figuren vars avatar visas bredvid reaktionen (första figuren). */
    cast: castSchema,
  }),
  /** Sorteringshatten: några frågor utan rätt svar. Svaren räknas ihop till ett resultat (t.ex. ett elevhem). */
  z.object({
    ...base,
    kind: z.literal('sorting'),
    button: str(60),
    /** Slumpa svarsalternativens ordning, så att samma resultat inte alltid ligger på samma plats. */
    shuffle: z.boolean().default(true),
    /** Bild på hatten (sökväg eller URL). Tom = Sorteringshatten i /hogwarts/sorteringshatten.jpg. */
    hatImage: str(300),
    prompts: z
      .array(z.object({ text: z.string().trim().min(1).max(200), options: z.array(z.object({ text: z.string().trim().min(1).max(120), result: id })).min(2).max(4) }))
      .min(1)
      .max(5),
    results: z.array(z.object({ id, title: z.string().trim().min(1).max(80), text: str(400), color: z.string().regex(/^#[0-9a-fA-F]{6}$/).default('#7a1420'), icon: str(8), /** Vapen eller bild, t.ex. /hogwarts/vapen-gryffindor.svg. Visas i stället för ikonen. */ crest: str(300) })).min(2).max(6),
  }),
  /** Trolldryck: ingredienser i rätt ordning ner i kitteln. Varje försök får veta hur många som låg rätt. */
  z.object({
    ...base,
    kind: z.literal('potion'),
    recipe: str(1200),
    ingredients: z.array(z.object({ id, name: z.string().trim().min(1).max(60), icon: str(8), color: z.string().regex(/^#[0-9a-fA-F]{6}$/).default('#7fd07a') })).min(3).max(8),
    answer: z.array(id).min(2).max(6),
    hints,
    digit,
    symbol,
  }),
  /** Trollformler: en situation i taget, välj rätt formel. */
  z.object({
    ...base,
    kind: z.literal('spells'),
    rounds: z
      .array(
        z.object({
          situation: z.string().trim().min(1).max(300),
          icon: str(8),
          options: choiceList,
          correct: z.number().int().min(0).max(4),
          /** Effekten när formeln lyckas. */
          effect: z.enum(['light', 'levitate', 'unlock', 'summon', 'disarm', 'sparkle']).default('sparkle'),
        }),
      )
      .min(1)
      .max(8),
    hints,
    digit,
    symbol,
  }),
  /** Magisk karta: lås upp kartan med rätt ord, läs ledtrådarna och peka ut gömstället. */
  z.object({
    ...base,
    kind: z.literal('map'),
    ...speech,
    /** Lösenordet som väcker kartan (valfritt). */
    unlock: z.object({ prompt: z.string().trim().min(1).max(200), options: choiceList, correct: z.number().int().min(0).max(4) }).nullable().optional().transform((v) => v ?? null),
    places: z
      .array(z.object({ id, name: z.string().trim().min(1).max(60), x: z.number().min(0).max(100), y: z.number().min(0).max(140), who: str(40), outside: z.boolean().default(false) }))
      .min(2)
      .max(16),
    /** Fotspår: punkter i kartans koordinater (x 0–100, y 0–140). */
    trails: z.array(z.object({ who: str(40), points: z.array(z.tuple([z.number().min(0).max(100), z.number().min(0).max(140)])).min(2).max(40) })).max(6).default([]),
    clues: z.array(z.string().trim().min(1).max(300)).max(8).default([]),
    answer: id,
    found: str(400),
    /**
     * Vägval (vyvariant route, generellt): spelaren går från start längs gångarna (links, par av platsernas id) och
     * ska följa exakt route (platsernas id i ordning, första = start, sista = answer). Tom route = vanlig karta.
     */
    start: z.string().regex(/^[A-Za-z0-9_-]{0,40}$/).default(''),
    links: z.array(z.tuple([id, id])).max(40).default([]),
    route: z.array(id).max(8).default([]),
    hints,
    digit,
    symbol,
  }),
  /**
   * Tonsekvens (generell): figuren spelar en tonföljd på lysande reglage och spelaren upprepar den, en omgång per
   * följd. Följderna är inte hemliga (de spelas upp), men steget är klart först när servern fått alla rätt.
   */
  z.object({
    ...base,
    kind: z.literal('sequence'),
    ...speech,
    /** En följd per omgång med reglagens nummer (0 = första), t.ex. [[0, 2, 1, 3], [4, 1, 0, 2, 3, 1]]. */
    sequences: z.array(z.array(z.number().int().min(0).max(5)).min(2).max(12)).min(1).max(5),
    /** Antal reglage, 3–6. */
    tones: z.number().int().min(3).max(6).default(5),
    /** Figurens repliker (speaker): före första omgången, efter varje klarad omgång utom sista, vid fel och när allt är klart. */
    lines: z
      .object({ intro: str(300), rounds: z.array(z.string().trim().max(200)).max(4).default([]), wrong: str(200), done: str(300), /** Fel i tur och ordning (vyvarianten dance); tomt = wrong. */ wrongs: z.array(z.string().trim().max(200)).max(8).default([]) })
      .default({ intro: '', rounds: [], wrong: '', done: '', wrongs: [] }),
    /** Musik som börjar när allt är löst (t.ex. sången som återskapats). */
    doneAudioId: media,
    button: str(60),
    /** Figurens namn i replikrutan ('' = inget namn, som i lucka 6). */
    speaker: str(80),
    /** Klang: sonic = mjuk synton (standard, TARDIS), klocka = klockspel med anslag och efterklang. */
    toneStyle: z.enum(['sonic', 'klocka', 'ljud']).default('sonic'),
    /** Reglagen när toneStyle är ljud (3–6): etikett, bild som studsar vid anslag och effekt ur EFFECTS. Annars tom. */
    pads: z.array(z.object({ label: str(30), mediaId: media, sound: stepSound, /** Dansgolvet (variant dance): rörelsen i scenen. Tomt = efter ordningen vänster, höger, klappa, snurra, hoppa, buga. */ move: z.enum(['', 'left', 'right', 'clap', 'spin', 'hop', 'bow']).default('') })).max(6).default([]),
    /** Takt i uppspelningen i ms per steg (vyvarianten dance), så att stegen följer musikens takt. 0 = standardtakten för ljudreglage. */
    beatMs: z.number().int().min(0).max(3000).default(0),
    /** Dansgolvet (variant dance): danspartnern bredvid figuren (figureMediaId) och en åskådare i kanten. Tomt = ingen. */
    partnerMediaId: media,
    guestMediaId: media,
    /** Dialog som spelas när allt är klart (som story); knappen vidare kommer när den är färdig. afterCast = figurerna. Tomt = ingen. */
    afterDialog: z.string().max(4000).default(''),
    afterCast: castSchema,
    /** Meddelande vid fel ton ('' = standard "Frekvensen slog fel – försök igen!"). */
    wrongText: str(120),
    /** Effekter vid fel ton och efter en klarad omgång ('' = standard trott-pip/tardis-spakar, 'off' = inget). */
    wrongSound: str(60),
    roundSound: str(60),
  }),
  /**
   * Minnespussel (generellt): brickor med symboler (bild eller ikon) i par, utlagda i en fast blandad ordning
   * (memoryDeck). Spelaren vänder två i taget; varje symbol kan ha ett eget ljud. Klart när servern fått alla par.
   */
  z.object({
    ...base,
    kind: z.literal('memory'),
    cards: z
      .array(z.object({ id, label: z.string().trim().min(1).max(60), image: str(300), icon: str(40), sound: stepSound }))
      .min(2)
      .max(10)
      .refine((c) => new Set(c.map((x) => x.id)).size === c.length, 'Två brickor i minnespusslet har samma id'),
    /** Ljud när en bricka vänds ('' = inget). */
    flipSound: stepSound,
    /** Text när alla par är hittade. */
    found: str(600),
    button: str(60),
  }),
  /** Ett inslaget paket. Det som kommer efter skickas först när paketet öppnats. */
  z.object({ ...base, kind: z.literal('gift'), button: str(60) }),
  /**
   * Val (generellt): mottagaren väljer ett alternativ (t.ex. ett datum), utan rätt eller fel. Valet sparas i
   * framstegen, svaret (reply) visas och kan ändras efteråt. {val} i belöningens text och värde blir det valda.
   */
  z.object({
    ...base,
    kind: z.literal('choice'),
    question: str(300),
    // text: beskrivning under alternativet (t.ex. på biljetten); value: det {val} blir i belöningen (tomt = label).
    alternatives: z.array(z.object({ label: z.string().trim().min(1).max(120), reply: str(600), text: str(240), value: str(120) })).min(2).max(4),
    button: str(60),
    /** Uppläsning: texten läses stycke för stycke med inspelad röst och frågan och alternativen visas först efteråt. */
    narratorVoice: z.boolean().default(false),
    /** Text på knappen som läser upp texten igen (tomt = standard). */
    replayLabel: z.string().trim().max(60).default(''),
    /** Levande scen (som i berättelsestegen): stegets bild visas då som banderoll över kortet, med scenens effekter. null = som förut. */
    stage: stageSchema.nullable().default(null),
  }),
  /**
   * Vem är det? (generellt): en hemlig figur per omgång. Ledtrådarna visas en i taget och spelaren pekar ut någon av
   * figurerna (people). Fel svar ger figurens egen kommentar (wrong) och går att göra om; rätt svar avslöjar figuren
   * med omgångens text, ljud och rörelse. Facit och avslöjandet skickas först när omgången är löst.
   */
  z.object({
    ...base,
    kind: z.literal('guess'),
    /** Text, avslöjandena (cases[].reply) och found läses upp med inspelad röst. Standard: tysta. */
    narratorVoice: z.boolean().default(false),
    people: z.array(z.object({ name: z.string().trim().min(1).max(40), mediaId: media, wrong: str(300) })).min(2).max(6),
    cases: z
      .array(
        z.object({
          clues: z.array(z.string().trim().min(1).max(240)).min(1).max(4),
          correct: z.number().int().min(0).max(5),
          reply: str(400),
          /** Bilden i avslöjandet (tom = figurens porträtt). */
          mediaId: media,
          sound: stepSound,
          motion: z.enum(['hop', 'sway', 'shake', 'glow']).default('hop'),
        }),
      )
      .min(1)
      .max(10),
    found: str(400),
    button: str(60),
  }),
  /**
   * Hitta prydnaderna (generellt): bakgrundsbilden (mediaId) är mörk utom ett ljussken som följer fingret. Prydnaderna
   * (items, x/y = mitten och w = bredd i procent av bilden) hittas med klick och skickas som part (index). Är finale
   * satt går den sista prydnaden att hitta först när alla andra är hittade. lights tänds efter hand. Facit (reply, sound)
   * skickas först för hittade prydnader.
   */
  z.object({
    ...base,
    kind: z.literal('find'),
    items: z.array(findItem).min(2).max(10),
    /** Läget: tomt = ljussken i mörkret (lucka 14), drift = ljus bild där sakerna svävar i mjuka banor och fångas med klick. */
    mode: z.enum(['', 'drift']).default(''),
    /** Avledare (samma form som items): går att klicka på och svarar med reply, men räknas inte. */
    decoys: z.array(findItem).max(8).default([]),
    /** Liten bild som följer ljusskenet (t.ex. en lykta). */
    glowMediaId: media,
    /** Text före start (valfri): visas med en startknapp innan letandet börjar. */
    intro: str(600),
    /** Granens ljus m.m. som tänds efter hand (som stage.lights): x/y i procent av bilden, c färg, s storlek. */
    lights: z.array(z.object({ x: z.number().min(0).max(100), y: z.number().min(0).max(100), c: z.string().regex(/^#[0-9a-fA-F]{6}$/).default('#ffd98a'), s: z.number().min(0.3).max(4).default(1) })).max(40).default([]),
    finale: z.boolean().default(false),
    /** Figurer (valfritt): med cast visas svaret på en hittad sak som dialog (Conversation) i stället för en rad. Tomt = som förut. */
    cast: castSchema,
    /** Berättarrader (utan talare) i svaren, samt intro, ledtråd och found, läses upp med inspelad röst (nyckel = texten). Standard: tysta. */
    narratorVoice: z.boolean().default(false),
    found: str(400),
    button: str(60),
  }),
  /**
   * Utforska (generellt): stegets bild med 2–10 platser (x/y = mitten i procent). Ett klick öppnar platsens samtal (text, samma
   * format som conversation, med cast), spelar dess ljud och lägger ledtråden i listan. labels = namnen syns, annars "?" tills
   * platsen besökts. När alla required är besökta kommer slutfrågan final (om den finns); utan fråga är steget klart då.
   * Besökta platser sparas som delar (index), slutfrågan som del 10. Facit och platsernas innehåll skickas först när de besökts.
   */
  z.object({
    ...base,
    kind: z.literal('explore'),
    cast: castSchema,
    places: z.array(z.object({ id, name: z.string().trim().min(1).max(40), mediaId: media, x: pct, y: pct, text: str(2000), sound: stepSound, clue: str(240), required: z.boolean().default(true) })).min(2).max(10),
    labels: z.boolean().default(false),
    final: z.object({ question: z.string().trim().min(1).max(300), options: choiceList, correct: z.number().int().min(0).max(4), wrong: str(300), right: str(300) }).nullable().default(null),
    /** Berättarrader i platsernas samtal och stegets text, svaren på slutfrågan och found läses upp med inspelad röst. Standard: tysta. */
    narratorVoice: z.boolean().default(false),
    found: str(400),
    button: str(60),
  }),
  /**
   * Kastspel (generellt): en pendlande kraftmätare; klick eller mellanslag kastar. Kraften (0–100) skickas som part (index =
   * nästa lyckade kast, svar = kraften). zone = fullträff, under from för kort (ny chans, ingenting förloras), över to för långt
   * (räknas). Klart efter goal lyckade kast (0 = alla throws). items växlar bild mellan kasten (tom = itemMediaId).
   */
  z.object({
    ...base,
    kind: z.literal('toss'),
    ...speech,
    itemMediaId: media,
    items: z.array(z.object({ name: z.string().trim().min(1).max(40), mediaId: media })).max(6).default([]),
    throws: z.number().int().min(3).max(8).default(5),
    goal: z.number().int().min(0).max(8).default(0),
    zone: z.object({ from: z.number().min(1).max(99), to: z.number().min(2).max(100) }).default({ from: 55, to: 75 }),
    lines: z
      .object({ short: z.array(z.string().trim().min(1).max(200)).max(8).default([]), hit: z.array(z.string().trim().min(1).max(200)).max(8).default([]), long: z.array(z.string().trim().min(1).max(200)).max(8).default([]) })
      .default({ short: [], hit: [], long: [] }),
    sounds: z.object({ throw: stepSound, hit: stepSound, miss: stepSound }).default({ throw: '', hit: '', miss: '' }),
    /** Längdenhet och längd vid full kraft (visas som resultat). */
    unit: z.string().trim().max(20).default('meter'),
    range: z.number().min(1).max(1000).default(50),
    /** Mätarens fart 1–3. */
    speed: z.number().int().min(1).max(3).default(2),
    found: str(400),
    button: str(60),
  }),
  /**
   * Sortera på band (generellt): saker kommer en i taget på ett band (fast blandad ordning) och läggs i rätt låda (bins, 2–4).
   * Klick (eller drag) på en låda skickas som part (index = sakens index, svar = lådans index). Fel: saken studsar tillbaka,
   * ny chans (wrongLines). Facit (bin), reply och sound skickas först för sorterade saker. Klart när alla är sorterade.
   */
  z.object({
    ...base,
    kind: z.literal('bins'),
    ...speech,
    bins: z.array(z.object({ name: z.string().trim().min(1).max(40), mediaId: media })).min(2).max(4),
    items: z.array(z.object({ name: z.string().trim().min(1).max(40), mediaId: media, bin: z.number().int().min(0).max(3), reply: str(300), sound: stepSound })).min(4).max(12),
    wrongLines: z.array(z.string().trim().min(1).max(200)).max(8).default([]),
    beltSound: stepSound,
    /** Valfria bilder: sömlös bandtextur (tilebar i sidled) och rund rulle sedd från sidan. null = standardutseende. */
    beltMediaId: media.default(null),
    rollerMediaId: media.default(null),
    found: str(400),
    button: str(60),
  }),
  /**
   * Känn igen melodin (generellt): omgångar där melodin (notes: [midi, slag][]) spelas i webbläsaren i klangen tone. Spelaren
   * väljer rätt titel (part: index = omgång, svar = alternativ). Fel: ny chans (wrongLines, hint). Facit och reply skickas först
   * när omgången är löst.
   */
  z.object({
    ...base,
    kind: z.literal('melody'),
    ...speech,
    tone: z.enum(['speldosa', 'orgel', 'pizzicato']).default('speldosa'),
    rounds: z
      .array(
        z.object({
          notes: z.array(z.tuple([z.number().int().min(24).max(108), z.number().min(0.25).max(8)])).min(2).max(32),
          tempo: z.number().int().min(40).max(220).default(100),
          options: options4,
          correct: z.number().int().min(0).max(3),
          reply: str(300),
          hint: str(240),
        }),
      )
      .min(1)
      .max(6),
    wrongLines: z.array(z.string().trim().min(1).max(200)).max(8).default([]),
    found: str(400),
    button: str(60),
  }),
  /**
   * Handgrepp (generellt): en följd av 1–5 små fysiska moment (stations) på stegets bild: drag (dra sakerna till målet och
   * använd verktyget), stir (rör om), timing (tryck när visaren är i zonen) och sweep (borsta bort snön). Stegets text är ett
   * inledande samtal (cast, conversation-format). Varje moment är en del (part): index = momentet, svar = 'ok' (timing skickar
   * positionen 0–100 och servern prövar zonen). Momenten klaras i ordning; klart när alla är klara. Ingen nedräkning, inga straff.
   * afterDialog (med afterCast) spelas när allt är klart, och knappen vidare kommer när den är färdig.
   */
  z.object({
    ...base,
    kind: z.literal('stations'),
    ...speech,
    stations: z.array(stationSchema).min(1).max(5),
    afterDialog: z.string().max(4000).default(''),
    afterCast: castSchema,
    found: str(400),
    button: str(60),
  }),
  /**
   * Årsåterblick: bilder och videoklipp visas efter varandra med övertoning och långsam inzoomning. Inget facit; Fortsätt
   * går vidare. seconds 0 = stegets standardtid, focusX/focusY = fokuspunkt i procent (styr beskärning och zoom),
   * tom mediaId = tydlig platshållare. group ger ett rubrikkort när gruppen byts.
   */
  z.object({
    ...base,
    kind: z.literal('recap'),
    slides: z
      .array(
        z.object({
          /** image = bild eller video (standard), title = titelkort utan bild, countdown = dagar kvar till target. */
          type: z.enum(['image', 'title', 'countdown']).default('image'),
          /** countdown: datum ÅÅÅÅ-MM-DD (annan text visas som den är, t.ex. en platshållare) och text när datumet nåtts. */
          target: str(80),
          after: str(120),
          mediaId: media,
          video: z.string().trim().max(500).regex(/^(\/.*)?$/, 'Videons adress ska börja med /').default(''),
          videoSound: z.boolean().default(true),
          date: str(40),
          title: str(120),
          caption: str(300),
          group: str(60),
          seconds: z.number().min(0).max(60).default(0),
          fit: z.enum(['contain', 'cover']).default('contain'),
          focusX: z.number().min(0).max(100).default(50),
          focusY: z.number().min(0).max(100).default(50),
        }),
      )
      .max(150)
      .default([]),
    seconds: z.number().min(2).max(30).default(6),
    /** Musikspår som delar återblicken jämnt mellan sig, i ordning. Tom lista = stegets musik. */
    tracks: z.array(z.enum(MUSIC)).max(8).default([]),
    button: str(60),
  }),
  /**
   * Lyckohjul (generellt): ett hjul med numrerade fält som bromsas in av en visare. Varje fält har ett virtuellt pris,
   * så alla snurr vinner. Fältet som hjulet stannar på sparas; ledtråden (clue) skickas först när man har snurrat.
   */
  z.object({
    ...base,
    kind: z.literal('wheel'),
    speaker: str(80),
    figureLines: z.object({ before: str(300), spinning: str(300) }).default({ before: '', spinning: '' }),
    segments: z.array(z.object({ label: z.string().trim().min(1).max(4), prize: z.string().trim().min(1).max(160) })).min(6).max(20),
    /** Ljud: klicket när en pinne passerar visaren och signalen när hjulet har stannat (EFFECTS, '' = inget). */
    tickSound: stepSound,
    winSound: stepSound,
    clue: str(600),
    button: str(60),
  }),
  z.object({
    ...base,
    kind: z.literal('reward'),
    /** Figurer (valfritt): med cast spelas texten som dialog (Conversation) i stället för stycken. Tomt = som förut. */
    cast: castSchema,
    /** Text på knappen vidare (valfri). Tomt = Fortsätt. */
    button: str(60),
    /**
     * Helskärmsvisning av figuren (figureMediaId) i ett kort med dialog (valfri): knappens text och repliker
     * ("Namn: text [undertext: …]") som spelas med inspelad röst. null = ingen knapp (som förut).
     */
    showcase: z
      .object({ label: str(60), lines: z.array(z.string().trim().min(1).max(300)).max(8).default([]) })
      .nullable()
      .default(null),
    /** Banner med öppettider under belöningen (scheduleSchema). null = ingen (som förut). */
    schedule: scheduleSchema,
    /**
     * Vyvarianten premium: en julklapp (giftMediaId) från en figur öppnas med ett klick, biljetter med fotot ticketMediaId
     * kommer fram och underrubriken avslöjas. Sist ett julkort från figuren. null = variantens standardvärden.
     */
    premium: z
      .object({
        from: str(60),
        figureMediaId: media,
        /** Bilden när paketet är öppnat (samma skala som giftMediaId). Tom = det stängda paketet tonar bort. */
        openMediaId: media,
        intro: str(900),
        /** Rader som sägs när presenten avslöjats, före vouchern (samma format som intro). */
        reveal: str(600),
        /** Rubrik över paketet (tom = ingen). */
        heading: str(60),
        openButton: str(60),
        tickets: z.number().int().min(1).max(4).default(2),
        ticketMediaId: media,
        /** Voucherns bild (tomt = biljettfotot). Beskärs uppifrån som alla voucherbilder. */
        voucherImageId: media,
        ticketLabel: str(60),
        ticketDate: str(60),
        openSound: stepSound,
        winSound: stepSound,
      })
      .nullable()
      .default(null),
    kicker: str(80),
    /** Underrubrik direkt under rubriken (valfri). */
    subtitle: str(120),
    /**
     * Leveransnotis efter presenten (valfri, generell): en notis som dyker upp delay sekunder efter kortet, stämplas
     * (stamp, t.ex. FÖRSENAD) och följs av en figurs kommentar (quote, inspelad röst). null = ingen notis (som förut).
     */
    notice: z
      .object({
        title: str(120),
        text: str(600),
        status: str(80),
        details: str(300),
        stamp: str(30),
        delay: z.number().min(0).max(30).default(7),
        sound: stepSound,
        stampSound: stepSound,
        quote: z.object({ name: str(60), text: str(300), mediaId: media }).nullable().default(null),
      })
      .nullable()
      .default(null),
    /** Vyvarianten hogwarts-card: musiken som tonas in när kuvertet med julkortet visas (null = stegets musik fortsätter). */
    cardMusic: z.enum(MUSIC).nullable().default(null),
    value: str(100),
    code: str(200),
    footer: str(200),
    validUntil: z
      .string()
      .regex(/^\d{4}-\d{2}-\d{2}$/)
      .nullable()
      .optional()
      .transform((v) => v ?? null),
    giftMediaId: media,
    /** Julklappen i en egen ruta (valfri): etikett (t.ex. "Din julklapp"), namn och beskrivning. Bilden (giftMediaId) visas då i rutan. */
    /** gift.note: personlig handskriven hälsning under presenten (valfri; tom = ingen). Visas av vyvarianten hogwarts-card. */
    gift: z.object({ label: str(60), title: str(160), text: str(600), note: str(300) }).nullable().default(null),
    /** En replik från en figur (valfri), med porträtt ur bildbiblioteket. */
    quote: z.object({ name: str(60), text: str(300), mediaId: media }).nullable().default(null),
    /** Hälsning sist på kortet, före nedräkningsraden (footer). */
    closing: str(200),
    /** Om mottagaren får rutan "Markera som använt". Äldre sparade steg saknar fältet och har rutan. */
    redeemable: z.boolean().default(true),
    /** Konfetti när belöningen visas (standard som förut); av för en lugnare, mysig avslutning. */
    confetti: z.boolean().default(true),
    /**
     * Mina vouchers (menyn): gåvans namn som huvudrubrik och en kort beskrivning (en eller två meningar).
     * Tomt = härleds (julklappens namn eller rubriken, julklappens text eller en kort brödtext). Påverkar inte luckans kort.
     */
    voucherTitle: str(120),
    voucherText: str(240),
    /**
     * Mina vouchers, fler fält (alla valfria, påverkar inte luckans kort): kort tematisk underrubrik (tom = härleds, men
     * aldrig avsändare eller datum), egen voucherbild (null = giftMediaId), giltig från (med validUntil = intervall) och
     * bokat datum (visas som egen rad; en belöning med bokat datum visas även utan Markera som använd).
     */
    voucherSubtitle: str(120),
    voucherMediaId: media,
    validFrom: z
      .string()
      .regex(/^\d{4}-\d{2}-\d{2}$/)
      .nullable()
      .optional()
      .transform((v) => v ?? null),
    bookedDate: z
      .string()
      .regex(/^\d{4}-\d{2}-\d{2}$/)
      .nullable()
      .optional()
      .transform((v) => v ?? null),
    /**
     * Julhälsning (valfri): kortets bild (giftMediaId) blir klickbar och öppnar en popup med bilden mediaId, hel och
     * utan beskärning. lines = korta repliker (inspelade röster) som spelas slumpat med pauser medan popupen är öppen.
     * lights (triangel) och snow (rektangel) är valfria effektytor i procent av popupbilden.
     */
    greeting: z
      .object({
        mediaId: media,
        /** Stillbild som reserv när mediaId är en film (reducerad rörelse eller fel). Tomt = filmens första bild. */
        stillMediaId: media,
        title: str(120),
        button: str(60),
        lines: z.array(z.string().trim().min(1).max(120)).max(12).default([]),
        lights: areaSchema.nullable().default(null),
        snow: areaSchema.nullable().default(null),
        /** Levande figurer på kortet (stageSchema), både på kortet och i popupen. null = bara bilden (som förut). */
        stage: stageSchema.nullable().default(null),
        /**
         * Levande kort (alla valfria, tomma = som förut): effekter ovanpå bilden (snö i fönster, stearinljus, brasa,
         * ånga, tindrande belysning; ytor i procent av bilden), en inledning när popupen öppnas (repliker med inspelad
         * röst, ljud och pauser, visas som textrad under kortet), ett atmosfärsljud i loop, ljud som blandas med
         * replikerna och en klickbar yta (t.ex. katten) med egna ljud och repliker. speaker = namnet före replikerna.
         */
        speaker: str(40),
        effects: z.array(areaSchema.extend({ kind: z.enum(['snow', 'flame', 'fire', 'steam', 'twinkle']) })).max(30).default([]),
        intro: z.array(z.object({ text: str(200), sound: str(60), pause: z.number().min(0).max(10).default(0), /** Vem som säger raden; tomt = greeting.speaker. */ speaker: str(40) })).max(10).default([]),
        ambience: str(60),
        sounds: z.array(z.string().trim().min(1).max(60)).max(8).default([]),
        hotspot: areaSchema
          .extend({ label: str(60), sounds: z.array(z.string().trim().min(1).max(60)).max(6).default([]), lines: z.array(z.string().trim().min(1).max(200)).max(6).default([]) })
          .nullable()
          .default(null),
      })
      .nullable()
      .default(null),
    /**
     * Alternativ att välja bland (valfri, generell): kort med bild, namn, ort, beskrivning, datum, tider, länk och
     * pris i liten text, i en popup från belöningen och från Mina vouchers. until = sista dagen; passerade alternativ
     * markeras automatiskt. other = ett sista eget alternativ (t.ex. "Jag har hittat ett annat julbord!"). null = inga.
     */
    offers: z
      .object({
        label: str(80),
        heading: str(160),
        text: str(400),
        other: str(120),
        otherText: str(300),
        items: z
          .array(
            z.object({
              name: z.string().trim().min(1).max(80),
              place: str(80),
              text: str(300),
              dates: str(160),
              times: str(200),
              from: isoDate.nullable().default(null),
              until: isoDate.nullable().default(null),
              url: z.string().trim().max(400).refine((v) => v === '' || /^https:\/\//.test(v), 'Länken ska börja med https://').default(''),
              price: str(200),
              mediaId: media,
            }),
          )
          .max(12)
          .default([]),
      })
      .nullable()
      .default(null),
    /**
     * Rekvisita bredvid julkortet (valfri, kräver greeting och giftMediaId): en liten klickbar bild (t.ex. ett paket
     * eller en dörr). Varje klick skakar den, spelar nästa replik (ljudeffekt ur biblioteket och/eller inspelad röst)
     * och visar dess text. hint = texten innan första klicket. null = ingen rekvisita (som förut).
     */
    prop: z
      .object({
        mediaId: media,
        label: str(60),
        hint: str(160),
        lines: z
          .array(z.object({ text: z.string().trim().min(1).max(200), sound: stepSound, voice: str(120) }))
          .max(10)
          .default([]),
      })
      .nullable()
      .default(null),
    /**
     * Specialgåva (valfri, generell): ett litet extra paket under rekvisitan som öppnar en festlig popup med rubrik,
     * lista och text, egen musik (music) och studsande emoji (emoji). onlyFor = användarnamn eller visningsnamn som
     * får se gåvan; tom lista = alla. Filtreras bort på servern för andra (adventureView). null = ingen (som förut).
     */
    special: z
      .object({
        mediaId: media,
        label: str(60),
        title: str(120),
        heading: str(120),
        text: str(1200),
        emoji: str(8),
        music: z.enum(MUSIC).nullable().default(null),
        onlyFor: z.array(z.string().trim().min(1).max(60)).max(20).default([]),
      })
      .nullable()
      .default(null),
  }),
]);

/** Utmaningar som kan ge en siffra eller symbol till kistan. */
function isDigitKind<T extends { kind: string }>(s: T): s is Extract<T, { kind: 'rebus' | 'puzzle' | 'logic' | 'potion' | 'spells' | 'map' }> {
  return s.kind === 'rebus' || s.kind === 'puzzle' || s.kind === 'logic' || s.kind === 'potion' || s.kind === 'spells' || s.kind === 'map';
}

/** Logikpusslets facit: en rad per sak i första kategorin, varje sak i de andra kategorierna exakt en gång. */
function checkLogic(s: { categories: { name: string; items: string[] }[]; solution: string[][] }, issue: (message: string) => void) {
  const n = s.categories[0].items.length;
  if (s.categories.some((c) => c.items.length !== n)) return issue('Alla kategorier i logikpusslet behöver lika många saker');
  if (s.solution.length !== n || s.solution.some((r) => r.length !== s.categories.length - 1)) return issue('Facit i logikpusslet behöver en rad per sak och en kolumn per övrig kategori');
  s.categories.slice(1).forEach((c, k) => {
    const col = s.solution.map((r) => r[k]);
    if (new Set(col).size !== n || col.some((x) => !c.items.includes(x))) issue(`Facit för ${c.name} måste använda varje sak exakt en gång`);
  });
}

export const adventureSchema = z.object({
  title: str(200),
  theme: z.enum(THEMES).default('standard'),
  /**
   * När knappen Spela upp dialogen igen visas i luckans samtal (alla steg med vyvarianten conversation och quizets
   * samtal): after = först när dialogen är färdigspelad (standard), always = så snart första repliken visas, never = aldrig.
   */
  replayButton: z.enum(['after', 'always', 'never']).default('after'),
  /** Hur många gånger varje livlina får användas, sammanlagt i alla quizrundor. */
  lifelines: lifelineConfigSchema,
  /** Egna kommentarer för quizet i den här luckan (valfritt). */
  comments: quizCommentsSchema,
  /** Valfritt samtal (samma syntax som vyvarianten conversation) som spelas när Ring en vän väljs, före ringsignalerna. */
  phoneIntro: z.object({ text: str(2000), cast: castSchema }).nullable().default(null),
  /** Spraks samtal vid Ring en vän: standard (långa samtal, som förut) eller kort (tre generiska repliker, quiz.ts). */
  phoneStyle: z.enum(PHONE_STYLES).default('standard'),
  steps: z
    .array(stepSchema)
    .min(1)
    .max(40)
    .refine((s) => new Set(s.map((x) => x.id)).size === s.length, 'Två steg har samma id')
    .refine((s) => s.filter((x) => x.kind === 'chest').length <= 1, 'Det kan bara finnas en kista')
    .refine((s) => {
      const chest = s.findIndex((x) => x.kind === 'chest');
      // En kista med symbollås har sitt eget facit och behöver inga siffror.
      if (chest < 0 || (s[chest].kind === 'chest' && s[chest].lock)) return true;
      const places = s.flatMap((x, i) => (isDigitKind(x) && x.digit !== null ? [i] : []));
      return places.length === CHEST_DIGITS && places.every((i) => i < chest);
    }, 'Kistan behöver exakt tre utmaningar med siffra före sig'),
}).superRefine((data, ctx) => {
  for (const s of data.steps) if (s.kind === 'logic') checkLogic(s, (message) => ctx.addIssue({ code: 'custom', message, path: ['steps'] }));
  for (const s of data.steps) {
    const issue = (message: string) => ctx.addIssue({ code: 'custom', message, path: ['steps'] });
    if (s.kind === 'potion' && s.answer.some((a) => !s.ingredients.some((i) => i.id === a))) issue('Trolldryckens recept använder en ingrediens som saknas');
    if (s.kind === 'spells' && s.rounds.some((r) => r.correct >= r.options.length)) issue('En trollformel har inget rätt svar');
    if (s.kind === 'guess' && s.cases.some((r) => r.correct >= s.people.length)) issue('En omgång i Vem är det? har inget rätt svar');
    if (s.kind === 'explore' && (new Set(s.places.map((p) => p.id)).size !== s.places.length || !s.places.some((p) => p.required))) issue('Utforska behöver platser med olika id och minst en obligatorisk plats');
    if (s.kind === 'explore' && s.final && s.final.correct >= s.final.options.length) issue('Slutfrågan i Utforska har inget rätt svar');
    if (s.kind === 'toss' && s.zone.to <= s.zone.from) issue('Kastspelets fullträffszon måste sluta efter att den börjar');
    if (s.kind === 'toss' && s.goal > s.throws) issue('Kastspelets mål är större än antalet kast');
    if (s.kind === 'stations' && s.stations.some((st) => st.type === 'timing' && st.zone.to <= st.zone.from)) issue('Träffzonen i ett handgrepp måste sluta efter att den börjar');
    if (s.kind === 'stations' && s.stations.some((st) => st.type === 'drag' && !st.items.length)) issue('Ett handgrepp av typen drag behöver minst en sak att dra');
    if (s.kind === 'bins' && s.items.some((o) => o.bin >= s.bins.length)) issue('En sak på bandet har en låda som saknas');
    if (s.kind === 'melody' && s.rounds.some((r) => r.correct >= r.options.length)) issue('En melodiomgång har inget rätt svar');
    if (s.kind === 'sequence' && s.toneStyle === 'ljud' && (s.pads.length < 3 || s.sequences.some((q) => q.some((n) => n >= s.pads.length)))) issue('Tonsekvens med ljudreglage behöver 3–6 reglage som följderna rymmer');
    if (s.kind === 'map' && !s.places.some((p) => p.id === s.answer)) issue('Kartans gömställe finns inte bland platserna');
    if (s.kind === 'map' && s.unlock && s.unlock.correct >= s.unlock.options.length) issue('Kartans lösenord har inget rätt svar');
    if (s.kind === 'sorting' && s.prompts.some((q) => q.options.some((o) => !s.results.some((r) => r.id === o.result)))) issue('Ett svar hos sorteringshatten pekar på ett resultat som saknas');
    if (s.kind === 'map' && s.route.length) {
      const known = (p: string) => s.places.some((x) => x.id === p);
      const linked = (a: string, b: string) => s.links.some(([x, y]) => (x === a && y === b) || (x === b && y === a));
      if (s.route.length < 2 || s.route[0] !== s.start || s.route[s.route.length - 1] !== s.answer) issue('Kartans väg ska börja i start och sluta i gömstället');
      if (s.route.some((p) => !known(p)) || s.links.some(([a, b]) => !known(a) || !known(b))) issue('Kartans väg eller gångar använder en plats som saknas');
      if (s.route.some((p, i) => i > 0 && !linked(s.route[i - 1], p))) issue('Kartans väg går mellan platser som inte har någon gång emellan');
      if (new Set(s.route).size !== s.route.length) issue('Kartans väg besöker samma plats två gånger');
    }
  }
  for (const s of data.steps)
    if (s.kind === 'video' && s.question && (s.options.length < 2 || s.correct === null || s.correct >= s.options.length))
      ctx.addIssue({ code: 'custom', message: 'Observationsfrågan behöver minst två svar och ett rätt svar', path: ['steps'] });
  const ids = data.steps.flatMap((s) => (s.kind === 'quiz' ? s.questions.map((q) => q.id) : []));
  if (new Set(ids).size !== ids.length) ctx.addIssue({ code: 'custom', message: 'Två quizfrågor har samma id', path: ['steps'] });
  const scores = data.steps.filter((s) => s.kind === 'score');
  if (scores.length > 1) ctx.addIssue({ code: 'custom', message: 'Det kan bara finnas ett resultat', path: ['steps'] });
  const score = scores[0];
  if (score) {
    const at = data.steps.indexOf(score);
    if (data.steps.slice(at + 1).some((s) => s.kind === 'quiz')) ctx.addIssue({ code: 'custom', message: 'Alla quizrundor ska ligga före resultatet', path: ['steps'] });
    if (!ids.length) ctx.addIssue({ code: 'custom', message: 'Resultatet behöver minst en quizrunda före sig', path: ['steps'] });
    else if (score.bands.length) {
      for (let n = 0; n <= ids.length; n++) {
        const hits = score.bands.filter((b) => n >= b.min && n <= b.max).length;
        if (hits !== 1) ctx.addIssue({ code: 'custom', message: `${n} rätt ska ingå i exakt ett resultatintervall (nu ${hits})`, path: ['steps'] });
      }
      if (score.bands.some((b) => !b.retry && !b.next)) ctx.addIssue({ code: 'custom', message: 'Varje resultatintervall behöver Försök igen eller Fortsätt', path: ['steps'] });
    } else if (score.pass > ids.length) ctx.addIssue({ code: 'custom', message: `Gränsen för godkänt (${score.pass}) är högre än antalet frågor (${ids.length})`, path: ['steps'] });
  }
});

export type AdventureData = z.output<typeof adventureSchema>;

/**
 * Luckans sparade JSON läst med schemats standardvärden. Äldre luckor sparades innan senare fält fanns (t.ex. bands,
 * cast, bonus) och saknar dem; utan detta får nya fält i gemensamma moduler aldrig sina säkra standardvärden och koden
 * kraschar eller beter sig annorlunda för tidigare luckor. Parsningen lägger bara till saknade fält, inga befintliga
 * värden ändras. Godkänns inte datan (t.ex. en senare skärpt regel) används den som den är, så att luckan ändå öppnas.
 */
export function readAdventure(raw: unknown): AdventureData {
  const parsed = adventureSchema.safeParse(raw);
  if (parsed.success) return parsed.data;
  console.warn('Luckans data följer inte schemat, läses utan standardvärden:', parsed.error.issues.slice(0, 3).map((i) => `${i.path.join('.')}: ${i.message}`).join('; '));
  return raw as AdventureData;
}
type Step = AdventureData['steps'][number];

export const progressSchema = z.object({
  done: z.array(z.string().max(40)).max(40).default([]),
  hints: z.record(z.string().max(40), z.number().int().min(0).max(10)).default({}),
  /** Lösta delar per steg. -1 betyder att den magiska kartan är väckt (samma gräns som i actionSchema), annars underkänns
   *  hela det sparade framsteget vid nästa inläsning och luckan börjar om från steg 1. */
  parts: z.record(z.string().max(40), z.array(z.number().int().min(-1).max(19)).max(20)).default({}),
  /** Svar och livlinor i quizet. Äldre sparade framsteg saknar fältet. */
  quiz: quizProgressSchema.default(emptyQuiz),
  /** Försök i trolldrycken: ordningen och hur många som låg rätt. Äldre framsteg saknar fältet. */
  tries: z.record(z.string().max(40), z.array(z.object({ order: z.array(z.string().max(40)).max(6), hits: z.number().int().min(0).max(6) })).max(12)).default({}),
  /** Testverktygen (Autofyll, Slutför, Nollställ) har använts i luckan: framstegen är ett test, inte en riktig lösning. */
  test: z.boolean().default(false),
});
export type Progress = z.output<typeof progressSchema>;
export const emptyProgress = (): Progress => ({ done: [], hints: {}, parts: {}, quiz: emptyQuiz(), tries: {}, test: false });

export const actionSchema = z.discriminatedUnion('type', [
  z.object({ type: z.literal('next'), stepId: z.string().max(40) }),
  z.object({ type: z.literal('hint'), stepId: z.string().max(40) }),
  z.object({ type: z.literal('part'), stepId: z.string().max(40), index: z.number().int().min(-1).max(19), answer: z.string().max(200) }),
  z.object({ type: z.literal('arrange'), stepId: z.string().max(40), order: z.array(z.string().max(80)).max(8) }),
  z.object({ type: z.literal('choose'), stepId: z.string().max(40), place: z.string().max(40) }),
  z.object({ type: z.literal('answer'), stepId: z.string().max(40), answer: z.string().max(200) }),
  z.object({ type: z.literal('logic'), stepId: z.string().max(40), rows: z.array(z.array(z.string().max(40)).max(3)).max(6) }),
  z.object({ type: z.literal('pick'), stepId: z.string().max(40), questionId: z.string().max(40), option: z.number().int().min(0).max(3) }),
  z.object({ type: z.literal('lifeline'), stepId: z.string().max(40), questionId: z.string().max(40), lifeline: z.enum(LIFELINES) }),
  z.object({ type: z.literal('retry'), stepId: z.string().max(40) }),
]);
export type AdventureAction = z.output<typeof actionSchema>;

type Challenge = Extract<Step, { kind: 'rebus' | 'puzzle' | 'logic' | 'chest' | 'potion' | 'spells' | 'map' }>;
const isChallenge = (s: Step): s is Challenge => isDigitKind(s) || s.kind === 'chest';
/** Hur många ingredienser som ligger på rätt plats. */
const potionHits = (answer: string[], order: string[]) => answer.filter((a, i) => order[i] === a).length;
/** Filmklipp med observationsfråga: måste besvaras rätt för att gå vidare. */
const asksQuestion = (s: Step) => s.kind === 'video' && !!s.question;

/** Om ett svar på en utmaning stämmer. null när handlingen inte prövar något svar. */
function judge(data: AdventureData, step: Step, action: AdventureAction): boolean | null {
  if (step.kind === 'sequence') return action.type === 'answer' ? action.answer === sequenceAnswer(step) : null;
  if (step.kind === 'memory') return action.type === 'answer' ? memorySolved(step, action.answer) : null;
  if (step.kind === 'guess') return action.type === 'part' && step.cases[action.index] ? action.answer === String(step.cases[action.index].correct) : null;
  if (step.kind === 'find') return action.type === 'part' && !!step.items[action.index] && action.answer === String(action.index) ? true : null;
  if (step.kind === 'explore') {
    if (action.type !== 'part') return null;
    if (action.index === EXPLORE_FINAL) return step.final ? action.answer === String(step.final.correct) : null;
    return !!step.places[action.index] && action.answer === String(action.index) ? true : null;
  }
  if (step.kind === 'toss') {
    const power = Number(action.type === 'part' ? action.answer : NaN);
    return action.type === 'part' && action.index < tossGoal(step) && Number.isFinite(power) && power >= 0 && power <= 100 ? power >= step.zone.from : null;
  }
  if (step.kind === 'stations') {
    const st = action.type === 'part' ? step.stations[action.index] : undefined;
    if (action.type !== 'part' || !st) return null;
    // Timing: svaret är gungningens läge (0–100) och servern prövar zonen; övriga moment klaras med 'ok'.
    if (st.type === 'timing') {
      const pos = Number(action.answer);
      return Number.isFinite(pos) && pos >= 0 && pos <= 100 ? pos >= st.zone.from && pos <= st.zone.to : null;
    }
    return action.answer === STATION_OK ? true : null;
  }
  if (step.kind === 'bins') {
    const bin = Number(action.type === 'part' ? action.answer : NaN);
    return action.type === 'part' && !!step.items[action.index] && Number.isInteger(bin) && bin >= 0 && bin < step.bins.length ? step.items[action.index].bin === bin : null;
  }
  if (step.kind === 'melody') return action.type === 'part' && step.rounds[action.index] ? action.answer === String(step.rounds[action.index].correct) : null;
  if (step.kind === 'video') return asksQuestion(step) && action.type === 'answer' ? action.answer === String(step.correct) : null;
  if (!isChallenge(step)) return null;
  if (step.kind === 'potion') return action.type === 'arrange' ? action.order.length === step.answer.length && potionHits(step.answer, action.order) === step.answer.length : null;
  if (step.kind === 'map') {
    if (action.type === 'part' && action.index === -1) return step.unlock ? action.answer === String(step.unlock.correct) : null;
    // Vägval: hela vägen prövas på en gång. Med väg går det inte att bara peka ut gömstället.
    if (action.type === 'arrange') return step.route.length ? action.order.length === step.route.length && step.route.every((p, i) => action.order[i] === p) : null;
    return action.type === 'choose' && !step.route.length ? action.place === step.answer : null;
  }
  if (step.kind === 'spells') return action.type === 'part' ? !!step.rounds[action.index] && action.answer === String(step.rounds[action.index].correct) : null;
  // Rebusens bildledtrådar (även när en klarad rebus spelas igen).
  if (step.kind === 'rebus' && action.type === 'part') return !!step.parts[action.index] && sameAnswer(action.answer, step.parts[action.index].answer);
  if (action.type === 'arrange') return step.kind === 'puzzle' ? action.order.length === step.pairs.length && step.pairs.every((x, i) => x.item === action.order[i]) : null;
  if (action.type === 'logic')
    return step.kind === 'logic' ? action.rows.length === step.solution.length && step.solution.every((row, i) => row.length === action.rows[i]?.length && row.every((x, k) => x === action.rows[i][k])) : null;
  if (action.type !== 'answer' || step.kind === 'puzzle' || step.kind === 'logic') return null;
  if (step.kind === 'chest') return step.lock ? action.answer === step.lock.answer.join(LOCK_SEPARATOR) : action.answer === digitSteps(data).map((s) => s.digit).join('');
  return step.answers.some((a) => sameAnswer(action.answer, a));
}

/** Utforskas slutfråga sparas som del 10 bland de besökta platserna (0–9). */
const EXPLORE_FINAL = 10;
/** Antal lyckade kast som krävs i kastspelet (0 = alla kast). */
export const tossGoal = (s: { throws: number; goal: number }) => (s.goal > 0 ? Math.min(s.goal, s.throws) : s.throws);
/** Spelsteg som klaras med Fortsätt när alla delar är lösta (del = index i parts). */
const isPartGame = (s: Step) => s.kind === 'guess' || s.kind === 'find' || s.kind === 'explore' || s.kind === 'toss' || s.kind === 'bins' || s.kind === 'melody' || s.kind === 'stations';
type ExploreStep = Extract<Step, { kind: 'explore' }>;
/** Alla obligatoriska platser besökta. */
const exploreVisited = (s: ExploreStep, got: number[]) => s.places.every((o, i) => !o.required || got.includes(i));
/** Utforska är klart: obligatoriska platser besökta och slutfrågan (om den finns) löst. */
const exploreDone = (s: ExploreStep, got: number[]) => exploreVisited(s, got) && (!s.final || got.includes(EXPLORE_FINAL));

type MemoryStep = Extract<Step, { kind: 'memory' }>;
/** Minnespusslets brickor: position → brickans index i cards (varje bricka två gånger), i en fast blandad ordning. */
export const memoryDeck = (s: { id: string; cards: unknown[] }) => displayOrder(s.cards.length * 2, `${s.id}:memory`).map((i) => i % s.cards.length);
/** Minnespusslets svar: alla par som positioner, t.ex. "0-5,1-3,…". Varje position en gång och varje par samma symbol. */
export function memorySolved(s: MemoryStep, answer: string) {
  const deck = memoryDeck(s);
  const pairs = answer.split(',').map((p) => p.split('-').map(Number));
  const seen = new Set<number>();
  for (const pair of pairs) {
    if (pair.length !== 2 || pair.some((x) => !Number.isInteger(x) || x < 0 || x >= deck.length || seen.has(x)) || pair[0] === pair[1]) return false;
    if (deck[pair[0]] !== deck[pair[1]]) return false;
    pair.forEach((x) => seen.add(x));
  }
  return seen.size === deck.length;
}

type SortingStep = Extract<Step, { kind: 'sorting' }>;
/** Sorteringshattens svar ("0,2,1,3": valt alternativ per fråga) om de är giltiga, annars null. */
function sortingAnswers(s: SortingStep, answer: string): number[] | null {
  const a = answer.split(',').map(Number);
  return a.length === s.prompts.length && a.every((x, i) => Number.isInteger(x) && x >= 0 && x < s.prompts[i].options.length) ? a : null;
}

/** Spelarens elevhem (generellt: sorteringsresultatet), för {elevhem} och stegets house i senare luckor. */
export type House = { id: string; title: string; color: string; crest: string };
/** Samma räkning som categoryResult i webbläsaren (quiz/engine.ts): flest svar vinner, lika avgörs av senaste svaret. */
function sortingResult(s: SortingStep, answers: number[]): House | null {
  const count = new Map<string, number>();
  let lastPick = '';
  answers.forEach((a, q) => {
    const r = s.prompts[q]?.options[a]?.result;
    if (!r) return;
    count.set(r, (count.get(r) ?? 0) + 1);
    lastPick = r;
  });
  if (!count.size) return null;
  const best = Math.max(...count.values());
  const tied = [...count.entries()].filter(([, n]) => n === best).map(([r]) => r);
  const id = tied.includes(lastPick) ? lastPick : tied[0];
  const r = s.results.find((x) => x.id === id);
  return r ? { id: r.id, title: r.title, color: r.color, crest: r.crest } : null;
}
/** Elevhemmet som spelaren sorterades till i ett äventyr (svaren sparas i progress.parts), eller null. */
export function houseOf(data: AdventureData, progress: Progress): House | null {
  for (const s of data.steps) {
    const a = progress.parts[s.id];
    if (s.kind === 'sorting' && a && sortingAnswers(s, a.join(','))) return sortingResult(s, a);
  }
  return null;
}
/** {elevhem} eller {elevhem|reservtext} i texterna: elevhemmets namn, annars reservtexten (standard "ditt elevhem"). */
const HOUSE_TAG = /\{elevhem(?:\|([^}]*))?\}/g;
export const usesHouse = (data: AdventureData) => data.steps.some((s) => s.kind === 'story' && s.house) || /\{elevhem[|}]/.test(JSON.stringify(data.steps));
const fillHouse = (text: string, house: House | null) => text.replace(HOUSE_TAG, (_, fallback?: string) => house?.title ?? fallback ?? 'ditt elevhem');

/** Tonsekvensens svar: alla omgångars följder, t.ex. "0213|421031". */
export const sequenceAnswer = (s: { sequences: number[][] }) => s.sequences.map((q) => q.join('')).join('|');

/** Stegen som ger en siffra, i den ordning de bildar koden. Äldre sparade steg saknar fältet. */
const digitSteps = (data: AdventureData) => data.steps.flatMap((s) => (isDigitKind(s) && typeof s.digit === 'number' ? [s] : []));
/** Stegen som ger en symbol till symbollåset, i den ordning de ligger. */
const symbolSteps = (data: AdventureData) => data.steps.flatMap((s) => (isDigitKind(s) && s.symbol ? [s] : []));
/** Svaret från symbollåset: hjulens symboler i ordning. */
export const LOCK_SEPARATOR = '|';

type QuizStep = Extract<Step, { kind: 'quiz' }>;
const quizSteps = (data: AdventureData) => data.steps.filter((s): s is QuizStep => s.kind === 'quiz');
const allQuestions = (data: AdventureData) => quizSteps(data).flatMap((s) => s.questions);
const scoreStep = (data: AdventureData) => data.steps.find((s): s is Extract<Step, { kind: 'score' }> => s.kind === 'score');
const lifelineConfig = (data: AdventureData) => data.lifelines ?? DEFAULT_LIFELINES;

export function quizScore(data: AdventureData, progress: Progress) {
  const questions = allQuestions(data);
  const answers = progress.quiz.answers;
  return {
    score: questions.filter((q) => answers[q.id] === q.correct).length,
    answered: questions.filter((q) => answers[q.id] !== undefined).length,
    total: questions.length,
  };
}

/**
 * Resultatintervallen. Luckor som sparades innan intervallen fanns (t.ex. lucka 3) saknar fältet i sin sparade JSON;
 * readAdventure fyller i det, och om datan ändå läses utan standardvärden räknas det som inga intervall.
 */
const bandsOf = (data: AdventureData) => scoreStep(data)?.bands ?? [];

/** Resultatintervallet som antalet rätt hamnar i (null utan intervall eller innan alla frågor är besvarade). */
function scoreBand(data: AdventureData, progress: Progress) {
  const s = quizScore(data, progress);
  if (!s.total || s.answered !== s.total) return null;
  return bandsOf(data).find((b) => s.score >= b.min && s.score <= b.max) ?? null;
}

/** Får spelaren gå vidare efter quizet? Med resultatintervall avgör intervallets next, annars gränsen pass. */
export function quizPassed(data: AdventureData, progress: Progress) {
  const s = quizScore(data, progress);
  if (bandsOf(data).length) return !!scoreBand(data, progress)?.next;
  return s.total > 0 && s.answered === s.total && s.score >= (scoreStep(data)?.pass ?? s.total);
}

/** Får spelaren göra om quizet? Med intervall: om intervallet tillåter det och resultatet inte redan är lämnat. */
function quizRetryAllowed(data: AdventureData, progress: Progress) {
  const step = scoreStep(data);
  if (!step?.bands?.length) return !quizPassed(data, progress);
  return !!scoreBand(data, progress)?.retry && !progress.done.includes(step.id);
}

/** Genomgång efter quizet: varje fråga, om den blev rätt och (vid fel) rätt svar. */
function quizReview(data: AdventureData, progress: Progress) {
  return allQuestions(data).map((q) => ({ question: q.question, right: progress.quiz.answers[q.id] === q.correct, answer: q.options[q.correct] }));
}

/** Frågan som står på tur i rundan. */
const nextQuestion = (step: QuizStep, progress: Progress) => step.questions.find((q) => progress.quiz.answers[q.id] === undefined);

function currentIndex(data: AdventureData, progress: Progress) {
  // Ett berättelsesteg som har lagts in före redan klarade steg håller inte kvar spelaren (det kan läsas via stegnavigeringen).
  const lastDone = data.steps.reduce((last, s, n) => (progress.done.includes(s.id) ? n : last), -1);
  const i = data.steps.findIndex((s, n) => !progress.done.includes(s.id) && !(s.kind === 'story' && n < lastDone));
  return i < 0 ? data.steps.length - 1 : i;
}

export function rewardReached(data: AdventureData, progress: Progress) {
  return data.steps.slice(0, currentIndex(data, progress) + 1).some((s) => s.kind === 'reward');
}

/** Om någon belöning i luckan kan markeras som använd. */
export function rewardRedeemable(data: AdventureData) {
  return data.steps.some((s) => s.kind === 'reward' && s.redeemable !== false);
}

/** Utför en handling på det aktuella steget. correct är null när inget svar prövades. */
export function applyAction(data: AdventureData, progress: Progress, action: AdventureAction, random: Random = secureRandom): { progress: Progress; correct: boolean | null } {
  const index = currentIndex(data, progress);
  const step = data.steps[index];
  const p = structuredClone(progress);
  if (step.id !== action.stepId) {
    // En redan klarad utmaning kan spelas igen: svaret prövas, men inget registrerat genomförande ändras.
    const old = data.steps.find((s) => s.id === action.stepId);
    // Ett gjort val kan ändras i efterhand.
    if (old && p.done.includes(old.id) && old.kind === 'choice' && action.type === 'answer') {
      const i = Number(action.answer);
      if (Number.isInteger(i) && old.alternatives[i]) p.parts[old.id] = [i];
      return { progress: p, correct: null };
    }
    // Lyckohjulet får snurras igen i efterhand; steget är fortfarande klart.
    if (old && p.done.includes(old.id) && old.kind === 'wheel' && action.type === 'part') {
      if (old.segments[action.index]) p.parts[old.id] = [action.index];
      return { progress: p, correct: null };
    }
    // Sorteringshattens svar sparas (även i efterhand), så att senare luckor kan använda elevhemmet (houseOf).
    if (old && p.done.includes(old.id) && old.kind === 'sorting' && action.type === 'answer') {
      const a = sortingAnswers(old, action.answer);
      if (a) p.parts[old.id] = a;
      return { progress: p, correct: null };
    }
    if (old && p.done.includes(old.id) && (isChallenge(old) || asksQuestion(old) || old.kind === 'sequence' || old.kind === 'memory' || isPartGame(old))) {
      if (action.type === 'hint' && isChallenge(old)) p.hints[old.id] = Math.min(old.hints.length, (p.hints[old.id] ?? 0) + 1);
      return { progress: p, correct: judge(data, old, action) };
    }
    // Ett framtida steg ändrar ingenting; klienten får tillbaka rätt läge.
    return { progress: p, correct: null };
  }
  const complete = () => {
    if (!p.done.includes(step.id)) p.done.push(step.id);
  };
  if (step.kind === 'quiz') {
    const q = nextQuestion(step, p);
    if (!q || (action.type !== 'pick' && action.type !== 'lifeline') || action.questionId !== q.id) return { progress: p, correct: null };
    if (action.type === 'lifeline') {
      useLifeline(q, p.quiz, action.lifeline, lifelineConfig(data), random);
      return { progress: p, correct: null };
    }
    // Ett alternativ som 50/50 tagit bort går inte att välja.
    if ((p.quiz.removed[q.id] ?? []).includes(action.option)) return { progress: p, correct: null };
    p.quiz.answers[q.id] = action.option;
    if (!nextQuestion(step, p)) complete();
    return { progress: p, correct: action.option === q.correct };
  }
  if (step.kind === 'score') {
    if (action.type === 'next' && quizPassed(data, p) && index < data.steps.length - 1) complete();
    if (action.type === 'retry' && quizRetryAllowed(data, p)) {
      // Nytt försök: alla rundor och livlinor från början. Filmer och berättelser behöver inte ses igen.
      const reset = new Set([...quizSteps(data).map((s) => s.id), step.id]);
      p.done = p.done.filter((d) => !reset.has(d));
      p.quiz = emptyQuiz(p.quiz.attempt + 1);
    }
    return { progress: p, correct: null };
  }
  if (step.kind === 'choice') {
    // Valet sparas som delen [index]; steget är klart när något valts och Fortsätt trycks.
    if (action.type === 'answer') {
      const i = Number(action.answer);
      if (Number.isInteger(i) && step.alternatives[i]) p.parts[step.id] = [i];
    }
    if (action.type === 'next' && (p.parts[step.id] ?? []).length && index < data.steps.length - 1) complete();
    return { progress: p, correct: null };
  }
  if (step.kind === 'guess') {
    // Lösta omgångar sparas som delar. Steget är klart när alla är lösta och Fortsätt trycks.
    const correct = judge(data, step, action);
    const solved = p.parts[step.id] ?? [];
    if (correct && action.type === 'part' && !solved.includes(action.index)) p.parts[step.id] = [...solved, action.index];
    if (action.type === 'next' && step.cases.every((_, i) => (p.parts[step.id] ?? []).includes(i)) && index < data.steps.length - 1) complete();
    return { progress: p, correct };
  }
  if (step.kind === 'find') {
    // Hittade prydnader sparas som delar. Finalen kan hittas först när alla andra är hittade. Steget klaras med Fortsätt.
    const got = p.parts[step.id] ?? [];
    let correct = judge(data, step, action);
    if (correct && action.type === 'part') {
      const last = step.items.length - 1;
      if (step.finale && action.index === last && !step.items.slice(0, last).every((_, i) => got.includes(i))) correct = false;
      else if (!got.includes(action.index)) p.parts[step.id] = [...got, action.index];
    }
    if (action.type === 'next' && step.items.every((_, i) => (p.parts[step.id] ?? []).includes(i)) && index < data.steps.length - 1) complete();
    return { progress: p, correct };
  }
  if (step.kind === 'explore') {
    // Besökta platser sparas som delar, slutfrågan som del 10 (först när alla obligatoriska platser är besökta).
    const got = p.parts[step.id] ?? [];
    let correct = judge(data, step, action);
    if (correct !== null && action.type === 'part') {
      if (action.index === EXPLORE_FINAL && !exploreVisited(step, got)) correct = null;
      else if (!got.includes(action.index) && (action.index !== EXPLORE_FINAL || correct)) p.parts[step.id] = [...got, action.index];
    }
    if (action.type === 'next' && exploreDone(step, p.parts[step.id] ?? []) && index < data.steps.length - 1) complete();
    return { progress: p, correct };
  }
  if (step.kind === 'toss') {
    // Lyckade kast (fullträff eller för långt) sparas som delar i ordning; ett för kort kast ger bara en ny chans.
    const got = p.parts[step.id] ?? [];
    let correct = judge(data, step, action);
    if (action.type === 'part' && correct !== null && action.index !== got.length) correct = null;
    if (correct && action.type === 'part') p.parts[step.id] = [...got, action.index];
    if (action.type === 'next' && (p.parts[step.id] ?? []).length >= tossGoal(step) && index < data.steps.length - 1) complete();
    return { progress: p, correct };
  }
  if (step.kind === 'stations') {
    // Momenten klaras i ordning och sparas som delar; en miss i timing ger bara en ny chans.
    const got = p.parts[step.id] ?? [];
    let correct = judge(data, step, action);
    if (action.type === 'part' && correct !== null && action.index !== got.length) correct = null;
    if (correct && action.type === 'part') p.parts[step.id] = [...got, action.index];
    if (action.type === 'next' && (p.parts[step.id] ?? []).length >= step.stations.length && index < data.steps.length - 1) complete();
    return { progress: p, correct };
  }
  if (step.kind === 'bins' || step.kind === 'melody') {
    // Sorterade saker respektive lösta melodier sparas som delar. Steget klaras med Fortsätt.
    const got = p.parts[step.id] ?? [];
    const correct = judge(data, step, action);
    if (correct && action.type === 'part' && !got.includes(action.index)) p.parts[step.id] = [...got, action.index];
    const total = step.kind === 'bins' ? step.items.length : step.rounds.length;
    if (action.type === 'next' && Array.from({ length: total }, (_, i) => i).every((i) => (p.parts[step.id] ?? []).includes(i)) && index < data.steps.length - 1) complete();
    return { progress: p, correct };
  }
  if (step.kind === 'wheel') {
    // Fältet som hjulet stannade på sparas; senaste snurret gäller.
    if (action.type === 'part' && step.segments[action.index]) p.parts[step.id] = [action.index];
    if (action.type === 'next' && (p.parts[step.id] ?? []).length && index < data.steps.length - 1) complete();
    return { progress: p, correct: null };
  }
  if (step.kind === 'sorting' && action.type === 'answer') {
    const a = sortingAnswers(step, action.answer);
    if (a) p.parts[step.id] = a;
    return { progress: p, correct: null };
  }
  if (asksQuestion(step) || step.kind === 'sequence' || step.kind === 'memory') {
    const correct = judge(data, step, action);
    if (correct) complete();
    return { progress: p, correct };
  }
  if (action.type === 'next') {
    if (!isChallenge(step) && index < data.steps.length - 1) complete();
    return { progress: p, correct: null };
  }
  if (!isChallenge(step)) return { progress: p, correct: null };
  if (action.type === 'hint') {
    p.hints[step.id] = Math.min(step.hints.length, (p.hints[step.id] ?? 0) + 1);
    return { progress: p, correct: null };
  }
  if (step.kind === 'potion' && action.type === 'arrange') {
    const correct = judge(data, step, action);
    // Varje försök sparas, så att kitteln minns vad man prövat.
    p.tries[step.id] = [...(p.tries[step.id] ?? []), { order: action.order.slice(0, 6), hits: potionHits(step.answer, action.order) }].slice(-12);
    if (correct) complete();
    return { progress: p, correct };
  }
  if (step.kind === 'spells' && action.type === 'part') {
    const correct = judge(data, step, action);
    const solved = p.parts[step.id] ?? [];
    if (correct && !solved.includes(action.index)) p.parts[step.id] = [...solved, action.index];
    if ((p.parts[step.id] ?? []).length === step.rounds.length) complete();
    return { progress: p, correct };
  }
  if (step.kind === 'map' && action.type === 'part') {
    const correct = judge(data, step, action);
    // Plats -1 i delarna betyder att kartan är väckt.
    if (correct && !(p.parts[step.id] ?? []).includes(-1)) p.parts[step.id] = [...(p.parts[step.id] ?? []), -1];
    return { progress: p, correct };
  }
  if (step.kind === 'map' && action.type === 'arrange') {
    if (step.unlock && !(p.parts[step.id] ?? []).includes(-1)) return { progress: p, correct: null };
    const correct = judge(data, step, action);
    if (correct) complete();
    return { progress: p, correct };
  }
  if (step.kind === 'map' && action.type === 'choose') {
    // Kartan måste vara väckt först.
    if (step.unlock && !(p.parts[step.id] ?? []).includes(-1)) return { progress: p, correct: null };
    const correct = judge(data, step, action);
    if (correct) complete();
    return { progress: p, correct };
  }
  if (action.type === 'part') {
    if (step.kind !== 'rebus') return { progress: p, correct: null };
    const part = step.parts[action.index];
    if (!part) return { progress: p, correct: null };
    const correct = sameAnswer(action.answer, part.answer);
    const solved = p.parts[step.id] ?? [];
    if (correct && !solved.includes(action.index)) p.parts[step.id] = [...solved, action.index];
    return { progress: p, correct };
  }
  const correct = judge(data, step, action);
  if (correct) complete();
  return { progress: p, correct };
}

// ---- Testverktyg (behörighet per kalender och användare, se calendar_test_users) ----

/** Steg som testverktygen kan fylla i och skicka in (utmaningar och frågor med rätt svar). */
export const testFillable = (s: Step) => isChallenge(s) || asksQuestion(s) || s.kind === 'sequence' || s.kind === 'quiz' || s.kind === 'memory' || s.kind === 'wheel' || s.kind === 'sorting' || s.kind === 'choice' || isPartGame(s);
/** Steg som kan nollställas: de ifyllbara och quizresultatet (då börjar quizet om, som Försök igen). */
export const testResettable = (s: Step) => testFillable(s) || s.kind === 'score';

/** Rätt lösning för ett steg i det format stegets vy behöver för att fylla i och skicka in den på vanligt sätt. */
export function testSolution(data: AdventureData, step: Step): Record<string, unknown> | null {
  switch (step.kind) {
    case 'rebus':
      return { answer: step.answers[0] ?? '', parts: step.parts.map((p) => p.answer) };
    case 'puzzle':
      return { order: step.pairs.map((x) => x.item) };
    case 'logic':
      return { rows: step.solution };
    case 'chest':
      return { code: step.lock ? step.lock.answer.map((a) => step.lock!.options.indexOf(a)) : digitSteps(data).map((s) => s.digit) };
    case 'potion':
      return { order: step.answer };
    case 'spells':
      return { rounds: step.rounds.map((r) => r.correct) };
    case 'map':
      return { unlock: step.unlock ? step.unlock.correct : null, place: step.answer, route: step.route };
    case 'memory': {
      // Paren som positioner i brickornas ordning (memoryDeck).
      const deck = memoryDeck(step);
      const pairs: [number, number][] = [];
      deck.forEach((c, i) => {
        if (pairs.some((p) => p.includes(i))) return;
        const j = deck.indexOf(c, i + 1);
        if (j > 0) pairs.push([i, j]);
      });
      return { pairs };
    }
    case 'guess':
      return { cases: step.cases.map((r) => r.correct) };
    case 'find':
      return { items: step.items.map((_, i) => i) };
    case 'explore':
      return { places: step.places.map((_, i) => i), final: step.final ? step.final.correct : null };
    case 'toss':
      return { throws: Array.from({ length: tossGoal(step) }, () => Math.round((step.zone.from + step.zone.to) / 2)) };
    case 'stations':
      // Svar per moment: ok, och för timing mitten av zonen.
      return { answers: step.stations.map((st) => (st.type === 'timing' ? String(Math.round((st.zone.from + st.zone.to) / 2)) : STATION_OK)) };
    case 'wheel':
      return { segment: 0 };
    case 'bins':
      return { bins: step.items.map((o) => o.bin) };
    case 'melody':
      return { rounds: step.rounds.map((r) => r.correct) };
    case 'sequence':
      return { answer: sequenceAnswer(step) };
    case 'video':
      return asksQuestion(step) ? { correct: step.correct } : null;
    case 'quiz':
      return { answers: Object.fromEntries(step.questions.map((q) => [q.id, q.correct])) };
    // Personlighetsquiz och val har inget rätt svar: lösningen är första alternativet i varje fråga respektive första valet.
    case 'sorting':
      return { picks: step.prompts.map(() => 0) };
    case 'choice':
      return { choice: 0 };
    default:
      return null;
  }
}

/**
 * Testverktygens Slutför quiz: hur många rätt som går att välja. Redan besvarade frågor ligger kvar, så det minsta är
 * antalet rätt hittills och det största är det plus alla obesvarade frågor (i alla quizrundor).
 */
export function quizTestRange(data: AdventureData, progress: Progress) {
  const questions = allQuestions(data);
  const answers = progress.quiz.answers;
  const min = questions.filter((q) => answers[q.id] === q.correct).length;
  const open = questions.filter((q) => answers[q.id] === undefined).length;
  return { min, max: min + open, total: questions.length };
}

/**
 * Testverktygens Slutför quiz: alla obesvarade frågor besvaras så att quizet får `correct` rätt totalt (de första
 * obesvarade rätt, resten fel), och alla steg fram till quizets resultatsteg räknas som klara. Resultatsteget blir då
 * aktuellt och visas som vanligt. Utan resultatsteg blir steget efter sista quizrundan aktuellt.
 */
export function finishQuiz(data: AdventureData, progress: Progress, correct: number): Progress {
  const p = structuredClone(progress);
  p.test = true;
  const { min, max } = quizTestRange(data, p);
  let right = Math.max(min, Math.min(max, Math.round(correct))) - min;
  for (const q of allQuestions(data)) {
    if (p.quiz.answers[q.id] !== undefined) continue;
    if (right > 0) {
      p.quiz.answers[q.id] = q.correct;
      right--;
      continue;
    }
    const removed = p.quiz.removed[q.id] ?? [];
    const wrong = q.options.findIndex((_, i) => i !== q.correct && !removed.includes(i));
    p.quiz.answers[q.id] = wrong < 0 ? (q.correct + 1) % q.options.length : wrong;
  }
  const score = scoreStep(data);
  const quizzes = quizSteps(data);
  const until = score ? data.steps.indexOf(score) : quizzes.length ? data.steps.indexOf(quizzes[quizzes.length - 1]) + 1 : -1;
  for (const s of data.steps.slice(0, Math.max(0, until))) if (!p.done.includes(s.id)) p.done.push(s.id);
  return p;
}

/** Om steget är nått (aktuellt eller tidigare). Testverktygen avslöjar aldrig något om steg längre fram. */
export const stepReached = (data: AdventureData, progress: Progress, stepId: string) => {
  const i = data.steps.findIndex((s) => s.id === stepId);
  return i >= 0 && i <= currentIndex(data, progress);
};

/**
 * Nollställer ett steg så att det kan testas igen: det räknas som olöst, och dess delar, ledtrådar och försök tas bort.
 * Quiz: rundans svar, borttagna alternativ och samtal tas bort, och resultatsteget blir olöst. Resultatsteget: hela
 * quizet börjar om, som Försök igen. Andra steg och andra användares framsteg påverkas inte.
 */
export function resetStep(data: AdventureData, progress: Progress, stepId: string): Progress {
  const step = data.steps.find((s) => s.id === stepId);
  const p = structuredClone(progress);
  p.test = true;
  if (!step || !testResettable(step)) return p;
  const forget = (id: string) => {
    p.done = p.done.filter((d) => d !== id);
    delete p.parts[id];
    delete p.hints[id];
    delete p.tries[id];
  };
  forget(step.id);
  const score = scoreStep(data);
  if (step.kind === 'score') {
    for (const s of quizSteps(data)) forget(s.id);
    p.quiz = emptyQuiz(p.quiz.attempt + 1);
  }
  if (step.kind === 'quiz') {
    // Livlinor som användes på rundans frågor räknas tillbaka, så att rundan kan testas igen på samma villkor.
    const ids = new Set(step.questions.map((q) => q.id));
    const back = (n: number) => Math.max(0, n);
    p.quiz.used = {
      fifty: back(p.quiz.used.fifty - Object.keys(p.quiz.removed).filter((id) => ids.has(id)).length),
      phone: back(p.quiz.used.phone - Object.keys(p.quiz.phone).filter((id) => ids.has(id)).length),
      albert: back(p.quiz.used.albert - p.quiz.albert.filter((id) => ids.has(id)).length),
    };
    for (const q of step.questions) {
      delete p.quiz.answers[q.id];
      delete p.quiz.removed[q.id];
      delete p.quiz.phone[q.id];
    }
    p.quiz.albert = p.quiz.albert.filter((id) => !step.questions.some((q) => q.id === id));
    if (score) forget(score.id);
  }
  return p;
}

// ---- Öppningsstatus i admin: slutförd lucka och Öppna och slutför ----

/**
 * Om äventyret är slutfört: belöningssteget är nått, eller (utan belöningssteg) sista steget är aktuellt, dvs. alla
 * steg före det är klara. Samma gräns som avgör om belöningen syns och kan markeras som använd (rewardReached).
 */
export function adventureCompleted(data: AdventureData, progress: Progress) {
  if (!data.steps.length) return true;
  if (data.steps.some((s) => s.kind === 'reward')) return rewardReached(data, progress);
  return data.steps.slice(0, -1).every((s) => progress.done.includes(s.id));
}

/** Handlingarna som löser ett steg med dess rätta lösning, samma som stegets vy skickar (och testverktygens Slutför). */
function solvingActions(data: AdventureData, step: Step, progress: Progress): AdventureAction[] {
  const id = step.id;
  const s = testFillable(step) ? testSolution(data, step) : null;
  if (s) {
    switch (step.kind) {
      case 'rebus':
      case 'sequence':
        return [{ type: 'answer', stepId: id, answer: String(s.answer) }];
      case 'puzzle':
      case 'potion':
        return [{ type: 'arrange', stepId: id, order: s.order as string[] }];
      case 'logic':
        return [{ type: 'logic', stepId: id, rows: s.rows as string[][] }];
      case 'chest': {
        const code = s.code as number[];
        return [{ type: 'answer', stepId: id, answer: step.lock ? code.map((i) => step.lock!.options[i]).join(LOCK_SEPARATOR) : code.join('') }];
      }
      case 'spells':
        return (s.rounds as number[]).map((c, index) => ({ type: 'part', stepId: id, index, answer: String(c) }));
      case 'map':
        return [
          ...(s.unlock === null ? [] : [{ type: 'part' as const, stepId: id, index: -1, answer: String(s.unlock) }]),
          step.route.length ? { type: 'arrange' as const, stepId: id, order: step.route } : { type: 'choose' as const, stepId: id, place: step.answer },
        ];
      case 'memory':
        return [{ type: 'answer', stepId: id, answer: (s.pairs as number[][]).map((p) => p.join('-')).join(',') }];
      case 'video':
        return [{ type: 'answer', stepId: id, answer: String(s.correct) }];
      case 'quiz':
        // Bara obesvarade frågor: redan givna svar (även fel) ligger kvar.
        return step.questions.filter((q) => progress.quiz.answers[q.id] === undefined).map((q) => ({ type: 'pick', stepId: id, questionId: q.id, option: q.correct }));
    }
  }
  if (step.kind === 'guess') return [...step.cases.map((r, index) => ({ type: 'part' as const, stepId: id, index, answer: String(r.correct) })), { type: 'next' as const, stepId: id }];
  if (step.kind === 'find') return [...step.items.map((_, index) => ({ type: 'part' as const, stepId: id, index, answer: String(index) })), { type: 'next' as const, stepId: id }];
  if (step.kind === 'explore') return [...step.places.map((_, index) => ({ type: 'part' as const, stepId: id, index, answer: String(index) })), ...(step.final ? [{ type: 'part' as const, stepId: id, index: EXPLORE_FINAL, answer: String(step.final.correct) }] : []), { type: 'next' as const, stepId: id }];
  if (step.kind === 'toss') return [...(s!.throws as number[]).map((power, index) => ({ type: 'part' as const, stepId: id, index, answer: String(power) })), { type: 'next' as const, stepId: id }];
  if (step.kind === 'stations') return [...(s!.answers as string[]).map((answer, index) => ({ type: 'part' as const, stepId: id, index, answer })), { type: 'next' as const, stepId: id }];
  if (step.kind === 'wheel') return [...((progress.parts[id] ?? []).length ? [] : [{ type: 'part' as const, stepId: id, index: 0, answer: '' }]), { type: 'next' as const, stepId: id }];
  if (step.kind === 'bins') return [...step.items.map((o, index) => ({ type: 'part' as const, stepId: id, index, answer: String(o.bin) })), { type: 'next' as const, stepId: id }];
  if (step.kind === 'melody') return [...step.rounds.map((r, index) => ({ type: 'part' as const, stepId: id, index, answer: String(r.correct) })), { type: 'next' as const, stepId: id }];
  // Ett val som inte är gjort blir det första alternativet, så att {val} i belöningen får ett värde.
  if (step.kind === 'choice' && !(progress.parts[id] ?? []).length) return [{ type: 'answer', stepId: id, answer: '0' }, { type: 'next', stepId: id }];
  return [{ type: 'next', stepId: id }];
}

/**
 * Admins Öppna och slutför: äventyret förs fram till belöningssteget (utan belöningssteg till sista steget) som om
 * mottagaren hade löst varje återstående steg med rätt lösning, genom samma applyAction som vanliga svar. Befintliga
 * framsteg behålls: klarade steg, svar, val, ledtrådar och testmarkeringen ändras inte. Inlösen registreras aldrig här.
 * Ett steg som ändå inte går vidare (t.ex. ett quizresultat under gränsen efter tidigare fel svar) räknas som klart.
 */
export function completeAdventure(data: AdventureData, progress: Progress): Progress {
  let p = structuredClone(progress);
  for (let guard = 0; guard < data.steps.length * 2 + 4 && !adventureCompleted(data, p); guard++) {
    const step = data.steps[currentIndex(data, p)];
    for (const action of solvingActions(data, step, p)) p = applyAction(data, p, action, () => 0).progress;
    if (!p.done.includes(step.id)) p.done.push(step.id);
  }
  return p;
}

/** Det senast gjorda valet i luckan (valsteget), för {val} i belöningen. */
function chosenLabel(data: AdventureData, progress: Progress) {
  for (const s of [...data.steps].reverse()) {
    const i = progress.parts[s.id]?.[0];
    if (s.kind === 'choice' && typeof i === 'number' && s.alternatives[i]) return s.alternatives[i].value || s.alternatives[i].label;
  }
  // Reserv när inget val finns sparat (t.ex. efter Slutför): första alternativet, så att {val} aldrig syns.
  const a = data.steps.flatMap((s) => (s.kind === 'choice' ? s.alternatives : []))[0];
  return a ? a.value || a.label : '';
}

/** Vem som tittar: inloggad mottagare, admins förhandsgranskning eller okänd (t.ex. vouchers). */
export type Viewer = { username: string | null; displayName: string } | 'preview' | null;

/** Specialgåvan (reward.special) syns bara för onlyFor (användarnamn eller visningsnamn); tom lista = alla. */
function specialFor(special: Extract<Step, { kind: 'reward' }>['special'], viewer: Viewer) {
  if (!special) return null;
  const { onlyFor, ...rest } = special;
  if (!onlyFor.length || viewer === 'preview') return rest;
  if (!viewer) return null;
  const names = [viewer.username ?? '', viewer.displayName].map((n) => n.trim().toLowerCase()).filter(Boolean);
  return onlyFor.some((n) => names.includes(n.trim().toLowerCase())) ? rest : null;
}

function stepView(data: AdventureData, step: Step, progress: Progress, redeemed: boolean, viewer: Viewer = null) {
  const done = progress.done.includes(step.id);
  if (step.kind === 'reward') {
    const val = chosenLabel(data, progress);
    const fill = (s: string) => (val ? s.replaceAll('{val}', val) : s);
    return { ...step, text: fill(step.text), value: fill(step.value), subtitle: fill(step.subtitle), closing: fill(step.closing), voucherText: fill(step.voucherText), voucherSubtitle: fill(step.voucherSubtitle), done, redeemed: redeemed && step.redeemable !== false, special: specialFor(step.special, viewer) };
  }
  if (step.kind === 'choice') {
    const i = progress.parts[step.id]?.[0];
    const chosen = typeof i === 'number' && step.alternatives[i] ? i : null;
    // Svaret och värdet i belöningen skickas bara för det valda alternativet (en hemlig överraskning syns inte före valet).
    return { ...step, done, chosen, alternatives: step.alternatives.map((a, n) => (n === chosen ? a : { ...a, reply: '', value: '' })) };
  }
  if (step.kind === 'guess') {
    const solved = progress.parts[step.id] ?? [];
    // Facit, avslöjandets text, bild och ljud skickas först när omgången är löst.
    return { ...step, done, cases: step.cases.map((r, i) => (done || solved.includes(i) ? r : { clues: r.clues, correct: null, reply: '', mediaId: null, sound: '', motion: r.motion })) };
  }
  if (step.kind === 'explore') {
    const { places, final, ...rest } = step;
    const got = done ? [...places.keys(), ...(final ? [EXPLORE_FINAL] : [])] : (progress.parts[step.id] ?? []);
    const solved = got.includes(EXPLORE_FINAL);
    // Platsernas namn (utan labels), samtal, ljud och ledtrådar skickas först för besökta platser; frågan först när platserna är besökta.
    return {
      ...rest,
      done,
      got: got.filter((i) => i !== EXPLORE_FINAL),
      spots: places.map((o, i) => (got.includes(i) ? o : { ...o, name: step.labels ? o.name : '', text: '', sound: '', clue: '' })),
      finalQ: final && (done || exploreVisited(step, got)) ? { question: final.question, options: final.options, correct: solved ? final.correct : null, wrong: final.wrong, right: solved ? final.right : '' } : null,
    };
  }
  if (step.kind === 'toss') {
    // I vyn heter bilderna things och replikerna quips (items och lines används av andra stegtyper).
    const { items, lines, ...rest } = step;
    return { ...rest, done, got: done ? Array.from({ length: tossGoal(step) }, (_, i) => i) : (progress.parts[step.id] ?? []), goal: tossGoal(step), things: items, quips: lines };
  }
  if (step.kind === 'stations') {
    const got = done ? step.stations.map((_, i) => i) : (progress.parts[step.id] ?? []);
    return { ...step, done, got };
  }
  if (step.kind === 'wheel') {
    const i = progress.parts[step.id]?.[0];
    const spun = typeof i === 'number' && step.segments[i] ? i : null;
    // Ledtråden skickas först när hjulet har snurrats.
    return { ...step, done, spun, clue: spun === null ? '' : step.clue };
  }
  if (step.kind === 'bins') {
    const { items, ...rest } = step;
    const got = done ? items.map((_, i) => i) : (progress.parts[step.id] ?? []);
    // Banans ordning är fast och blandad; vilken låda en sak hör till skickas först när den är sorterad.
    return { ...rest, done, got, belt: displayOrder(items.length, `${step.id}:bins`), things: items.map((o, i) => (got.includes(i) ? o : { ...o, bin: null, reply: '', sound: '' })) };
  }
  if (step.kind === 'melody') {
    const { rounds, ...rest } = step;
    const got = done ? rounds.map((_, i) => i) : (progress.parts[step.id] ?? []);
    return { ...rest, done, got, tunes: rounds.map((r, i) => (got.includes(i) ? r : { ...r, correct: null, reply: '' })) };
  }
  if (step.kind === 'find') {
    const { items, ...rest } = step;
    const got = progress.parts[step.id] ?? [];
    // I vyn heter prydnaderna ornaments (items används av andra stegtyper). Svar och ljud skickas först för hittade.
    return { ...rest, done, got: done ? items.map((_, i) => i) : got, ornaments: items.map((o, i) => (done || got.includes(i) ? o : { ...o, reply: '', sound: '' })) };
  }
  if (step.kind === 'story' || step.kind === 'gift' || step.kind === 'sequence' || step.kind === 'recap') return { ...step, done };
  // Minnespusslet: brickornas ordning är inte hemlig (den syns när man vänder), men klart blir det först på servern.
  if (step.kind === 'memory') return { ...step, done, deck: memoryDeck(step) };
  if (step.kind === 'video') {
    const { url, correct, bonus, ...rest } = step;
    const source = videoSource(url);
    const extra = bonus?.url ? videoSource(bonus.url) : null;
    return { ...rest, done, videoId: source?.id ?? null, provider: source?.provider ?? 'youtube', correct: done ? correct : null, bonus: bonus && extra ? { kicker: bonus.kicker, text: bonus.text, videoId: extra.id, provider: extra.provider } : null };
  }
  if (step.kind === 'quiz') {
    const { questions, ...rest } = step;
    const upcoming = nextQuestion(step, progress);
    // Besvarade frågor och den som står på tur, aldrig de som kommer sedan.
    const shown = upcoming ? questions.slice(0, questions.indexOf(upcoming) + 1) : questions;
    const rounds = quizSteps(data);
    return {
      ...rest,
      done,
      count: questions.length,
      /** Frågor i tidigare rundor, för "Fråga 5 av 8". */
      offset: rounds.slice(0, rounds.indexOf(step)).reduce((n, s) => n + s.questions.length, 0),
      round: rounds.indexOf(step) + 1,
      // Spraks svarsbokstav följer den blandade ordning som visas (samma frö som i webbläsaren).
      questions: shown.map((q) => questionView(q, progress.quiz, displayOrder(q.options.length, `${step.id}:${q.id}`, step.shuffle), data.phoneStyle ?? 'standard')),
    };
  }
  if (step.kind === 'score') {
    const passed = quizPassed(data, progress);
    const { passText, failText, bands, review, ...rest } = step;
    const band = scoreBand(data, progress);
    const all = quizScore(data, progress);
    const finished = all.total > 0 && all.answered === all.total;
    // Texten vid godkänt kan säga något om det som väntar och skickas därför bara vid godkänt; med intervall bara det träffade.
    return {
      ...rest,
      done,
      ...all,
      passed,
      resultText: bands?.length ? (band?.text ?? '') : passed ? passText : failText,
      choices: bands?.length ? { retry: quizRetryAllowed(data, progress), next: !!band?.next } : null,
      answers: review && finished ? quizReview(data, progress) : null,
    };
  }
  // saved: svaren finns på servern (för elevhemmet i senare luckor); annars skickar webbläsaren sina sparade svar.
  if (step.kind === 'sorting') return { ...step, done, saved: !!progress.parts[step.id]?.length };
  const shownHints = { hintCount: step.hints.length, hints: step.hints.slice(0, progress.hints[step.id] ?? 0) };
  if (step.kind === 'potion') {
    const { answer, digit, symbol, ...rest } = step;
    return { ...rest, ...shownHints, done, digit: done ? digit : null, symbol: done ? symbol : null, tries: progress.tries[step.id] ?? [], size: answer.length, solution: done ? answer : null };
  }
  if (step.kind === 'spells') {
    const { rounds, digit, symbol, ...rest } = step;
    const solved = progress.parts[step.id] ?? [];
    return {
      ...rest,
      ...shownHints,
      done,
      digit: done ? digit : null,
      symbol: done ? symbol : null,
      rounds: rounds.map((r, i) => ({ situation: r.situation, icon: r.icon, options: r.options, effect: r.effect, correct: done || solved.includes(i) ? r.correct : null })),
    };
  }
  if (step.kind === 'map') {
    const { unlock, places, trails, clues, answer, found, digit, symbol, route, links, start, ...rest } = step;
    const awake = !unlock || (progress.parts[step.id] ?? []).includes(-1) || done;
    return {
      ...rest,
      ...shownHints,
      done,
      digit: done ? digit : null,
      symbol: done ? symbol : null,
      unlock: unlock ? { prompt: unlock.prompt, options: unlock.options, correct: awake ? unlock.correct : null } : null,
      awake,
      // Kartan visar ingenting förrän den är väckt.
      places: awake ? places : [],
      trails: awake ? trails : [],
      clues: awake ? clues : [],
      solution: done ? answer : null,
      found: done ? found : '',
      // Vägval: gångarna och startplatsen syns, vägen först när den är hittad.
      start: awake ? start : '',
      links: awake ? links : [],
      routed: route.length > 0,
      route: done ? route : null,
    };
  }
  if (step.kind === 'chest') {
    const { lock, ...rest } = step;
    // Hjulen och symbolerna visas, aldrig facit.
    // Facit först när kistan är öppnad, för "Visa lösningen".
    const solution = done ? (lock ? lock.answer.join(LOCK_SEPARATOR) : digitSteps(data).map((s) => s.digit).join('')) : null;
    return { ...rest, ...shownHints, done, solution, lock: lock ? { labels: lock.labels, options: lock.options } : null };
  }
  if (step.kind === 'logic') {
    const { solution, digit, symbol, ...rest } = step;
    return { ...rest, ...shownHints, done, digit: done ? digit : null, symbol: done ? symbol : null, solution: done ? solution : null };
  }
  if (step.kind === 'puzzle') {
    const { pairs, digit, symbol, ...rest } = step;
    return {
      ...rest,
      ...shownHints,
      done,
      digit: done ? digit : null,
      symbol: done ? (symbol ?? null) : null,
      slots: pairs.map((x) => x.slot),
      // Bokstavsordning avslöjar ingenting om placeringen.
      items: pairs.map((x) => x.item).sort((a, b) => a.localeCompare(b, 'sv')),
      // Bilderna per sak (namn → bild). Avslöjar inte placeringen.
      // Lamporna per sak: vyvarianten rides visuella ledtråd. Saknas när inget är satt.
      itemLamps: pairs.some((x) => x.lamps) ? Object.fromEntries(pairs.map((x) => [x.item, x.lamps])) : undefined,
      itemMedia: Object.fromEntries(pairs.flatMap((x) => (x.mediaId ? [[x.item, x.mediaId]] : []))),
      order: done ? pairs.map((x) => x.item) : null,
    };
  }
  const { answers, parts, digit, symbol, ...rest } = step;
  const solved = progress.parts[step.id] ?? [];
  return {
    ...rest,
    done,
    solution: done ? answers[0] : null,
    ...shownHints,
    digit: done ? (digit ?? null) : null,
    symbol: done ? (symbol ?? null) : null,
    parts: parts.map((p, i) => {
      const show = done || solved.includes(i);
      return {
        picture: p.picture,
        caption: p.caption,
        pick: p.pick,
        answer: show ? p.answer : null,
        letter: show ? lettersOf(p.answer)[p.pick - 1].toLocaleUpperCase('sv-SE') : null,
      };
    }),
  };
}

/** Det mottagaren får se: avklarade steg och det aktuella, aldrig de som kommer sedan. */
export function adventureView(data: AdventureData, progress: Progress, redeemed: boolean, house?: House | null, viewer: Viewer = null) {
  const index = currentIndex(data, progress);
  // Elevhemmet från en tidigare lucka: {elevhem} i rubriker och texter, och house för stegens elevhemsvapen.
  const steps = data.steps.slice(0, index + 1).map((s) => stepView(data, s, progress, redeemed, viewer));
  const filled = usesHouse(data);
  const withHouse = house !== undefined && filled;
  return {
    ...(withHouse ? { house } : {}),
    title: data.title,
    theme: data.theme ?? 'standard',
    /** Knappen Spela upp dialogen igen; äldre luckor utan fältet får standardvärdet. */
    replayButton: data.replayButton ?? 'after',
    /** En plats per siffra i koden; null tills utmaningen är löst. */
    digits: digitSteps(data).map((s) => (progress.done.includes(s.id) ? s.digit : null)),
    /** En plats per symbol till symbollåset; null tills utmaningen är löst. */
    symbols: symbolSteps(data).map((s) => (progress.done.includes(s.id) ? s.symbol : null)),
    total: data.steps.length,
    current: index,
    steps: filled
      ? steps.map((s) => ({ ...s, title: fillHouse(s.title, house ?? null), text: fillHouse(s.text, house ?? null), ...('declineText' in s && typeof s.declineText === 'string' ? { declineText: fillHouse(s.declineText, house ?? null) } : {}) }))
      : steps,
    quiz: quizSteps(data).length
      ? { ...quizScore(data, progress), pass: scoreStep(data)?.pass ?? null, attempt: progress.quiz.attempt, lifelines: lifelinesLeft(progress.quiz, lifelineConfig(data)), comments: data.comments ?? null, phoneIntro: data.phoneIntro?.text ? data.phoneIntro : null }
      : null,
  };
}

export function adventureMedia(data: AdventureData): { id: string; kind: 'image' | 'audio' }[] {
  // Figurerna i samtalet före Ring en vän (phoneIntro).
  const intro: { id: string; kind: 'image' | 'audio' }[] = (data.phoneIntro?.cast ?? []).flatMap((c) => (c.mediaId ? [{ id: c.mediaId, kind: 'image' as const }] : []));
  return intro.concat(data.steps.flatMap((s) => {
    const out: { id: string; kind: 'image' | 'audio' }[] = [];
    if (s.mediaId) out.push({ id: s.mediaId, kind: 'image' });
    if (s.backdropMediaId) out.push({ id: s.backdropMediaId, kind: 'image' });
    if (s.endMediaId) out.push({ id: s.endMediaId, kind: 'image' });
    if (s.figureMediaId) out.push({ id: s.figureMediaId, kind: 'image' });
    if (s.kind === 'sequence' && s.partnerMediaId) out.push({ id: s.partnerMediaId, kind: 'image' });
    if (s.kind === 'sequence' && s.guestMediaId) out.push({ id: s.guestMediaId, kind: 'image' });
    if (s.audioId) out.push({ id: s.audioId, kind: 'audio' });
    if (s.kind === 'sequence' && s.doneAudioId) out.push({ id: s.doneAudioId, kind: 'audio' });
    if (s.kind === 'reward' && s.giftMediaId) out.push({ id: s.giftMediaId, kind: 'image' });
    if (s.kind === 'reward' && s.voucherMediaId) out.push({ id: s.voucherMediaId, kind: 'image' });
    if (s.kind === 'reward' && s.greeting?.mediaId) out.push({ id: s.greeting.mediaId, kind: 'image' });
    if (s.kind === 'reward' && s.greeting?.stillMediaId) out.push({ id: s.greeting.stillMediaId, kind: 'image' });
    if (s.kind === 'reward' && s.quote?.mediaId) out.push({ id: s.quote.mediaId, kind: 'image' });
    if (s.kind === 'reward' && s.prop?.mediaId) out.push({ id: s.prop.mediaId, kind: 'image' });
    if (s.kind === 'reward' && s.notice?.quote?.mediaId) out.push({ id: s.notice.quote.mediaId, kind: 'image' });
    if (s.kind === 'reward' && s.special?.mediaId) out.push({ id: s.special.mediaId, kind: 'image' });
    if (s.kind === 'guess') for (const o of [...s.people, ...s.cases]) if (o.mediaId) out.push({ id: o.mediaId, kind: 'image' });
    if (s.kind === 'find') for (const o of [...s.items, ...s.decoys]) if (o.mediaId) out.push({ id: o.mediaId, kind: 'image' });
    if (s.kind === 'find') for (const c of s.cast) if (c.mediaId) out.push({ id: c.mediaId, kind: 'image' });
    if (s.kind === 'find' && s.glowMediaId) out.push({ id: s.glowMediaId, kind: 'image' });
    if (s.kind === 'explore') for (const o of s.places) if (o.mediaId) out.push({ id: o.mediaId, kind: 'image' });
    if (s.kind === 'reward') for (const m of [s.schedule?.mediaId, s.premium?.figureMediaId, s.premium?.openMediaId, s.premium?.ticketMediaId, s.premium?.voucherImageId, ...(s.offers?.items ?? []).map((o) => o.mediaId)]) if (m) out.push({ id: m, kind: 'image' });
    if (s.kind === 'toss') for (const id of [s.itemMediaId, ...s.items.map((o) => o.mediaId)]) if (id) out.push({ id, kind: 'image' });
    if (s.kind === 'bins') for (const id of [...[...s.bins, ...s.items].map((o) => o.mediaId), s.beltMediaId, s.rollerMediaId]) if (id) out.push({ id, kind: 'image' });
    if (s.kind === 'stations') for (const st of s.stations) for (const m of [st.mediaId, st.doneMediaId, st.targetMediaId, st.toolMediaId, st.coverMediaId, ...st.items.map((o) => o.mediaId)]) if (m) out.push({ id: m, kind: 'image' });
    if (s.kind === 'stations' || s.kind === 'sequence') for (const c of s.afterCast) if (c.mediaId) out.push({ id: c.mediaId, kind: 'image' });
    if (s.kind === 'sequence') for (const o of s.pads) if (o.mediaId) out.push({ id: o.mediaId, kind: 'image' });
    if (s.kind === 'recap') for (const o of s.slides) if (o.mediaId) out.push({ id: o.mediaId, kind: 'image' });
    if (s.kind === 'video') for (const id of stageMedia(s.stage)) out.push({ id, kind: 'image' });
    if (s.kind === 'story' || s.kind === 'score' || s.kind === 'puzzle' || s.kind === 'explore' || s.kind === 'video' || s.kind === 'quiz' || s.kind === 'map' || s.kind === 'sequence' || s.kind === 'toss' || s.kind === 'bins' || s.kind === 'melody' || s.kind === 'stations' || s.kind === 'reward') for (const c of s.cast) if (c.mediaId) out.push({ id: c.mediaId, kind: 'image' });
    if (s.kind === 'story') for (const id of s.awaken?.figures ?? []) out.push({ id, kind: 'image' });
    if (s.kind === 'story') for (const id of stageMedia(s.stage)) out.push({ id, kind: 'image' });
    if (s.kind === 'story' && s.film) for (const id of [s.film.mediaId, ...s.film.stills.map((x) => x.mediaId)]) out.push({ id, kind: 'image' });
    if (s.kind === 'reward') for (const id of stageMedia(s.greeting?.stage)) out.push({ id, kind: 'image' });
    if (s.kind === 'puzzle') for (const p of s.pairs) if (p.mediaId) out.push({ id: p.mediaId, kind: 'image' });
    // Bilder i samtalet: [bild: id] och [porträtt: id] sist i ett stycke (Conversation.tsx).
    if (s.kind === 'story') for (const m of `${s.text}\n${s.declineText}`.matchAll(/\[(?:bild|porträtt):\s*([A-Za-z0-9_-]+)\]/g)) out.push({ id: m[1], kind: 'image' });
    // Bakgrund som byts under samtalet: [scen: bg-<mediaId>] (bild eller tyst film, stage/Backdrop.tsx).
    if (s.kind === 'story') for (const m of `${s.text}\n${s.declineText}`.matchAll(/\[scen:\s*bg-([A-Za-z0-9_-]+)\]/g)) out.push({ id: m[1], kind: 'image' });
    return out;
  }));
}
