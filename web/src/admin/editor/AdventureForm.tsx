import { RecapFields } from './RecapFields';
import { useState } from 'react';
import type { AdventureMusic, AdventureScene, AdventureStepView, AdventureSymbol, Block, RebusGlyph, RecapSlide, StageEffect } from '../../types';
import { MediaField } from '../common';
import { hasVariants, VARIANTS } from '../../calendar/adventure/variants';
import { AnswerSoundField, EffectField } from '../SoundsAdmin';
import { AMBIENCES } from '../../calendar/sound';
import { SymbolIcon, symbolLabel } from '../../calendar/adventure/symbols/Symbols';
import { Redeemable, Text } from './fields';

type Kind = 'story' | 'rebus' | 'puzzle' | 'logic' | 'video' | 'chest' | 'quiz' | 'score' | 'sorting' | 'potion' | 'spells' | 'map' | 'sequence' | 'gift' | 'reward' | 'choice' | 'memory' | 'guess' | 'find' | 'explore' | 'toss' | 'bins' | 'melody' | 'recap' | 'wheel' | 'stations';
interface Category {
  name: string;
  items: string[];
}
interface Lock {
  labels: string[];
  options: string[];
  answer: string[];
}
interface Question {
  id: string;
  question: string;
  options: string[];
  correct: number;
  albert: string;
  right: string;
  wrong: string;
  sprak?: string;
  audio?: string;
  audioStart?: number;
  audioEnd?: number;
}
interface Part {
  picture: string;
  caption: string;
  answer: string;
  pick: number;
}
interface Step {
  id: string;
  /** Årsåterblicken (RecapFields). */
  slides?: RecapSlide[];
  tracks?: AdventureMusic[];
  seconds?: number;
  kind: Kind;
  title: string;
  text: string;
  scene: AdventureScene;
  music: AdventureMusic;
  ambience?: string;
  musicStart?: number;
  musicVolume?: number;
  mediaId: string | null;
  audioId: string | null;
  backdropMediaId?: string | null;
  figureMediaId?: string | null;
  banner?: string;
  speaker?: string;
  button?: string;
  parts?: Part[];
  answers?: string[];
  afterText?: string;
  hints?: string[];
  digit?: number | null;
  symbol?: AdventureSymbol | null;
  glyphs?: RebusGlyph[];
  categories?: Category[];
  solution?: string[][];
  lock?: Lock | null;
  pairs?: { slot: string; item: string; mediaId?: string | null }[];
  clues?: string[];
  layout?: '' | 'split';
  url?: string;
  fit?: boolean;
  clipStart?: number | null;
  clipEnd?: number | null;
  clipFade?: number | null;
  bonus?: { kicker: string; text: string; url: string } | null;
  /** Filmklippets observationsfråga. */
  question?: string;
  options?: string[];
  /** Val: alternativen med svaret som visas när det valts. */
  alternatives?: { label: string; reply: string; text?: string; value?: string }[];
  /** Vem är det?: figurerna. Redigeras som JSON (omgångarna i cases). */
  people?: unknown;
  cases?: unknown;
  /** Hitta prydnaderna: prydnaderna och ljusen redigeras som JSON, finale = sista prydnaden kommer sist. */
  items?: unknown;
  lights?: unknown;
  finale?: boolean;
  correct?: number | null;
  kicker?: string;
  subtitle?: string;
  value?: string;
  code?: string;
  footer?: string;
  validUntil?: string | null;
  giftMediaId?: string | null;
  gift?: { label: string; title: string; text: string; note?: string } | null;
  greeting?: AdventureStepView['greeting'];
  prop?: AdventureStepView['prop'];
  special?: AdventureStepView['special'];
  cardMusic?: AdventureMusic | null;
  notice?: AdventureStepView['notice'];
  quote?: { name: string; text: string; mediaId: string | null } | null;
  closing?: string;
  redeemable?: boolean;
  confetti?: boolean;
  voucherTitle?: string;
  voucherText?: string;
  voucherSubtitle?: string;
  voucherMediaId?: string | null;
  validFrom?: string | null;
  bookedDate?: string | null;
  questions?: Question[];
  pass?: number;
  passText?: string;
  bands?: { min: number; max: number; text: string; retry: boolean; next: boolean }[];
  review?: boolean;
  failText?: string;
  retryButton?: string;
  look?: 'box' | 'letter' | 'parchment';
  variant?: string;
  okSound?: string;
  enterSound?: string;
  leaveSound?: string;
  declineButton?: string;
  declineText?: string;
  entrance?: '' | 'portal' | 'gate';
  cast?: { name: string; mediaId: string | null; side: 'left' | 'right' }[];
  failSound?: string;
  /** Parpussel: figurens replik när pusslet löses och vid fel försök. */
  okLine?: string;
  failLines?: string[];
  /** Quiz: dansande granar runt rutan (standard på). */
  firs?: boolean;
  envelope?: { titles: Record<string, string>; lines: string[]; crest?: string } | null;
  /** Sorteringshatten, trolldrycken, trollformlerna och kartan. Redigeras som JSON. */
  prompts?: unknown;
  results?: unknown;
  recipe?: string;
  ingredients?: unknown;
  answer?: string | string[];
  rounds?: unknown;
  /** Tonsekvensen och staden som vaknar. Redigeras som JSON. */
  sequences?: number[][];
  tones?: number;
  /** Tonsekvensens repliker, eller kastspelets korta repliker (toss: short, hit, long). */
  lines?: { intro: string; rounds: string[]; wrong: string; done: string } | { short: string[]; hit: string[]; long: string[] };
  doneAudioId?: string | null;
  toneStyle?: 'sonic' | 'klocka' | 'ljud';
  /** Tonsekvens med toneStyle ljud: reglagen (etikett, bild, effekt). Redigeras som JSON. */
  pads?: unknown;
  /** Dansgolvet (sequence, variant dance): takten i ms. Handgrepp (stations): momenten som JSON. Dialog efter klart (sequence, stations). */
  beatMs?: number;
  stations?: unknown;
  afterDialog?: string;
  afterCast?: unknown;
  /** Hitta prydnaderna: läge (tomt eller drift), avledare, bilden som följer ljuset och inledning före start. */
  mode?: '' | 'drift';
  decoys?: unknown;
  glowMediaId?: string | null;
  intro?: string;
  /** Utforska: namnen syns, slutfrågan (null = ingen). */
  labels?: boolean;
  final?: unknown;
  /** Kastspelet. */
  itemMediaId?: string | null;
  throws?: number;
  goal?: number;
  zone?: { from: number; to: number };
  sounds?: { throw: string; hit: string; miss: string };
  unit?: string;
  range?: number;
  speed?: number;
  /** Sortera på band: lådorna, replikerna vid fel och bandets ljud. */
  bins?: unknown;
  wrongLines?: string[];
  beltSound?: string;
  /** Känn igen melodin: klangen (omgångarna ligger i rounds). */
  tone?: 'speldosa' | 'orgel' | 'pizzicato';
  wrongText?: string;
  wrongSound?: string;
  roundSound?: string;
  awaken?: { x: number; y: number; figures: string[] } | null;
  frost?: { x: number; y: number; size: number } | null;
  stage?: AdventureStepView['stage'];
  /** Ljusslinga runt rutan ([scen: slinga]), se LightGarland. */
  garland?: { seconds: number; lamps?: number; click?: string; rise?: string; finish?: string } | null;
  unlock?: unknown;
  places?: unknown;
  trails?: unknown;
  found?: string;
  /** Kartans vägval (vyvariant route). */
  start?: string;
  links?: [string, string][];
  route?: string[];
  /** Berättelse: visa spelarens elevhem (sorteringen i en tidigare lucka). */
  house?: boolean;
  /** Minnespusslet. */
  cards?: { id: string; label: string; image: string; icon: string; sound: string }[];
  flipSound?: string;
}

const KINDS: Record<Kind, string> = { story: '📖 Berättelse (introduktion/mellansekvens)', rebus: '🧩 Rebus eller gåta', puzzle: '🚪 Logikpussel', logic: '🔲 Logikrutnät (markera ✓ och ✗)', video: '🎬 Film (YouTube, Dailymotion eller SVT Play)', chest: '🔒 Skattkista med kodlås', quiz: '❓ Quizrunda', score: '🏆 Quizresultat', sorting: '🎩 Sorteringshatt (frågor utan rätt svar)', potion: '🧪 Trolldryck (ingredienser i rätt ordning)', spells: '🪄 Trollformler (rätt formel per situation)', map: '🗺️ Magisk karta (hitta gömstället)', sequence: '🎵 Tonsekvens (upprepa toner på lysande reglage)', gift: '📦 Julklapp att öppna', choice: '☑️ Val (t.ex. datum, utan rätt eller fel)', reward: '🎁 Belöning' , memory: '🃏 Minnespussel (vänd brickor i par)', guess: '🕵️ Vem är det? (ledtrådar och porträtt)', find: '🕯️ Hitta prydnaderna (ljus i mörkret, bakgrundsbild = Egen bakgrundsbild)', explore: '🧭 Utforska (platser på bilden, samtal och ledtrådar)', toss: '🎯 Kastspel (kraftmätare, kast i båge)', bins: '🧺 Sortera på band (saker i rätt låda)', melody: '🎵 Känn igen melodin (spelas i webbläsaren)', recap: '🎞️ Årsåterblick (bildspel med video och rubriker)', wheel: '🎡 Lyckohjul (snurra och vinn en ledtråd)', stations: '🖐️ Handgrepp (dra, rör om, tajming och borsta på bilden)' };
const SCENES: Record<AdventureScene, string> = { workshop: 'Julspisen', night: 'Snögloben', cave: 'Tjuven i buskarna', celebration: 'Tomten med klapp och konfetti', castle: 'Slottet i månsken', corridor: 'Slottskorridoren', cellar: 'Slottskällaren', haga: 'Albert & Herberts gård i Haga', studio: 'Frågesportstudion på skrotgården', palace: 'Slottet i snö (kunglig)', moonlight: 'Vintermånsken med släde (kunglig)', santashop: 'Tomtens verkstad (kunglig)', ballroom: 'Julpyntad pelarhall (kunglig)', salon: 'Julpyntad salong (kunglig)', treasury: 'Skattkammaren (kunglig)', bedchamber: 'Kungliga sängkammaren (kunglig)', hogwarts: 'Slottet i snö (Hogwarts)', greathall: 'Stora salen med flytande ljus (Hogwarts)', potions: 'Trolldryckskällaren (Hogwarts)', library: 'Biblioteket (Hogwarts)', 'corridor-hw': 'Korsgången (Hogwarts)', christmastree: 'Julgranen i slottet (Hogwarts)', sortinghall: 'Stora salen, filmkulissen (Hogwarts, sorteringen)' , 'hw-night': 'Slottet en vinternatt (Hogwarts)', 'hw-stairs': 'De rörliga trapporna (Hogwarts)', requirement: 'Vid behov-rummet (Hogwarts)', 'greathall-lit': 'Stora salen i levande ljus (Hogwarts)' };
export const MUSIC: Record<AdventureMusic, string> = { none: 'Ingen musik', magic: 'Magisk: Sockerféns dans', sneaky: 'Smygande: Sneaky Snitch', triumph: 'Jublande: Deck the Halls', circus: 'Cirkus: Circus Tent (låg volym)', castle: 'Slottet: spökmenuett med vind och läten', accordion: 'Bjällerklang (Jingle Bells, instrumental)', tension: 'Frågesport: O Tannenbaum (blåsorkester)', waltz: 'Slottet: Blomstervalsen (U.S. Army Band)', oratorio: 'Pampig: Jauchzet, frohlocket! (mässingsensemble)', wizard: 'Hogwarts: Wizardtorium (celesta, mystiskt)', bells: 'Hogwarts: Carol of the Bells (orkester)', valley: 'Hogwarts: Enchanted Valley (drömskt)', weasel: 'Hogwarts: Scheming Weasel (busigt smygande)', midnight: 'Magisk vals: Midnight Tale', dreams: 'Storslagen: Dreams Become Real', journey: 'Äventyr: Enchanted Journey', frost: 'Julvals: Frost Waltz', 'hp-hedwig': "Harry Potter: Hedwig's Theme (egen fil krävs)", 'hp-sorting': 'Harry Potter: Entry into the Great Hall and the Banquet (egen fil krävs)', 'hp-potions': "Harry Potter: Fluffy's Harp, trolldryckslektionen (egen fil krävs)", 'hp-wondrous': "Harry Potter: Harry's Wondrous World (egen fil krävs)", 'hp-christmas': 'Harry Potter: Christmas at Hogwarts (egen fil krävs)', 'shrek-fairytale': 'Shrek: Fairytale (egen fil krävs)', 'shrek-donkey': 'Shrek: Donkey Meets Shrek (egen fil krävs)', 'shrek-guests': 'Shrek: Uninvited Guests (egen fil krävs)', 'shrek-starry': 'Shrek: Starry Night (egen fil krävs)', 'shrek-end': 'Shrek: Transformation / The End (egen fil krävs)', 'shrek-eating-alone': 'Shrek: Eating Alone, mysigt (egen fil krävs)', 'shrek-wrapping': 'Shrek the Halls: Christmas Wrapping, The Waitresses (egen fil krävs)', 'holiday-weasel': 'Busig: Holiday Weasel', 'sugarplum-dark': 'Mörk: Sugar Plum Dark Mix', frankincense: 'Varm: Frankincense and Myrrh', 'merry-christmas': 'Glad: We Wish You a Merry Christmas (orkester)', 'haga-jul': 'Gammaldags: Nu är det jul igen (salongsorkester, 78-varvare)', 'ha-memory': 'Ensam hemma: Somewhere in My Memory (egen fil krävs)', 'ha-scammed': 'Ensam hemma: Scammed by a Kindergartener (egen fil krävs)', 'ha-trap': 'Ensam hemma: Setting the Trap (egen fil krävs)', 'ha-attack': 'Ensam hemma: The Attack on the House (egen fil krävs)', 'ha-carol': 'Ensam hemma: Carol of the Bells (egen fil krävs)', 'ha-finale': 'Ensam hemma: Mom Returns and Finale (egen fil krävs)' , 'hp-cloak': 'Harry Potter: osynlighetsmanteln (egen fil krävs)', 'kr-bergakungen': 'Krampus: I Bergakungens sal (Kevin MacLeod)', 'kj-vakt': 'Kattjul: vakten', 'kj-soldat': 'Kattjul: soldaten', 'kj-fluff': 'Kattjul: Fluffing a Duck', 'kr-deck': 'Krampus: Deck the Halls (Kevin MacLeod)', 'kr-stilla-natt': 'Krampus: Stilla natt (Kevin MacLeod)', 'kr-jodler': 'Krampus: Andachtsjodler (alpin jul)', 'lu-midnatt': 'Lucia: It Came Upon a Midnight Clear (Kevin MacLeod, stilla)', 'lu-tipp-tapp': 'Midnatt råder (Tipp tapp), speldosa', 'lu-helga-natt': 'Lucia: O helga natt (Kevin MacLeod)', 'hp-xmas': 'Harry Potter: Christmas at Hogwarts, egen fil xmas-song (egen fil krävs)', 'hp-expecto': 'Harry Potter: Expecto Patronum, Goblins From Mars Trap Remix (egen fil krävs)', 'lu-sankta-lucia': 'Lucia: Sankta Lucia (piano, tonas in efter 22 s tystnad)', 'lu-sankta-lucia-mjuk': 'Lucia: Sankta Lucia (piano, mjuk intoning direkt)', 'sv-jul-igen': 'Svensk jul: Nu är det jul igen och Anders Perssons stuga (Farbror Sven Olof, 78-varvare)', 'sv-juldagsmorgon': 'Svensk jul: När juldagsmorgon glimmar (Polyphon-kvartetten, 78-varvare)', 'wz-vinter': 'Vinter: Winter Reflections (Kevin MacLeod)', 'wz-dromsk': 'Drömsk: Dreamy Flashback (Kevin MacLeod)', 'wz-sagovals': 'Sagovals: Fairytale Waltz (Kevin MacLeod)', 'cc-marley': 'Marley: Spy Glass (Kevin MacLeod)', 'cc-coverley': 'Sir Roger de Coverley (dansorkester 1924)', 'cc-holly': 'The Holly and the Ivy', 'verkstad-swing': 'Verkstaden: Jingle Bells (Benny Goodman 1935)', 'verkstad-hot': 'Verkstaden: Hot Swing (Kevin MacLeod)', 'verkstad-quiz': 'Verkstaden: Rollin at 5 (Kevin MacLeod)', 'verkstad-piano': 'Verkstaden: Silent Night / Jingle Bells (Erroll Garner)' };
const ICONS = ['angel', 'crown', 'tiara', 'star', 'bell', 'snowflake', 'tree', 'key', 'candle', 'heart'];

