import { useEffect, useRef, useState } from 'react';
import type { AdventureMusic, AdventureScene, AdventureStepView, AdventureTheme } from '../../../types';

/**
 * Upphov till bild, musik och film i flerstegsluckor (återanvändbart). Visas i en diskret informationsruta i popupens
 * hörn i stället för under innehållet. CC BY och CC BY-SA kräver att upphovsperson, källa och licens anges på ett sätt
 * som är rimligt för mediet; en informationsknapp på samma vy, alltid synlig, räcker enligt Creative Commons
 * vägledning. Public domain kräver inget men anges ändå. Fullständiga källor: docs/IMAGE-CREDITS.md och docs/SOUND-CREDITS.md.
 */
export interface Credit {
  /** Vad det gäller, t.ex. "Bakgrund" eller "Musik". */
  kind: string;
  title: string;
  author: string;
  source: string;
  license: string;
  /** Länk till licensen, saknas för public domain. */
  licenseUrl?: string;
}

const CC_BY_3 = 'https://creativecommons.org/licenses/by/3.0/';
const CC_BY_4 = 'https://creativecommons.org/licenses/by/4.0/';
const CC_BY_SA_4 = 'https://creativecommons.org/licenses/by-sa/4.0/';
const PD = 'Public domain';

const SCENES: Partial<Record<AdventureScene, Omit<Credit, 'kind'>>> = {
  palace: { title: 'Schloss Neuschwanstein im Winter', author: 'Gliwi', source: 'https://commons.wikimedia.org/wiki/File:Schloss_Neuschwanstein_im_Winter.jpg', license: 'CC BY 3.0', licenseUrl: CC_BY_3 },
  moonlight: { title: 'Vintermånsken (1895, Nationalmuseum)', author: 'Gustaf Fjæstad', source: 'https://commons.wikimedia.org/wiki/File:Gustaf_Fj%C3%A6stad_-_Winter_Moonlight_-_NM_1628_-_Nationalmuseum.jpg', license: PD },
  santashop: { title: 'Julkort med tomteverkstad, ca 1909 (Missouri History Museum)', author: 'Okänd', source: 'https://commons.wikimedia.org/wiki/File:Christmas_postcard_with_shirt-sleeved_Santa_Claus_in_workshop_making_toys,_with_%22Wishing_You_a_Merry_Xmas%22.jpg', license: PD },
  studio: { title: 'Julkort med tomteverkstad, ca 1909 (Missouri History Museum)', author: 'Okänd', source: 'https://commons.wikimedia.org/wiki/File:Christmas_postcard_with_shirt-sleeved_Santa_Claus_in_workshop_making_toys,_with_%22Wishing_You_a_Merry_Xmas%22.jpg', license: PD },
  ballroom: { title: 'Julpyntad pelarhall, Vita huset 2019', author: 'The White House', source: 'https://commons.wikimedia.org/wiki/File:2019_Christmas_Decorations_at_the_White_House.jpg', license: PD },
  salon: { title: 'Julpyntad salong, Vita huset 2018', author: 'The White House', source: 'https://commons.wikimedia.org/wiki/File:White_House_Christmas_2018_(46062087801).jpg', license: PD },
  treasury: { title: 'Tronsalen på Neuschwanstein, fotokrom ca 1890–1900 (Library of Congress)', author: 'Detroit Publishing Co.', source: 'https://commons.wikimedia.org/wiki/File:Throne_room,_Neuschwanstein_Castle,_Upper_Bavaria,_Germany-LCCN2002696256.jpg', license: PD },
  bedchamber: { title: "Queen Mary's State Bedchamber, Hampton Court (1816, Royal Collection)", author: 'Richard Cattermole', source: 'https://commons.wikimedia.org/wiki/File:Hampton_Court,_Queen_Mary%27s_State_Bedchamber,_by_Richard_Cattermole,_1816_-_royal_coll_922134_313706_ORI_2.jpg', license: PD },
};

const CC_BY_SA_3 = 'https://creativecommons.org/licenses/by-sa/3.0/';
/** Lucka 10: skärmbilder ur Hogwarts Legacy, licensen inte verifierad (IMAGE-CREDITS.md). */
const LEGACY_SHOT = { author: 'Avalanche Software / Warner Bros. Games (Hogwarts Legacy, 2023), skärmbild', source: 'https://www.hogwartslegacy.com/', license: '© Warner Bros. Licensen inte verifierad, skyddad lagring, endast privat bruk' };

const HOGWARTS: Partial<Record<AdventureScene, Omit<Credit, 'kind'>>> = {
  hogwarts: { title: 'Burg Hohenzollern im Winter', author: 'Björn Appel', source: 'https://commons.wikimedia.org/wiki/File:Burg-Hohenzollern-Winter.jpg', license: 'CC BY-SA 3.0', licenseUrl: CC_BY_SA_3 },
  greathall: { title: "Hogwart's Great Hall, Warner Bros Harry Potter Studio, London", author: 'Ank Kumar', source: 'https://commons.wikimedia.org/wiki/File:Hogwart%E2%80%98s_Great_Hall,_Warner_Bros_Harry_Potter_Studio,_London_03.jpg', license: 'CC BY-SA 4.0' },
  potions: { title: 'Potions Classroom, Warner Bros. Studio Tour London', author: 'Mike Prince', source: 'https://commons.wikimedia.org/wiki/File:Potions_Classroom_(40395286203).jpg', license: 'CC BY 2.0', licenseUrl: 'https://creativecommons.org/licenses/by/2.0/' },
  library: { title: "Duke Humfrey's Library, Bodleian Library, Oxford", author: 'David Iliff', source: 'https://commons.wikimedia.org/wiki/File:Duke_Humfrey%27s_Library_Interior_3,_Bodleian_Library,_Oxford,_UK_-_Diliff.jpg', license: 'CC BY-SA 3.0', licenseUrl: CC_BY_SA_3 },
  'corridor-hw': { title: 'Gloucester Cathedral Cloister', author: 'David Iliff', source: 'https://commons.wikimedia.org/wiki/File:Gloucester_Cathedral_Cloister,_Gloucestershire,_UK_-_Diliff.jpg', license: 'CC BY-SA 3.0', licenseUrl: CC_BY_SA_3 },
  sortinghall: { title: "Hogwart's Great Hall, Warner Bros Harry Potter Studio, London", author: 'Ank Kumar', source: 'https://commons.wikimedia.org/wiki/File:Hogwart%E2%80%98s_Great_Hall,_Warner_Bros_Harry_Potter_Studio,_London_03.jpg', license: 'CC BY-SA 4.0' },
  // Lucka 10: skärmbilder ur spelet Hogwarts Legacy (skyddad lagring).
  'hw-night': { title: 'Hogwarts i snö en vinternatt', ...LEGACY_SHOT },
  'hw-stairs': { title: 'De rörliga trapporna', ...LEGACY_SHOT },
  requirement: { title: 'Vid behov-rummet', ...LEGACY_SHOT },
  'greathall-lit': { title: 'Stora salen med de svävande ljusen', ...LEGACY_SHOT },
  christmastree: { title: "Queen Victoria's Christmas Tree (Royal Collection)", author: 'William Corden d.y.', source: 'https://commons.wikimedia.org/wiki/File:William_Corden_the_Younger_(1819-1900)_-_Queen_Victoria%27s_Christmas_Tree_-_RCIN_402566_-_Royal_Collection.jpg', license: PD },
};

const HAGA: Omit<Credit, 'kind'> = { title: 'Haga Nygata i julbelysning', author: 'Andrzej Otrębski', source: 'https://commons.wikimedia.org/wiki/File:Goteborg_Haga_Nygata_noc.jpg', license: 'CC BY-SA 4.0', licenseUrl: CC_BY_SA_4 };

/** Lucka 11: filmmusiken ur Shrek (2001), användarens egna köpta kopior i skyddad lagring. */
const SHREK_SCORE = { author: 'Harry Gregson-Williams och John Powell (Varèse Sarabande, 2001)', source: 'https://en.wikipedia.org/wiki/Shrek_(score)', license: '© DreamWorks/Varèse Sarabande. Egen kopia, endast privat bruk' };

