import { useSyncExternalStore } from 'react';
import { get, mediaUrl } from '../api';
import { castle } from './adventure/greveholm/castleAudio';
import { albert } from './adventure/albert/albertAudio';
import type { AdventureMusic, DoorContent } from '../types';
import { soundLevels } from './soundSettings';
import { audioContext, getVolume, mediaWantsSound, playVoice, releaseMedia, setVolume, type VoicePlayer } from './audioEngine';

/** Ett ljud som spelas: en ljudeffekt (HTMLAudioElement) eller en replik (VoicePlayer, audioEngine.ts). */
export type Playback = HTMLAudioElement | VoicePlayer;
/** Volym för en pågående uppspelning: ljudelement via setVolume/getVolume (iOS, se audioEngine.ts), repliker direkt. */
const volumeOfPlayback = (p: Playback) => (p instanceof HTMLMediaElement ? getVolume(p) : p.volume);
const setPlaybackVolume = (p: Playback, v: number) => (p instanceof HTMLMediaElement ? setVolume(p, v) : void (p.volume = v));

/** Färdiga inspelningar i /julljud. Källor och licenser: docs/SOUND-CREDITS.md. */
const file = (name: string) => `/julljud/${name}.mp3`;
/**
 * Doctor Who-ljud som är © BBC utan fri licens (docs/SOUND-CREDITS.md): ligger i skyddad lagring (protected/doctorwho/,
 * gitignorerad, skickas till PROD med tar-steget i docs/DEPLOYMENT.md) och kräver inloggning. Aldrig i web/public.
 */
const PROTECTED_EFFECTS = new Set(['cyberman-fotsteg', 'cyberman-rost', 'dalek-aktivering', 'dalek-brum', 'dovt-pip', 'hjartslag', 'is-spricker', 'katt-andning', 'katt-spinn', 'katt-vaknar', 'klocktorn-slag', 'klonk', 'knackning', 'nodsignal', 'platkrasch', 'snosteg', 'sonic', 'tardis-avfard', 'tardis-dorr', 'tardis-larm', 'tardis-materialisering', 'tardis-spakar', 'trott-pip']);
/** Övriga BBC Sound Effects (RemArc-licens, endast privat bruk): protected/bbc/, gitignorerad, samma hantering. */
const PROTECTED_BBC = new Set(['kj-sniff', 'vk-band-loop', 'li-klick', 'li-klocka', 'li-tivoli-loop', 'li-karusell-loop', 'li-sorl-loop', 'lu-kyrkklocka', 'lu-tandsticka', 'lu-tandsticka2', 'lu-springsteg', 'tv-pa', 'stake-klick', 'katt-jam', 'julrum-97', 'kj-kok-loop', 'kj-steg', 'kj-steg-kort', 'kj-smyg', 'kj-skratt', 'kj-visselpipa', 'kj-snoras', 'kj-boing', 'kj-duns', 'kj-klirr', 'kj-kok', 'kj-klick', 'kj-bjallror', 'kj-papper', 'kj-knack', 'kj-jam', 'kj-fras', 'cc-mynt', 'cc-hovar', 'cc-kedja-svag', 'cc-kedja-hog', 'cc-kedja-slap', 'cc-klocka-ett', 'cc-kyrkklockor', 'cc-dans-steg', 'cc-klapp', 'cc-snurr', 'cc-applad', 'cc-festmingel', 'cc-marknad', 'cc-fonster', 'cc-springsteg', 'cc-vind-stigande', 'cc-bubbel', 'cc-potatis', 'cc-mosa', 'cc-sas', 'cc-tallrik', 'cc-borsta', 'cc-golvsteg', 'cc-klockor-kort', 'liten-bjallra', 'angvissla', 'ang-puff', 'ang-stopp', 'maskin-start', 'transportband', 'mekanism', 'vk-papper', 'vk-verkstad-loop', 'vk-brasa-loop', 'vk-mekanism-loop']);
const effectFile = (name: string) =>
  PROTECTED_EFFECTS.has(name) ? `/api/protected/doctorwho/${name}.mp3` : PROTECTED_BBC.has(name) ? `/api/protected/bbc/${name}.mp3` : file(name);
/** Upphovsrättsskyddad musik (egna köpta kopior) ligger i skyddad lagring och kräver inloggning, se CLAUDE.md. */
const own = (name: string) => `/api/protected/hp/${name}.mp3`;
/** Ensam hemma-musiken (lucka 9), samma regler som ovan. */
const homeAlone = (name: string) => `/api/protected/homealone/${name}.mp3`;
export const CALENDAR_MUSIC = file('bjallerklang');
const DOOR_MUSIC = ['god-jul', 'sockerfen', 'o-tannenbaum', 'bjallerklang'].map(file);
/** Slottet har egen musik, vind och effekter, se castleAudio. */
const CASTLE = 'castle:';
const VOLUME = 0.3;
const DUCK = 0.2;

/**
 * Ljudhanterarens spår: fil och volym per musikval. Alla luckor väljer musik per steg (step.music) eller laddar upp
 * egen musik (step.audioId), och övergångarna tonas mjukt. Spår med own: true är upphovsrättsskyddad musik som inte
 * följer med projektet (Harry Potter-filmmusiken): användaren lägger in sin egen kopia. Saknas filen är det tyst och
 * det syns i konsolen och i admin – ingen annan musik spelas i stället.
 */