const newId = () => Array.from(crypto.getRandomValues(new Uint8Array(6)), (b) => b.toString(16).padStart(2, '0')).join('');

const newQuestion = (): Question => ({ id: newId(), question: '', options: ['', '', '', ''], correct: 0, albert: '', right: '', wrong: '' });

function newStep(kind: Kind): Step {
  const base = { id: newId(), kind, title: '', text: '', mediaId: null, audioId: null };
  if (kind === 'story') return { ...base, scene: 'workshop', music: 'magic', speaker: '', button: '' };
  if (kind === 'rebus') return { ...base, scene: 'night', music: 'magic', parts: [], answers: [''], hints: [] };
  if (kind === 'puzzle') return { ...base, scene: 'corridor', music: 'castle', pairs: [{ slot: '', item: '' }, { slot: '', item: '' }], clues: [], hints: [], digit: null };
  if (kind === 'logic')
    return {
      ...base,
      scene: 'salon',
      music: 'waltz',
      categories: [
        { name: 'Person', items: ['', '', ''] },
        { name: 'Sak', items: ['', '', ''] },
      ],
      solution: [[''], [''], ['']],
      clues: [],
      hints: [],
      digit: null,
      symbol: null,
    };
  if (kind === 'video') return { ...base, scene: 'corridor', music: 'castle', url: '', button: '' };
  if (kind === 'chest') return { ...base, scene: 'cellar', music: 'castle', button: '', hints: [] };
  if (kind === 'quiz') return { ...base, scene: 'studio', music: 'tension', button: '', questions: [newQuestion()] };
  if (kind === 'score') return { ...base, scene: 'studio', music: 'accordion', pass: 1, passText: '', failText: '', button: '', retryButton: '' };
  if (kind === 'sorting')
    return {
      ...base,
      scene: 'greathall',
      music: 'castle',
      button: '',
      prompts: [{ text: '', options: [{ text: '', result: 'a' }, { text: '', result: 'b' }] }],
      results: [
        { id: 'a', title: '', text: '', color: '#7a1420', icon: '🦁' },
        { id: 'b', title: '', text: '', color: '#1f3a78', icon: '🦅' },
      ],
    };
  if (kind === 'potion')
    return {
      ...base,
      scene: 'potions',
      music: 'sneaky',
      recipe: '',
      ingredients: [
        { id: 'a', name: '', icon: '❄️', color: '#bfe3ff' },
        { id: 'b', name: '', icon: '🫚', color: '#d9a050' },
        { id: 'c', name: '', icon: '🐉', color: '#d0402c' },
      ],
      answer: ['a', 'b', 'c'],
      hints: [],
      digit: null,
      symbol: null,
    };
  if (kind === 'spells') return { ...base, scene: 'library', music: 'magic', rounds: [{ situation: '', icon: '✨', options: ['', ''], correct: 0, effect: 'sparkle' }], hints: [], digit: null, symbol: null };
  if (kind === 'sequence') return { ...base, scene: 'palace', music: 'none', sequences: [[0, 2, 1, 3], [4, 1, 3, 0, 2, 4], [2, 0, 4, 1, 3, 2, 0, 4]], tones: 5, lines: { intro: '', rounds: [], wrong: '', done: '' }, doneAudioId: null, button: '' };
  if (kind === 'memory')
    return {
      ...base,
      scene: 'library',
      music: 'magic',
      cards: [
        { id: 'a', label: '', image: '', icon: 'star', sound: '' },
        { id: 'b', label: '', image: '', icon: 'bell', sound: '' },
        { id: 'c', label: '', image: '', icon: 'tree', sound: '' },
      ],
      flipSound: '',
      found: '',
      button: '',
    };
  if (kind === 'map')
    return {
      ...base,
      scene: 'corridor-hw',
      music: 'sneaky',
      unlock: null,
      places: [
        { id: 'a', name: '', x: 30, y: 40, who: '', outside: false },
        { id: 'b', name: '', x: 70, y: 80, who: '', outside: false },
      ],
      trails: [],
      clues: [],
      answer: 'a',
      found: '',
      hints: [],
      digit: null,
      symbol: null,
    };
  if (kind === 'find') return { ...base, scene: 'night', music: 'magic', items: [{ name: 'Prydnad 1', mediaId: null, x: 30, y: 50, w: 8, hint: '', reply: '', sound: '' }, { name: 'Prydnad 2', mediaId: null, x: 70, y: 50, w: 8, hint: '', reply: '', sound: '' }], lights: [], finale: false, found: '', button: '' };
  if (kind === 'guess') return { ...base, scene: 'night', music: 'sneaky', people: [{ name: 'Figur 1', mediaId: null, wrong: '' }, { name: 'Figur 2', mediaId: null, wrong: '' }], cases: [{ clues: ['En ledtråd'], correct: 0, reply: '', mediaId: null, sound: '', motion: 'hop' }], found: '', button: '' };
  if (kind === 'explore') return { ...base, scene: 'night', music: 'magic', cast: [], places: [{ id: 'a', name: 'Plats 1', mediaId: null, x: 30, y: 50, text: '', sound: '', clue: 'En ledtråd', required: true }, { id: 'b', name: 'Plats 2', mediaId: null, x: 70, y: 50, text: '', sound: '', clue: '', required: true }], labels: false, final: null, found: '', button: '' };
  if (kind === 'toss') return { ...base, scene: 'night', music: 'magic', itemMediaId: null, items: [], throws: 5, goal: 0, zone: { from: 55, to: 75 }, lines: { short: [], hit: [], long: [] }, sounds: { throw: '', hit: '', miss: '' }, unit: 'meter', range: 50, speed: 2, found: '', button: '' };
  if (kind === 'bins') return { ...base, scene: 'night', music: 'magic', bins: [{ name: 'Låda 1', mediaId: null }, { name: 'Låda 2', mediaId: null }], items: [0, 1, 0, 1].map((bin, i) => ({ name: `Sak ${i + 1}`, mediaId: null, bin, reply: '', sound: '' })), wrongLines: [], beltSound: '', found: '', button: '' };
  if (kind === 'melody') return { ...base, scene: 'night', music: 'none', tone: 'speldosa', rounds: [{ notes: [[60, 1], [62, 1], [64, 1], [60, 1]], tempo: 100, options: ['Melodi A', 'Melodi B'], correct: 0, reply: '', hint: '' }], wrongLines: [], found: '', button: '' };
  if (kind === 'wheel') return { ...base, scene: 'night', music: 'circus', speaker: '', figureLines: { before: '', spinning: '' }, segments: Array.from({ length: 12 }, (_, i) => ({ label: String(i + 1), prize: `Vinst ${i + 1}` })), tickSound: 'li-klick', winSound: 'li-klocka', clue: '', button: '' } as unknown as Step;
  if (kind === 'stations') return { ...base, scene: 'night', music: 'magic', cast: [], stations: [{ type: 'drag', title: '', prompt: '', mediaId: null, doneMediaId: null, targetMediaId: null, toolMediaId: null, coverMediaId: null, items: [{ name: 'Sak 1', mediaId: null, line: '' }], count: 6, zone: { from: 40, to: 60 }, lines: { start: '', done: '', misses: [] }, sounds: { drop: '', work: '', done: '', miss: '' } }], afterDialog: '', afterCast: [], found: '', button: '' } as unknown as Step;
  if (kind === 'recap') return { ...base, scene: 'night', music: 'magic', slides: [], seconds: 6, button: '' };
  if (kind === 'gift') return { ...base, scene: 'haga', music: 'accordion', button: '' };
  if (kind === 'choice') return { ...base, scene: 'night', music: 'frost', question: '', alternatives: [{ label: '', reply: '' }, { label: '', reply: '' }], button: '' };
  return { ...base, scene: 'celebration', music: 'triumph', kicker: '', subtitle: '', value: '', code: '', footer: '', validUntil: null, giftMediaId: null, redeemable: true, voucherTitle: '', voucherText: '' };
}

/** Grundmallen: introduktion → rebus → mellansekvens → rebus → belöning. */
export const emptyAdventure = (): Block['data'] => ({
  title: '',
  steps: (['story', 'rebus', 'story', 'rebus', 'reward'] as Kind[]).map(newStep),
});

export function AdventureForm({ data, onChange }: { data: Block['data']; onChange: (d: Block['data']) => void }) {
  const steps: Step[] = data.steps ?? [];
  const setSteps = (next: Step[]) => onChange({ ...data, steps: next });
  const move = (i: number, dir: -1 | 1) => {
    const j = i + dir;
    if (j < 0 || j >= steps.length) return;
    const next = [...steps];
    [next[i], next[j]] = [next[j], next[i]];
    setSteps(next);
  };
  return (
    <div>
      <Text label="Äventyrets namn" value={data.title} onChange={(v) => onChange({ ...data, title: v })} />
      <label className="field">
        <span>Tema</span>
        <select value={data.theme ?? 'standard'} onChange={(e) => onChange({ ...data, theme: e.target.value })}>
          <option value="standard">Julmagi</option>
          <option value="greveholm">Spökslottet Greveholm</option>
          <option value="albert">Albert &amp; Herberts jul</option>
          <option value="royal">En kunglig jul (sammet och guld)</option>
          <option value="hogwarts">Jul på Hogwarts (pergament och guld)</option>
          <option value="tardis">Doctor Who: TARDIS (blått, silver och guld)</option>
          <option value="liseberg">Jul på Liseberg (grönt, rött och guld)</option>
          <option value="shrek">Shrek: Julkaos i träsket (träskgrönt, brunt, julrött och varmt ljus)</option>
          <option value="trolltider">Trolltider: En trollsk jul (mossgrönt, snö och varmt sagoljus)</option>
          <option value="bean">Mr. Bean: brittisk julnostalgi (julrött, flaskgrönt, guld och varmt ljus)</option>
          <option value="homealone">Ensam hemma (amerikanskt julhus, rött, grönt och varm julbelysning)</option>
          <option value="krampus">Krampus: alpin jul (granmörkt, lyktguld, julrött och snö)</option>
          <option value="lucia">Lucia: luciamorgon (mörkblått, levande ljus, vitt och lingonrött)</option>
          <option value="kattjul">Kattjul i Uppsala (skymningsblått, granngrönt och ockragult fönsterljus)</option>
          <option value="burrow">Burrow: ombonat och stickat (plommonrött, senapsgult, mossgrönt och trä)</option>
          <option value="dickens">Dickens: viktorianskt tryck (sot, pergament, gaslampsguld och järneksgrönt)</option>
          <option value="cartoon">Tecknad 30-talsfilm (gräddvitt, sepia, dämpat rött och turkos, filmkorn)</option>
          <option value="nightmare">Nightmare: nattsvart (månsken, spöklila, kall grön; steg-id ct-… = Christmas Town i varma färger)</option>
          <option value="grinch">Julberget: grönt, pastell och guld (lucka 24)</option>
        </select>
      </label>
      <label className="field">
        <span>Visa återuppspelningsknapp (Spela upp dialogen igen, gäller alla samtal i luckan)</span>
        <select value={data.replayButton ?? 'after'} onChange={(e) => onChange({ ...data, replayButton: e.target.value })}>
          <option value="after">Efter avslutad dialog (standard)</option>
          <option value="always">Visa alltid</option>
          <option value="never">Visa aldrig</option>
        </select>
      </label>
      {steps.some((s) => s.kind === 'quiz') && <LifelineFields value={data.lifelines} onChange={(lifelines) => onChange({ ...data, lifelines })} />}
      {steps.some((s) => s.kind === 'quiz') && (
        <label className="field">
          <span>Spraks samtal (Ring en vän)</span>
          <select value={data.phoneStyle ?? 'standard'} onChange={(e) => onChange({ ...data, phoneStyle: e.target.value })}>
            <option value="standard">Långt samtal med tvekan (standard)</option>
            <option value="kort">Kort: "Hej, Sprak här!", "Sprak är trött. Bip bop.", "Det är alternativ A–D."</option>
            <option value="lucia">Lucia: lugna, mysiga samtal en luciamorgon (glögg, lussekatter, ljuskrona)</option>
            <option value="katt">Katt: lekfulla samtal med en katt på antennen (Pelle Svanslös)</option>
          </select>
        </label>
      )}
      {steps.some((s) => s.kind === 'quiz') && <CommentFields value={data.comments} onChange={(comments) => onChange({ ...data, comments })} />}
      {steps.some((s) => s.kind === 'quiz') && <PhoneIntroFields value={data.phoneIntro} onChange={(phoneIntro) => onChange({ ...data, phoneIntro })} />}
      <p className="muted small">Tre steg med siffra före kistan bildar koden, i den ordning de ligger. En kista med symbollås har i stället ett eget facit, och stegen före kan ge symboler.</p>
      <p className="muted small">Stegen visas ett i taget. Nästa steg, facit och belöning lämnar aldrig servern förrän steget före är klart.</p>
      {steps.map((s, i) => (
        <fieldset key={s.id} className="adv-step">
          <legend>
            Steg {i + 1}: {KINDS[s.kind]}
          </legend>
          <div className="row">
            <button type="button" className="icon-btn" disabled={i === 0} onClick={() => move(i, -1)} aria-label={`Flytta upp steg ${i + 1}`}>
              ↑
            </button>
            <button type="button" className="icon-btn" disabled={i === steps.length - 1} onClick={() => move(i, 1)} aria-label={`Flytta ned steg ${i + 1}`}>
              ↓
            </button>
            <button type="button" className="icon-btn danger" disabled={steps.length === 1} onClick={() => confirm('Ta bort steget?') && setSteps(steps.filter((_, j) => j !== i))} aria-label={`Ta bort steg ${i + 1}`}>
              ✕
            </button>
          </div>
          <StepForm step={s} steps={steps} onChange={(next) => setSteps(steps.map((x, j) => (j === i ? next : x)))} />
        </fieldset>
      ))}
      <div className="add-blocks">
        <span className="muted">Lägg till steg:</span>
        {(Object.keys(KINDS) as Kind[]).map((k) => (
          <button key={k} type="button" className="btn btn--small btn--ghost" disabled={steps.length >= 40} onClick={() => setSteps([...steps, newStep(k)])}>
            {KINDS[k]}
          </button>
        ))}
      </div>
    </div>
  );
}