const HA_PRIVATE = 'Endast privat bruk (egen lagligt köpt fil), granskas före offentlig lansering';
const MUSIC: Partial<Record<AdventureMusic, Omit<Credit, 'kind'>>> = {
  magic: { title: 'Dance of the Sugar Plum Fairies (Tjajkovskij)', author: 'Kevin MacLeod (incompetech.com)', source: 'https://commons.wikimedia.org/wiki/File:Dance_of_the_Sugar_Plum_Fairies_%28ISRC_USUAN1100270%29.oga', license: 'CC BY 3.0', licenseUrl: CC_BY_3 },
  sneaky: { title: 'Sneaky Snitch', author: 'Kevin MacLeod (incompetech.com)', source: 'https://commons.wikimedia.org/wiki/File:Sneaky_Snitch_by_Kevin_MacLeod.ogg', license: 'CC BY 4.0', licenseUrl: CC_BY_4 },
  triumph: { title: 'Deck the Halls', author: 'United States Air Force Band', source: 'https://commons.wikimedia.org/wiki/File:Deck_the_Halls_%28USAFB_Concert_Band%29_-_abridged.ogg', license: PD },
  circus: { title: 'Circus Tent', author: 'Kevin MacLeod (incompetech.com)', source: 'https://incompetech.com/music/royalty-free/index.html?isrc=USUAN1100769', license: 'CC BY 4.0', licenseUrl: CC_BY_4 },
  castle: { title: 'Graveyard Shift', author: 'Kevin MacLeod (incompetech.com)', source: 'https://commons.wikimedia.org/wiki/File:Graveyard_Shift_(ISRC_USUAN1700044).mp3', license: 'CC BY 3.0', licenseUrl: CC_BY_3 },
  accordion: { title: 'Jingle Bells (Calm)', author: 'Kevin MacLeod (incompetech.com)', source: 'https://commons.wikimedia.org/wiki/File:Jingle_Bells_%28Calm%29_%28ISRC_USUAN1100188%29.mp3', license: 'CC BY 3.0', licenseUrl: CC_BY_3 },
  tension: { title: 'Oh Christmas Tree', author: 'United States Air Force Heartland of America Band', source: 'https://commons.wikimedia.org/wiki/File:Oh_Christmas_Tree_-_Raptor_-_United_States_Air_Force_Heartland_of_America_Band.mp3', license: PD },
  waltz: { title: 'Blomstervalsen (Tjajkovskij)', author: 'The U.S. Army Band "Pershing\'s Own"', source: 'https://commons.wikimedia.org/wiki/File:P.I._Tchaikovsky%27s_Waltz_of_the_Flowers_Performed_by_The_U.S._Army_Band,_c._2019.mp3', license: PD },
  wizard: { title: 'Wizardtorium', author: 'Kevin MacLeod (incompetech.com)', source: 'https://commons.wikimedia.org/wiki/File:Wizardtorium_(ISRC_USUAN1100007).mp3', license: 'CC BY 3.0', licenseUrl: CC_BY_3 },
  bells: { title: 'Carol of the Bells', author: 'United States Air Force Band of the Rockies', source: 'https://commons.wikimedia.org/wiki/File:Carol_of_the_Bells_-_Concert_Band_-_United_States_Air_Force_Band_of_the_Rockies.mp3', license: PD },
  valley: { title: 'Enchanted Valley', author: 'Kevin MacLeod (incompetech.com)', source: 'https://commons.wikimedia.org/wiki/File:Enchanted_Valley_(ISRC_USUAN1200093).mp3', license: 'CC BY 3.0', licenseUrl: CC_BY_3 },
  weasel: { title: 'Scheming Weasel (slower version)', author: 'Kevin MacLeod (incompetech.com)', source: 'https://commons.wikimedia.org/wiki/File:Scheming_Weasel_(slower_version)_(Kevin_MacLeod)_(ISRC_USUAN1100084).oga', license: 'CC BY 3.0', licenseUrl: CC_BY_3 },
  midnight: { title: 'Midnight Tale', author: 'Kevin MacLeod (incompetech.com)', source: 'https://incompetech.com/music/royalty-free/music.html', license: 'CC BY 4.0', licenseUrl: 'https://creativecommons.org/licenses/by/4.0/' },
  dreams: { title: 'Dreams Become Real', author: 'Kevin MacLeod (incompetech.com)', source: 'https://incompetech.com/music/royalty-free/music.html', license: 'CC BY 4.0', licenseUrl: 'https://creativecommons.org/licenses/by/4.0/' },
  journey: { title: 'Enchanted Journey', author: 'Kevin MacLeod (incompetech.com)', source: 'https://incompetech.com/music/royalty-free/music.html', license: 'CC BY 4.0', licenseUrl: 'https://creativecommons.org/licenses/by/4.0/' },
  frost: { title: 'Frost Waltz', author: 'Kevin MacLeod (incompetech.com)', source: 'https://incompetech.com/music/royalty-free/music.html', license: 'CC BY 4.0', licenseUrl: 'https://creativecommons.org/licenses/by/4.0/' },
  oratorio: { title: 'Jauchzet, frohlocket! (Bach, Juloratoriet)', author: 'United States Air Force Academy Band', source: 'https://commons.wikimedia.org/wiki/File:Jauchzet,_frohlocket!_-_Stellar_Brass_-_United_States_Air_Force_Academy_Band.mp3', license: PD },
  'shrek-fairytale': { ...SHREK_SCORE, title: 'Fairytale (Shrek, Original Motion Picture Score)' },
  'shrek-donkey': { ...SHREK_SCORE, title: 'Donkey Meets Shrek (Shrek, Original Motion Picture Score)' },
  'shrek-guests': { ...SHREK_SCORE, title: 'Uninvited Guests (Shrek, Original Motion Picture Score)' },
  'shrek-starry': { ...SHREK_SCORE, title: 'Starry Night (Shrek, Original Motion Picture Score)' },
  'shrek-end': { ...SHREK_SCORE, title: 'Transformation / The End (Shrek, Original Motion Picture Score)' },
  'holiday-weasel': { title: 'Holiday Weasel', author: 'Kevin MacLeod (incompetech.com)', source: 'https://incompetech.com/music/royalty-free/index.html?isrc=USUAN1900028', license: 'CC BY 4.0', licenseUrl: CC_BY_4 },
  'sugarplum-dark': { title: 'Sugar Plum Dark Mix', author: 'Kevin MacLeod (incompetech.com)', source: 'https://incompetech.com/music/royalty-free/index.html?Search=Search&isrc=USUAN1100623', license: 'CC BY 4.0', licenseUrl: CC_BY_4 },
  frankincense: { title: 'Frankincense and Myrrh', author: 'Scott Buckley (www.scottbuckley.com.au)', source: 'https://www.scottbuckley.com.au/library/frankincense-and-myrrh/', license: 'CC BY 4.0', licenseUrl: CC_BY_4 },
  'kr-bergakungen': { title: 'In the Hall of the Mountain King (Grieg)', author: 'Kevin MacLeod (incompetech.com)', source: 'https://commons.wikimedia.org/wiki/File:Hall_of_the_Mountain_King_(ISRC_USUAN1200072).mp3', license: 'CC BY 3.0', licenseUrl: CC_BY_3 },
  'kr-deck': { title: 'Deck the Halls A', author: 'Kevin MacLeod (incompetech.com)', source: 'https://commons.wikimedia.org/wiki/File:Deck_the_Halls_A_(ISRC_USUAN1100263).mp3', license: 'CC BY 3.0', licenseUrl: CC_BY_3 },
  'kr-stilla-natt': { title: 'Silent Night (Stille Nacht, Gruber 1818)', author: 'Kevin MacLeod (incompetech.com)', source: 'https://commons.wikimedia.org/wiki/File:Silent_Night_(ISRC_USUAN1100075).mp3', license: 'CC BY 3.0', licenseUrl: CC_BY_3 },
  'kr-jodler': { title: 'Andachtsjodler (traditionell alpin jul)', author: 'Info des Weltdachverbandes, Wikimedia Commons', source: 'https://commons.wikimedia.org/wiki/File:Andachtsjodler.ogg', license: 'CC BY 3.0', licenseUrl: CC_BY_3 },
  'lu-midnatt': { title: 'It Came Upon a Midnight Clear', author: 'Kevin MacLeod (incompetech.com)', source: 'https://commons.wikimedia.org/wiki/File:It_Came_Upon_a_Midnight_Clear_(ISRC_USUAN1100191).mp3', license: 'CC BY 3.0', licenseUrl: CC_BY_3 },
  'lu-helga-natt': { title: 'O Holy Night (O helga natt, Adam 1847)', author: 'Kevin MacLeod (incompetech.com)', source: 'https://commons.wikimedia.org/wiki/File:Oh_Holy_Night_(Kevin_MacLeod)_(ISRC_USUAN1100127).oga', license: 'CC BY 3.0', licenseUrl: CC_BY_3 },
  'lu-tipp-tapp': { title: 'Tomtarnas julnatt (Midnatt råder, 1898), speldosa', author: 'Vilhelm Sefve-Svensson, eget arrangemang för luckan', source: 'https://en.wikipedia.org/wiki/Tomtarnas_julnatt', license: 'Public domain' },
  'merry-christmas': { title: 'We Wish You a Merry Christmas', author: 'Kevin MacLeod (incompetech.com)', source: 'https://commons.wikimedia.org/wiki/File:We_Wish_you_a_Merry_Christmas_(ISRC_USUAN1100369).mp3', license: 'CC BY 3.0', licenseUrl: CC_BY_3 },
  'haga-jul': { title: 'Juleaften, åh hvor er du sød / Nu er det jul igen (78-varvare)', author: 'Det gule Palæs orkester, Köpenhamn (Winner)', source: 'https://archive.org/details/78_juleaften-aah-hvor-er-du-sd-nu-er-det-jul-igen_det-gule-pals-orkester_gbia7038556a', license: 'Äldre inspelning, traditionella melodier. Endast privat bruk' },
  'ha-memory': { title: 'Somewhere in My Memory (Home Alone, 1990)', author: 'John Williams', source: 'https://en.wikipedia.org/wiki/Home_Alone_(soundtrack)', license: HA_PRIVATE },
  'ha-scammed': { title: 'Scammed by a Kindergartener (Home Alone, 1990)', author: 'John Williams', source: 'https://en.wikipedia.org/wiki/Home_Alone_(soundtrack)', license: HA_PRIVATE },
  'ha-trap': { title: 'Setting the Trap (Home Alone, 1990)', author: 'John Williams', source: 'https://en.wikipedia.org/wiki/Home_Alone_(soundtrack)', license: HA_PRIVATE },
  'ha-attack': { title: 'The Attack on the House (Home Alone, 1990)', author: 'John Williams', source: 'https://en.wikipedia.org/wiki/Home_Alone_(soundtrack)', license: HA_PRIVATE },
  'ha-carol': { title: 'Carol of the Bells (Home Alone, 1990)', author: 'John Williams', source: 'https://en.wikipedia.org/wiki/Home_Alone_(soundtrack)', license: HA_PRIVATE },
  'ha-finale': { title: 'Mom Returns and Finale (Home Alone, 1990)', author: 'John Williams', source: 'https://en.wikipedia.org/wiki/Home_Alone_(soundtrack)', license: HA_PRIVATE },
  'hp-xmas': { title: "Christmas at Hogwarts (Harry Potter and the Sorcerer's Stone, 2001)", author: 'John Williams', source: 'https://en.wikipedia.org/wiki/Harry_Potter_and_the_Philosopher%27s_Stone_(soundtrack)', license: '℗ 2001 Warner Records Inc. Användarens egen kopia, endast privat bruk' },
  'hp-expecto': { title: 'Harry Potter - Expecto Patronum (Goblins From Mars Trap Remix)', author: 'Goblins From Mars (bygger på John Williams filmmusik)', source: 'https://soundcloud.com/goblinsfrommars', license: 'Remix av upphovsrättsskyddad filmmusik. Användarens egen fil, endast privat bruk, granskas före offentlig lansering' },
  'lu-sankta-lucia': { title: 'Sankta Lucia (piano)', author: 'Sabbe och CarinaT, Wikimedia Commons', source: 'https://commons.wikimedia.org/wiki/File:Santa_Lucia_(song).ogg', license: 'Public domain' },
  'lu-sankta-lucia-mjuk': { title: 'Sankta Lucia (piano)', author: 'Sabbe och CarinaT, Wikimedia Commons', source: 'https://commons.wikimedia.org/wiki/File:Santa_Lucia_(song).ogg', license: 'Public domain' },
  'sv-jul-igen': { title: 'Nu är det jul igen och Anders Perssons stuga (78-varvare)', author: 'Farbror Sven Olof med pianoackompanjemang, Svenskt visarkiv/Musikverket', source: 'https://commons.wikimedia.org/wiki/File:Nu_är_det_jul_igen_-_Anders_Perssons_stuga_-_SMV_-_MM78_1946A.wav', license: 'CC0' },
  'sv-juldagsmorgon': { title: 'När juldagsmorgon glimmar (78-varvare)', author: 'Polyphon-kvartetten, Svenskt visarkiv/Musikverket', source: 'https://commons.wikimedia.org/wiki/File:När_juldagsmorgon_glimmar_-_SMV_-_78F_0227B.wav', license: 'CC0' },
};