interface Track {
  src: string | null;
  volume?: number;
  own?: boolean;
}
const TRACKS: Record<AdventureMusic, Track> = {
  none: { src: null },
  magic: { src: file('sockerfen') },
  sneaky: { src: file('smygande') },
  triumph: { src: file('jubel') },
  circus: { src: file('cirkus'), volume: 0.15 },
  castle: { src: CASTLE },
  accordion: { src: file('bjallerklang') },
  tension: { src: file('o-tannenbaum') },
  waltz: { src: file('kv-blomstervals') },
  oratorio: { src: file('kv-jauchzet'), volume: 0.22 },
  wizard: { src: file('hw-trollkarl') },
  bells: { src: file('hw-klockor'), volume: 0.22 },
  valley: { src: file('hw-dalen') },
  weasel: { src: file('hw-vessla') },
  midnight: { src: '/api/protected/musik/midnatt.mp3', volume: 0.24 },
  dreams: { src: '/api/protected/musik/drommar.mp3', volume: 0.24 },
  journey: { src: '/api/protected/musik/fard.mp3', volume: 0.24 },
  frost: { src: '/api/protected/musik/frostvals.mp3', volume: 0.24 },
  'hp-hedwig': { src: own('hedwig'), volume: 0.22, own: true },
  'hp-sorting': { src: own('sorting'), volume: 0.26, own: true },
  'hp-potions': { src: own('potions'), volume: 0.28, own: true },
  'hp-wondrous': { src: own('wondrous'), volume: 0.22, own: true },
  'hp-christmas': { src: own('christmas'), volume: 0.24, own: true },
  // Lucka 11 (Shrek): Harry Gregson-Williams och John Powell, Shrek (Original Motion Picture Score), egna köpta kopior i protected/shrek/.
  'shrek-fairytale': { src: '/api/protected/shrek/fairytale.mp3', volume: 0.24, own: true },
  'shrek-donkey': { src: '/api/protected/shrek/donkey-meets-shrek.mp3', volume: 0.22, own: true },
  'shrek-guests': { src: '/api/protected/shrek/uninvited-guests.mp3', volume: 0.22, own: true },
  'shrek-starry': { src: '/api/protected/shrek/starry-night.mp3', volume: 0.26, own: true },
  'shrek-end': { src: '/api/protected/shrek/the-end.mp3', volume: 0.24, own: true },
  'shrek-eating-alone': { src: '/api/protected/shrek/eating-alone.mp3', volume: 0.24, own: true },
  'shrek-wrapping': { src: '/api/protected/shrek/christmas-wrapping.mp3', volume: 0.18, own: true },
  // Fritt licensierad musik (CC BY 4.0), först använd i lucka 11. Källor: docs/SOUND-CREDITS.md.
  'holiday-weasel': { src: file('holiday-weasel'), volume: 0.22 },
  'sugarplum-dark': { src: file('sugarplum-dark'), volume: 0.22 },
  frankincense: { src: file('frankincense'), volume: 0.22 },
  // Lucka 8: Kevin MacLeod, We Wish You a Merry Christmas (CC BY 3.0, samma fil som luckmusiken). Volymen ger samma upplevda nivå som holiday-weasel.
  'merry-christmas': { src: file('god-jul'), volume: 0.16 },
  // Lucka 3 (Haga): Det gule Palæs orkester, Juleaften, åh hvor er du sød / Nu er det jul igen (78-varvare). Skyddad lagring
  // (rättighetsstatus oklar, endast privat bruk), läggs i protected/musik/. Volymen ger samma upplevda nivå som holiday-weasel.
  'haga-jul': { src: '/api/protected/musik/haga-jul.mp3', volume: 0.5 },
  // Ensam hemma (lucka 9): John Williams originalmusik, användarens egna köpta kopior i protected/homealone/ (docs/SOUND-CREDITS.md).
  'ha-memory': { src: homeAlone('somewhere-in-my-memory'), volume: 0.24, own: true },
  'ha-scammed': { src: homeAlone('scammed-by-a-kindergartener'), volume: 0.24, own: true },
  'ha-trap': { src: homeAlone('setting-the-trap'), volume: 0.24, own: true },
  'ha-attack': { src: homeAlone('the-attack-on-the-house'), volume: 0.22, own: true },
  'ha-carol': { src: homeAlone('carol-of-the-bells'), volume: 0.22, own: true },
  'ha-finale': { src: homeAlone('mom-returns-and-finale'), volume: 0.24, own: true },
  // Lucka 10: The Invisibility Cloak (samma album), egen kopia i protected/hp/cloak.mp3.
  'hp-cloak': { src: own('cloak'), volume: 0.24, own: true },
  // Lucka 12 (Krampus): Kevin MacLeod (CC BY 3.0, Wikimedia Commons) och Andachtsjodler (CC BY 3.0). Källor: docs/SOUND-CREDITS.md.
  'kr-bergakungen': { src: file('kr-bergakungen'), volume: 0.22 },
  'kr-deck': { src: file('kr-deck'), volume: 0.2 },
  'kr-stilla-natt': { src: file('kr-stilla-natt'), volume: 0.22 },
  'kr-jodler': { src: file('kr-jodler'), volume: 0.22 },
  // Lucka 13 (Lucia): Kevin MacLeod (CC BY 3.0, Wikimedia Commons). Källor: docs/SOUND-CREDITS.md.
  'lu-midnatt': { src: file('lu-midnatt'), volume: 0.22 },
  'lu-helga-natt': { src: file('lu-helga-natt'), volume: 0.22 },
  // Eget speldosearrangemang (data/lucka13/verifiering/tipptapp.py), sömlös slinga på 41 s; högre nivå i filen än övriga.
  'lu-tipp-tapp': { src: file('lu-tipp-tapp'), volume: 0.12 },
  // Lucka 11 (Hogwarts, 2026-12-08): användarens egna filer i protected/hp/. Volymerna är uppmätta (BS.1770) till
  // samma upplevda nivå som övrig Hogwartsmusik; remixen (-12,8 LUFS i filen) ca 2 dB starkare som final.
  'hp-xmas': { src: own('xmas-song'), volume: 0.74, own: true },
  'hp-expecto': { src: own('expecto-patronum'), volume: 0.16, own: true },
  // Lucka 13 (Lucia), första sidan: Sankta Lucia på piano (public domain, Wikimedia Commons). Filen börjar med 22 s
  // tystnad och tonas sedan in, så att melodin kommer när Lucia presenteras; -27 LUFS som lu-midnatt.
  'lu-sankta-lucia': { src: file('lu-sankta-lucia'), volume: 0.22 },
  // Samma pianoinspelning utan tystnaden i början (berättelsen om Lucias historia, tv-inslaget), -27,5 LUFS.
  'lu-sankta-lucia-mjuk': { src: file('lu-sankta-lucia-mjuk'), volume: 0.22 },
  // Svensk julmusik från 78-varvare (CC0, Musik- och teaterbiblioteket), lucka 14.
  'sv-jul-igen': { src: file('sv-jul-igen'), volume: 0.2 },
  'sv-juldagsmorgon': { src: file('sv-juldagsmorgon'), volume: 0.2 },
  // Lucka 16 (Kevin MacLeod, CC BY 4.0, se docs/SOUND-CREDITS.md)
  'wz-vinter': { src: file('wz-vinter-reflektion'), volume: 0.19 },
  'wz-dromsk': { src: file('wz-dromsk'), volume: 0.17 },
  'wz-sagovals': { src: file('wz-sagovals'), volume: 0.22 },
  // Lucka 14, förbättringen: sömlösa slingor, -23,5 LUFS (kj-vakt CC0, kj-soldat public domain, kj-fluff CC BY 4.0).
  'kj-vakt': { src: file('kj-vakt'), volume: 0.26 },
  'kj-soldat': { src: file('kj-soldat'), volume: 0.26 },
  'kj-fluff': { src: file('kj-fluff'), volume: 0.26 },
  // Lucka 17: Spy Glass (Kevin MacLeod, CC BY), Sir Roger de Coverley (London Dance Orchestra 1924, public domain), The Holly and the Ivy (Internet Archive, CC BY 2.5); -16 LUFS.
  'cc-marley': { src: file('cc-marley'), volume: 0.2 },
  'cc-coverley': { src: file('cc-coverley'), volume: 0.2 },
  'cc-holly': { src: file('cc-holly'), volume: 0.2 },
  // Lucka 19 (Tomtens verkstad). Volymerna är mätta med ffmpeg ebur128 mot holiday-weasel (-17,4 LUFS i filen, 0,22): samma upplevda nivå. Källor: docs/SOUND-CREDITS.md.
  // Goodman (-15,4 LUFS) och Garner (+6 dB, -24,7 LUFS) i skyddad lagring (endast privat bruk); Kevin MacLeod, Hot Swing (-17,9, första 1,7 s tystnad borttagen, true peak -1,8 dBTP) och Rollin at 5 (-17,5), CC BY 4.0.
  'verkstad-swing': { src: '/api/protected/musik/verkstad-swing.mp3', volume: 0.18 },
  'verkstad-hot': { src: file('verkstad-hot'), volume: 0.234 },
  'verkstad-quiz': { src: file('verkstad-quiz'), volume: 0.22 },
  'verkstad-piano': { src: '/api/protected/musik/verkstad-piano.mp3', volume: 0.51 },
};
const volumeOf = (src: string) => Object.values(TRACKS).find((t) => t.src === src)?.volume ?? VOLUME;
const MUTE_KEY = 'adventure-muted';