function StepForm({ step, steps, onChange }: { step: Step; steps: Step[]; onChange: (s: Step) => void }) {
  const set = (patch: Partial<Step>) => onChange({ ...step, ...patch });
  /** Räknas upp när effekterna ändras i formuläret, så att JSON-rutan för scenen läses in på nytt. */
  const [rev, setRev] = useState(0);
  return (
    <div className="form-grid">
      <Text label="Rubrik" value={step.title} onChange={(v) => set({ title: v })} />
      {step.kind === 'story' && (
        <>
          <Text label="Vem talar? (valfritt)" value={step.speaker ?? ''} onChange={(v) => set({ speaker: v })} placeholder="Tomten" />
          <Text label="Knappens text" value={step.button ?? ''} onChange={(v) => set({ button: v })} placeholder="Fortsätt" />
          <Text label="Nej-knapp (valfri, bredvid knappen)" value={step.declineButton ?? ''} onChange={(v) => set({ declineButton: v })} placeholder="Nej, absolut inte!" />
          {step.declineButton && <Text label="Svar när man trycker Nej" value={step.declineText ?? ''} onChange={(v) => set({ declineText: v })} />}
          {step.variant === 'conversation' && (
            <Json
              label='Samtalets figurer: [{ "name": "Doktorn", "mediaId": "bild-id", "side": "left" }, { "name": "{namn}", "mediaId": "…", "side": "right" }]. Texten skrivs som "Namn: replik" per stycke; {namn} = spelarens namn. Valfritt per figur: "appear": true (syns först när den nämns eller talar), "alias" och "cue": "namn" (kliver fram vid [scen: namn]). [undertext: …] sist i en replik visar en översättning under den (rösten läser repliken).'
              value={step.cast ?? []}
              onChange={(cast) => set({ cast: (cast ?? []) as Step['cast'] })}
            />
          )}
          <label className="field">
            <span>Ingång</span>
            <select value={step.entrance ?? ''} onChange={(e) => set({ entrance: e.target.value as Step['entrance'] })}>
              <option value="">Ingen</option>
              <option value="portal">Portal: kameran åker in genom figuren till bakgrundsbilden</option>
              <option value="gate">Port: förra stegets bakgrund glider isär i två halvor</option>
            </select>
          </label>
          <Json
            label='Staden vaknar (valfritt): { "x": 22, "y": 18, "figures": ["bild-id"] }. [scen: ljus] i samtalet sprider ljus från x, y (procent) och tänder fönster; [scen: figurer] låter figurerna resa sig ur snön.'
            value={step.awaken ?? null}
            onChange={(awaken) => set({ awaken: (awaken ?? null) as Step['awaken'] })}
          />
          <Json
            label='Frost som spricker (valfritt): { "x": 41, "y": 66, "size": 30 }. Frost över punkten x, y (procent av bilden, size = procent av bredden); [scen: spricka] i samtalet får bilden att skaka svagt och frosten att spricka upp med varmt ljus.'
            value={step.frost ?? null}
            onChange={(frost) => set({ frost: (frost ?? null) as Step['frost'] })}
          />
          <Json
            label='Levande scen överst (valfritt): { "actors": [{ "name": "krampus", "mediaId": "…", "x": 30, "y": 95, "w": 20, "idle": "bob", "show": "in", "enter": "left", "acts": [{ "cue": "dans", "motion": "dance", "frames": ["…", "…"] }] }], "lights": [{ "x": 50, "y": 30 }], "snow": true }. Friställda bilder på stegets bild; handlingarna startar på [scen: namn]. Se docs/MODULES.md.'
            key={`stage-${rev}`}
            value={step.stage ?? null}
            onChange={(stage) => set({ stage: (stage ?? null) as Step['stage'] })}
          />
          <StageEffectsFields stage={step.stage ?? null} onChange={(stage) => (set({ stage }), setRev((n) => n + 1))} />
          <Json
            label='Ljusslinga runt rutan (valfritt): { "seconds": 4, "lamps": 0, "click": "", "rise": "", "finish": "" }. Släckt tills [scen: slinga] i samtalet (direkt om taggen saknas): första lampan tänds med ett klick och en ljusvåg går medurs runt rutan på seconds sekunder, sedan ett festligt avslut. lamps 0 = efter rutans storlek. Ljud ur ljudbiblioteket, tomt = lampa-klick, slinga-stegring och slinga-final.'
            value={step.garland ?? null}
            onChange={(garland) => set({ garland: (garland ?? null) as Step['garland'] })}
          />
          <label className="check">
            <input type="checkbox" checked={!!step.house} onChange={(e) => set({ house: e.target.checked })} />
            <span>Visa spelarens elevhem (sorteringshatten i en tidigare lucka) med vapen överst. {'{elevhem}'} i texten blir elevhemmets namn.</span>
          </label>
          <EffectField label="Ljud när steget visas" empty="Vyvariantens standard" value={step.enterSound ?? ''} onChange={(v) => set({ enterSound: v })} />
          <EffectField label="Ljud när knappen trycks" empty="Inget" value={step.leaveSound ?? ''} onChange={(v) => set({ leaveSound: v })} />
          {step.look === 'letter' && (
            <>
              <Lines
                label="Uggleposten: adressrader på kuvertet efter namnet (en per rad, {namn} = förnamnet)"
                value={step.envelope?.lines ?? []}
                onChange={(lines) => set({ envelope: { ...step.envelope, titles: step.envelope?.titles ?? {}, lines: lines.filter((l, i, all) => l.trim() || i < all.length - 1) } })}
              />
              <Json
                label='Titel per förnamn, t.ex. { "Frida": "Miss" }. Utan titel skrivs bara namnet.'
                value={step.envelope?.titles ?? {}}
                onChange={(titles) => set({ envelope: { ...step.envelope, lines: step.envelope?.lines ?? [], titles: (titles ?? {}) as Record<string, string> } })}
              />
              <Text
                label="Skolvapnet på brevet och kuvertet (bildens sökväg eller URL, tomt = filmens vapen, /api/protected/hogwarts/vapen-film.png; alternativ: /api/protected/hogwarts/vapen-2000.png)"
                value={step.envelope?.crest ?? ''}
                onChange={(crest) => set({ envelope: { titles: step.envelope?.titles ?? {}, lines: step.envelope?.lines ?? [], crest: crest.trim() } })}
              />
            </>
          )}
        </>
      )}
      {step.kind === 'reward' && (
        <>
          <Text label="Överrad" value={step.kicker ?? ''} onChange={(v) => set({ kicker: v })} placeholder="CHRISTMAS VOUCHER · 001" />
          <Text label="Underrubrik (under rubriken)" value={step.subtitle ?? ''} onChange={(v) => set({ subtitle: v })} />
          <Text label="Värde (t.ex. datum)" value={step.value ?? ''} onChange={(v) => set({ value: v })} />
          <Text label="Kod (privat, valfri)" value={step.code ?? ''} onChange={(v) => set({ code: v })} />
          <Text label="Giltig t.o.m. (tomt = Ingen utgångstid i Mina vouchers)" type="date" value={step.validUntil ?? ''} onChange={(v) => set({ validUntil: v || null })} />
          <Text label="Avslutande rad" value={step.footer ?? ''} onChange={(v) => set({ footer: v })} />
          <MediaField label="Bild på presentkortet (valfri)" value={step.giftMediaId ?? null} onChange={(v) => set({ giftMediaId: v })} defaultCategory="presentkort" />
          <Text label="Julklapp: etikett (valfri, t.ex. Din julklapp)" value={step.gift?.label ?? ''} onChange={(v) => set({ gift: { ...step.gift, label: v, title: step.gift?.title ?? '', text: step.gift?.text ?? '' } })} />
          <Text label="Julklapp: namn" value={step.gift?.title ?? ''} onChange={(v) => set({ gift: { ...step.gift, label: step.gift?.label ?? '', title: v, text: step.gift?.text ?? '' } })} />
          <Text label="Julklapp: beskrivning (bilden ovan visas i julklappsrutan)" value={step.gift?.text ?? ''} onChange={(v) => set({ gift: { ...step.gift, label: step.gift?.label ?? '', title: step.gift?.title ?? '', text: v } })} multiline />
          {step.variant === 'hogwarts-card' && (
            <Text label="Julklapp: handskriven hälsning under presenten (valfri, Hogwarts-julkortet)" value={step.gift?.note ?? ''} onChange={(v) => set({ gift: { label: step.gift?.label ?? '', title: step.gift?.title ?? '', text: step.gift?.text ?? '', note: v } })} />
          )}
          <Text label="Replik på kortet: figurens namn (valfri)" value={step.quote?.name ?? ''} onChange={(v) => set({ quote: { name: v, text: step.quote?.text ?? '', mediaId: step.quote?.mediaId ?? null } })} />
          <Text label="Replik på kortet: text" value={step.quote?.text ?? ''} onChange={(v) => set({ quote: { name: step.quote?.name ?? '', text: v, mediaId: step.quote?.mediaId ?? null } })} />
          <MediaField label="Replik på kortet: figurens porträtt" value={step.quote?.mediaId ?? null} onChange={(v) => set({ quote: { name: step.quote?.name ?? '', text: step.quote?.text ?? '', mediaId: v } })} defaultCategory="figurer" />
          <Text label="Hälsning sist på kortet (före avslutande rad)" value={step.closing ?? ''} onChange={(v) => set({ closing: v })} />
          <Redeemable value={step.redeemable} onChange={(v) => set({ redeemable: v })} />
          <label className="check">
            <input type="checkbox" checked={step.confetti !== false} onChange={(e) => set({ confetti: e.target.checked })} />
            <span>Konfetti när belöningen visas</span>
          </label>
          <Text label="Mina vouchers: gåvans namn (huvudrubrik, t.ex. Middag på Pinchos)" value={step.voucherTitle ?? ''} onChange={(v) => set({ voucherTitle: v })} placeholder="Tomt = julklappens namn eller rubriken" />
          <Text label="Mina vouchers: kort beskrivning (en eller två meningar)" value={step.voucherText ?? ''} onChange={(v) => set({ voucherText: v })} multiline />
          <Text label="Mina vouchers: underrubrik (kort tematisk text, inte datum eller avsändare)" value={step.voucherSubtitle ?? ''} onChange={(v) => set({ voucherSubtitle: v })} placeholder="Tomt = underrubriken eller värdet" />
          <MediaField label="Mina vouchers: bild (16:9, visar upplevelsen; tomt = bilden på presentkortet)" value={step.voucherMediaId ?? null} onChange={(v) => set({ voucherMediaId: v })} defaultCategory="presentkort" />
          <Text label="Mina vouchers: giltig från (valfri, med Giltig t.o.m. blir det ett intervall)" type="date" value={step.validFrom ?? ''} onChange={(v) => set({ validFrom: v || null })} />
          <Text label="Mina vouchers: bokat datum (valfri, visas som egen rad)" type="date" value={step.bookedDate ?? ''} onChange={(v) => set({ bookedDate: v || null })} />
          <GreetingFields value={step.greeting ?? null} onChange={(greeting) => set({ greeting })} />
          <PropFields value={step.prop ?? null} onChange={(prop) => set({ prop })} />
          <SpecialFields value={step.special ?? null} onChange={(special) => set({ special })} />
          <NoticeFields value={step.notice ?? null} onChange={(notice) => set({ notice })} />
          {step.variant === 'hogwarts-card' && (
            <label className="field">
              <span>Hogwarts-julkortet: musik som tonas in när kuvertet visas</span>
              <select value={step.cardMusic ?? ''} onChange={(e) => set({ cardMusic: (e.target.value || null) as AdventureMusic | null })}>
                <option value="">Stegets musik fortsätter</option>
                {Object.entries(MUSIC).map(([k, v]) => (
                  <option key={k} value={k}>
                    {v}
                  </option>
                ))}
              </select>
            </label>
          )}
        </>
      )}
      <div className="span-all">
        <Text label="Text (tom rad = nytt stycke)" value={step.text} onChange={(v) => set({ text: v })} multiline />
      </div>
      {step.kind === 'video' && <Text label="Länk till YouTube, Dailymotion eller SVT Play (SVT Play öppnas i ny flik)" value={step.url ?? ''} onChange={(v) => set({ url: v })} />}
      {step.kind === 'video' && (
        <label className="check">
          <input type="checkbox" checked={!!step.fit} onChange={(e) => set({ fit: e.target.checked })} />
          <span>Höjdanpassad filmruta (fit, rekommenderas för nya videosteg)</span>
        </label>
      )}
      {step.kind === 'video' && (
        <>
          <Text type="number" label="Klippet börjar (sekunder in i filmen, valfritt, bara YouTube)" value={step.clipStart == null ? '' : String(step.clipStart)} onChange={(v) => set({ clipStart: v.trim() === '' ? null : Math.max(0, Math.round(Number(v) || 0)) })} />
          <Text type="number" label="Klippet slutar (sekunder in i filmen, valfritt, bara YouTube)" value={step.clipEnd == null ? '' : String(step.clipEnd)} onChange={(v) => set({ clipEnd: v.trim() === '' ? null : Math.max(1, Math.round(Number(v) || 0)) })} />
          <Text type="number" label="Ljudet tonas ut före slutet (sekunder, valfritt, kräver slut, bara YouTube)" value={step.clipFade == null ? '' : String(step.clipFade)} onChange={(v) => set({ clipFade: v.trim() === '' ? null : Math.min(30, Math.max(0, Number(v) || 0)) })} />
          <Text label="Extraklipp: länk till YouTube eller Dailymotion (valfritt, visas mellan filmrutan och knappen)" value={step.bonus?.url ?? ''} onChange={(v) => set({ bonus: { kicker: step.bonus?.kicker ?? '', text: step.bonus?.text ?? '', url: v } })} />
          <Text label="Extraklipp: rubrikrad (t.ex. en fråga)" value={step.bonus?.kicker ?? ''} onChange={(v) => set({ bonus: { kicker: v, text: step.bonus?.text ?? '', url: step.bonus?.url ?? '' } })} />
          <Text label="Extraklipp: länktext (gärna med klippets längd)" value={step.bonus?.text ?? ''} onChange={(v) => set({ bonus: { kicker: step.bonus?.kicker ?? '', text: v, url: step.bonus?.url ?? '' } })} />
        </>
      )}
      {step.kind === 'video' && (
        <label className="check">
          <input type="checkbox" checked={!!step.fit} onChange={(e) => set({ fit: e.target.checked })} />
          <span>Höjdanpassad filmruta (fit, rekommenderas för nya videosteg)</span>
        </label>
      )}
      {step.kind === 'video' && (
        <>
          <Text label="Observationsfråga om klippet (valfri, måste besvaras rätt för att gå vidare)" value={step.question ?? ''} onChange={(v) => set({ question: v })} />
          {!!step.question && (
            <Text
              label="Svar, ett per rad (2–4). Skriv * först på det rätta"
              multiline
              value={(step.options ?? []).map((o, i) => (i === step.correct ? `*${o}` : o)).join('\n')}
              onChange={(v) => {
                const lines = v.split('\n').slice(0, 4);
                const star = lines.findIndex((l) => l.trim().startsWith('*'));
                set({ options: lines.map((l) => l.replace(/^\s*\*\s*/, '')), correct: star < 0 ? null : star });
              }}
            />
          )}
        </>
      )}
      {(step.kind === 'video' || step.kind === 'chest' || step.kind === 'quiz' || step.kind === 'score' || step.kind === 'gift') && <Text label={step.kind === 'gift' ? 'Uppmaning under paketet' : step.kind === 'quiz' ? 'Knappen efter sista frågan' : 'Knappens text'} value={step.button ?? ''} onChange={(v) => set({ button: v })} />}
      {step.kind === 'choice' && (
        <>
          <Text label="Fråga (valfri)" value={step.question ?? ''} onChange={(v) => set({ question: v })} />
          <Text
            label="Alternativ, ett per rad (2–4): Alternativ | svaret som visas när det valts | värde i belöningen ({val}, tomt = alternativet) | beskrivning"
            multiline
            value={(step.alternatives ?? [])
              .map((a) => {
                const cols = [a.label, a.reply, a.value ?? '', a.text ?? ''];
                while (cols.length > 1 && !cols[cols.length - 1]) cols.pop();
                return cols.join(' | ');
              })
              .join('\n')}
            onChange={(v) =>
              set({
                alternatives: v
                  .split('\n')
                  .slice(0, 4)
                  .map((l) => {
                    const [label = '', reply = '', value = '', ...text] = l.split('|').map((s) => s.trim());
                    return { label, reply, value, text: text.join(' | ') };
                  }),
              })
            }
          />
          <Text label="Knappens text" value={step.button ?? ''} onChange={(v) => set({ button: v })} placeholder="Fortsätt" />
        </>
      )}
      {step.kind === 'recap' && <RecapFields step={step} set={set} />}
      {step.kind === 'sorting' && <Text label="Knappen efter resultatet" value={step.button ?? ''} onChange={(v) => set({ button: v })} />}
      {(step.kind === 'sorting' || step.kind === 'potion' || step.kind === 'spells' || step.kind === 'map') && <MagicFields step={step} set={set} />}
      {step.kind === 'rebus' && <RebusFields step={step} set={set} />}
      {step.kind === 'quiz' && <QuizFields step={step} set={set} />}
      {step.kind === 'sequence' && (
        <>
          <Text label="Vem talar? (figurens namn)" value={step.speaker ?? ''} onChange={(v) => set({ speaker: v })} placeholder="Doktorn" />
          <Text label="Knappens text" value={step.button ?? ''} onChange={(v) => set({ button: v })} placeholder="Fortsätt" />
          <Json label="Tonföljder, en per omgång (reglagens nummer från 0): [[0,2,1,3],[4,1,3,0,2,4]]" value={step.sequences ?? []} onChange={(v) => set({ sequences: (v ?? []) as number[][] })} />
          <Text label="Antal reglage (3–6)" value={String(step.tones ?? 5)} onChange={(v) => set({ tones: Math.min(6, Math.max(3, Number(v) || 5)) })} />
          <Json label='Figurens repliker ("Namn: text" i vyn Dansgolv; wrongs = fel i tur och ordning): { "intro": "", "rounds": ["efter omgång 1", "…"], "wrong": "", "wrongs": [], "done": "" }' value={step.lines ?? { intro: '', rounds: [], wrong: '', done: '' }} onChange={(v) => set({ lines: v as Step['lines'] })} />
          <Text label="Musik när allt är löst (ljud-id i biblioteket, valfritt)" value={step.doneAudioId ?? ''} onChange={(v) => set({ doneAudioId: v.trim() || null })} />
          <label className="field">
            <span>Klang</span>
            <select value={step.toneStyle ?? 'sonic'} onChange={(e) => set({ toneStyle: e.target.value as 'sonic' | 'klocka' | 'ljud' })}>
              <option value="sonic">Mjuk synton (standard)</option>
              <option value="klocka">Klockspel</option>
              <option value="ljud">Ljudreglage: varje reglage spelar en effekt (långsam, jämn takt)</option>
            </select>
          </label>
          {step.toneStyle === 'ljud' && <Json label='Ljudreglage (3–6, antalet ersätter Antal reglage): [{ "label": text, "mediaId": bild som studsar, "sound": effekt ur biblioteket }]' value={step.pads ?? []} onChange={(pads) => set({ pads: pads ?? [] })} />}
          <Text label="Meddelande vid fel ton" value={step.wrongText ?? ''} onChange={(v) => set({ wrongText: v })} placeholder="Frekvensen slog fel – försök igen!" />
          <EffectField label="Ljud vid fel ton" empty="Standard (trött pip)" value={step.wrongSound ?? ''} onChange={(v) => set({ wrongSound: v })} />
          <EffectField label="Ljud efter klarad omgång" empty="Standard (TARDIS-spakar)" value={step.roundSound ?? ''} onChange={(v) => set({ roundSound: v })} />
          <Text label="Takt i uppspelningen, ms per steg (vyvarianten Dansgolv; 0 = standard)" type="number" value={String(step.beatMs ?? 0)} onChange={(v) => set({ beatMs: Math.min(3000, Math.max(0, Number(v) || 0)) })} />
          <Text label="Dialog när allt är klart (Namn: replik, tom rad = nytt stycke; valfri)" value={step.afterDialog ?? ''} onChange={(v) => set({ afterDialog: v })} multiline />
          <Json label='Figurer i dialogen efteråt: [{ "name": "Anden", "mediaId": "bild-id", "side": "left" }]' value={step.afterCast ?? []} onChange={(afterCast) => set({ afterCast: afterCast ?? [] })} />
        </>
      )}
      {step.kind === 'memory' && (
        <>
          <Json
            label='Brickor (2–10 par): [{ "id", "label": namn, "image": bild-id i biblioteket eller /sökväg, "icon": symbol om bild saknas, "sound": effekt när paret hittas }]'
            value={step.cards ?? []}
            onChange={(cards) => set({ cards: (cards ?? []) as Step['cards'] })}
          />
          <EffectField label="Ljud när en bricka vänds" empty="Inget" value={step.flipSound ?? ''} onChange={(v) => set({ flipSound: v })} />
          <div className="span-all">
            <Text label="Text när alla par är hittade" value={step.found ?? ''} onChange={(v) => set({ found: v })} multiline />
          </div>
          <Text label="Knappens text" value={step.button ?? ''} onChange={(v) => set({ button: v })} placeholder="Fortsätt" />
        </>
      )}
      {step.kind === 'video' && (
        <>
          <Json key={`stage-${rev}`} label='Tv-scen för vyvarianten tv (samma format som samtalets levande scen) eller null' value={step.stage ?? null} onChange={(stage) => set({ stage: (stage ?? null) as Step['stage'] })} />
          <StageEffectsFields stage={step.stage ?? null} onChange={(stage) => (set({ stage }), setRev((n) => n + 1))} />
        </>
      )}
      {step.kind === 'guess' && (
        <>
          <Json label='Figurer att välja mellan (2–6): [{ "name", "mediaId": porträtt, "wrong": svaret vid fel val }]' value={step.people ?? []} onChange={(people) => set({ people: people ?? [] })} />
          <Json
            label='Omgångar: [{ "clues": [1–4 ledtrådar], "correct": figurens nummer (0 = första), "reply": texten vid rätt svar, "mediaId", "sound": effekt, "motion": hop/sway/shake/glow }]'
            value={step.cases ?? []}
            onChange={(cases) => set({ cases: cases ?? [] })}
          />
          <Text label="Text när alla är avslöjade" value={step.found ?? ''} onChange={(v) => set({ found: v })} />
          <Text label="Knappens text" value={step.button ?? ''} onChange={(v) => set({ button: v })} placeholder="Fortsätt" />
        </>
      )}
      {step.kind === 'find' && (
        <>
          <Json label='Prydnader (2–10): [{ "name", "mediaId": bild, "x", "y": mitten i % av bilden, "w": bredd i %, "hint": ledtråd, "reply": text vid fynd, "sound": effekt }]' value={step.items ?? []} onChange={(items) => set({ items: items ?? [] })} />
          <Json label='Ljus som tänds efter hand: [{ "x", "y": i % av bilden, "c": "#ffd98a", "s": storlek }]' value={step.lights ?? []} onChange={(lights) => set({ lights: lights ?? [] })} />
          <label className="field">
            <span>Läge</span>
            <select value={step.mode ?? ''} onChange={(e) => set({ mode: e.target.value as '' | 'drift' })}>
              <option value="">Ljus i mörkret (som lucka 14)</option>
              <option value="drift">Drift: ljus bild där sakerna svävar och fångas med klick</option>
            </select>
          </label>
          <Json label='Avledare (0–8, samma form som prydnaderna): går att klicka på och svarar med reply, men räknas inte' value={step.decoys ?? []} onChange={(decoys) => set({ decoys: decoys ?? [] })} />
          <MediaField label="Liten bild som följer ljusskenet (t.ex. en lykta, valfri)" value={step.glowMediaId ?? null} onChange={(v) => set({ glowMediaId: v })} defaultCategory="figurer" />
          <Text label="Inledning före start (valfri, visas med knappen Börja)" value={step.intro ?? ''} onChange={(v) => set({ intro: v })} multiline />
          <label className="check">
            <input type="checkbox" checked={!!step.finale} onChange={(e) => set({ finale: e.target.checked })} />
            <span>Den sista prydnaden går att hitta först när alla andra är hittade</span>
          </label>
          <Text label="Text när allt är hittat" value={step.found ?? ''} onChange={(v) => set({ found: v })} />
          <Text label="Knappens text" value={step.button ?? ''} onChange={(v) => set({ button: v })} placeholder="Fortsätt" />
        </>
      )}
      {step.kind === 'explore' && (
        <>
          <Json label='Platser (2–10): [{ "id": "a", "name", "mediaId": bild eller null, "x", "y": mitten i % av bilden, "text": samtalet som "Namn: replik" per stycke ([undertext: …] och [ljud: namn] går bra), "sound": effekt, "clue": ledtråd som samlas i listan, "required": true }]' value={step.places ?? []} onChange={(places) => set({ places: places ?? [] })} />
          <Json label='Samtalets figurer (valfritt): [{ "name": "Pelle", "mediaId": "bild-id", "side": "left" }]' value={step.cast ?? []} onChange={(cast) => set({ cast: (cast ?? []) as Step['cast'] })} />
          <label className="check">
            <input type="checkbox" checked={!!step.labels} onChange={(e) => set({ labels: e.target.checked })} />
            <span>Visa platsernas namn (annars "?" tills platsen besökts)</span>
          </label>
          <Json label='Slutfråga när alla obligatoriska platser är besökta (valfri, null = ingen): { "question", "options": [2–5], "correct": 0, "wrong": text vid fel, "right": text vid rätt }' value={step.final ?? null} onChange={(final) => set({ final: final ?? null })} />
          <Text label="Text när allt är utforskat" value={step.found ?? ''} onChange={(v) => set({ found: v })} />
          <Text label="Knappens text" value={step.button ?? ''} onChange={(v) => set({ button: v })} placeholder="Fortsätt" />
        </>
      )}
      {step.kind === 'toss' && (
        <>
          <MediaField label="Saken som kastas (bild, används när Växlande saker är tomma)" value={step.itemMediaId ?? null} onChange={(v) => set({ itemMediaId: v })} defaultCategory="figurer" />
          <Json label='Växlande saker mellan kasten (0–6): [{ "name", "mediaId" }]' value={step.items ?? []} onChange={(items) => set({ items: items ?? [] })} />
          <Text label="Antal kast (3–8)" type="number" value={String(step.throws ?? 5)} onChange={(v) => set({ throws: Math.min(8, Math.max(3, Number(v) || 5)) })} />
          <Text label="Lyckade kast som krävs (0 = alla kast)" type="number" value={String(step.goal ?? 0)} onChange={(v) => set({ goal: Math.min(8, Math.max(0, Number(v) || 0)) })} />
          <Json label='Fullträffszon på mätaren (0–100): { "from": 55, "to": 75 }. Under from = för kort (ny chans), över to = för långt (räknas)' value={step.zone ?? { from: 55, to: 75 }} onChange={(zone) => set({ zone: zone as Step['zone'] })} />
          <Json label='Korta repliker: { "short": [], "hit": [], "long": [] }' value={step.lines ?? { short: [], hit: [], long: [] }} onChange={(lines) => set({ lines: lines as Step['lines'] })} />
          <EffectField label="Ljud vid kast" empty="Inget" value={step.sounds?.throw ?? ''} onChange={(v) => set({ sounds: { ...NO_SOUNDS, ...step.sounds, throw: v } })} />
          <EffectField label="Ljud vid fullträff" empty="Inget" value={step.sounds?.hit ?? ''} onChange={(v) => set({ sounds: { ...NO_SOUNDS, ...step.sounds, hit: v } })} />
          <EffectField label="Ljud vid för kort eller för långt" empty="Inget" value={step.sounds?.miss ?? ''} onChange={(v) => set({ sounds: { ...NO_SOUNDS, ...step.sounds, miss: v } })} />
          <Text label="Enhet för längden (t.ex. meter)" value={step.unit ?? 'meter'} onChange={(v) => set({ unit: v })} />
          <Text label="Längd vid full kraft (visas som resultat)" type="number" value={String(step.range ?? 50)} onChange={(v) => set({ range: Math.max(1, Number(v) || 50) })} />
          <Text label="Mätarens fart (1–3)" type="number" value={String(step.speed ?? 2)} onChange={(v) => set({ speed: Math.min(3, Math.max(1, Math.round(Number(v)) || 2)) })} />
          <Text label="Text när målet är nått" value={step.found ?? ''} onChange={(v) => set({ found: v })} />
          <Text label="Knappens text" value={step.button ?? ''} onChange={(v) => set({ button: v })} placeholder="Fortsätt" />
        </>
      )}
      {step.kind === 'bins' && (
        <>
          <Json label='Lådor (2–4): [{ "name", "mediaId": bild eller null }]' value={step.bins ?? []} onChange={(bins) => set({ bins: bins ?? [] })} />
          <Json label='Saker på bandet (4–12): [{ "name", "mediaId": bild eller null, "bin": lådans nummer (0 = första), "reply": text när den lagts rätt, "sound": effekt }]' value={step.items ?? []} onChange={(items) => set({ items: items ?? [] })} />
          <Lines label="Repliker vid fel låda (en per rad)" value={step.wrongLines ?? []} onChange={(wrongLines) => set({ wrongLines })} />
          <EffectField label="Bandets ljud när en ny sak kommer" empty="Inget" value={step.beltSound ?? ''} onChange={(v) => set({ beltSound: v })} />
          <Text label="Text när allt är sorterat" value={step.found ?? ''} onChange={(v) => set({ found: v })} />
          <Text label="Knappens text" value={step.button ?? ''} onChange={(v) => set({ button: v })} placeholder="Fortsätt" />
        </>
      )}
      {step.kind === 'stations' && (
        <>
          <Json label='Samtalets figurer (stegets text är ett inledande samtal, Namn: replik): [{ "name": "Mrs Cratchit", "mediaId": "bild-id", "side": "left" }]' value={step.cast ?? []} onChange={(cast) => set({ cast: (cast ?? []) as Step['cast'] })} />
          <Json label='Handgrepp (1–5): [{ "type": "drag" | "stir" | "timing" | "sweep", "title", "prompt", "mediaId", "doneMediaId", "targetMediaId", "toolMediaId", "coverMediaId", "items": [{ "name", "mediaId", "line" }], "count", "zone": { "from", "to" }, "lines": { "start", "done", "misses": [] }, "sounds": { "drop", "work", "done", "miss" } }]' value={step.stations ?? []} onChange={(stations) => set({ stations: stations ?? [] })} />
          <Text label="Dialog när allt är klart (Namn: replik, tom rad = nytt stycke; valfri)" value={step.afterDialog ?? ''} onChange={(v) => set({ afterDialog: v })} multiline />
          <Json label='Figurer i dialogen efteråt: [{ "name": "Anden", "mediaId": "bild-id", "side": "left" }]' value={step.afterCast ?? []} onChange={(afterCast) => set({ afterCast: afterCast ?? [] })} />
          <Text label="Text när allt är klart" value={step.found ?? ''} onChange={(v) => set({ found: v })} />
          <Text label="Knappens text" value={step.button ?? ''} onChange={(v) => set({ button: v })} placeholder="Fortsätt" />
        </>
      )}
      {step.kind === 'melody' && (
        <>
          <label className="field">
            <span>Klang</span>
            <select value={step.tone ?? 'speldosa'} onChange={(e) => set({ tone: e.target.value as 'speldosa' | 'orgel' | 'pizzicato' })}>
              <option value="speldosa">Speldosa</option>
              <option value="orgel">Orgel</option>
              <option value="pizzicato">Pizzicato</option>
            </select>
          </label>
          <Json label='Omgångar (1–6): [{ "notes": [[midinot, slag], …] (t.ex. [60, 1] = C i ett slag), "tempo": slag per minut, "options": [2–4 titlar], "correct": 0, "reply": text vid rätt, "hint": ledtråd }]' value={step.rounds ?? []} onChange={(rounds) => set({ rounds: rounds ?? [] })} />
          <Lines label="Repliker vid fel svar (en per rad)" value={step.wrongLines ?? []} onChange={(wrongLines) => set({ wrongLines })} />
          <Text label="Text när alla melodier är klara" value={step.found ?? ''} onChange={(v) => set({ found: v })} />
          <Text label="Knappens text" value={step.button ?? ''} onChange={(v) => set({ button: v })} placeholder="Fortsätt" />
        </>
      )}
      {step.kind === 'score' && <ScoreFields step={step} set={set} />}
      {step.kind === 'puzzle' && <PuzzleFields step={step} set={set} />}
      {step.kind === 'logic' && <LogicFields step={step} set={set} />}
      {step.kind === 'chest' && (
        <div className="span-all">
          <ChestAnswer step={step} steps={steps} />
          <LockFields value={step.lock ?? null} onChange={(lock) => set({ lock })} />
          <Lines label="Ledtrådar som kan begäras (en per rad, i ordning)" value={step.hints ?? []} onChange={(hints) => set({ hints })} />
        </div>
      )}
      {(step.kind === 'rebus' || step.kind === 'puzzle' || step.kind === 'logic') && <SymbolField value={step.symbol ?? null} onChange={(symbol) => set({ symbol })} />}
      {(step.kind === 'rebus' || step.kind === 'puzzle' || step.kind === 'logic') && (
        <label className="field">
          <span>Siffra till kistan</span>
          <select value={step.digit ?? ''} onChange={(e) => set({ digit: e.target.value === '' ? null : Number(e.target.value) })}>
            <option value="">Ingen</option>
            {Array.from({ length: 10 }, (_, n) => (
              <option key={n}>{n}</option>
            ))}
          </select>
        </label>
      )}
      <label className="field">
        <span>Bakgrund</span>
        <select value={step.scene} onChange={(e) => set({ scene: e.target.value as AdventureScene })}>
          {Object.entries(SCENES).map(([k, v]) => (
            <option key={k} value={k}>
              {v}
            </option>
          ))}
        </select>
      </label>
      <label className="field">
        <span>Musik</span>
        <select value={step.music} onChange={(e) => set({ music: e.target.value as AdventureMusic })}>
          {Object.entries(MUSIC).map(([k, v]) => (
            <option key={k} value={k}>
              {v}
            </option>
          ))}
        </select>
      </label>
      <label className="field">
        <span>Atmosfärsljud</span>
        <select value={step.ambience ?? ''} onChange={(e) => set({ ambience: e.target.value })}>
          <option value="">Inget</option>
          {Object.entries(AMBIENCES).map(([k, v]) => (
            <option key={k} value={k}>
              {v.label}
            </option>
          ))}
        </select>
      </label>
      <Text label="Musikens start i spåret, sekunder (valfri, 0 = från början)" type="number" value={String(step.musicStart ?? 0)} onChange={(v) => set({ musicStart: Math.min(600, Math.max(0, Number(v) || 0)) })} />
      <Text label="Musikens volym i steget, procent (valfri, 100 = spårets vanliga nivå)" type="number" value={String(step.musicVolume ?? 100)} onChange={(v) => set({ musicVolume: v.trim() === '' || !Number.isFinite(Number(v)) ? 100 : Math.min(200, Math.max(0, Math.round(Number(v)))) })} />
      <label className="field">
        <span>Rutans utseende</span>
        <select value={step.look ?? 'box'} onChange={(e) => set({ look: e.target.value as Step['look'] })}>
          <option value="box">Vanlig ruta</option>
          <option value="letter">Pergamentbrev med uggla och kuvert</option>
          <option value="parchment">Pergament</option>
        </select>
      </label>
      {hasVariants(step.kind) && (
        <label className="field">
          <span>Vyvariant</span>
          <select value={step.variant ?? ''} onChange={(e) => set({ variant: e.target.value })}>
            <option value="">Temats standardvy</option>
            {Object.entries(VARIANTS[step.kind]).map(([k, v]) => (
              <option key={k} value={k}>
                {v}
              </option>
            ))}
          </select>
        </label>
      )}
      <AnswerSoundField label="Ljud vid rätt svar" correct value={step.okSound ?? ''} onChange={(v) => set({ okSound: v })} />
      <AnswerSoundField label="Ljud vid fel svar" correct={false} value={step.failSound ?? ''} onChange={(v) => set({ failSound: v })} />
      <MediaField label="Egen bakgrundsbild (valfri)" value={step.mediaId} onChange={(v) => set({ mediaId: v })} defaultCategory="innehåll" />
      <MediaField label="Bakgrund bakom bilden (valfri)" value={step.backdropMediaId ?? null} onChange={(v) => set({ backdropMediaId: v })} defaultCategory="innehåll" />
      <MediaField label="Egen figur ovanför rutan (valfri)" value={step.figureMediaId ?? null} onChange={(v) => set({ figureMediaId: v })} defaultCategory="innehåll" />
      <Text label="Animation i bildram överst (valfri, namn i /julmotiv, t.ex. slade). Visas över scenens bild" value={step.banner ?? ''} onChange={(v) => set({ banner: v.trim().toLowerCase() })} />
      <MediaField label="Egen musik (valfri)" kind="audio" value={step.audioId} onChange={(v) => set({ audioId: v })} defaultCategory="ljud" />
      {step.music.startsWith('shrek-') && !step.audioId && (
        <p className="muted span-all">
          Shrek-musiken är upphovsrättsskyddad och följer inte med. Lägg in din egen kopia som Egen musik här, eller i{' '}
          <code>protected/shrek/</code> (filnamn i protected/shrek/LASMIG.md). Saknas filen är det tyst.
        </p>
      )}
      {step.music.startsWith('hp-') && !step.audioId && (
        <p className="muted span-all">
          Harry Potter-musiken är upphovsrättsskyddad och följer inte med. Lägg in din egen kopia som Egen musik här, eller som{' '}
          <code>protected/hp/{step.music.slice(3)}.mp3</code> (npm run music:hp). Saknas filen är det tyst (ingen annan musik spelas i stället).
        </p>
      )}
    </div>
  );
}