const CREST: Credit = { kind: 'Bild', title: 'Hogwarts vapen (Hogwarts Crest)', author: 'MinaLima, Warner Bros. (harrypotter.com)', source: 'https://www.harrypotter.com/features/the-macusa-seal-and-other-emblems-of-the-wizarding-world', license: '© & TM Warner Bros. Entertainment Inc. Privat bruk, granskas före offentlig lansering' };
const OWLPOST_SOUNDS: Credit = { kind: 'Ljudeffekter', title: 'Vingslag, kattuggla, kuvert, sigill och papper (naturliga inspelningar)', author: 'Kinoton, Marcuspepsi, _stubb, pbeare70, dalexgray (Freesound)', source: 'https://freesound.org/', license: 'CC0' };
const HOUSE_CRESTS: Credit = { kind: 'Bild', title: 'Elevhemmens vapen (Blason Gryffondor, Poufsouffle, Serdaigle, Serpentard)', author: 'Bagui m.fl., Wikimedia Commons', source: 'https://commons.wikimedia.org/wiki/File:Blason_Serdaigle.svg', license: 'CC BY-SA 3.0', licenseUrl: CC_BY_SA_3 };
const SORTING_HAT: Credit = { kind: 'Bild', title: 'Le choixpeau magique (Sorting Hat), La Cité du Cinéma', author: 'Suzelfe, Wikimedia Commons', source: 'https://commons.wikimedia.org/wiki/File:SortingHat_HarryPotterExhibition_CiteDuCinema_ParisSaintDenis(19).jpg', license: 'CC BY-SA 4.0', licenseUrl: CC_BY_SA_4 };
const HOMEALONE: Credit[] = [
  { kind: 'Röster', title: 'Kevin, Harry, Marv och spelaren (designade röster)', author: 'ElevenLabs (Voice Design, eleven_v3)', source: 'https://elevenlabs.io/', license: 'ElevenLabs villkor' },
  { kind: 'Ljudeffekter', title: 'Dörrklocka, steg, knackningar, fällor, polissiren och vinterkvällens atmosfär (genererade)', author: 'ElevenLabs Sound Effects', source: 'https://elevenlabs.io/', license: 'ElevenLabs villkor' },
  { kind: 'Typsnitt', title: 'Mountains of Christmas', author: 'Tart Workshop (Google Fonts)', source: 'https://fonts.google.com/specimen/Mountains+of+Christmas', license: 'Apache 2.0', licenseUrl: 'https://www.apache.org/licenses/LICENSE-2.0' },
];
const LOTTIE: Credit = { kind: 'Animation', title: 'Animerad figur', author: 'LottieFiles', source: 'https://lottiefiles.com/', license: 'Lottie Simple License', licenseUrl: 'https://lottiefiles.com/page/license' };

/** Upphovet till det som syns och hörs i steget. Egen bild eller egen musik från biblioteket har sina uppgifter där. */
/** Bilder i bildrebusar som ligger i web/public (glyfer), med upphov. */
const GLYPHS: Record<string, Omit<Credit, 'kind'>> = {
  '/doctorwho/rebus-klocka.png': { title: 'Wall Clock with Pendulum (friställd)', author: 'Thamizhpparithi Maari', source: 'https://commons.wikimedia.org/wiki/File:Wall_Clock_with_Pendulum.jpg', license: 'CC BY-SA 4.0' },
  '/doctorwho/rebus-tornado.jpg': { title: 'F5 tornado Elie Manitoba 2007 (beskuren)', author: 'Justin Hobson', source: 'https://commons.wikimedia.org/wiki/File:F5_tornado_Elie_Manitoba_2007.jpg', license: 'CC BY-SA 3.0' },
};

export function stepCredits(step: AdventureStepView, theme: AdventureTheme, animated: boolean): Credit[] {
  const out: Credit[] = [];
  const scene = step.mediaId ? null : theme === 'albert' && step.kind === 'reward' ? HAGA : (SCENES[step.scene] ?? HOGWARTS[step.scene]);
  if (scene && (theme !== 'albert' || step.kind === 'reward' || step.scene === 'studio')) out.push({ kind: 'Bakgrund', ...scene });
  const music = step.audioId ? null : MUSIC[step.music];
  if (music) out.push({ kind: 'Musik', ...music });
  // Hogwarts-julkortet (vyvarianten hogwarts-card): musiken som tonas in vid kuvertet.
  const card = step.kind === 'reward' && step.cardMusic && step.cardMusic !== step.music ? MUSIC[step.cardMusic] : null;
  if (card) out.push({ kind: 'Musik', ...card });
  if (animated && !step.figureMediaId) out.push(LOTTIE);
  if (theme === 'hogwarts' && step.look === 'letter') out.push(CREST, OWLPOST_SOUNDS);
  if (step.kind === 'sorting' && !step.hatImage) out.push(SORTING_HAT);
  if (theme === 'homealone') out.push(...HOMEALONE);
  if (step.kind === 'sorting' && step.results?.some((r) => r.crest?.includes('/hogwarts/vapen-'))) out.push(HOUSE_CRESTS);
  for (const g of step.glyphs ?? []) if (g.pic && GLYPHS[g.pic]) out.push({ kind: 'Bild', ...GLYPHS[g.pic] });
  if (theme === 'shrek') out.push(...shrekCredits(step));
  if (theme === 'trolltider') out.push(...trolltiderCredits(step));
  if (theme === 'bean') out.push(...beanCredits(step));
  if (theme === 'krampus') out.push(...krampusCredits(step));
  if (theme === 'lucia') out.push(...luciaCredits(step));
  if (theme === 'kattjul') out.push(...kattjulCredits(step));
  // Lucka 16–20: tomma poster tills luckans byggare lägger in upphovet (typsnitt väljs senare).
  if (theme === 'burrow') out.push(...burrowCredits(step));
  if (theme === 'dickens') out.push(...dickensCredits(step));
  if (theme === 'cartoon') out.push(...cartoonCredits(step));
  if (theme === 'nightmare') out.push(...nightmareCredits(step));
  if (theme === 'hogwarts') out.push(...hp10Credits(step));
  if (step.kind === 'video' && step.videoId) {
    const svt = step.provider === 'svtplay';
    const dm = step.provider === 'dailymotion';
    out.push({
      kind: 'Filmklipp',
      title: step.title || 'Filmklipp',
      author: svt ? 'SVT, på SVT Play' : `Rättighetsinnehavaren, inbäddat från ${dm ? 'Dailymotion' : 'YouTube'}`,
      source: svt ? `https://www.svtplay.se/video/${step.videoId}` : dm ? `https://www.dailymotion.com/video/${step.videoId}` : `https://www.youtube.com/watch?v=${step.videoId}`,
      license: svt ? 'Länk till SVT Play (går inte att bädda in; kan bara ses i Sverige)' : `Visas via ${dm ? 'Dailymotions' : 'YouTubes'} inbäddning`,
    });
  }
  return out;
}