/** Gemensamma ljudeffekter (web/public/julljud/<namn>.mp3) med etikett för admin, valbara i alla luckor. Se docs/MODULES.md. */
export const EFFECTS = {
  ratt: 'Rätt svar (klassisk)',
  fel: 'Fel svar (klassisk)',
  magi: 'Magi',
  riv: 'Riv',
  'trollstav-ratt': 'Trollstav: lyckad trollformel',
  'trollstav-fel': 'Trollstav: misslyckad trollformel',
  materialisering: 'Materialisering (pulserande sci-fi-sus)',
  'tardis-materialisering': 'TARDIS: materialisering (Matt Smith-eran)',
  'tardis-dorr': 'TARDIS: dörren öppnas (trädörr)',
  'tardis-avfard': 'TARDIS: avfärd (dematerialisering)',
  'tardis-larm': 'TARDIS: varningsklocka (cloister bell)',
  'tardis-larm-stark': 'TARDIS: varningsklocka, intensiv',
  nodsignal: 'Nödsignal: svagt elektroniskt pipande',
  'cyberman-fotsteg': 'Cyberman: metalliska fotsteg som närmar sig',
  'cyberman-rost': 'Cyberman: Upgrade in progress (röst)',
  'tardis-spakar': 'TARDIS-konsolen: spakar och reglage',
  snosteg: 'Fotsteg i snö',
  klonk: 'Mekaniskt klonk',
  'trott-pip': 'Trött elektroniskt pip',
  platkrasch: 'Plåt som rasar ihop',
  knackning: 'Knackning (ihålig)',
  hjartslag: 'Hjärtslag med maskinbrum',
  'dovt-pip': 'Dovt pip-pip-pip',
  sonic: 'Sonic screwdriver',
  'metall-fjarran': 'Avlägset metalliskt ljud',
  'dalek-aktivering': 'Dalek: elektronisk aktivering',
  'dalek-brum': 'Dalek: hotfullt mekaniskt brum',
  'katt-andning': 'Katt: svag andning',
  'katt-vaknar': 'Katt: försiktigt mjau och spinnande',
  'sno-knae': 'Kort knaster i snön (sätter sig på knä)',
  kladprassel: 'Prasslande vinterkläder',
  'tardis-brum': 'TARDIS: motorbrum under flygning (upprepas)',
  'maskin-startar': 'Stor gammal maskin som kommer igång: kugghjul, bälgar och stigande surr',
  'katt-spinn': 'Katt: spinner',
  'katter-spinner': 'Många katter vaknar: spinnande och mjau',
  'klocktorn-slag': 'Klocktorn: klockan slår',
  'is-spricker': 'Is som knakar och spricker',
  stenport: 'Tung stenport som skrapar upp',
  vind: 'Kall vind',
  'sigill-bryts': 'Sigill som bryts',
  'asne-skratt': 'Åsnan: hysteriskt skratt med iha-gnägg',
  'knack-tradorr': 'Tre tunga knackningar på en trädörr',
  'dorr-small': 'Trädörr som smälls igen',
  rap: 'Komiskt rap',
  boing: 'Komiskt boing',
  glidflojt: 'Glidflöjt nedåt (komiskt fall)',
  snoboll: 'Snöboll som träffar',
  'pynt-klirr': 'Glaspynt som klirrar (hängs i granen)',
  'ljus-tand': 'Julbelysning tänds med glittrande klang',
  knaper: 'Pepparkaka som knapras',
  julbjallror: 'Julbjällror (släde)',
  'dorr-knarr': 'Trädörr som knarrar upp',
  brasa: 'Sprakande brasa',
  burklock: 'Lock som skruvas av en burk',
  applad: 'Några vänner jublar och applåderar',
  'dorr-stangs': 'Trädörr som slås igen (tydlig smäll, inget knarr)',
  fniss: 'Avlägset, lekfullt fnissande som kommer närmare',
  'snosteg-kort': 'Några tunga steg i djup snö som stannar (ca 2,5 s)',
  kaos: 'Komiskt kaos: kastruller, julpynt som ramlar, boing och papper (ca 3,9 s)',
  ljusslinga: 'Mäktig ljusscen: tusentals julljus tänds i en glittrande crescendo (ca 5 s)',
  'lampa-klick': 'Tydligt klick från en strömbrytare (första lampan tänds)',
  'slinga-stegring': 'Magiskt juligt skimmer som stegras (ca 4 s, ljusvågen runt ramen)',
  'slinga-final': 'Varmt, festligt avslut med klockor och glitter',
  // Lucka 8 (Merry Christmas, Mr. Bean): ElevenLabs Sound Effects, se docs/SOUND-CREDITS.md.
  prassel: 'Julpapper som prasslar (kort)',
  'paket-ras': 'En hög julklappar som välter och ramlar i golvet',
  smallkaramell: 'Smällkaramell (Christmas cracker) som smäller',
  dorrklocka: 'Gammaldags ding-dong-dörrklocka',
  tejp: 'Tejp som dras av rullen med ett långt skrik',
  sugpropp: 'Komiskt blött sugande plopp',
  ugnsklocka: 'Ugnsklocka som plingar',
  fotsteg: 'Fotsteg inomhus som närmar sig en dörr och stannar',
  kedja: 'Säkerhetskedja på en dörr som rasslar och hakas av',
  harkla: 'En man som harklar sig (komiskt, utan ord)',
  springsteg: 'Hastiga, komiska springsteg över trägolv',
  brak: 'Komiskt brak i ett annat rum: något välter och skramlar',
  syrsor: 'Pinsam tystnad: en ensam syrsa',
  'klocka-tick': 'Armbandsur som tickar',
  nycklar: 'Nyckelknippa som rasslar',
  kassar: 'Prasslande kassar som bärs in',
  duns: 'Paket som dunsar ner på golvet',
  sax: 'Sax som klipper julpapper',
  'papper-riv': 'Julpapper som rivs upp',
  tjuvsteg: 'Tunga steg i snö som närmar sig',
  dorrknack: 'Hårda knackningar på ytterdörren',
  fras: 'Komiskt fräsande (glödhett handtag)',
  strykjarn: 'Strykjärn som rasar ner och bonkar (komiskt)',
  blaslampa: 'Blåslampa som flammar upp',
  fargburk: 'Färgburk som träffar (komiskt bonk)',
  polissiren: 'Polissirener som närmar sig',
  skapbil: 'Skåpbil på tomgång och bildörrar som slår igen',
  penna: 'Penna som bockar av på papper (kort)',
  // Lucka 10 (Harry Potter: Mysteriet i Hogwarts hemliga korridorer), ElevenLabs Sound Effects och temats egna filer.
  'fotsteg-sten': 'Fotsteg i en stenkorridor',
  viskningar: 'Mystiska viskningar',
  'dorr-knarr-hp': 'Tung trädörr som knarrar upp (Hogwarts)',
  trollformel: 'Trollformel: sus och glittrande klang',
  'poltergeist-fniss': 'Poltergeist som fnissar',
  lejonvral: 'Lejonvrål',
  gravling: 'Grävling som grymtar',
  ornskri: 'Örnskri',
  ormvas: 'Orm som väser',
  'kort-vand': 'Bricka eller kort som vänds',
  'ljus-tands': 'Ljus som tänds ett efter ett',
  celesta: 'Celesta (magisk klang)',
  uggla: 'Uggla som hoar',
  pizzakartong: 'Pizzakartong som öppnas',
  tugga: 'Nöjt tuggande (pizza)',
  'buzz-steg': 'Dörr som flyger upp och tunga, arga steg',
  skivrepa: 'Skivrepa, musiken tvärstannar',
  'polissiren-bort': 'Polissirener som kör iväg och tonar bort',
  'skapbil-start': 'Skåpbil som startar och kör iväg',
  // Lucka 12 (Krampus), ElevenLabs Sound Effects.
  'kr-kedjor': 'Tunga kedjor som rasslar i snön',
  'kr-kyrkklocka': 'Kyrkklocka i en alpby på avstånd (tre slag)',
  'kr-skallror': 'Krampus koklockor som skramlar',
  'kr-vral': 'Monstervrål som blir en hostattack (komiskt)',
  'kr-nysning': 'Jättenysning (komisk)',
  'kr-snoras': 'Snö som rasar från ett tak (duns)',
  'kr-tramp': 'Klumpiga klövar i djup snö som snubblar',
  'kr-slade': 'Släde med bjällror som far iväg (och ett avlägset skrik)',
  // Lucka 13 (Lucia): ElevenLabs Sound Effects.
  'lu-tagsteg': 'Luciatåget: mjuka steg på stengolv och prasslande särkar',
  'lu-nysning': 'Liten tomtenysning',
  'lu-blas-ut': 'Alla ljus blåses ut på en gång',
  'lu-falsksang': 'Falsk tomtesång, en lång ton som spricker',
  'lu-kaos': 'Tumult i luciatåget: knuffar, fniss och en ljusstake som skramlar',
  'paket-skak': 'Ett julpaket som skakas: något skramlar och piper inuti',
  'kr-mjau': 'Katt: glatt mjau (Strudel von Bisse)',
  'kr-mjau-kort': 'Katt: litet kvittrande mrrp',
  'kr-spinn': 'Katt: mjukt spinnande (slinga)',
  // Lucka 13 (Lucia), riktiga inspelningar ur BBC Sound Effects (protected/bbc/).
  'lu-kyrkklocka': 'Katedralklocka som slår fem',
  'lu-tandsticka': 'Tändsticka som tänds',
  'lu-tandsticka2': 'Tändsticka som tänds (en till)',
  'lu-springsteg': 'Någon springer på stengolv och stannar',
  // Pelle Svanslös (lucka 14)
  'tv-pa': 'Tjock-tv slås på: klick, duns, avmagnetisering och knastrande brus (ca 4,6 s)',
  'stake-klick': 'Elljusstake: sex klick från en strömbrytare, ett per ljus (ca 2 s)',
  'katt-jam': 'Katt: ett jamande (riktig inspelning)',
  // Lucka 14, förbättringen: riktiga inspelningar (BBC i protected/bbc/, kj-riv CC0 i julljud/).
  'kj-steg': 'Mjuka steg i snö (riktig inspelning, ca 3,6 s)',
  'kj-steg-kort': 'Några mjuka steg i snö (ca 1,8 s)',
  'kj-smyg': 'Smygande steg (ca 3,4 s)',
  'kj-skratt': 'Fnissande skratt (ca 2,9 s)',
  'kj-visselpipa': 'Glidflöjt nedåt (ca 1,4 s)',
  'kj-snoras': 'Snöras med en duns efter 0,8 s (ca 3,2 s)',
  'kj-boing': 'Boing, fjäder (ca 1,7 s)',
  'kj-duns': 'Duns inifrån huset (ca 1,3 s)',
  'kj-klirr': 'Klirr av glas och porslin (ca 1,9 s)',
  'kj-kok': 'Kökslivet: fräs och porslin (ca 8 s)',
  'kj-klick': 'Strömbrytare klickar (0,3 s)',
  'kj-bjallror': 'Julbjällror (ca 4,5 s)',
  'kj-papper': 'Julklappspapper som prasslar (ca 3,5 s)',
  'kj-riv': 'Papper som rivs (kort)',
  'kj-knack': 'Knackningar på en dörr (ca 1,4 s)',
  'kj-jam': 'Katt: ett jamande (ca 1,2 s)',
  'kj-sniff': 'Katt: en kort sniffning (0,3 s, ur BBC 07011208, kräver lyssning)',
  'kj-fras': 'Katt: ett fräsande (ca 1,8 s)',
  'kj-dorr': 'Lucka 14: en dörr som knarrar upp, dämpad (samma ljud som dorr-knarr)',
  'li-klick': 'Lyckohjul: en pinne mot visaren (riktig inspelning, mycket kort)',
  'li-klocka': 'Ringklocka vid vinst (riktig inspelning, ca 2,4 s)',
  // Lucka 16 (Weasley): befintliga filer i julljud/ som saknade register och därför var tysta som [ljud:]-taggar.
  'hw-vingslag': 'Uggla: vingslag när ugglan kommer och lyfter',
  'hw-kattuggla': 'Uggla: ett kort, lågt hoande (tawny owl)',
  'hw-kuvert': 'Kuvert som landar',
  'hw-pergament': 'Pergament som viks ut',
  'hw-swoosh': 'Magisk svepning (swoosh)',
  'hw-vingar': 'Vingslag',
  'gh-wooo': 'Spöklikt wooo',
  'wz-mjau': 'Katt: glatt mjau, högre nivå (samma fil som kr-mjau)',
  // Lucka 20 (Nightmare): befintliga filer i julljud/ som saknade register och därför var tysta.
  'gh-spoke': 'Spökhund: tecknat spökljud (ca 2,8 s)',
  'gh-fniss': 'Tecknat fniss (ca 1 s)',
  'gh-vind': 'Ylande vind (ca 6 s)',
  'gh-klocka': 'Golvur (ca 6 s)',
  'gh-roster': 'Tecknade spökröster (ca 6,5 s)',
  'slade-bjallror': 'Slädbjällror (ca 3 s)',
  'slade-vind': 'Svag vintervind (ca 6 s)',
  'slade-hohoho': 'Tomten: ho ho ho (ca 1,6 s)',
  // Lucka 17 (BBC RemArc i protected/bbc, endast privat bruk; cc-skratt-scrooge är CC0)
  'cc-mynt': 'Mynt i en kassalåda',
  'cc-hovar': 'Hansomvagn och hästhovar på kullersten',
  'cc-kedja-svag': 'Kedja, svagt släpande',
  'cc-kedja-hog': 'Kedjor som rasslar kraftigt',
  'cc-kedja-slap': 'Kedja som släpas',
  'cc-klocka-ett': 'Kyrkklocka, ett slag med efterklang',
  'cc-kyrkklockor': 'Kyrkklockor ringer',
  'cc-klockor-kort': 'Kyrkklockor, kort',
  'cc-brasa-kort': 'Brasan flammar upp, kort',
  'cc-dans-steg': 'Stamp på trägolv (danssteg)',
  'cc-klapp': 'Handklapp',
  'cc-snurr': 'Tygsvep (snurr)',
  'cc-applad': 'Applåder',
  'cc-festmingel': 'Festmingel med glas och skratt',
  'cc-marknad': 'Marknadsliv',
  'cc-fonster': 'Skjutfönster som öppnas',
  'cc-springsteg': 'Springande steg på sten',
  'cc-vind-stigande': 'Vind som tilltar',
  'cc-bubbel': 'Kastrull som kokar',
  'cc-potatis': 'Potatis plumsar ner i grytan',
  'cc-mosa': 'Ett mjukt kladdigt tryck (mosning)',
  'cc-sas': 'Visp i skål',
  'cc-tallrik': 'Porslin ställs på träbord',
  'cc-borsta': 'Ett borsttag mot sten',
  'cc-golvsteg': 'Ett steg på trägolv',
  'cc-skratt-scrooge': 'Scrooge skrattar (glad gammal man)',
  // Lucka 19 (Tomtens verkstad): riktiga inspelningar ur BBC Sound Effects (protected/bbc/, endast privat bruk), utdrag normaliserade till -21 LUFS.
  'liten-bjallra': 'Liten bjällra, ett pling (ca 2,4 s)',
  angvissla: 'Ångvissla, kort (ca 0,9 s)',
  'ang-puff': 'Ångventil: en kort puff (ca 2 s)',
  'ang-stopp': 'Ångpump som stannar (ca 4 s)',
  'maskin-start': 'Maskin som startar och går igång (ca 3,6 s)',
  transportband: 'Transportband som rullar (ca 3 s)',
  mekanism: 'Mekanism: kugghjul som går (ca 5 s)',
  'vk-papper': 'Paketpapper som viks (ca 3,2 s)',
} as const;
export type Effect = keyof typeof EFFECTS;
const isEffect = (name: string): name is Effect => name in EFFECTS;
/** Volym per effekt (före ljudinställningen); standard 0.7. Lägre för effekter som spelas över musik. */
const EFFECT_VOLUME: Partial<Record<Effect, number>> = { magi: 0.35, 'li-klick': 0.35, 'li-klocka': 0.4, 'tv-pa': 0.5, 'stake-klick': 0.4, 'katt-jam': 0.3, 'trollstav-ratt': 0.5, 'trollstav-fel': 0.45, materialisering: 0.5, 'tardis-materialisering': 0.6, 'tardis-avfard': 0.6, 'tardis-dorr': 0.8, 'tardis-larm': 0.55, 'tardis-larm-stark': 0.85, nodsignal: 0.35, 'cyberman-fotsteg': 0.8, 'cyberman-rost': 0.9, 'tardis-spakar': 0.6, snosteg: 0.5, klonk: 0.7, 'trott-pip': 0.5, platkrasch: 0.6, knackning: 0.7, hjartslag: 0.8, 'dovt-pip': 0.35, sonic: 0.6, 'metall-fjarran': 0.3, 'dalek-aktivering': 0.6, 'dalek-brum': 0.45, 'katt-andning': 0.35, 'katt-vaknar': 0.45, 'sno-knae': 0.5, kladprassel: 0.6, 'tardis-brum': 0.35, 'maskin-startar': 0.55, 'katt-spinn': 0.5, 'katter-spinner': 0.55, 'klocktorn-slag': 0.7, 'is-spricker': 0.6, stenport: 0.7, vind: 0.4, 'sigill-bryts': 0.6, 'asne-skratt': 0.6, 'knack-tradorr': 0.75, 'dorr-small': 0.6, rap: 0.55, boing: 0.5, glidflojt: 0.5, snoboll: 0.6, 'pynt-klirr': 0.5, 'ljus-tand': 0.55, knaper: 0.6, julbjallror: 0.5, 'dorr-knarr': 0.6, brasa: 0.4, burklock: 0.6, applad: 0.45, 'dorr-stangs': 0.75, fniss: 0.45, 'snosteg-kort': 0.6, kaos: 0.6, ljusslinga: 0.8, 'lampa-klick': 0.8, 'slinga-stegring': 0.6, 'slinga-final': 0.7, prassel: 0.6, 'paket-ras': 1, smallkaramell: 0.75, dorrklocka: 0.55, tejp: 0.5, sugpropp: 0.7, ugnsklocka: 0.5, fotsteg: 0.8, kedja: 0.9, harkla: 0.45, springsteg: 0.85, brak: 0.35, syrsor: 0.35, 'klocka-tick': 0.6, nycklar: 0.9, kassar: 1, duns: 0.9, sax: 1, 'papper-riv': 0.85, tjuvsteg: 0.6, dorrknack: 0.75, fras: 0.6, strykjarn: 0.65, blaslampa: 0.55, fargburk: 0.65, polissiren: 0.4, skapbil: 0.55, penna: 0.45 , 'fotsteg-sten': 0.55, viskningar: 0.45, 'dorr-knarr-hp': 0.6, trollformel: 0.5, 'poltergeist-fniss': 0.5, lejonvral: 0.45, gravling: 0.55, ornskri: 0.4, ormvas: 0.45, 'kort-vand': 0.4, 'ljus-tands': 0.5, celesta: 0.5, uggla: 0.5, pizzakartong: 0.7, tugga: 0.75, 'buzz-steg': 0.85, skivrepa: 0.6, 'polissiren-bort': 0.45, 'skapbil-start': 0.55, 'kr-kedjor': 0.6, 'kr-kyrkklocka': 0.5, 'kr-skallror': 0.55, 'kr-vral': 0.6, 'kr-nysning': 0.65, 'kr-snoras': 0.65, 'kr-tramp': 0.6, 'kr-slade': 0.55, 'lu-tagsteg': 0.6, 'lu-nysning': 0.6, 'lu-blas-ut': 0.6, 'lu-falsksang': 0.5, 'lu-kaos': 0.55, 'paket-skak': 0.7, 'kr-mjau': 0.6, 'kr-mjau-kort': 0.55, 'kr-spinn': 0.35, 'lu-kyrkklocka': 0.5, 'lu-tandsticka': 0.56, 'lu-tandsticka2': 0.63, 'lu-springsteg': 0.79, 'kj-steg': 0.7, 'kj-steg-kort': 0.7, 'kj-smyg': 0.6, 'kj-skratt': 0.5, 'kj-visselpipa': 0.5, 'kj-snoras': 0.6, 'kj-boing': 0.5, 'kj-duns': 0.35, 'kj-klirr': 0.6, 'kj-kok': 0.35, 'kj-klick': 0.7, 'kj-bjallror': 0.5, 'kj-papper': 0.6, 'kj-riv': 0.85, 'kj-knack': 0.7, 'kj-jam': 0.6, 'kj-fras': 0.55, 'kj-dorr': 0.2, 'hw-vingslag': 0.5, 'hw-kattuggla': 0.8, 'hw-kuvert': 0.7, 'hw-pergament': 0.6, 'hw-swoosh': 0.5, 'hw-vingar': 0.5, 'gh-wooo': 0.5, 'wz-mjau': 1, 'gh-spoke': 0.7, 'gh-fniss': 0.45, 'gh-vind': 0.35, 'gh-klocka': 0.8, 'gh-roster': 0.5, 'slade-bjallror': 0.5, 'slade-vind': 0.8, 'slade-hohoho': 0.5, 'cc-mynt': 0.6, 'cc-hovar': 0.6, 'cc-kedja-svag': 0.6, 'cc-kedja-hog': 0.6, 'cc-kedja-slap': 0.6, 'cc-klocka-ett': 0.6, 'cc-kyrkklockor': 0.6, 'cc-dans-steg': 0.8, 'cc-klapp': 0.45, 'cc-snurr': 0.4, 'cc-applad': 0.3, 'cc-festmingel': 0.4, 'cc-marknad': 0.4, 'cc-fonster': 0.6, 'cc-springsteg': 0.6, 'cc-vind-stigande': 0.6, 'cc-bubbel': 0.6, 'cc-potatis': 0.5, 'cc-mosa': 0.45, 'cc-sas': 0.45, 'cc-tallrik': 0.45, 'cc-borsta': 0.45, 'cc-golvsteg': 0.5, 'cc-klockor-kort': 0.5, 'cc-brasa-kort': 0.45, 'cc-skratt-scrooge': 0.7, 'liten-bjallra': 0.45, angvissla: 0.45, 'ang-puff': 0.5, 'ang-stopp': 0.55, 'maskin-start': 0.55, transportband: 0.35, mekanism: 0.4, 'vk-papper': 0.6 };
/** Effekter som delar ljudfil med en annan (annan volym eller takt). */
const EFFECT_FILE: Partial<Record<Effect, string>> = { 'kj-dorr': 'dorr-knarr', 'tardis-larm-stark': 'tardis-larm', 'metall-fjarran': 'klonk', 'sno-knae': 'snosteg', vind: 'gh-vind', 'sigill-bryts': 'hw-sigill-bryts', celesta: 'hw-celesta', uggla: 'hw-uggla', 'wz-mjau': 'kr-mjau', 'cc-skratt-scrooge': 'gh-gubbskratt' };
/** Startläge i sekunder för effekter vars ljud börjar en bit in i filen. */
const EFFECT_START: Partial<Record<Effect, number>> = { 'slade-hohoho': 15.05 };
/** Uppspelningstakt: snabbare = mer intensivt. */
const EFFECT_RATE: Partial<Record<Effect, number>> = { 'tardis-larm-stark': 1.25, 'dovt-pip': 0.7, 'metall-fjarran': 0.6 };
let effectRuns = 0;