/**
 * Rader som "bild | anvisning | beskrivning", t.ex. "🛏️ | −S" eller "/kunglig/rebus-ara.svg | | röd ara".
 * Bilden är en emoji eller en sökväg till en bild i public. Text utan bild skrivs med ett T: först, t.ex. "T:+".
 */
const glyphsToText = (g: RebusGlyph[]) =>
  g.map((x) => [x.pic || (x.text ? `T:${x.text}` : ''), x.mark, x.alt ?? ''].join(' | ').replace(/(\s*\|\s*)+$/, '')).join('\n');
const textToGlyphs = (v: string): RebusGlyph[] =>
  v.split('\n').map((line) => {
    const [main = '', mark = '', alt = ''] = line.split('|').map((x) => x.trim());
    return main.startsWith('T:') ? { pic: '', text: main.slice(2).trim(), mark, alt } : { pic: main, text: '', mark, alt };
  });

/**
 * Fälten för sorteringshatten, trolldrycken, trollformlerna och kartan. Listorna med objekt redigeras som JSON;
 * servern prövar allt när luckan sparas.
 */
function MagicFields({ step, set }: { step: Step; set: (p: Partial<Step>) => void }) {
  const digitAndHints = (
    <>
      <div className="span-all">
        <Lines label="Ledtrådar som kan begäras (en per rad, i ordning)" value={step.hints ?? []} onChange={(hints) => set({ hints })} />
      </div>
      <SymbolField value={step.symbol ?? null} onChange={(symbol) => set({ symbol })} />
    </>
  );
  if (step.kind === 'sorting')
    return (
      <>
        <Json label='Frågor: [{ "text", "options": [{ "text", "result": resultatets id }] }]' value={step.prompts} onChange={(prompts) => set({ prompts })} />
        <Json label='Resultat: [{ "id", "title", "text", "color": "#rrggbb", "icon", "crest": bild t.ex. /hogwarts/vapen-gryffindor.svg }]' value={step.results} onChange={(results) => set({ results })} />
      </>
    );
  if (step.kind === 'potion')
    return (
      <>
        <div className="span-all">
          <Text label="Receptet (tom rad = nytt stycke)" value={step.recipe ?? ''} onChange={(v) => set({ recipe: v })} multiline />
        </div>
        <Json label='Ingredienser: [{ "id", "name", "icon", "color": "#rrggbb" }]' value={step.ingredients} onChange={(ingredients) => set({ ingredients })} />
        <Text
          label="Rätt ordning: ingrediensernas id, med komma emellan"
          value={Array.isArray(step.answer) ? step.answer.join(', ') : ''}
          onChange={(v) => set({ answer: v.split(',').map((x) => x.trim()).filter(Boolean) })}
        />
        {digitAndHints}
      </>
    );
  if (step.kind === 'spells')
    return (
      <>
        <Json label='Situationer: [{ "situation", "icon", "options": [formler], "correct": index, "effect": light|levitate|unlock|summon|disarm|sparkle }]' value={step.rounds} onChange={(rounds) => set({ rounds })} />
        {digitAndHints}
      </>
    );
  return (
    <>
      <Json label='Lösenord (valfritt, null = inget): { "prompt", "options": [...], "correct": index }' value={step.unlock ?? null} onChange={(unlock) => set({ unlock })} />
      <Json label='Platser: [{ "id", "name", "x": 0–100, "y": 0–140, "who": vem som är där, "outside": true/false }]' value={step.places} onChange={(places) => set({ places })} />
      <Json label='Fotspår: [{ "who", "points": [[x, y], …] }]' value={step.trails ?? []} onChange={(trails) => set({ trails })} />
      <div className="span-all">
        <Lines label="Ledtrådar som visas på kartan (en per rad)" value={step.clues ?? []} onChange={(clues) => set({ clues })} />
      </div>
      <Text label="Vägval (vyvariant Följ fotspåren): startplatsens id" value={step.start ?? ''} onChange={(v) => set({ start: v.trim() })} />
      <Json label='Vägval: gångar mellan platser, [["a", "b"], …]' value={step.links ?? []} onChange={(links) => set({ links: (links ?? []) as [string, string][] })} />
      <Text
        label="Vägval: rätt väg, platsernas id i ordning med komma emellan (först start, sist gömstället; tomt = vanlig karta)"
        value={(step.route ?? []).join(', ')}
        onChange={(v) => set({ route: v.split(',').map((x) => x.trim()).filter(Boolean) })}
      />
      <Text label="Gömstället: platsens id" value={typeof step.answer === 'string' ? step.answer : ''} onChange={(v) => set({ answer: v.trim() })} />
      <div className="span-all">
        <Text label="Text när gömstället hittats" value={step.found ?? ''} onChange={(v) => set({ found: v })} multiline />
      </div>
      {digitAndHints}
    </>
  );
}