/** Lucka 11 (Shrek): träskets bakgrund (stillbild ur Shrek the Halls; tidigare biblioteksbilden Slottsviken, CC BY-SA) och ljudeffekterna. */
const SHREK_SWAMP: Credit = { kind: 'Bakgrund', title: 'Shreks träskhus i snö (Shrek the Halls, 2007)', author: 'DreamWorks Animation', source: 'https://www.imdb.com/title/tt0897387/', license: '© DreamWorks Animation. Endast privat bruk' };
const SLOTTSVIKEN: Credit = { kind: 'Bakgrund', title: 'Slottsviken vinter (Mölndal)', author: 'Musicus, Wikimedia Commons', source: 'https://commons.wikimedia.org/wiki/File:Slottsviken_vinter.jpg', license: 'CC BY-SA 3.0', licenseUrl: CC_BY_SA_3 };
const SHREK_SFX: Credit = { kind: 'Ljudeffekter', title: 'Åsnans skratt, knackningar, bjällror, rap, boing, glaspynt och julbelysning', author: 'Skapade med ElevenLabs Sound Effects', source: 'https://elevenlabs.io/sound-effects', license: 'ElevenLabs villkor (gratisversion: ej kommersiellt, ElevenLabs anges)' };
const SHREK_VOICES: Credit = { kind: 'Röster', title: 'Shrek, Åsnan, Pepparkaksgubben och spelaren (svenska repliker)', author: 'ElevenLabs (Voice Design och text-till-tal)', source: 'https://elevenlabs.io/', license: 'ElevenLabs villkor (gratisversion: ej kommersiellt, ElevenLabs anges)' };
const SHREK_WORLD: Credit = { kind: 'Figurer', title: 'Shrek, Åsnan, Fiona, Mästerkatten och Pepparkaksgubben (Shrek the Halls, 2007)', author: 'DreamWorks Animation', source: 'https://en.wikipedia.org/wiki/Shrek_the_Halls', license: '© DreamWorks Animation. Fanhyllning, endast privat bruk' };
const SHREK_PORTRAITS: Credit[] = [
  { kind: 'Porträtt', title: 'Shrek i tomteluva', author: 'DreamWorks Animation', source: 'https://www.imdb.com/title/tt0897387/', license: '© DreamWorks Animation. Endast privat bruk' },
  { kind: 'Porträtt', title: 'Åsnan (Donkey), officiell figurbild', author: 'DreamWorks Animation, via Wikipedia', source: 'https://en.wikipedia.org/wiki/File:Donkey_(Shrek).png', license: '© DreamWorks Animation. Endast privat bruk' },
  { kind: 'Porträtt', title: 'Pepparkaksgubben (Gingy), officiell figurbild', author: 'DreamWorks Animation, via WikiShrek (Fandom)', source: 'https://shrek.fandom.com/wiki/Gingerbread_Man', license: '© DreamWorks Animation. Endast privat bruk' },
];
/** Lucka 10 (Mysteriet i Hogwarts hemliga korridorer): kartan, minnespusslets vapen, Sorteringshattens röst och effekterna. */
const MARAUDERS_MAP: Credit = { kind: 'Bild', title: 'Marodörkartan (filmrekvisitan), foto', author: 'Okänd fotograf (källan inte dokumenterad)', source: 'https://www.wbstudiotour.co.uk/', license: '© Warner Bros. Skyddad lagring, endast privat bruk' };
const HP10_VOICES: Credit = { kind: 'Röster', title: 'Sorteringshatten och spelaren', author: 'ElevenLabs (användarens sparade röster)', source: 'https://elevenlabs.io/', license: 'ElevenLabs villkor' };
const HP10_SFX: Credit = { kind: 'Ljudeffekter', title: 'Stenkorridor, viskningar, dörr, poltergeist, elevhemmens djur och ljus som tänds (genererade)', author: 'ElevenLabs Sound Effects', source: 'https://elevenlabs.io/sound-effects', license: 'ElevenLabs villkor' };
const HP10_SCENES = ['hw-night', 'hw-stairs', 'requirement', 'greathall-lit'];
function hp10Credits(step: AdventureStepView): Credit[] {
  if (!HP10_SCENES.includes(step.scene) && step.kind !== 'memory' && !step.routed) return [];
  const out: Credit[] = [];
  if (step.kind === 'map' && step.routed && !step.figureMediaId) out.push(MARAUDERS_MAP);
  if (step.kind === 'memory' && step.cards?.some((k) => k.image.includes('/hogwarts/vapen-'))) out.push(HOUSE_CRESTS);
  if ((step.cast ?? []).some((c) => c.name === 'Sorteringshatten')) out.push(SORTING_HAT);
  if (step.kind === 'story' || step.kind === 'score') out.push(HP10_VOICES);
  out.push(HP10_SFX);
  return out;
}

function shrekCredits(step: AdventureStepView): Credit[] {
  const out: Credit[] = [SHREK_WORLD];
  // Bildbibliotekets id skiljer sig mellan miljöer: Slottsviken känns igen på sitt id, övriga bakgrunder är stillbilder ur Shrek the Halls.
  if (step.mediaId === 'ou_INNzhczmY8cMX') out.push(SLOTTSVIKEN);
  else if (step.mediaId) out.push(SHREK_SWAMP);
  // Porträtten i samtalen: bara de figurer som står i stegets cast. Figurer med alias (namnet är ännu okänt) nämns inte,
  // så att informationsrutan inte avslöjar vem det är; bilden krediteras i de senare stegen.
  const names = new Set((step.cast ?? []).filter((c) => !c.alias).map((c) => c.name));
  // Repliken på julkortet (belöningens quote) har figurens porträtt och röst.
  if (step.quote?.mediaId && step.quote.name) names.add(step.quote.name);
  if (names.has('Shrek')) out.push(SHREK_PORTRAITS[0]);
  if (names.has('Åsnan')) out.push(SHREK_PORTRAITS[1]);
  if (names.has('Pepparkaksgubben')) out.push(SHREK_PORTRAITS[2]);
  if (step.kind === 'story' || step.kind === 'score' || !!step.quote?.text) out.push(SHREK_VOICES);
  out.push(SHREK_SFX);
  return out;
}