export function adventureTrack(music: AdventureMusic, audioId: string | null) {
  return audioId ? mediaUrl(audioId) : (TRACKS[music]?.src ?? null);
}

/** Spår som inte gick att spela (filen saknas). */
const missing = new Set<string>();
export const missingTracks = () => [...missing];

/** Musik i en vanlig lucka. Har luckan eget ljud eller film är det tyst i bakgrunden. */
export function doorTrack({ door, blocks }: DoorContent) {
  if (blocks.some((b) => b.type === 'youtube' || b.type === 'audio')) return null;
  const n = /^\d+$/.test(door.label) ? Number(door.label) : door.label.length;
  return DOOR_MUSIC[n % DOOR_MUSIC.length];
}

class Sound {
  muted = readMuted();
  private music: HTMLAudioElement | null = null;
  private src: string | null = null;
  /** Stegets musiknivå (andel av spårets volym), se play. */
  private level = 1;
  private held = false;
  /** Aktiva sänkningar (t.ex. dialog, ljudeffekt): musiken följer den lägsta nivån. */
  private duckers = new Map<string, number>();
  private ramp = 0;
  /** Ljudeffekter som spelas just nu (stopEffects). */
  private active = new Set<Playback>();
  /** Ljud som tystats med ljudknappen medan de spelas, och nivån de får tillbaka. De pausas inte: dialogen väntar på deras slut. */
  private hushed = new Map<Playback, number>();
  /** Atmosfärsljudet (AMBIENCES): eget slingande lager under musiken, med samma sänkning, paus och volyminställning. */
  private amb: HTMLAudioElement | null = null;
  private ambName: Ambience | null = null;
  private listeners = new Set<() => void>();