/** Effekterna i den levande scenen (stage.effects) som formulärfält i stället för rå JSON. Visas bara när scenen finns. */
const EFFECT_KINDS: Record<StageEffect['kind'], string> = {
  smoke: 'Rök ur en skorsten',
  glow: 'Varmt sken (fönster, lykta, brasa)',
  paws: 'Tassavtryck',
  static: 'Tv-brus',
  picture: 'Bild som tonas in (t.ex. i en tv-ruta)',
  avalanche: 'Snöras',
  burst: 'Glittrande utbrott',
  snow: 'Snöfall i ytan',
  dark: 'Mörker med stearinljus',
  quake: 'Skakning',
  ghost: 'Spöklikt ljus (kallt, blekt, svävar)',
  warm: 'Värme (kall och mörk till varm på 4 s)',
  portal: 'Portal (virvel av ljus)',
  grain: 'Filmkorn och repor',
  countdown: 'Nedräkning som rusar mot noll (Portkey)',
  vortex: 'Magisk virvel som suger in scenen (Portkey)',
  hum: 'Surr: scenen vibrerar svagt och ett magiskt surr slingar',
};
const NO_SOUNDS = { throw: '', hit: '', miss: '' };
const newEffect = (): StageEffect => ({ kind: 'glow', x: 40, y: 40, w: 20, h: 20, mediaId: null, show: '', hide: '', z: 1, skew: 0, crt: false });
function StageEffectsFields({ stage, onChange }: { stage: Step['stage']; onChange: (s: Step['stage']) => void }) {
  if (!stage) return null;
  const effects = stage.effects ?? [];
  const put = (next: StageEffect[]) => onChange({ ...stage, effects: next });
  const edit = (i: number, patch: Partial<StageEffect>) => put(effects.map((e, j) => (j === i ? { ...e, ...patch } : e)));
  const num = (v: string, fallback: number) => (Number.isFinite(Number(v)) && v.trim() !== '' ? Number(v) : fallback);
  return (
    <fieldset className="adv-step span-all">
      <legend>Effekter i scenen (ytor i procent av bilden; show och hide = scenhändelser, tomt = hela tiden)</legend>
      {effects.map((e, i) => (
        <div key={i} className="form-grid">
          <label className="field">
            <span>Effekt {i + 1}</span>
            <select value={e.kind} onChange={(ev) => edit(i, { kind: ev.target.value as StageEffect['kind'] })}>
              {(Object.keys(EFFECT_KINDS) as StageEffect['kind'][]).map((k) => (
                <option key={k} value={k}>
                  {EFFECT_KINDS[k]}
                </option>
              ))}
            </select>
          </label>
          <Text label="Vänster (x, %)" type="number" value={String(e.x)} onChange={(v) => edit(i, { x: num(v, e.x) })} />
          <Text label="Topp (y, %)" type="number" value={String(e.y)} onChange={(v) => edit(i, { y: num(v, e.y) })} />
          <Text label="Bredd (%)" type="number" value={String(e.w)} onChange={(v) => edit(i, { w: num(v, e.w) })} />
          <Text label="Höjd (%)" type="number" value={String(e.h)} onChange={(v) => edit(i, { h: num(v, e.h) })} />
          <Text label="Lager (0–30)" type="number" value={String(e.z)} onChange={(v) => edit(i, { z: Math.round(num(v, e.z)) })} />
          <Text label="Lutning (grader)" type="number" value={String(e.skew)} onChange={(v) => edit(i, { skew: num(v, e.skew) })} />
          <Text label="Visas vid scenhändelsen" value={e.show} onChange={(v) => edit(i, { show: v.trim() })} />
          <Text label="Döljs vid scenhändelsen" value={e.hide} onChange={(v) => edit(i, { hide: v.trim() })} />
          {e.kind === 'picture' && (
            <>
              <MediaField label="Bild" value={e.mediaId} onChange={(v) => edit(i, { mediaId: v })} defaultCategory="figurer" />
              <label className="check">
                <input type="checkbox" checked={e.crt} onChange={(ev) => edit(i, { crt: ev.target.checked })} />
                <span>Slås på som en gammal tv</span>
              </label>
            </>
          )}
          <button type="button" className="btn btn--small btn--ghost" onClick={() => put(effects.filter((_, j) => j !== i))}>
            Ta bort effekten
          </button>
        </div>
      ))}
      <button type="button" className="btn btn--small btn--ghost" disabled={effects.length >= 24} onClick={() => put([...effects, newEffect()])}>
        Lägg till effekt
      </button>
    </fieldset>
  );
}