/** Informationsknappen i popupens hörn och rutan med fullständigt upphov. */
export function CreditsInfo({ credits }: { credits: Credit[] }) {
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const away = (e: PointerEvent) => {
      if (!box.current?.contains(e.target as Node)) setOpen(false);
    };
    const esc = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      // Escape stänger rutan, inte luckan.
      e.stopPropagation();
      setOpen(false);
    };
    document.addEventListener('pointerdown', away);
    window.addEventListener('keydown', esc, true);
    return () => {
      document.removeEventListener('pointerdown', away);
      window.removeEventListener('keydown', esc, true);
    };
  }, [open]);
  if (!credits.length) return null;
  return (
    <div className="credits-info" ref={box}>
      <button type="button" className="credits-info__button" aria-expanded={open} aria-label="Om bilder, musik och film" title="Om bilder, musik och film" onClick={() => setOpen((o) => !o)}>
        i
      </button>
      {open && (
        <div className="credits-info__panel" role="dialog" aria-label="Upphov">
          <strong>Bilder, musik och film</strong>
          <dl>
            {credits.map((c, i) => (
              <div key={i}>
                <dt>{c.kind}</dt>
                <dd>
                  <a href={c.source} target="_blank" rel="noreferrer">
                    {c.title}
                  </a>
                  <br />
                  {c.author} ·{' '}
                  {c.licenseUrl ? (
                    <a href={c.licenseUrl} target="_blank" rel="noreferrer">
                      {c.license}
                    </a>
                  ) : (
                    c.license
                  )}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      )}
    </div>
  );
}

/** Lucka 7 (Trolltider – En trollsk jul): seriens figurer, John Bauers målning som trollskog och lucka 7:s röster. */
const TT_WORLD: Credit = { kind: 'Figurer', title: 'Vätten, Kleva och fen Dorabella ur Trolltider (SVT:s julkalender 1979)', author: 'Manus Maria och Camilla Gripe, regi Christina Lagerson, Sveriges Television', source: 'https://sv.wikipedia.org/wiki/Trolltider', license: '© SVT. Dialogen i luckan är nyskriven. Endast privat bruk' };
const TT_BAUER: Credit = { kind: 'Bakgrund', title: 'Prinsessan och trollen (1913), akvarell', author: 'John Bauer, Nationalmuseum (via Google Art Project, Wikimedia Commons)', source: 'https://commons.wikimedia.org/wiki/File:John_Bauer_-_The_Princess_and_the_Trolls_-_Google_Art_Project.jpg', license: 'Public domain' };
const TT_VOICES: Credit = { kind: 'Röster', title: 'Vätten, Kleva, Dorabella och spelaren (svenska repliker)', author: 'ElevenLabs (Voice Design och text-till-tal)', source: 'https://elevenlabs.io/', license: 'ElevenLabs villkor, icke-kommersiellt' };
const TT_PORTRAITS: Record<string, Credit> = {
  'Vätten': { kind: 'Porträtt', title: 'Vätten', author: 'Tillhandahållen av användaren (ursprung inte angivet)', source: '', license: 'Endast privat bruk' },
  Kleva: { kind: 'Porträtt', title: 'Eva Rydberg som Kleva (beskuren pressbild)', author: 'Sveriges Television, via Aftonbladet Julkalendrarna', source: 'https://julkalendrarna.story.aftonbladet.se/files/2016/12/Trolltider.jpg', license: '© SVT. Endast privat bruk' },
  Dorabella: { kind: 'Porträtt', title: 'Siw Malmkvist som fen Dorabella (beskuren)', author: 'Sveriges Television, via IMDb', source: 'https://www.imdb.com/title/tt0078705/mediaindex/', license: '© SVT. Endast privat bruk' },
};
function trolltiderCredits(step: AdventureStepView): Credit[] {
  const out: Credit[] = [TT_WORLD];
  // Bauermålningen har samma id i alla miljöer (lagd i biblioteket med fast id).
  if (step.mediaId === 'TtBauer1913Glant') out.push(TT_BAUER);
  if (step.variant === 'conversation' || step.kind === 'reward') out.push(TT_VOICES);
  // Porträtten: de figurer i stegets cast som har bild, och figuren bakom julkortets replik (samma princip som i Shrek-luckan).
  const names = new Set((step.cast ?? []).filter((c) => !c.alias && c.mediaId).map((c) => c.name));
  if (step.quote?.mediaId) names.add(step.quote.name);
  for (const n of names) if (TT_PORTRAITS[n]) out.push(TT_PORTRAITS[n]);
  return out;
}

/** Lucka 8 (Merry Christmas, Mr. Bean!): figurerna, bilderna (lagda i biblioteket med fasta id:n), ljudeffekterna och rösterna. */
const MB_WORLD: Credit = { kind: 'Figurer', title: 'Mr. Bean, Teddy och Irma Gobb ur Merry Christmas, Mr. Bean (ITV 1992)', author: 'Rowan Atkinson, Richard Curtis och Robin Driscoll, Tiger Aspect Productions', source: 'https://en.wikipedia.org/wiki/Merry_Christmas,_Mr._Bean', license: '© Tiger Aspect. Dialogen i luckan är nyskriven. Endast privat bruk' };
const MB_TIGER = (title: string, id: string): Credit => ({ kind: 'Bakgrund', title, author: 'Tiger Aspect Productions (miniatyrbild från YouTube)', source: `https://www.youtube.com/watch?v=${id}`, license: '© Tiger Aspect. Endast privat bruk' });
const MB_COMMONS = (kind: string, title: string, author: string, file: string, license: string, licenseUrl?: string): Credit => ({ kind, title, author: `${author}, Wikimedia Commons`, source: `https://commons.wikimedia.org/wiki/File:${file}`, license, licenseUrl });
const CC_BY_2 = 'https://creativecommons.org/licenses/by/2.0/';
const CC_BY_25 = 'https://creativecommons.org/licenses/by/2.5/';
const MB_MEDIA: Record<string, Credit> = {
  Mb8BeanPortratt: { kind: 'Porträtt', title: 'Rowan Atkinson som Mr. Bean (beskuren)', author: 'Tiger Aspect Productions, officiella kanalen Mr Bean', source: 'https://www.youtube.com/watch?v=L2UCRNldC3s', license: '© Tiger Aspect. Endast privat bruk' },
  Mb8IrmaPortratt: MB_COMMONS('Porträtt', 'Matilda Ziegler som Irma Gobb (beskuren)', 'Tiger Aspect Productions Limited', 'Matilda_Ziegler.png', 'CC BY 3.0', CC_BY_3),
  Mb8TeddyPortratt: MB_COMMONS('Porträtt', 'Teddy, originalnallen på Newby Hall (beskuren)', 'Northerner', "Mr_Bean's_teddy_bear.jpg", 'CC BY-SA 4.0', CC_BY_SA_4),
  Mb8KlappHalsduk: MB_COMMONS('Bild', 'Stickad halsduk', 'AbbieCall', 'Knitted-scarf.jpg', 'CC BY-SA 4.0', CC_BY_SA_4),
  Mb8KlappSnoglob: MB_COMMONS('Bild', 'Snöglob', 'Alzinous', 'Snow_Globe.jpeg', 'CC BY-SA 3.0', CC_BY_SA_3),
  Mb8KlappNotknapp: MB_COMMONS('Bild', 'Nötknäppare, Berlin 2006', 'Strigo', 'Nutcrackers_soldiers_Berlin_2006.jpg', 'CC BY-SA 3.0', CC_BY_SA_3),
  Mb8KlappTavelkrok: MB_COMMONS('Bild', 'Tavelkrok från 1600-talet (FindID 823955)', 'North Lincolnshire Museum', 'Post-Medieval_Picture_Hook_(FindID_823955).jpg', 'CC BY 2.0', CC_BY_2),
  Mb8KlappSmallkar: MB_COMMONS('Bild', 'Smällkarameller', 'Cgros841', 'ChristmasCrackers_2.jpg', 'Public domain'),
  Mb8KlappMinibil: MB_COMMONS('Bild', 'Mr. Beans Mini (1979 Austin Morris Mini)', 'sv1ambo', '1979_Austin_Morris_Mini_-_Mr_Bean_(5962664283).jpg', 'CC BY 2.0', CC_BY_2),
  Mb8KlappStrumpa: MB_COMMONS('Bild', 'Julstrumpa', 'GearedBull', 'ChristmasStocking.jpg', 'CC BY 2.5', CC_BY_25),
  Mb8BgLagenhet: MB_TIGER('Mr. Beans julpyntade lägenhet (Merry Christmas, Mr. Bean)', 'L2UCRNldC3s'),
  Mb8BgMisteln: MB_TIGER('Bean och Irma under misteln (Merry Christmas, Mr. Bean)', 'Ja2Nyr4_mlI'),
  Mb8BgHarrodsGrotta: MB_TIGER('Varuhusets jultomtegrotta (Merry Christmas, Mr. Bean)', 'cIgEuEka83Q'),
  Mb8BgKalkon: MB_TIGER('Bean och julkalkonen (Merry Christmas, Mr. Bean)', 'xZ5gWLQg9RI'),
  Mb8BgHarrodsNatt: MB_COMMONS('Bakgrund', 'Harrods at Christmas 2008', 'KlickingKarl', 'Harrods_at_Christmas_2008.jpg', 'CC BY-SA 3.0', CC_BY_SA_3),
  Mb8BgNordstan: MB_COMMONS('Bakgrund', 'Nordstan i Göteborg', 'Flakes', 'Nordstan_gbg.jpg', 'Public domain'),
  Mb8JulkortFoto: { kind: 'Julkort', title: 'Mr. Bean och Teddy (fotorealistiskt julkort)', author: 'Användarens egen bild (AI-genererad)', source: '', license: 'Figuren Mr. Bean © Tiger Aspect. Endast privat bruk' },
  Mb8JulkortTecknat: { kind: 'Julhälsning', title: 'Mr. Bean och Teddy i lägenheten (tecknad)', author: 'Användarens egen bild (AI-genererad)', source: '', license: 'Figuren Mr. Bean © Tiger Aspect. Endast privat bruk' },
};
const MB_PORTRAIT_BY_NAME: Record<string, string> = { 'Mr. Bean': 'Mb8BeanPortratt', Irma: 'Mb8IrmaPortratt', Teddy: 'Mb8TeddyPortratt' };
const MB_SFX: Credit = { kind: 'Ljudeffekter', title: 'Prassel, paketras, smällkaramell, dörrklocka, tejp, sugpropp, äggklocka och varuhussorl', author: 'Skapade med ElevenLabs Sound Effects', source: 'https://elevenlabs.io/sound-effects', license: 'ElevenLabs villkor, icke-kommersiellt' };
const MB_VOICES: Credit = { kind: 'Röster', title: 'Mr. Bean, Teddy och Irma (engelska repliker med svenska undertexter)', author: 'ElevenLabs (befintliga röster, text-till-tal)', source: 'https://elevenlabs.io/', license: 'ElevenLabs villkor, icke-kommersiellt' };
function beanCredits(step: AdventureStepView): Credit[] {
  const out: Credit[] = [MB_WORLD];
  const ids = new Set<string>();
  if (step.mediaId) ids.add(step.mediaId);
  for (const id of Object.values(step.itemMedia ?? {})) ids.add(id);
  // Bilder på berättarrader ([bild: id]) i dialogen.
  for (const m of (step.text ?? '').matchAll(/\[bild:\s*(Mb8\w+)\]/g)) ids.add(m[1]);
  // Porträtten: figurerna i stegets cast (utan alias, så att inget avslöjas i förväg) och julkortets avsändare.
  for (const c of step.cast ?? []) if (!c.alias && c.mediaId) ids.add(c.mediaId);
  if (step.quote?.mediaId) ids.add(step.quote.mediaId);
  // Julkortet och julhälsningens popup.
  if (step.giftMediaId) ids.add(step.giftMediaId);
  if (step.greeting?.mediaId) ids.add(step.greeting.mediaId);
  if (step.quote?.name && MB_PORTRAIT_BY_NAME[step.quote.name]) ids.add(MB_PORTRAIT_BY_NAME[step.quote.name]);
  for (const id of ids) if (MB_MEDIA[id]) out.push(MB_MEDIA[id]);
  if (step.kind === 'story' || step.kind === 'score' || step.kind === 'quiz' || !!step.quote?.text || !!step.greeting?.lines.length) out.push(MB_VOICES);
  if (step.kind === 'story' || step.kind === 'puzzle' || step.kind === 'reward') out.push(MB_SFX);
  return out;
}

/** Lucka 12 (Den missförstådda Krampus): bilder ur bildbiblioteket (fasta id), röster, ljudeffekter och typsnitt. */
const KR_C = (kind: string, title: string, author: string, file: string, license: string, licenseUrl?: string): Credit => ({ kind, title, author: `${author}, Wikimedia Commons`, source: `https://commons.wikimedia.org/wiki/File:${file}`, license, licenseUrl });
const KR_MEDIA: Record<string, Credit> = {
  Kr12BgNatt: KR_C('Bakgrund', 'Hallstatt i vinterskymning', 'Daniela Castro (Unsplash)', 'Winter_town_(Unsplash).jpg', 'CC0'),
  Kr12BgByn: KR_C('Bakgrund', 'Hallstatt i vinter', 'Thomas Fabian', 'Hallstatt_winter.jpg', 'CC BY-SA 2.0', 'https://creativecommons.org/licenses/by-sa/2.0/'),
  Kr12BgKrampuslauf: KR_C('Bakgrund', 'Krampuslauf i Pörtschach 2012', 'Johann Jaritz', 'Poertschach_Krampuslauf_30112012_788.jpg', 'CC BY-SA 3.0 AT', 'https://creativecommons.org/licenses/by-sa/3.0/at/'),
  Kr12BgMarknad: KR_C('Bakgrund', 'Christkindlmarkt i Innsbrucks gamla stad', 'Simon Legner', 'Christkindlmarkt_Innsbruck_Altstadt.jpg', 'CC BY-SA 4.0', CC_BY_SA_4),
  Kr12BgMarknadFlod: KR_C('Bakgrund', 'Christkindlmarkt vid Marktplatz i Innsbruck', 'Simon Legner', 'Christkindlmarkt_Innsbruck_Marktplatz_(20171221_183104).jpg', 'CC BY-SA 4.0', CC_BY_SA_4),
  Kr12BgStube1909: KR_C('Bakgrund', 'Stube mit Kachelofen (målning 1909)', 'Jakob Josef Koganowsky', 'Jakob_Josef_Koganowsky_Stube_mit_Kachelofen_1909.jpg', PD),
  Kr12BgStuga: KR_C('Bakgrund', 'Lukas-Tschofen-Stube i Gaschurn, Montafon', 'Frank C. Müller', 'Montafon_202_Gaschurn_Lukas-Tschofen-Stube_(fcm).jpg', 'CC BY-SA 3.0', CC_BY_SA_3),
  Kr12KrampusPortratt: KR_C('Porträtt', 'Krampus (vykort ca 1900, beskuret)', 'Okänd konstnär', 'Krampus_1900s_3.jpg', PD),
  Kr12NikolausPortratt: KR_C('Porträtt', 'Sankt Nikolaus ur vykortet ”6. December” (beskuret)', 'Okänd konstnär', 'Nikolaus_und_Krampus.jpg', PD),
  Kr12Julkort: KR_C('Julkort', 'Nikolaus und Krampus, ”6. December” (vykort, tidigt 1900-tal)', 'Okänd konstnär', 'Nikolaus_und_Krampus.jpg', PD),
  Kr12JulkortWacik: KR_C('Julhälsning', 'Krampus und Nikolo (1922)', 'Franz Wacik', 'Franz_Wacik_Krampus_und_Nikolo.jpg', PD),
  Kr12KrampusSnall: { kind: 'Porträtt', title: 'Krampus, snäll', author: 'AI-genererad med ChatGPT, tillhandahållen av användaren', source: 'https://chatgpt.com/', license: 'Endast privat bruk' },
  Kr12KrampusArg: { kind: 'Porträtt', title: 'Krampus, arg', author: 'AI-genererad med ChatGPT, tillhandahållen av användaren', source: 'https://chatgpt.com/', license: 'Endast privat bruk' },
  Kr12JulkortStuga: { kind: 'Julkort', title: 'Krampus och Strudel von Bisse i stugan', author: 'AI-genererad med ChatGPT, tillhandahållen av användaren', source: 'https://chatgpt.com/', license: 'Endast privat bruk' },
};
const KR_VOICES: Credit = { kind: 'Röster', title: 'Krampus och Sankt Nikolaus', author: 'ElevenLabs (förinställda röster Brian och Bill, eleven_v3)', source: 'https://elevenlabs.io/', license: 'ElevenLabs villkor, icke-kommersiellt' };
const KR_SFX: Credit = { kind: 'Ljudeffekter', title: 'Kedjor, kyrkklocka, koklockor, vrål, nysning, snöras, klövar, släde, alpbyns natt och Strudels mjau och spinnande', author: 'Skapade med ElevenLabs Sound Effects', source: 'https://elevenlabs.io/sound-effects', license: 'ElevenLabs villkor, icke-kommersiellt' };
const KR_FONT: Credit = { kind: 'Typsnitt', title: 'Grenze Gotisch', author: 'Omnibus-Type (Google Fonts)', source: 'https://fonts.google.com/specimen/Grenze+Gotisch', license: 'SIL Open Font License 1.1', licenseUrl: 'https://openfontlicense.org/' };
function krampusCredits(step: AdventureStepView): Credit[] {
  const ids = new Set<string>();
  if (step.mediaId) ids.add(step.mediaId);
  for (const c of step.cast ?? []) if (c.mediaId) ids.add(c.mediaId);
  if (step.quote?.mediaId) ids.add(step.quote.mediaId);
  if (step.giftMediaId) ids.add(step.giftMediaId);
  if (step.greeting?.mediaId) ids.add(step.greeting.mediaId);
  if (step.kind === 'quiz') ids.add('Kr12KrampusSnall');
  const out: Credit[] = [...ids].filter((id) => KR_MEDIA[id]).map((id) => KR_MEDIA[id]);
  if (step.kind === 'story' || step.kind === 'score' || step.kind === 'quiz' || step.kind === 'sequence' || step.kind === 'reward') out.push(KR_VOICES);
  if (step.kind === 'story' || step.kind === 'logic' || step.kind === 'reward') out.push(KR_SFX);
  out.push(KR_FONT);
  return out;
}

/* Lucka 13 (En magisk Luciamorgon): bilder från Wikimedia Commons, Jenny Nyströms julkort (public domain), sångklippen i musikquizet. */
const CC_BY_SA_2 = 'https://creativecommons.org/licenses/by-sa/2.0/';
const NYSTROM = 'Jenny Nyström (1854–1946)';
const LU_MEDIA: Record<string, Credit> = {
  Lu13BgKyrka: KR_C('Bakgrund', 'Luciatåg i Vaxholms kyrka', 'Bengt Nyman', "Lucia_in_Vaxholm's_church.jpg", 'CC BY 2.0', CC_BY_2),
  Lu13BgTag: KR_C('Bakgrund', 'Lucia med tärnor, Vaxholm 2017', 'Bengt Nyman', 'Lucia_2017_D81_4616_(39002373982).jpg', 'CC BY 2.0', CC_BY_2),
  Lu13BgKor: KR_C('Bakgrund', 'Luciakör i Stockholm 2021', 'Vicky Brock', 'Saint_Lucia_Day_choir_in_Stockholm_(51742487089).jpg', 'CC BY-SA 2.0', CC_BY_SA_2),
  Lu13HistLuciaSicilien: KR_C('Bild i samtalet', 'Sankta Lucia, ca 1473–74 (National Gallery of Art, Washington)', 'Francesco del Cossa', 'Francesco_del_Cossa,_Saint_Lucy,_c._1473-1474,_NGA_369.jpg', 'CC0'),
  Lu13HistKoberg1848: KR_C('Bild i samtalet', 'Lucedagen på Koberg 1848, akvarell (Nordiska museet)', 'Fritz von Dardel', 'Luciafirande_på_Koberg_i_Västergötland_1848._Akvarell_av_Fritz_von_Dardel_-_Nordiska_museet_-_NMA.0033692.jpg', PD),
  Lu13HistLucia1928: KR_C('Bild i samtalet', 'Solveig Hedengran, Stockholms lucia 1928 (Stockholmskällan)', 'Jan de Meyere', 'Solveig_Hedengran_Lucia.jpg', PD),
  Lu13BgLuciafika: KR_C('Bakgrund', 'Luciakaffe på Bar-Lock-Institutet, 13 december 1943 (Stockholmskällan)', 'Okänd fotograf', 'Luciafest_1943.jpg', PD),
  Lu13BgFika: KR_C('Bakgrund', 'Lussekatter med pärlsocker', 'Moberg', 'Lussekatter_med_parlsocker.JPG', 'CC BY-SA 3.0', CC_BY_SA_3),
  Lu13LuciaPortratt: KR_C('Porträtt', 'Lucia med ljuskrona och rött band, Vaxholm 2017 (beskuret)', 'Bengt Nyman', 'Lucia_2017_D81_4616_(39002373982).jpg', 'CC BY 2.0', CC_BY_2),
  Lu13NissePortratt: KR_C('Porträtt', 'Tomte med gris och paket, God Jul-kort (beskuret)', NYSTROM, 'Nystrom_God-Jul_22.jpg', PD),
  Lu13ItemLucia: KR_C('Bild', 'Lucia med ljuskrona (beskuren)', 'Bengt Nyman', 'Lucia_2017_D81_4616_(39002373982).jpg', 'CC BY 2.0', CC_BY_2),
  Lu13ItemTarnor: KR_C('Bild', 'Tärnor med ljus (beskuren)', 'Fredrik Magnusson', 'Lucia_procession.jpg', 'CC BY 2.0', CC_BY_2),
  Lu13ItemStjarngossar: KR_C('Bild', 'Stjärngossar, 1917', 'Erik Thors', 'Stjärngossar.jpg', PD),
  Lu13ItemTomtar: KR_C('Bild', 'Tomtar i snön, God Jul-kort (beskuret)', NYSTROM, 'Nystrom_God-Jul_05.jpg', PD),
  Lu13ItemPepparkakor: KR_C('Bild', 'Pepparkaksgubbar (beskuren)', 'Gaetan Lee', 'Gingerbread_men.jpg', 'CC BY 2.0', CC_BY_2),
  Lu13Julkort: KR_C('Julkort', 'Tomten ringer i julklockan, God Jul-kort', NYSTROM, 'Nystrom_God-Jul_21.jpg', PD),
  Lu13JulkortLucia: KR_C('Julhälsning', 'God Jul! Lucia med ljuskrona, julkort', 'Adèle Söderberg (1880–1916)', 'Adèle_Söderberg_-_Christmas_card.jpg', PD),
};
const LU_CLIPS: Credit[] = [
  KR_C('Ljudklipp', 'Santa Lucia (napolitansk sång)', 'Okänd ensemble', 'Santa_Lucia.ogg', 'CC BY-SA 3.0', CC_BY_SA_3),
  KR_C('Ljudklipp', 'Nu tändas tusen juleljus (Emmy Köhler, 1898)', 'Äldre inspelning', 'Emmy_Köhler_-_Nu_tändas_tusen_juleljus.ogg', PD),
  KR_C('Ljudklipp', 'Staffan, Staffan stalledräng (folkinspelning, Svenskt visarkiv SVA BB 5365)', 'Svenskt visarkiv', 'Staffan,_Staffan_stalledräng_-_SMV_-_SVA_BB_5365_25.wav', 'CC0'),
  { kind: 'Ljudklipp', title: 'Jingle Bells (Calm) och Silent Night', author: 'Kevin MacLeod (incompetech.com)', source: 'https://commons.wikimedia.org/wiki/File:Jingle_Bells_(Calm)_(ISRC_USUAN1100188).mp3', license: 'CC BY 3.0', licenseUrl: CC_BY_3 },
];
const LU_TV4: Credit = { kind: 'Film', title: 'Därför firar vi Lucia – historielektion på 3 minuter (Nyhetsmorgon, inbäddad från YouTube)', author: 'TV4 Nyhetsmorgon', source: 'https://www.youtube.com/watch?v=_7S7Y-NaWjM', license: 'Inbäddning via YouTube' };
const LU_VIDEO_NOTE: Credit = { kind: 'Film', title: 'Sankta Lucia (första minuten, inbäddad från YouTube)', author: 'Theudebrand (YouTube)', source: 'https://www.youtube.com/watch?v=wcCnso0PcAs', license: 'Inbäddning via YouTube' };
const LU_VOICES: Credit = { kind: 'Röster', title: 'Lucia och tomtenissen Nisse', author: 'ElevenLabs (förinställda röster Sarah och Laura, eleven_v3)', source: 'https://elevenlabs.io/', license: 'ElevenLabs villkor, icke-kommersiellt' };
const LU_SFX: Credit = { kind: 'Ljudeffekter', title: 'Luciatågets steg, tumult, nysning, falsk sång och ljus som blåses ut', author: 'Skapade med ElevenLabs Sound Effects', source: 'https://elevenlabs.io/sound-effects', license: 'ElevenLabs villkor, icke-kommersiellt' };
const LU_BBC: Credit = { kind: 'Ljudeffekter', title: 'Kyrkklockan som slår fem, tändstickor och springande steg (riktiga inspelningar)', author: 'BBC Sound Effects', source: 'https://sound-effects.bbcrewind.co.uk/', license: 'RemArc-licens, endast privat bruk' };
const LU_KYRKA: Credit[] = [
  { kind: 'Atmosfär', title: 'Room-tone empty church in village Bokhoven (tom kyrka)', author: 'klankbeeld (Freesound)', source: 'https://freesound.org/people/klankbeeld/sounds/788451/', license: 'CC BY 4.0', licenseUrl: 'https://creativecommons.org/licenses/by/4.0/' },
  { kind: 'Atmosfär', title: 'Vind vid fönstret i en tom kyrka på vintern', author: 'Tonmeister88 (Freesound)', source: 'https://freesound.org/people/Tonmeister88/sounds/557380/', license: 'CC0' },
  { kind: 'Atmosfär', title: 'Levande ljus (candle flame)', author: 'roisin.gleeson (Freesound)', source: 'https://freesound.org/people/roisin.gleeson/sounds/680474/', license: 'CC0' },
];
const LU_FONT: Credit = { kind: 'Typsnitt', title: 'EB Garamond', author: 'Georg Duffner och Octavio Pardo (Google Fonts)', source: 'https://fonts.google.com/specimen/EB+Garamond', license: 'SIL Open Font License 1.1', licenseUrl: 'https://openfontlicense.org/' };
function luciaCredits(step: AdventureStepView): Credit[] {
  const ids = new Set<string>();
  if (step.mediaId) ids.add(step.mediaId);
  for (const c of step.cast ?? []) if (c.mediaId) ids.add(c.mediaId);
  for (const id of Object.values(step.itemMedia ?? {})) ids.add(id);
  if (step.quote?.mediaId) ids.add(step.quote.mediaId);
  if (step.giftMediaId) ids.add(step.giftMediaId);
  if (step.greeting?.mediaId) ids.add(step.greeting.mediaId);
  if (step.kind === 'quiz') ids.add('Lu13LuciaPortratt');
  // Historiska bilder på replikerna ([bild: id]) i Ljuset i mörkret.
  for (const m of (step.text ?? '').matchAll(/\[bild:\s*(Lu13\w+)\]/g)) ids.add(m[1]);
  const out: Credit[] = [...ids].filter((id) => LU_MEDIA[id]).map((id) => LU_MEDIA[id]);
  if (step.kind === 'quiz' && step.questions?.some((q) => q.audio)) out.push(...LU_CLIPS);
  if (step.kind === 'video') out.push(step.id === 'varfor' ? LU_TV4 : LU_VIDEO_NOTE);
  if (step.kind === 'story' || step.kind === 'score' || step.kind === 'quiz' || step.kind === 'puzzle' || step.kind === 'reward') out.push(LU_VOICES);
  if (step.kind === 'story' || step.kind === 'puzzle') out.push(LU_SFX);
  if (step.id === 'morkret') out.push(LU_BBC);
  if (step.ambience === 'lucia-kyrka') out.push(...LU_KYRKA);
  out.push(LU_FONT);
  return out;
}

/* Lucka 14 (Jul på Åsgränd, Pelle Svanslös): pappkalendern från 1997 i original och bilder från Wikimedia Commons. */
const KJ_KALENDER = KR_C('Figurer och gränd', 'Pelle Svanslös, TVs och radions julkalender 1997 (beskuren, figurerna friställda)', 'Ellen Auensen, Gotlands museum', 'Pelle_Svanslös_papperskalender.jpg', 'CC BY 4.0, endast privat bruk tills konstnärens rätt är klarlagd', CC_BY_4);
const KJ_BAKSIDA: Credit = { ...KJ_KALENDER, title: 'Kalenderns baksida med figurerna, 1997 (friställda)', source: 'https://commons.wikimedia.org/wiki/File:TVs_och_radions_julkalender_1997_baksida.jpg' };
const KJ_STADEN = KR_C('Bakgrund', 'Uppsala Cathedral in February (beskuren)', 'Andrew Friberg', 'Uppsala_Cathedral_in_February.jpg', 'CC BY-SA 4.0', CC_BY_SA_4);
const KJ_HUSET = KR_C('Bakgrund', 'Pelle Svanslös hus (beskuren)', 'Ojan', 'Pelle_Svanslös_hus.jpg', PD);
const KJ_RUMMET = KR_C('Bakgrund', 'Joulukuusi (Julgranen), 1930 (beskuren)', 'Dora Wahlroos', 'Dora_Wahlroos_Joulukuusi_1930.jpg', PD);
const KJ_TV = KR_C('Teven', 'Trinitron KV-1320UB (friställd)', 'The Science Museum UK', 'Trinitron_KV-1320UB_front.jpg', 'CC BY 4.0', CC_BY_4);
const KJ_STAKE = KR_C('Ljusstaken', 'Den elektriska juljusstaken (friställd)', 'Tekniska museet', 'Den_elektriska_juljusstaken.jpg', 'CC BY 4.0', CC_BY_4);
const KJ_PAKET = KR_C('Julklappar', 'Christmas gifts or presents (friställda)', 'Bim24', 'Christmas_gifts_or_presents.jpg', 'CC0');
const KJ_ASK = KR_C('Öppnat paket', 'Open Pink Gift Box with White Ribbon (friställt, omfärgat till rött)', 'Jpquidores', 'Open_Pink_Gifft_Box_with_White_Ribbon.JPG', 'CC BY-SA 3.0', 'https://creativecommons.org/licenses/by-sa/3.0/deed.sv');
const KJ_BRUS: Credit = { kind: 'Ljudeffekt', title: 'Teven slås på (CRT monitor turns on)', author: 'Darklanlan, Wikimedia Commons', source: 'https://commons.wikimedia.org/wiki/File:CRT_monitor_turns_on.ogg', license: 'CC0' };
const KJ_BBC: Credit = { ...LU_BBC, title: 'Tv-brus och tv-störningar, strömbrytare, öppen spis, tickande klocka och jamande (riktiga inspelningar)' };
const KJ_TEVE = [KJ_RUMMET, KJ_TV, KJ_STAKE, KJ_KALENDER, KJ_BRUS, KJ_BBC];
const KJ_KOKET = KR_C('Bakgrund', 'Köket (Carl Larsson, 1898, beskuren)', 'Carl Larsson', 'Köket_av_Carl_Larsson_1898.jpg', PD);
const KJ_JULAFTON = KR_C('Bakgrund', 'Julaftonen (Carl Larsson, 1904, beskuren)', 'Carl Larsson', 'Julaftonen_av_Carl_Larsson_1904.jpg', PD);
const KJ_VINTER = KR_C('Bakgrund', 'Winter Moonlight (Gustaf Fjæstad, 1895, beskuren)', 'Gustaf Fjæstad', 'Gustaf_Fjæstad_-_Winter_Moonlight_-_NM_1628_-_Nationalmuseum.jpg', PD);
const KJ_CH = (id: string, title: string): Credit => KR_C('Julgransprydnad', `${title} (friställd)`, 'Cooper Hewitt', `Ornament,_Christmas_(USA),_1850–99_(CH_${id}).jpg`, PD);
const KJ_HALM = (file: string, title: string): Credit => KR_C('Julgransprydnad', `${title} (friställd)`, 'Avery Jensen', file, 'CC BY-SA 4.0', CC_BY_SA_4);
const KJ_JULKORT2 = [KJ_VINTER, KJ_BAKSIDA, KJ_PAKET];
const KJ_MEDIA: Record<string, Credit[]> = {
  Kj14BgTvrum: KJ_TEVE,
  Kj14BgStaden: [KJ_STADEN],
  Kj14BgHuset: [KJ_HUSET],
  Kj14BgGrand: [KJ_KALENDER],
  Kj14BgGanget: [KJ_KALENDER],
  Kj14Julkort: [KJ_KALENDER],
  Kj14BgJulrum: [KJ_RUMMET],
  Kj14Paket: [KJ_PAKET],
  Kj14PaketOppet: [KJ_ASK],
  Kj14BgKok: [KJ_KOKET],
  Kj14BgBord: [KJ_JULAFTON],
  Kj14BgVinter: [KJ_VINTER],
  Kj14Julkort2: KJ_JULKORT2,
  Kj14TrionByst: [KJ_BAKSIDA],
  Kj14PyntHund: [KJ_CH('18409259', 'Pyntad hund')],
  Kj14PyntApple: [KJ_CH('18409273', 'Pyntat äpple')],
  Kj14PyntKorg: [KJ_CH('18409279', 'Pyntad korg')],
  Kj14PyntBock: [KJ_HALM('Julbock_-_straw_goat_-_9901_3.jpg', 'Halmbock')],
  Kj14PyntStjarna: [KJ_HALM('Straw_Yule_ornament_-_9907_1.jpg', 'Halmstjärna')],
  Kj14PyntFlinga: [KJ_HALM('Straw_Yule_ornament_-_snowflake_-_9905_1.jpg', 'Halmflinga')],
  ...Object.fromEntries(['Pelle', 'Maja', 'Trion', 'PPelle', 'PMaja', 'PMans', 'PBillBull'].map((k) => [`Kj14${k}`, [KJ_BAKSIDA]])),
};
/** Burrow (lucka 16), Dickens (17), Cartoon (19) och Nightmare (20): upphovet till bilder, ljud och typsnitt läggs in av luckans byggare. */
const burrowCredits = (_step: AdventureStepView): Credit[] => [];
const dickensCredits = (_step: AdventureStepView): Credit[] => [];
const cartoonCredits = (step: AdventureStepView): Credit[] => {
  const c = (kind: string, title: string, author: string, license: string, source = 'Wikimedia Commons'): Credit => ({ kind, title, author, license, source });
  const film = c('Bakgrund', 'Christmas Comes But Once a Year (1936), stillbild', 'Fleischer Studios', 'Endast privat bruk (public domain i USA)', 'Internet Archive');
  if (step.kind === 'bins')
    return [
      film,
      c('Föremål', 'Nallebjörn (Steiff)', 'Okänd', PD),
      c('Föremål', 'Trumpet', 'Yamaha Corporation', 'CC BY-SA 4.0'),
      c('Föremål', 'Långkalsonger (The Met)', 'Okänd', 'CC0'),
      c('Föremål', 'Snurra av plåt', 'Kim Traynor', 'CC BY-SA 3.0'),
      c('Föremål', 'Trumma', 'Vladimir Morozov', 'CC BY 2.0'),
      c('Föremål', 'Grötfat', 'Keypunch', 'CC BY-SA 3.0'),
      c('Föremål', 'Leksakslok', 'Alf van Beem', 'CC0'),
      c('Föremål', 'Speldosa', 'Rama', 'CC BY-SA 2.0 FR'),
      c('Föremål', 'Kam', 'Crisco 1492', 'CC BY-SA 4.0'),
    ];
  if (step.kind !== 'story') return [film];
  return [film, c('Porträtt', 'Tomten, ur vykortet Wishing You a Merry Xmas', 'Okänd', PD), c('Porträtt', 'Nissar ur julmotiv', 'Jenny Nyström', PD)];
};
const NM_MEDIA: Record<string, [string, string, string]> = {
  Nm20Manen: ["Blodmåne över en gammal kyrkogård", "W.carter", "CC0"],
  Nm20Pumpor: ["Halloweenpumpor", "Carly Lesser &amp;  Art Drauglis from Washington, DC", "CC BY-SA 2.0"],
  Nm20Dorr: ["Liten dörr i ett träd", "Tricia63", "CC BY-SA 4.0"],
  Nm20Julstad: ["Julbelyst hus i snö", "Andre Carrotflower", "CC BY-SA 4.0"],
  Nm20Verkstad: ["Belamrat förråd", "Donald Trung Quoc Don (Chữ Hán: 徵國單) - Wikimedia Commons - © CC BY-SA 4.0 International.(Want to use this image?)Origina", "CC BY-SA 4.0"],
  Nm20Orkester: ["Dimma över en kyrkogård, målning av Leypold", "Carl Julius von Leypold", "Public domain"],
  Nm20Julnatt: ["Fullmåne över hustak", "W.carter", "CC BY-SA 4.0"],
  Nm20Grav: ["Kyrkogård i dimma", "Kirk Pomerleau", "CC BY-SA 4.0"],
  Nm20Kulle: ["Snöig kulle i månljus", "Vian", "CC BY-SA 4.0"],
  Nm20JackPortratt: ["Jack (utklädd)", "Bob B. Brown", "Public domain"],
  Nm20SallyPortratt: ["Sally (utklädd)", "Bob B. Brown", "Public domain"],
  Nm20ZeroPortratt: ["Zero (dekoration)", "Konrad Summers", "CC BY-SA 2.0"],
  Nm20HattPortratt: ["Borgmästarens hatt", "Okänd (se källsidan)", "CC0"],
  Nm20ZeroGlow: ["Zero, spökhunden", "Konrad Summers", "CC BY-SA 2.0"],
  Nm20Anka: ["Badanka", "Chenspec", "CC BY-SA 4.0"],
  Nm20Krans: ["Julkrans", "Silar", "CC0"],
  Nm20Strumpa: ["Julstrumpor", "Stanley Scott Collection", "Public domain"],
  Nm20Docka: ["Docka", "Auckland Museum", "CC BY 4.0"],
  Nm20Ask: ["Ask med rosett", "Shixart1985", "CC BY 2.0"],
  Nm20Huvud: ["Krympt huvud", "No machine-readable author provided. Frankie Roberto~commonswiki assumed (based on copyright claims).", "Public domain"],
  Nm20Nalle: ["Nalle", "Marsilar", "CC BY-SA 4.0"],
  Nm20Bil: ["Träbil", "Gausanchennai", "CC BY-SA 4.0"],
  Nm20Speldosa: ["Speldosa", "Bernard Gagnon", "CC BY-SA 4.0"],
  Nm20Fluga: ["Svart fluga", "Unknown authorUnknown author", "CC BY 4.0"],
  Nm20Luva: ["Tomteluva", "Tuphuggy", "CC BY-SA 4.0"],
  Nm20Med: ["Gammal kälke", "User:Mattes", "CC BY-SA 2.0"],
  Nm20Paket: ["Paket", "Shixart1985", "CC BY 2.0"],
  Nm20JackFynd: ["Jack (utklädd)", "Bob B. Brown", "Public domain"],
  Nm20Angel: ["Stenängel", "Andrew Tryon", "CC BY-SA 2.0"],
  Nm20Pumpa: ["Pumpa", "Carly Lesser &amp;  Art Drauglis from Washington, DC", "CC BY-SA 2.0"],
};
const nightmareCredits = (step: AdventureStepView): Credit[] => {
  const ids = [step.mediaId, step.giftMediaId, step.glowMediaId, ...[...(step.cast ?? []), ...(step.ornaments ?? []), ...(step.decoys ?? [])].map((x) => x.mediaId), ...(step.stage?.effects ?? []).map((e) => e.mediaId)];
  return [...new Set(ids)].flatMap((id) => {
    const x = id ? NM_MEDIA[id] : undefined;
    return x ? [{ kind: 'Bild', title: x[0], author: x[1], license: x[2], source: 'Wikimedia Commons' }] : [];
  });
};
function kattjulCredits(step: AdventureStepView): Credit[] {
  const ids = [step.mediaId, step.backdropMediaId, step.giftMediaId, ...(step.stage?.effects ?? []).map((e) => e.mediaId), ...(step.stage?.actors ?? []).map((a) => a.mediaId), ...(step.people ?? []).map((p) => p.mediaId), step.kind === 'quiz' ? 'Kj14PMaja' : null];
  return [...new Set(ids.flatMap((id) => (id && KJ_MEDIA[id]) || []))].concat(LU_FONT);
}