  constructor() {
    // Webbläsare släpper fram ljud först efter ett klick; då startar den väntande musiken.
    albert.setAudible(!this.muted && !document.hidden);
    // Inställningarna (Inställningar i menyn) gäller direkt: volymen ändras och musiken pausas vid Av.
    soundLevels.subscribe(() => {
      if (this.music && this.src) setVolume(this.music, this.target(this.src));
      if (this.amb) setVolume(this.amb, this.ambTarget());
      if (soundLevels.music() === 0) this.amb?.pause();
      if (soundLevels.music() === 0) this.music?.pause();
      else this.resume();
      this.listeners.forEach((l) => l());
    });
    const unlock = () => this.resume();
    window.addEventListener('pointerdown', unlock);
    window.addEventListener('keydown', unlock);
    document.addEventListener('visibilitychange', () => (document.hidden ? this.silence() : this.resume()));
  }

  /**
   * Spelar stegets musik. Samma spår fortsätter utan omstart eller ny intoning (även mellan steg); bara nivån glider då
   * till stegets volym. start: sekunder in i spåret när det börjar spelas (valfri, step.musicStart; gäller inte när
   * spåret redan hörs). volume: stegets nivå som andel av spårets egen volym (valfri, step.musicVolume / 100).
   */
  play(src: string | null, opts?: { start?: number; volume?: number }) {
    const start = Math.max(0, opts?.start ?? 0);
    const level = Math.max(0, opts?.volume ?? 1);
    if (src === this.src) {
      if (level !== this.level) {
        this.level = level;
        this.retarget();
      }
      return;
    }
    this.level = level;
    this.src = src;
    this.fadeOut();
    this.ambRetarget(AMBIENCE_FADE);
    if (src === CASTLE) castle.start();
    else castle.stop();
    if (!src) return;
    if (src === CASTLE) return this.resume();
    this.music = new Audio(src);
    this.music.loop = true;
    if (start > 0) {
      const el = this.music;
      // Startpositionen sätts när längden är känd (aldrig förbi slutet); loopen börjar sedan om från början.
      el.addEventListener('loadedmetadata', () => (el.currentTime = Math.min(start, Math.max(0, el.duration - 1))), { once: true });
    }
    // Saknas filen blir det tyst; ingen annan musik spelas i stället.
    const el0 = this.music;
    this.music.addEventListener('error', () => {
      // Uttonade spår stoppas med tom src (stopAudio) och ger då ett error-event; det är ingen saknad fil.
      if (this.music !== el0 || !el0.getAttribute('src')) return;
      if (missing.has(src)) return;
      missing.add(src);
      this.ambRetarget(AMBIENCE_FADE);
      console.warn(`Musiken saknas: ${src}. Lägg in en egen kopia (admin: Egen musik, eller filen i web/public${src}).`);
    });
    // Musiken tonas in mjukt, och den förra tonas ut (fadeOut).
    setVolume(this.music, 0);
    this.fadeIn(this.music, this.target(src));
    this.resume();
  }