/** Ett JSON-fält. Ändringen sparas först när texten är giltig JSON. */
function Json({ label, value, onChange }: { label: string; value: unknown; onChange: (v: unknown) => void }) {
  const [text, setText] = useState(() => JSON.stringify(value ?? null, null, 2));
  const [bad, setBad] = useState(false);
  return (
    <label className="field span-all">
      <span>{label}</span>
      <textarea
        rows={Math.min(16, text.split('\n').length + 1)}
        value={text}
        spellCheck={false}
        style={{ fontFamily: 'monospace', fontSize: '0.85rem' }}
        onChange={(e) => {
          setText(e.target.value);
          try {
            onChange(JSON.parse(e.target.value));
            setBad(false);
          } catch {
            setBad(true);
          }
        }}
      />
      {bad && <small className="form-error">Ogiltig JSON – ändringen sparas inte förrän den är rättad.</small>}
    </label>
  );
}

function SymbolField({ value, onChange }: { value: AdventureSymbol | null; onChange: (v: AdventureSymbol | null) => void }) {
  return (
    <>
      <label className="field">
        <span>Symbol till symbollåset</span>
        <input list="adv-symbols" value={value?.icon ?? ''} placeholder="Ingen (t.ex. crown eller 🎄)" onChange={(e) => onChange(e.target.value.trim() ? { icon: e.target.value.trim(), name: value?.name ?? '' } : null)} />
        <datalist id="adv-symbols">
          {ICONS.map((i) => (
            <option key={i} value={i} />
          ))}
        </datalist>
      </label>
      {value && <Text label="Symbolens namn (visas när den hittas)" value={value.name} onChange={(name) => onChange({ ...value, name })} placeholder="Kronan · Margaret" />}
    </>
  );
}

/** Stegtyper som kan ge en siffra eller symbol till kistan (samma som isDigitKind på servern). */
const CODE_KINDS = ['rebus', 'puzzle', 'logic', 'potion', 'spells', 'map'];
const stepName = (s: Step, steps: Step[]) => `steg ${steps.indexOf(s) + 1}${s.title ? `, ${s.title}` : ''}`;

/**
 * Rätt kod för kistan (alla kistor och kodlås, oavsett tema och vyvariant). Bara i admin: facit lämnar aldrig
 * spelarens API. Sifferlås: koden räknas ut av stegens siffror i ordning (skrivskyddad). Symbollås: manuellt
 * inställd kombination (redigeras i fältet Rätt kod nedan).
 */
function ChestAnswer({ step, steps }: { step: Step; steps: Step[] }) {
  if (step.lock) {
    const given = steps.filter((s) => CODE_KINDS.includes(s.kind) && s.symbol);
    return (
      <fieldset className="adv-step">
        <legend>Rätt kod (facit, visas bara för admin)</legend>
        <p className="muted">Källa: manuellt inställd i symbollåset nedan. Hjulen i ordning:</p>
        <ol>
          {step.lock.labels.map((label, i) => (
            <li key={i}>
              {label || `Hjul ${i + 1}`}: <SymbolIcon symbol={step.lock!.answer[i] ?? ''} /> {step.lock!.answer[i] ? symbolLabel(step.lock!.answer[i]) : '(saknas)'}
            </li>
          ))}
        </ol>
        <p className="muted">
          Symbolerna delas ut av: {given.length ? given.map((s) => `${stepName(s, steps)} (${symbolLabel(s.symbol!.icon)})`).join('; ') : 'inga steg ännu'}.
        </p>
      </fieldset>
    );
  }
  const given = steps.filter((s) => CODE_KINDS.includes(s.kind) && typeof s.digit === 'number');
  return (
    <fieldset className="adv-step">
      <legend>Rätt kod (facit, visas bara för admin)</legend>
      <label className="field">
        <span>Automatisk kod (räknas ut, skrivskyddad)</span>
        <input readOnly value={given.map((s) => s.digit).join('') || '(inga siffror ännu)'} />
      </label>
      <p className="muted">Källa: siffrorna i stegen, i stegens ordning: {given.length ? given.map((s) => `${s.digit} från ${stepName(s, steps)}`).join('; ') : 'inga steg har en siffra ännu'}.</p>
    </fieldset>
  );
}

function LockFields({ value, onChange }: { value: Lock | null; onChange: (v: Lock | null) => void }) {
  const csv = (v: string) => v.split(',').map((x) => x.trim());
  return (
    <fieldset className="adv-step">
      <legend>Symbollås (valfritt, ersätter sifferlåset)</legend>
      <label className="check">
        <input type="checkbox" checked={!!value} onChange={(e) => onChange(e.target.checked ? { labels: ['', '', ''], options: ['angel', 'crown', 'tiara', 'star', 'bell', 'snowflake'], answer: ['', '', ''] } : null)} />
        <span>Kistan har symbollås</span>
      </label>
      {value && (
        <div className="form-grid">
          <Text label="Hjulens etiketter (kommaseparerade, i ordning)" value={value.labels.join(', ')} onChange={(v) => onChange({ ...value, labels: csv(v) })} />
          <Text label={`Symboler på hjulen (kommaseparerade). Ikoner: ${ICONS.join(', ')} eller emoji`} value={value.options.join(', ')} onChange={(v) => onChange({ ...value, options: csv(v) })} />
          <Text label="Rätt kod, manuell: rätt symbol per hjul (kommaseparerade, i hjulens ordning, visas aldrig för mottagaren)" value={value.answer.join(', ')} onChange={(v) => onChange({ ...value, answer: csv(v) })} />
        </div>
      )}
    </fieldset>
  );
}

function LogicFields({ step, set }: { step: Step; set: (p: Partial<Step>) => void }) {
  const categories = step.categories ?? [];
  const solution = step.solution ?? [];
  const csv = (v: string) => v.split(',').map((x) => x.trim());
  const setCategory = (i: number, c: Partial<Category>) => set({ categories: categories.map((x, j) => (j === i ? { ...x, ...c } : x)) });
  return (
    <div className="span-all">
      <strong>Kategorier</strong>
      <p className="muted small">2–4 kategorier med lika många saker (2–6). Första kategorin blir raderna. Mottagaren markerar ✓ och ✗ i rutnät och väljer sin lösning; facit skickas först när pusslet är löst.</p>
      {categories.map((c, i) => (
        <div key={i} className="adv-part">
          <Text label={`Kategori ${i + 1}`} value={c.name} onChange={(name) => setCategory(i, { name })} />
          <Text label="Saker (kommaseparerade)" value={c.items.join(', ')} onChange={(v) => setCategory(i, { items: csv(v) })} />
          <button type="button" className="icon-btn danger" disabled={categories.length <= 2} onClick={() => set({ categories: categories.filter((_, j) => j !== i), solution: solution.map((r) => r.filter((_, k) => k !== i - 1)) })} aria-label={`Ta bort kategori ${i + 1}`}>
            ✕
          </button>
        </div>
      ))}
      <button type="button" className="btn btn--small" disabled={categories.length >= 4} onClick={() => set({ categories: [...categories, { name: '', items: categories[0]?.items.map(() => '') ?? [] }], solution: solution.map((r) => [...r, '']) })}>
        + Kategori
      </button>
      <strong>Facit</strong>
      {(categories[0]?.items ?? []).map((item, x) => (
        <div key={x} className="adv-part">
          <span className="field">
            <span>{item || `Rad ${x + 1}`}</span>
          </span>
          {categories.slice(1).map((c, k) => (
            <label key={k} className="field">
              <span>{c.name || `Kategori ${k + 2}`}</span>
              <select
                value={solution[x]?.[k] ?? ''}
                onChange={(e) => {
                  const rows = (categories[0]?.items ?? []).map((_, r) => categories.slice(1).map((__, kk) => solution[r]?.[kk] ?? ''));
                  rows[x][k] = e.target.value;
                  set({ solution: rows });
                }}
              >
                <option value="">Välj</option>
                {c.items.map((it) => (
                  <option key={it}>{it}</option>
                ))}
              </select>
            </label>
          ))}
        </div>
      ))}
      <Lines label="Ledtrådar som visas direkt (en per rad)" value={step.clues ?? []} onChange={(clues) => set({ clues })} />
      <Lines label="Extra ledtrådar som kan begäras (en per rad, i ordning)" value={step.hints ?? []} onChange={(hints) => set({ hints })} />
    </div>
  );
}

function RebusFields({ step, set }: { step: Step; set: (p: Partial<Step>) => void }) {
  const parts = step.parts ?? [];
  const setPart = (i: number, p: Partial<Part>) => set({ parts: parts.map((x, j) => (j === i ? { ...x, ...p } : x)) });
  const letters = parts.map((p) => [...p.answer].filter((c) => /[\p{L}\p{N}]/u.test(c))[p.pick - 1]?.toLocaleUpperCase('sv-SE') ?? '?').join(' ');
  return (
    <div className="span-all">
      <Text
        label="Bildrebus på en rad (valfri). En del per rad: bild | anvisning, t.ex. 🛏️ | −S. Text i stället för bild: T:+"
        multiline
        value={glyphsToText(step.glyphs ?? [])}
        onChange={(v) => set({ glyphs: textToGlyphs(v) })}
      />
      <strong>Bildledtrådar</strong>
      <p className="muted small">Varje bild har ett eget svar som ger en bokstav till lösningen. Bokstäverna får ligga i blandad ordning.</p>
      {parts.map((p, i) => (
        <div key={i} className="adv-part">
          <Text label="Bild (emoji)" value={p.picture} onChange={(v) => setPart(i, { picture: v })} />
          <Text label="Ledtråd" value={p.caption} onChange={(v) => setPart(i, { caption: v })} />
          <Text label="Svar" value={p.answer} onChange={(v) => setPart(i, { answer: v })} />
          <Text label="Bokstav nr" type="number" value={String(p.pick)} onChange={(v) => setPart(i, { pick: Math.max(1, Number(v) || 1) })} />
          <button type="button" className="icon-btn danger" onClick={() => set({ parts: parts.filter((_, j) => j !== i) })} aria-label={`Ta bort bildledtråd ${i + 1}`}>
            ✕
          </button>
        </div>
      ))}
      {parts.length > 0 && <p className="info small">Bokstäverna blir: {letters}</p>}
      {parts.length > 0 && (
        <Text
          label="Text när alla bildledtrådar är lösta (valfri). Då visas bokstäverna, texten och svarsfältet först när alla bilder är lösta."
          multiline
          value={step.afterText ?? ''}
          onChange={(v) => set({ afterText: v })}
        />
      )}
      <button type="button" className="btn btn--small" disabled={parts.length >= 20} onClick={() => set({ parts: [...parts, { picture: '', caption: '', answer: '', pick: 1 }] })}>
        + Bildledtråd
      </button>
      <Lines label="Godkända lösningar (en per rad, visas aldrig i förväg)" value={step.answers ?? []} onChange={(answers) => set({ answers })} />
      <Lines label="Ledtrådar som kan begäras (en per rad, i ordning)" value={step.hints ?? []} onChange={(hints) => set({ hints })} />
    </div>
  );
}

function PuzzleFields({ step, set }: { step: Step; set: (p: Partial<Step>) => void }) {
  const pairs = step.pairs ?? [];
  const setPair = (i: number, p: Partial<{ slot: string; item: string; mediaId: string | null }>) => set({ pairs: pairs.map((x, j) => (j === i ? { ...x, ...p } : x)) });
  return (
    <div className="span-all">
      <strong>Platser och rätt placering</strong>
      <p className="muted small">Mottagaren ser platserna i ordning och sakerna i bokstavsordning. Placeringen skickas först när pusslet är löst.</p>
      {pairs.map((p, i) => (
        <div key={i} className="adv-part">
          <Text label={`Plats ${i + 1}`} value={p.slot} onChange={(v) => setPair(i, { slot: v })} />
          <Text label="Hör hemma här" value={p.item} onChange={(v) => setPair(i, { item: v })} />
          <MediaField label="Bild på saken (valfri)" value={p.mediaId ?? null} onChange={(v) => setPair(i, { mediaId: v })} defaultCategory="innehåll" />
          <button type="button" className="icon-btn danger" disabled={pairs.length <= 2} onClick={() => set({ pairs: pairs.filter((_, j) => j !== i) })} aria-label={`Ta bort plats ${i + 1}`}>
            ✕
          </button>
        </div>
      ))}
      <button type="button" className="btn btn--small" disabled={pairs.length >= 8} onClick={() => set({ pairs: [...pairs, { slot: '', item: '' }] })}>
        + Plats
      </button>
      <Lines label="Ledtrådar som visas direkt (en per rad)" value={step.clues ?? []} onChange={(clues) => set({ clues })} />
      <Lines label="Extra ledtrådar som kan begäras (en per rad, i ordning)" value={step.hints ?? []} onChange={(hints) => set({ hints })} />
      <label className="field">
        <span>Layout</span>
        <select value={step.layout ?? ''} onChange={(e) => set({ layout: e.target.value as Step['layout'] })}>
          <option value="">Under varandra (standard)</option>
          <option value="split">Ledtrådar till vänster, pussel till höger (desktop)</option>
        </select>
      </label>
      <strong>Figur som kommenterar (valfritt)</strong>
      <p className="muted small">Figurens repliker ersätter den inbyggda återkopplingen och läses upp med inspelad röst. [undertext: …] sist i en replik visar en översättning under den.</p>
      <Json
        label='Figur med avatar: [{ "name": "Mr. Bean", "mediaId": "bild-id", "side": "left" }]'
        value={step.cast ?? []}
        onChange={(cast) => set({ cast: (cast ?? []) as Step['cast'] })}
      />
      <Text label='Replik när pusslet är löst (en replik, eller en sekvens: stycken med "Namn: replik" för figurerna ovan, [undertext: …], [ljud: effekt], [vänta: sekunder]; Fortsätt visas när sekvensen spelats klart)' value={step.okLine ?? ''} onChange={(okLine) => set({ okLine })} multiline />
      <Lines label="Repliker vid fel försök (en per rad, i tur och ordning, börjar om)" value={step.failLines ?? []} onChange={(failLines) => set({ failLines })} />
    </div>
  );
}

function QuizFields({ step, set }: { step: Step; set: (p: Partial<Step>) => void }) {
  const questions = step.questions ?? [];
  const setQ = (i: number, p: Partial<Question>) => set({ questions: questions.map((x, j) => (j === i ? { ...x, ...p } : x)) });
  const swap = (i: number) => set({ questions: questions.map((x, j) => (j === i - 1 ? questions[i] : j === i ? questions[i - 1] : x)) });
  return (
    <div className="span-all">
      <label className="check">
        <input type="checkbox" checked={step.firs !== false} onChange={(e) => set({ firs: e.target.checked })} />
        <span>Dansande granar på var sida om rutan (oberoende av temat)</span>
      </label>
      <strong>Frågor</strong>
      <p className="muted small">
        Fyra alternativ per fråga. Facit, Alberts ledtråd och kommentarerna skickas först när de behövs. Ring en vän (Sprak) bygger sitt samtal kring rätt alternativ
        automatiskt.
      </p>
      {questions.map((q, i) => (
        <fieldset key={q.id} className="adv-step">
          <legend>Fråga {i + 1}</legend>
          <div className="form-grid">
            <div className="span-all">
              <Text label="Fråga" value={q.question} onChange={(v) => setQ(i, { question: v })} />
            </div>
            {q.options.map((o, k) => (
              <Text key={k} label={`Alternativ ${'ABCD'[k]}`} value={o} onChange={(v) => setQ(i, { options: q.options.map((x, j) => (j === k ? v : x)) })} />
            ))}
            <label className="field">
              <span>Rätt svar</span>
              <select value={q.correct} onChange={(e) => setQ(i, { correct: Number(e.target.value) })}>
                {['A', 'B', 'C', 'D'].map((l, k) => (
                  <option key={l} value={k}>
                    {l}
                  </option>
                ))}
              </select>
            </label>
            <div className="span-all">
              <Text label="Ledtråd för livlinan Ledtråd / Fråga Albert (hjälper utan att säga svaret)" value={q.albert} onChange={(v) => setQ(i, { albert: v })} multiline />
            </div>
            <Text label="Kommentar vid rätt svar (valfri)" value={q.right} onChange={(v) => setQ(i, { right: v })} />
            <Text label="Kommentar vid fel svar (valfri)" value={q.wrong} onChange={(v) => setQ(i, { wrong: v })} />
            <div className="span-all">
              <Text label="Sprak: egen replik om frågan i Ring en vän (valfri, sägs före hans svar)" value={q.sprak ?? ''} onChange={(v) => setQ(i, { sprak: v })} multiline />
            </div>
            <div className="span-all">
              <Text label="Ljudklipp (valfritt, musikquiz): adress till ljudfilen, t.ex. /julljud/lu-santa-lucia.mp3 eller /api/media/<id>/file" value={q.audio ?? ''} onChange={(v) => setQ(i, { audio: v })} />
            </div>
            <label>
              Klippet börjar (sekunder)
              <input type="number" min={0} step={0.5} value={q.audioStart ?? 0} onChange={(e) => setQ(i, { audioStart: Number(e.target.value) || 0 })} />
            </label>
            <label>
              Klippet slutar (sekunder, 0 = 20 s efter start)
              <input type="number" min={0} step={0.5} value={q.audioEnd ?? 0} onChange={(e) => setQ(i, { audioEnd: Number(e.target.value) || 0 })} />
            </label>
          </div>
          <div className="row">
            <button type="button" className="icon-btn" disabled={i === 0} onClick={() => swap(i)} aria-label={`Flytta upp fråga ${i + 1}`}>
              ↑
            </button>
            <button type="button" className="icon-btn danger" disabled={questions.length === 1} onClick={() => confirm('Ta bort frågan?') && set({ questions: questions.filter((_, j) => j !== i) })} aria-label={`Ta bort fråga ${i + 1}`}>
              ✕
            </button>
          </div>
        </fieldset>
      ))}
      <button type="button" className="btn btn--small" disabled={questions.length >= 15} onClick={() => set({ questions: [...questions, newQuestion()] })}>
        + Fråga
      </button>
    </div>
  );
}

function ScoreFields({ step, set }: { step: Step; set: (p: Partial<Step>) => void }) {
  return (
    <>
      <Text label="Minst antal rätt (alla rundor)" type="number" value={String(step.pass ?? 1)} onChange={(v) => set({ pass: Math.max(1, Number(v) || 1) })} />
      <Text label="Knappen för nytt försök" value={step.retryButton ?? ''} onChange={(v) => set({ retryButton: v })} placeholder="Försök igen" />
      <div className="span-all">
        <Text label="Text vid godkänt (visas bara då)" value={step.passText ?? ''} onChange={(v) => set({ passText: v })} multiline />
      </div>
      <div className="span-all">
        <Text label="Text vid för få rätt" value={step.failText ?? ''} onChange={(v) => set({ failText: v })} multiline />
      </div>
      <Json
        label='Resultatintervall (valfritt, ersätter gränsen och texterna ovan): [{ "min": 0, "max": 1, "text": "Reaktion", "retry": true, "next": false }]. Varje antal rätt ska ingå i exakt ett intervall; retry = Försök igen, next = Fortsätt. Reaktionen läses upp med figurens röst.'
        value={step.bands ?? []}
        onChange={(bands) => set({ bands: (bands ?? []) as Step['bands'] })}
      />
      <Json
        label='Figur med avatar (valfritt): [{ "name": "Doktorn", "mediaId": "bild-id", "side": "left" }]'
        value={step.cast ?? []}
        onChange={(cast) => set({ cast: (cast ?? []) as Step['cast'] })}
      />
      <div className="span-all">
        <label className="check">
          <input type="checkbox" checked={!!step.review} onChange={(e) => set({ review: e.target.checked })} />
          <span>Visa vilka frågor som blev rätt och fel (rätt svar på de felbesvarade visas efter klick på Visa rätt svar)</span>
        </label>
      </div>
    </>
  );
}

interface LifelineConfig {
  fifty: number;
  phone: number;
  albert: number;
}

function LifelineFields({ value, onChange }: { value?: LifelineConfig; onChange: (v: LifelineConfig) => void }) {
  const v = value ?? { fifty: 2, phone: 1, albert: 2 };
  const num = (s: string) => Math.min(5, Math.max(0, Number(s) || 0));
  return (
    <fieldset className="adv-step">
      <legend>Livlinor i quizet (sammanlagt i alla rundor)</legend>
      <div className="form-grid">
        <Text label="50/50" type="number" value={String(v.fifty)} onChange={(s) => onChange({ ...v, fifty: num(s) })} />
        <Text label="Ring en vän (Sprak)" type="number" value={String(v.phone)} onChange={(s) => onChange({ ...v, phone: num(s) })} />
        <Text label="Ledtråd (Fråga Albert)" type="number" value={String(v.albert)} onChange={(s) => onChange({ ...v, albert: num(s) })} />
      </div>
      <p className="muted small">Livlinorna fylls på när mottagaren gör ett nytt försök efter för få rätt.</p>
    </fieldset>
  );
}

type QuizComments = { suspense?: string[]; right?: string[]; wrong?: string[] };