  /** Musikens volym: spårets egen nivå × inställd musikvolym där man är × sänkning medan någon pratar. */
  private target(src: string) {
    return Math.min(1, volumeOf(src) * this.level * soundLevels.music() * (this.duckers.size ? Math.min(...this.duckers.values()) : 1));
  }

  /** Musiken glider mjukt (en halv sekund) till aktuell målnivå, t.ex. vid dialog eller ny stegvolym. */
  private retarget(ms = 500) {
    const el = this.music;
    if (!el || !this.src) return;
    const from = getVolume(el);
    const to = this.target(this.src);
    const t0 = performance.now();
    const run = ++this.ramp;
    const tick = () => {
      if (this.music !== el || this.ramp !== run) return;
      const k = Math.min(1, (performance.now() - t0) / ms);
      setVolume(el, from + (to - from) * k);
      if (k < 1) requestAnimationFrame(tick);
    };
    tick();
  }

  private fadeIn(el: HTMLAudioElement, target: number) {
    let steps = 20;
    const step = target / steps;
    const tick = () => {
      if (this.music !== el) return;
      setVolume(el, Math.min(target, getVolume(el) + step));
      if (--steps > 0) window.setTimeout(tick, 60);
    };
    window.setTimeout(tick, 60);
  }

  /** Musiken sänks medan någon pratar, t.ex. Sprak i telefonen. */
  duck(on: boolean, level = DUCK, key = 'main', ms = 500) {
    if (on ? this.duckers.get(key) === level : !this.duckers.has(key)) return;
    if (on) this.duckers.set(key, level);
    else this.duckers.delete(key);
    this.ambRetarget(ms);
    // Mjukt, på en halv sekund, så att musiken inte hoppar när någon börjar eller slutar prata (ms: kortare för en tvärstopp).
    this.retarget(ms);
  }

  /**
   * Atmosfärsljud för scenen (t.ex. brasa inomhus, vind utomhus). Samma namn fortsätter utan omstart; byte och tystnad
   * tonas mjukt över (AMBIENCE_FADE). Följer musikvolymen och sänks under dialog precis som musiken.
   */
  ambience(name: string | null | undefined) {
    const next = name && isAmbience(name) ? name : null;
    if (next === this.ambName) return;
    this.ambName = next;
    const old = this.amb;
    this.amb = null;
    if (old) rampVolume(old, 0, AMBIENCE_FADE, () => stopAudio(old));
    if (!next) return;
    const a = new Audio(effectFile(next));
    a.loop = true;
    setVolume(a, 0);
    this.amb = a;
    rampVolume(a, this.ambTarget(), AMBIENCE_FADE);
    this.resume();
  }

  /** Atmosfärens nivå: registrets nivå × musikvolymen × dialogsänkningen, och AMBIENCE_UNDER_MUSIC när musik hörs samtidigt. */
  private ambTarget() {
    if (!this.ambName) return 0;
    const withMusic = !!this.src && !missing.has(this.src);
    const { volume, floor = 0 }: { volume: number; floor?: number } = AMBIENCES[this.ambName];
    const duck = this.duckers.size ? Math.min(...this.duckers.values()) : 1;
    return volume * (withMusic ? AMBIENCE_UNDER_MUSIC : 1) * soundLevels.music() * (duck ? Math.max(duck, floor) : 0);
  }

  private ambRetarget(ms: number) {
    if (this.amb) rampVolume(this.amb, this.ambTarget(), ms);
  }

  /** duck: musiken sänks medan effekten hörs och återgår sedan (t.ex. larm och signaler i dialogen). */
  effect(name: Effect, opts?: { duck?: boolean; loop?: boolean; volume?: number }): HTMLAudioElement | null {
    const level = soundLevels.effects();
    if (this.muted || this.held || level === 0) return null;
    const a = new Audio(effectFile(EFFECT_FILE[name] ?? name));
    setVolume(a, Math.min(1, (EFFECT_VOLUME[name] ?? 0.7) * level * (opts?.volume ?? 1)));
    a.playbackRate = EFFECT_RATE[name] ?? 1;
    a.loop = !!opts?.loop;
    const start = EFFECT_START[name];
    if (start) a.currentTime = start;
    void a.play().catch(() => undefined);
    this.active.add(a);
    // En effekt spelas bara en gång: när den är klar eller stoppad kopplas den loss (ljudmotorn på iOS).
    const forget = () => {
      this.active.delete(a);
      releaseMedia(a);
    };
    a.addEventListener('ended', forget);
    a.addEventListener('pause', forget);
    const clip = EFFECT_CLIP[name];
    if (clip && !opts?.loop) window.setTimeout(() => fadeOut(a), clip * 1000);
    if (opts?.duck) {
      const key = `effekt-${++effectRuns}`;
      this.duck(true, DUCK, key);
      const done = () => this.duck(false, DUCK, key);
      a.addEventListener('ended', done);
      a.addEventListener('pause', done);
      a.addEventListener('error', done);
    }
    return a;
  }