/** Luckans egna kommentarer. De blandas med temats och de globala standardkommentarerna. */
function CommentFields({ value, onChange }: { value?: QuizComments; onChange: (v: QuizComments) => void }) {
  const v = value ?? {};
  return (
    <fieldset className="adv-step">
      <legend>Egna kommentarer i quizet (valfritt)</legend>
      <Lines label="När svaret är låst, en per rad" value={v.suspense ?? []} onChange={(suspense) => onChange({ ...v, suspense })} />
      <Lines label="Efter rätt svar, en per rad" value={v.right ?? []} onChange={(right) => onChange({ ...v, right })} />
      <Lines label="Efter fel svar, en per rad" value={v.wrong ?? []} onChange={(wrong) => onChange({ ...v, wrong })} />
      <p className="muted small">Kommentarerna slumpas tillsammans med temats och de globala, och samma kommentar visas aldrig två gånger i rad. En kommentar skriven på själva frågan går före.</p>
    </fieldset>
  );
}

type PhoneIntro = { text: string; cast: Step['cast'] } | null;

/** Samtal som spelas när Ring en vän väljs, före ringsignalerna. Samma syntax som vyvarianten conversation. */
function PhoneIntroFields({ value, onChange }: { value?: PhoneIntro; onChange: (v: PhoneIntro) => void }) {
  const v = value ?? { text: '', cast: [] };
  return (
    <fieldset className="adv-step">
      <legend>Samtal före Ring en vän (valfritt)</legend>
      <Text label='Repliker, "Namn: replik" per stycke ({namn} = spelaren)' multiline value={v.text} onChange={(text) => onChange(text.trim() || v.cast?.length ? { ...v, text } : null)} />
      <Json label='Figurer: [{ "name": "Doktorn", "mediaId": "bild-id", "side": "left" }, { "name": "{namn}", "mediaId": null, "side": "right" }]' value={v.cast ?? []} onChange={(cast) => onChange({ ...v, cast: (cast ?? []) as Step['cast'] })} />
      <p className="muted small">Samma samtal spelas vid varje fråga. Ringsignalerna och Spraks samtal kommer direkt efter sista repliken.</p>
    </fieldset>
  );
}

function Lines({ label, value, onChange }: { label: string; value: string[]; onChange: (v: string[]) => void }) {
  return <Text label={label} multiline value={value.join('\n')} onChange={(v) => onChange(v.split('\n'))} />;
}

/** Svaren till en observationsfråga utan tomma rader; det rätta svarets plats följer med. */
function optionsOf(options: string[], correct: number | null) {
  const keep = options.map((o, i) => ({ o: o.trim(), i })).filter((x) => x.o);
  const at = keep.findIndex((x) => x.i === correct);
  return { options: keep.map((x) => x.o), correct: at < 0 ? null : at };
}

/** Tomma rader får finnas medan man skriver men sparas inte. */
export const cleanAdventure = (data: Block['data']): Block['data'] => ({
  ...data,
  steps: (data.steps as Step[]).map((s) =>
    ({
      ...s,
      ...(s.answers && { answers: s.answers.filter((x) => x.trim()) }),
      ...(s.hints && { hints: s.hints.filter((x) => x.trim()) }),
      ...(s.wrongLines && { wrongLines: s.wrongLines.filter((x) => x.trim()) }),
      ...(s.clues && { clues: s.clues.filter((x) => x.trim()) }),
      ...(s.glyphs && { glyphs: s.glyphs.filter((g) => g.pic || g.text) }),
      ...(s.lock && { lock: { ...s.lock, options: s.lock.options.filter(Boolean) } }),
      ...(s.options && optionsOf(s.options, s.correct ?? null)),
    }),
  ),
  ...(data.comments && {
    comments: Object.fromEntries(Object.entries(data.comments as QuizComments).map(([k, list]) => [k, (list ?? []).filter((x) => x.trim())])),
  }),
});

type Greeting = NonNullable<AdventureStepView['greeting']>;
/** Julhälsning på belöningskortet (valfri): kortets bild (Bild på presentkortet) blir klickbar och öppnar popupen. */
function GreetingFields({ value, onChange }: { value: Greeting | null; onChange: (v: Greeting | null) => void }) {
  const v: Greeting = value ?? { mediaId: null, title: '', button: '', lines: [], lights: null, snow: null };
  const put = (p: Partial<Greeting>) => onChange({ ...v, ...p });
  return (
    <div className="span-all adv-part">
      <strong>Julhälsning (popup, valfri)</strong>
      <p className="muted small">Bilden på presentkortet (ovan) blir klickbar och öppnar hälsningen. Replikerna läses upp i slumpad ordning med pauser medan popupen är öppen; nya repliker behöver röstfiler (docs/VOICES.md). Ljusen och snön är ytor i procent av popupbilden.</p>
      <MediaField label="Bild i popupen (visas hel, utan beskärning)" value={v.mediaId} onChange={(mediaId) => put({ mediaId })} defaultCategory="innehåll" />
      <Text label="Bildtext för skärmläsare" value={v.title} onChange={(title) => put({ title })} />
      <Text label="Knapptext (tom = Öppna din julhälsning)" value={v.button} onChange={(button) => put({ button })} />
      <Lines label="Ljud: korta repliker (en per rad, spelas slumpat)" value={v.lines} onChange={(lines) => put({ lines })} />
      <Json label='Blinkande ljus i en gran (triangel): { "x": 78, "y": 6, "w": 19, "h": 72 } eller null' value={v.lights} onChange={(lights) => put({ lights: (lights ?? null) as Greeting['lights'] })} />
      <Json label='Snö i ett fönster (rektangel): { "x": 13, "y": 9, "w": 8, "h": 33 } eller null' value={v.snow} onChange={(snow) => put({ snow: (snow ?? null) as Greeting['snow'] })} />
      <Text label="Vem talar? (namnet före replikerna under kortet)" value={v.speaker ?? ''} onChange={(speaker) => put({ speaker })} />
      <Json label='Effekter på bilden: [{ "kind": "snow" | "flame" | "fire" | "steam" | "twinkle", "x": 10, "y": 10, "w": 15, "h": 25 }]' value={v.effects ?? []} onChange={(effects) => put({ effects: (effects ?? []) as Greeting['effects'] })} />
      <Json label='Inledning när hälsningen öppnas: [{ "text": "replik", "sound": "ljud-id", "pause": 0.5 }]' value={v.intro ?? []} onChange={(intro) => put({ intro: (intro ?? []) as Greeting['intro'] })} />
      <EffectField label="Atmosfärsljud i loop medan hälsningen är öppen" empty="Inget" value={v.ambience ?? ''} onChange={(ambience) => put({ ambience })} />
      <Json label='Ljud som blandas med replikerna: ["kr-mjau-kort"]' value={v.sounds ?? []} onChange={(sounds) => put({ sounds: (sounds ?? []) as string[] })} />
      <Json label='Klickbar yta (t.ex. katten): { "x": 39, "y": 41, "w": 15, "h": 36, "label": "Klappa katten", "sounds": ["kr-mjau"], "lines": ["replik"] } eller null' value={v.hotspot ?? null} onChange={(hotspot) => put({ hotspot: (hotspot ?? null) as Greeting['hotspot'] })} />
      <Json label='Levande figurer på kortet (samma format som samtalets levande scen) eller null' value={v.stage ?? null} onChange={(stage) => put({ stage: (stage ?? null) as Greeting['stage'] })} />
      {value && (
        <button type="button" className="btn btn--small" onClick={() => onChange(null)}>
          Ta bort julhälsningen
        </button>
      )}
    </div>
  );
}

type Prop = NonNullable<AdventureStepView['prop']>;
/** Rekvisita bredvid julkortet (valfri, visas bara med julhälsning): klick skakar bilden och spelar nästa replik. */
function PropFields({ value, onChange }: { value: Prop | null; onChange: (v: Prop | null) => void }) {
  const v: Prop = value ?? { mediaId: null, label: '', hint: '', lines: [] };
  const put = (p: Partial<Prop>) => onChange({ ...v, ...p });
  const line = (i: number, p: Partial<Prop['lines'][number]>) => put({ lines: v.lines.map((l, k) => (k === i ? { ...l, ...p } : l)) });
  return (
    <div className="span-all adv-part">
      <strong>Rekvisita bredvid julkortet (valfri)</strong>
      <p className="muted small">En liten klickbar bild bredvid julhälsningens kort (t.ex. ett paket). Varje klick skakar den och spelar nästa replik i tur och ordning: ljudeffekt, valfri inspelad röst (repliken måste ha en röstfil, docs/VOICES.md) och texten under kortet.</p>
      <MediaField label="Bild (visas kvadratisk)" value={v.mediaId} onChange={(mediaId) => put({ mediaId })} defaultCategory="innehåll" />
      <Text label="Etikett under bilden (och för skärmläsare)" value={v.label} onChange={(label) => put({ label })} />
      <Text label="Text före första klicket" value={v.hint} onChange={(hint) => put({ hint })} />
      {v.lines.map((l, i) => (
        <div key={i} className="span-all adv-part">
          <Text label={`Replik ${i + 1}: text`} value={l.text} onChange={(text) => line(i, { text })} multiline />
          <EffectField label="Ljud" empty="Inget" value={l.sound} onChange={(sound) => line(i, { sound })} />
          <Text label="Inspelad röst (repliken exakt som i röstfilen, valfri)" value={l.voice} onChange={(voice) => line(i, { voice })} />
          <button type="button" className="btn btn--small" onClick={() => put({ lines: v.lines.filter((_, k) => k !== i) })}>
            Ta bort repliken
          </button>
        </div>
      ))}
      {v.lines.length < 10 && (
        <button type="button" className="btn btn--small" onClick={() => put({ lines: [...v.lines, { text: '', sound: '', voice: '' }] })}>
          Lägg till replik
        </button>
      )}
      {value && (
        <button type="button" className="btn btn--small" onClick={() => onChange(null)}>
          Ta bort rekvisitan
        </button>
      )}
    </div>
  );
}

type Special = NonNullable<AdventureStepView['special']>;
/** Specialgåva (valfri): ett litet paket under rekvisitan som öppnar en festlig popup, bara för onlyFor. */
function SpecialFields({ value, onChange }: { value: Special | null; onChange: (v: Special | null) => void }) {
  const v: Special = value ?? { mediaId: null, label: '', title: '', heading: '', text: '', emoji: '', music: null, onlyFor: [] };
  const put = (p: Partial<Special>) => onChange({ ...v, ...p });
  return (
    <div className="span-all adv-part">
      <strong>Specialgåva under rekvisitan (valfri)</strong>
      <p className="muted small">Ett litet paket under rekvisitan (kräver rekvisita). Klick öppnar en popup med rubrik och text, festmusik och studsande emoji. Rader som börjar med "• " blir en lista.</p>
      <MediaField label="Paketets bild" value={v.mediaId} onChange={(mediaId) => put({ mediaId })} defaultCategory="innehåll" />
      <Text label="Etikett under paketet" value={v.label} onChange={(label) => put({ label })} />
      <Text label="Överrubrik i popupen" value={v.title} onChange={(title) => put({ title })} />
      <Text label="Rubrik" value={v.heading} onChange={(heading) => put({ heading })} />
      <Text label="Text (tom rad = nytt stycke, • = lista)" value={v.text} onChange={(text) => put({ text })} multiline />
      <Text label="Emoji som dansar och studsar (t.ex. 🧄)" value={v.emoji} onChange={(emoji) => put({ emoji })} />
      <label className="field">
        <span>Musik när popupen är öppen</span>
        <select value={v.music ?? ''} onChange={(e) => put({ music: (e.target.value || null) as AdventureMusic | null })}>
          <option value="">Stegets musik fortsätter</option>
          {Object.entries(MUSIC).map(([k, m]) => (
            <option key={k} value={k}>
              {m}
            </option>
          ))}
        </select>
      </label>
      <Text label="Bara för (användarnamn eller visningsnamn, kommaseparerat; tomt = alla)" value={(v.onlyFor ?? []).join(', ')} onChange={(t) => put({ onlyFor: t.split(',').map((n) => n.trim()).filter(Boolean) })} />
      {value && (
        <button type="button" className="btn btn--small" onClick={() => onChange(null)}>
          Ta bort specialgåvan
        </button>
      )}
    </div>
  );
}

type Notice = NonNullable<AdventureStepView['notice']>;
/** Leveransnotis efter presenten (valfri): dyker upp efter en stund, stämplas och följs av en figurs kommentar. */
function NoticeFields({ value, onChange }: { value: Notice | null; onChange: (v: Notice | null) => void }) {
  const v: Notice = value ?? { title: '', text: '', status: '', details: '', stamp: '', delay: 7, sound: '', stampSound: '', quote: null };
  const put = (p: Partial<Notice>) => onChange({ ...v, ...p });
  const q = v.quote ?? { name: '', text: '', mediaId: null };
  return (
    <div className="span-all adv-part">
      <strong>Leveransnotis efter presenten (valfri)</strong>
      <p className="muted small">Visas en stund efter kortet, stämplas och följs av en figurs kommentar (inspelad röst, repliken måste ha en röstfil). Tom rad = nytt stycke.</p>
      <Text label="Rubrik" value={v.title} onChange={(title) => put({ title })} />
      <Text label="Text" value={v.text} onChange={(text) => put({ text })} multiline />
      <Text label="Status (fet rad i rutan)" value={v.status} onChange={(status) => put({ status })} />
      <Text label="Statusrader" value={v.details} onChange={(details) => put({ details })} multiline />
      <Text label="Stämpel (t.ex. FÖRSENAD, tom = ingen)" value={v.stamp} onChange={(stamp) => put({ stamp })} />
      <Text label="Visas efter, sekunder" type="number" value={String(v.delay)} onChange={(d) => put({ delay: Math.min(30, Math.max(0, Number(d) || 0)) })} />
      <EffectField label="Ljud när notisen visas" empty="Inget" value={v.sound} onChange={(sound) => put({ sound })} />
      <EffectField label="Ljud när stämpeln slås" empty="Inget" value={v.stampSound} onChange={(stampSound) => put({ stampSound })} />
      <Text label="Kommentar: figurens namn" value={q.name} onChange={(name) => put({ quote: { ...q, name } })} />
      <Text label="Kommentar: text" value={q.text} onChange={(text) => put({ quote: { ...q, text } })} multiline />
      <MediaField label="Kommentar: figurens porträtt" value={q.mediaId} onChange={(mediaId) => put({ quote: { ...q, mediaId } })} defaultCategory="figurer" />
      {value && (
        <button type="button" className="btn btn--small" onClick={() => onChange(null)}>
          Ta bort notisen
        </button>
      )}
    </div>
  );
}