  private ticks = new Map<string, Promise<AudioBuffer | null>>();
  /**
   * Mycket kort effekt som spelas tätt (t.ex. lyckohjulets pinnar mot visaren): avkodas en gång och startas exakt via den
   * gemensamma ljudmotorn. Följer ljudknappen och effektvolymen; rate ändrar tonhöjden lite.
   */
  tick(name: string | undefined, rate = 1) {
    if (!name || !isEffect(name)) return;
    let buffer = this.ticks.get(name);
    const ctx = audioContext();
    if (!ctx) return;
    if (!buffer) {
      buffer = fetch(effectFile(EFFECT_FILE[name] ?? name))
        .then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(new Error(String(r.status)))))
        .then((b) => ctx.decodeAudioData(b))
        .catch(() => null);
      this.ticks.set(name, buffer);
    }
    const asked = performance.now();
    void buffer.then((b) => {
      const level = soundLevels.effects();
      // Laddades ljudet för sent (första klicket) hoppas det över, så att klicken aldrig hamnar ur takt.
      if (!b || this.muted || this.held || level === 0 || performance.now() - asked > 60) return;
      const src = ctx.createBufferSource();
      const gain = ctx.createGain();
      src.buffer = b;
      src.playbackRate.value = rate;
      gain.gain.value = Math.min(1, (EFFECT_VOLUME[name] ?? 0.7) * level);
      src.connect(gain).connect(ctx.destination);
      src.start();
    });
  }

  /**
   * En inspelad replik (voiceUrl) med effektvolymen; musiken sänks medan den hörs. Stoppas också av stopEffects.
   * Spelas genom den gemensamma ljudmotorn (audioEngine.ts, Web Audio), aldrig med ett nytt HTMLAudioElement: repliker
   * startas efter asynkrona anrop, utanför klicket, och spärras då på iOS. Repliken tar alltid sin riktiga längd.
   */
  voice(src: string, duckLevel = DUCK): VoicePlayer | null {
    const level = soundLevels.effects();
    if (this.muted || this.held || level === 0) return null;
    const a = playVoice(src, Math.min(1, level));
    if (!a) return null;
    // Effekter som redan hörs (t.ex. larmet) sänks medan någon talar, så att rösten aldrig överröstas.
    const lowered = [...this.active].map((e) => [e, volumeOfPlayback(e)] as const);
    for (const [e, v] of lowered) setPlaybackVolume(e, v * VOICE_OVER_EFFECTS);
    this.active.add(a);
    const key = `rost-${++effectRuns}`;
    this.duck(true, duckLevel, key);
    const done = () => {
      this.active.delete(a);
      this.duck(false, duckLevel, key);
      for (const [e, v] of lowered) this.hushed.has(e) ? this.hushed.set(e, v) : setPlaybackVolume(e, v);
    };
    for (const ev of ['ended', 'pause', 'error']) a.addEventListener(ev, done);
    return a;
  }

  /**
   * Ett ljudklipp som mottagaren själv startar (musikquiz): spelas från start till end sekunder med en kort in- och
   * uttoning, och musiken och atmosfären sänks nästan helt under tiden. Startas alltid i ett klick (fungerar på iOS) och
   * spelas även när ljudknappen är avstängd, eftersom mottagaren uttryckligen har bett om det. Stoppas med pause().
   */
  clip(src: string, start: number, end: number, volume = 0.9): HTMLAudioElement {
    const a = new Audio(src);
    a.preload = 'auto';
    const peak = Math.min(1, volume * Math.max(0.25, soundLevels.effects() || 1));
    setVolume(a, 0);
    const key = `klipp-${++effectRuns}`;
    this.duck(true, 0.06, key);
    let stopping = false;
    const stop = () => {
      if (stopping) return;
      stopping = true;
      rampVolume(a, 0, 600, () => a.pause());
    };
    const onTime = () => {
      if (a.currentTime >= end - 0.6) stop();
    };
    const done = () => {
      a.removeEventListener('timeupdate', onTime);
      this.duck(false, 0.06, key);
      releaseMedia(a);
    };
    a.addEventListener('timeupdate', onTime);
    for (const ev of ['ended', 'pause', 'error']) a.addEventListener(ev, done, { once: true });
    const begin = () => {
      try {
        a.currentTime = start;
      } catch {
        /* metadata saknas ännu */
      }
      rampVolume(a, peak, 500);
    };
    if (a.readyState >= 1) begin();
    else a.addEventListener('loadedmetadata', begin, { once: true });
    void a.play().catch(() => done());
    return a;
  }

  /** Stoppar alla pågående ljudeffekter (t.ex. när en dialog spelas upp igen), så att inga ljud dubbleras. */
  stopEffects() {
    for (const a of [...this.active]) a.pause();
  }

  toggle = () => {
    this.muted = !this.muted;
    try {
      localStorage.setItem(MUTE_KEY, this.muted ? '1' : '0');
    } catch {
      /* lagring kan vara avstängd */
    }
    if (this.muted) {
      for (const a of this.active) {
        this.hushed.set(a, volumeOfPlayback(a));
        setPlaybackVolume(a, 0);
      }
      this.silence();
    } else {
      for (const [a, v] of this.hushed) setPlaybackVolume(a, v);
      this.hushed.clear();
      this.resume();
    }
    this.listeners.forEach((l) => l());
  };

  subscribe = (l: () => void) => {
    this.listeners.add(l);
    return () => this.listeners.delete(l);
  };

  /** Sant när inga ljud ska höras: avstängt, film spelas eller dold flik. Används av ljudeffekter som styr sig själva. */
  get quiet() {
    return this.muted || this.held || document.hidden;
  }

  /** Tyst så länge en film spelas. */
  hold(on: boolean) {
    if (this.held === on) return;
    this.held = on;
    if (on) this.silence();
    else this.resume();
  }

  private silence() {
    this.music?.pause();
    this.amb?.pause();
    castle.setAudible(false);
    albert.setAudible(false);
  }

  private resume() {
    if (this.muted || this.held || document.hidden) {
      albert.setAudible(false);
      return castle.setAudible(false);
    }
    castle.setAudible(true);
    albert.setAudible(true);
    if (this.music?.paused && soundLevels.music() > 0) void this.music.play().catch(() => undefined);
    if (this.amb?.paused && soundLevels.music() > 0) void this.amb.play().catch(() => undefined);
    if ((this.music || this.amb) && soundLevels.music() > 0) mediaWantsSound();
  }

  private fadeOut() {
    const old = this.music;
    this.music = null;
    if (!old) return;
    // Knappt en sekund, så att scenbyten glider över i stället för att klippas.
    let steps = 16;
    const step = getVolume(old) / steps;
    const fade = () => {
      setVolume(old, getVolume(old) - step);
      if (--steps > 0) window.setTimeout(fade, 60);
      else stopAudio(old);
    };
    fade();
  }
}

function readMuted() {
  try {
    return localStorage.getItem(MUTE_KEY) === '1';
  } catch {
    return false;
  }
}

export const sound = new Sound();

/**
 * Atmosfärsljud (slingor i web/public/julljud, fritt licensierade; källor i docs/SOUND-CREDITS.md). Väljs per steg i admin
 * (stegets ambience). volume är nivån före musikvolymen och dialogsänkningen. floor (valfri) är den lägsta andelen som
 * dialogsänkningen får ta slingan till; utan den sänks den lika mycket som musiken. Nya slingor läggs sist.
 */
export const AMBIENCES = {
  'brasa-stuga': { label: 'Sprakande brasa (inomhus)', volume: 0.32 },
  'vinter-trask': { label: 'Vintervind och träsk (utomhus)', volume: 0.17 },
  // Lucka 8: varuhus i julrusch (ElevenLabs Sound Effects, sömlös loop, -30,3 LUFS; kalibrerad till samma styrka som brasan).
  varuhus: { label: 'Varuhus i julrusch: sorl, kassor och avlägsen mässingsorkester (inomhus)', volume: 0.65 },
  // Lucka 9: förortsgata en snöig julkväll (ElevenLabs Sound Effects, sömlös loop, +10 dB, -30,7 LUFS; kalibrerad till samma styrka som brasan).
  'forort-vinterkvall': { label: 'Snöig förortsgata en julkväll: vind, vindspel och avlägsna kyrkklockor (utomhus)', volume: 0.68 },
  // Lucka 10: slottet nattetid och Stora salen (ElevenLabs Sound Effects, sömlösa slingor på 22 s; nivån satt som varuhus, inte uppmätt).
  'slott-korridor': { label: 'Stenkorridor i ett slott en vinternatt: vind, facklor och eko (inomhus)', volume: 0.55 },
  'stora-salen': { label: 'Stora salen vid julmiddagen: avlägset sorl, bägare och brasa (inomhus)', volume: 0.5 },
  // Lucka 12: alpby en vinternatt (ElevenLabs Sound Effects, sömlös slinga på 22 s; nivån satt som slott-korridor, inte uppmätt).
  'alpby-natt': { label: 'Alpby en vinternatt: vind, knarrande trähus och avlägsen kyrkklocka (utomhus)', volume: 1 },
  // Lucka 13: riktiga inspelningar (Freesound): tom bykyrka, vintervind vid kyrkfönstret och svagt sprakande ljus; sömlös slinga på 50 s, -42 LUFS.
  'lucia-kyrka': { label: 'Tom stenkyrka en vintermorgon: stillhet, vind vid fönstret och levande ljus (inomhus, riktiga inspelningar)', volume: 1 },
  // Lucka 14: riktiga inspelningar (BBC Sound Effects, protected/bbc/); sömlös slinga på 56 s, -24,5 LUFS. floor: rummet hörs svagt även under texten.
  'julrum-97': { label: 'Vardagsrum i juletid: öppen spis och en klocka som tickar (inomhus, riktiga inspelningar)', volume: 0.26, floor: 0.75 },
  // Lucka 14, köket och busstrecket: slingor av riktiga inspelningar (kj-kok: BBC 07067066 m.fl., protected/bbc/; slade-vind: Freesound CC0), korsblandade till sömlösa slingor (6,4 s respektive 8,9 s). Nivåerna satta efter uppmätt RMS, se docs/SOUND-CREDITS.md.
  'kj-kok-loop': { label: 'Köket: grytor som bubblar, fräs och porslin (inomhus, riktiga inspelningar)', volume: 0.45 },
  'slade-vind-loop': { label: 'Svag vintervind (utomhus, riktig inspelning)', volume: 0.6 },
  // Lucka 15: nöjesfält, karusell och folksorl (BBC Sound Effects, protected/bbc/); sömlösa slingor på 56 s, ca -24 dB.
  'li-tivoli-loop': { label: 'Nöjesfält på håll: sorl och karuseller (utomhus, riktig inspelning)', volume: 0.2 },
  'li-karusell-loop': { label: 'Karusell på ett nöjesfält (utomhus, riktig inspelning)', volume: 0.22 },
  'li-sorl-loop': { label: 'Folksorl på en marknad (utomhus, riktig inspelning)', volume: 0.2 },
  // Lucka 19: riktiga inspelningar (BBC Sound Effects, protected/bbc/, endast privat bruk); sömlösa slingor, -24,5 LUFS i filen (som brasa-stuga), nivå 0,3.
  'vk-verkstad-loop': { label: 'Tomtens verkstad: maskiner och arbete på avstånd (inomhus, riktig inspelning)', volume: 0.7 },
  'vk-brasa-loop': { label: 'Brasa i en öppen spis (inomhus, riktig inspelning)', volume: 0.3 },
  'vk-mekanism-loop': { label: 'Mekanism: kugghjul som går, 25 s (inomhus, riktig inspelning)', volume: 0.28 },
  // Lucka 19, sorteringsfilmen: transportband (utdrag ur transportband, BBC 07054177), korsblandad slinga på 1,7 s, -23,5 LUFS.
  'vk-band-loop': { label: 'Transportband som går (inomhus, riktig inspelning)', volume: 0.3 },
} as const satisfies Record<string, { label: string; volume: number; floor?: number }>;
export type Ambience = keyof typeof AMBIENCES;
const isAmbience = (name: string): name is Ambience => name in AMBIENCES;
const AMBIENCE_FADE = 1500;
/**
 * Atmosfären sänks till ungefär hälften när stegets musik hörs samtidigt, så att musiken bär scenen och atmosfären ligger
 * under. Nivåerna i AMBIENCES är kalibrerade till samma upplevda ljudstyrka (cirka -34 LUFS före musikvolymen), se
 * docs/SOUND-CREDITS.md.
 */
const AMBIENCE_UNDER_MUSIC = 0.5;

/** Mjuk volymändring (en pågående ändring på samma element avbryts). */
const ramps = new WeakMap<HTMLAudioElement, number>();
function rampVolume(a: HTMLAudioElement, to: number, ms: number, done?: () => void) {
  const from = getVolume(a);
  const t0 = performance.now();
  const run = (ramps.get(a) ?? 0) + 1;
  ramps.set(a, run);
  const tick = () => {
    if (ramps.get(a) !== run) return;
    const k = Math.min(1, (performance.now() - t0) / ms);
    setVolume(a, from + (to - from) * k);
    if (k < 1) window.setTimeout(tick, 40);
    else done?.();
  };
  tick();
}
function stopAudio(a: HTMLAudioElement) {
  a.pause();
  a.removeAttribute('src');
  a.load();
  releaseMedia(a);
}

/** Långa effekter tonas ut efter så här många sekunder, så att de inte ligger kvar över nästa steg. */
/** Effekternas nivå (andel) medan en inspelad röst hörs. */
const VOICE_OVER_EFFECTS = 0.35;
const EFFECT_CLIP: Partial<Record<Effect, number>> = { 'tardis-avfard': 9, nodsignal: 5, 'cyberman-fotsteg': 6, 'tardis-spakar': 5, snosteg: 5, 'trott-pip': 2, platkrasch: 4, knackning: 3, hjartslag: 7, 'dovt-pip': 7, 'dalek-aktivering': 1.2, 'dalek-brum': 8, 'katt-andning': 5, 'katt-vaknar': 5, 'sno-knae': 1.5, 'katt-spinn': 6, 'klocktorn-slag': 11, 'is-spricker': 5, vind: 6, brasa: 6, tjuvsteg: 5, polissiren: 6, skapbil: 4, 'gh-vind': 6, 'gh-klocka': 6, 'gh-roster': 6.5, 'slade-bjallror': 3, 'slade-vind': 6, 'slade-hohoho': 1.6 };
function fadeOut(a: HTMLAudioElement) {
  // Tio steg, alltid: uttoningen tar slut även där volymen inte kan läsas tillbaka (iOS).
  const step = getVolume(a) / 10;
  let left = 10;
  const t = window.setInterval(() => {
    setVolume(a, getVolume(a) - step);
    if (--left <= 0 || a.paused) {
      window.clearInterval(t);
      a.pause();
    }
  }, 80);
}

/** Längd i sekunder för effekter som animationer synkas mot (t.ex. berättelsevarianten materialize). */
const EFFECT_SECONDS: Partial<Record<Effect, number>> = { materialisering: 3, 'tardis-materialisering': 8.6, 'tardis-avfard': 9, 'kj-steg': 3.6, 'kj-smyg': 3.4, 'kj-snoras': 3.2, 'kj-kok': 8, 'kj-bjallror': 4.5 };
export const effectSeconds = (name: string) => (isEffect(name) ? EFFECT_SECONDS[name] : undefined);
/** Tidpunkter (s) där effekten pulserar starkast, uppmätta i ljudfilen. Materialiseringen tonar in i takt med dem. */
const EFFECT_PULSES: Partial<Record<Effect, number[]>> = { 'tardis-materialisering': [0.2, 2.6, 3.8, 5.8, 7.5] };
export const effectPulses = (name: string) => (isEffect(name) ? EFFECT_PULSES[name] : undefined);

/** Spelar en effekt ur biblioteket om namnet finns ('' och 'off' ger inget). Följer ljudknappen. */
export function playEffect(name: string | undefined, opts?: { duck?: boolean; loop?: boolean; volume?: number }) {
  return name && isEffect(name) ? sound.effect(name, opts) : null;
}

/** Löses när effekten har spelat klart (eller stoppats). */
export function effectEnded(a: Playback | null) {
  return new Promise<void>((resolve) => {
    if (!a || a.ended || a.paused) return resolve();
    for (const ev of ['ended', 'pause', 'error']) a.addEventListener(ev, () => resolve(), { once: true });
  });
}

/**
 * Effekter som hör ihop med sin replik eller bild (t.ex. teven som brusar tills bilden kommer): tonas ut när man går
 * vidare i förväg, i stället för att ligga kvar över nästa scen. Övriga effekter klingar ut som förut.
 */
const SCENE_BOUND = new Set<string>(['tv-pa', 'stake-klick', 'kj-kok', 'kj-bjallror'] satisfies Effect[]);
export function leaveEffect(name: string, a: HTMLAudioElement | null) {
  if (a && !a.paused && SCENE_BOUND.has(name)) rampVolume(a, 0, 350, () => a.pause());
}

/** Provlyssning i admin: spelas oavsett ljudknappen. */
export function previewEffect(name: string) {
  if (!isEffect(name)) return;
  const a = new Audio(effectFile(EFFECT_FILE[name] ?? name));
  setVolume(a, EFFECT_VOLUME[name] ?? 0.7);
  a.addEventListener('ended', () => releaseMedia(a), { once: true });
  void a.play().catch(() => undefined);
}

/**
 * Svarsljud (den enda hanteraren för ljud vid rätt och fel svar, alla quiz och pussel). Stegets okSound/failSound:
 * '' = globalt standardljud (Admin → Ljud), 'off' = inget, annars ett ljud ur EFFECTS. Standardljuden hämtas en
 * gång per sidladdning, så ändringar i admin gäller alla steg med standardljud.
 */
export type AnswerSounds = { ok: string; fail: string };
let defaults: AnswerSounds = { ok: 'ratt', fail: 'fel' };
let loading: Promise<void> | null = null;
export const loadAnswerSounds = () =>
  (loading ??= get<AnswerSounds>('/api/settings/answer-sounds')
    .then((d) => void (defaults = d))
    .catch(() => undefined));
export const answerSoundDefaults = () => defaults;

export async function answerSound(step: { okSound?: string; failSound?: string }, correct: boolean) {
  await loadAnswerSounds();
  const chosen = (correct ? step.okSound : step.failSound) || (correct ? defaults.ok : defaults.fail);
  if (chosen !== 'off' && isEffect(chosen)) sound.effect(chosen);
}
export const useMuted = () => useSyncExternalStore(sound.subscribe, () => sound.muted);
