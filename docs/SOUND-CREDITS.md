# Ljudkällor

Färdiga inspelningar, hämtade 2026-11-30. De ligger i appen och laddas inte från externa webbplatser. Oförändrade utom att Wikimedias MP3-version används där originalet är Ogg.

| Fil | Titel | Upphov | Licens |
|---|---|---|---|
| bjallerklang.mp3 | [Jingle Bells (Calm)](https://commons.wikimedia.org/wiki/File:Jingle_Bells_%28Calm%29_%28ISRC_USUAN1100188%29.mp3) | Kevin MacLeod | [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/) |
| god-jul.mp3 | [We Wish you a Merry Christmas](https://commons.wikimedia.org/wiki/File:We_Wish_you_a_Merry_Christmas_%28ISRC_USUAN1100369%29.mp3) | Kevin MacLeod | [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/) |
| sockerfen.mp3 | [Dance of the Sugar Plum Fairies](https://commons.wikimedia.org/wiki/File:Dance_of_the_Sugar_Plum_Fairies_%28ISRC_USUAN1100270%29.oga) | Pyotr Ilyich Tchaikovsky / Kevin MacLeod | [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/) |
| o-tannenbaum.mp3 | [Oh Christmas Tree - Raptor - United States Air Force Heartland of America Band](https://commons.wikimedia.org/wiki/File:Oh_Christmas_Tree_-_Raptor_-_United_States_Air_Force_Heartland_of_America_Band.mp3) | Composition: Traditional, Tyler; Performance: United States Air Force Heartland  | Public domain |
| smygande.mp3 | [Sneaky Snitch by Kevin MacLeod](https://commons.wikimedia.org/wiki/File:Sneaky_Snitch_by_Kevin_MacLeod.ogg) | Kevin MacLeod | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |
| jubel.mp3 | [Deck the Halls (USAFB Concert Band) - abridged](https://commons.wikimedia.org/wiki/File:Deck_the_Halls_%28USAFB_Concert_Band%29_-_abridged.ogg) | Isaac Watts, performed by United States Air Force Band and Singing Sergeants, re | Public domain |
| cirkus.mp3 | [Circus Tent](https://incompetech.com/music/royalty-free/index.html?isrc=USUAN1100769) | Kevin MacLeod | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |
| riv.mp3 | [Papper rivs](https://opengameart.org/content/various-paper-sound-effects) | se källan på OpenGameArt | CC0 |
| magi.mp3 | [Magi](https://opengameart.org/content/magic-words-healing-sound-effect) | se källan på OpenGameArt | CC0 |
| ratt.mp3 | [Klocka](https://opengameart.org/content/pleasing-bell-sound-effect) | se källan på OpenGameArt | CC0 |
| fel.mp3 | [Duns](https://opengameart.org/content/buzz-grid-sounds) | se källan på OpenGameArt | CC0 |

CC BY kräver att upphovet anges. Texten visas för mottagaren i kalendern, se `SoundCredits` i `web/src/calendar/CalendarExperience.tsx`.

## Gemensamma ljudeffekter (skapade med ElevenLabs Sound Effects)

Skapade med `npm run sfx` (`server/src/scripts/soundEffect.ts`) och valbara i alla luckor via `sound.effect` (`web/src/calendar/sound.ts`). Genererade med användarens ElevenLabs-konto; villkoren för kommersiell användning beror på abonnemanget. Flagga före en eventuell offentlig lansering.

| Fil | Används till | Beskrivning | Upphov |
|---|---|---|---|
| kladprassel.mp3 | Prasslande vinterkläder när spelaren sätter sig på knä (lucka 6, Katten i snön); spelas samtidigt som ett kort snöknaster (BBC) | Tjock vinterjacka och byxor som prasslar när någon knäböjer i snön, ca 2 s | ElevenLabs Sound Effects (inget naturligt ljud fanns i BBC-arkivet) |
| trollstav-ratt.mp3 | Rätt trollformel (lucka 5, Trollformler i biblioteket) | Filmiskt trollstavsljud: mjukt swoosh, glittrande toner, elegant avslutning, ca 1,3 s | ElevenLabs Sound Effects |
| trollstav-fel.mp3 | Misslyckad trollformel (lucka 5) | Kort magiskt sprakande, dov puff och avtagande energi, ca 0,8 s | ElevenLabs Sound Effects |
| materialisering.mp3 | Berättelsevarianten materialize (lucka 6, TARDIS-introt) | Pulserande, stånkande sci-fi-sus som tonar in och ut och slutar med en mjuk duns, ca 3 s | ElevenLabs Sound Effects |

## TARDIS-ljud (Doctor Who, lucka 6 och 18)

Ljud märkta © BBC (även RemArc) ligger i skyddad lagring `protected/doctorwho/` (gitignorerad, kräver inloggning, `/api/protected/doctorwho/<namn>.mp3`, listan `PROTECTED_EFFECTS` i `web/src/calendar/sound.ts`), inte i `web/public/julljud/`. Genererade ljud (ElevenLabs) ligger kvar i `web/public/julljud/`.

| Fil | Används till | Källa | Rättigheter |
|---|---|---|---|
| tardis-materialisering.mp3 | Ankomst, berättelsevarianten materialize (8,6 s, animationen synkas mot längden) | [Myinstants: TARDIS Materilization](https://www.myinstants.com/en/instant/tardis-materilization-10883/) (`eleventh-hour-materialization.mp3`, ur The Eleventh Hour, Matt Smith-eran) | © BBC (ljudet skapat av Brian Hodgson, BBC Radiophonic Workshop). Ingen licens. **Endast privat bruk.** |
| tardis-avfard.mp3 | Knappen Kliv in i TARDIS (tonas ut efter 9 s) | [Myinstants: TARDIS Takeoff](https://www.myinstants.com/en/instant/tardis-takeoff/) (`demat.mp3`) | © BBC. Ingen licens. **Endast privat bruk.** |
| tardis-larm.mp3 | Varningsklockan när TARDIS börjar blinka; `tardis-larm-stark` spelar samma fil snabbare och starkare vid SPRING! | [Myinstants: TARDIS Cloister Bell](https://www.myinstants.com/en/instant/tardis-cloister-bell/) (`cloisterbell_loop.mp3`) | © BBC. Ingen licens. **Endast privat bruk.** |
| cyberman-fotsteg.mp3 | Metalliska fotsteg bakom spelaren (lucka 6, nej-grenen) | [BBC Sound Effects 07037182](https://sound-effects.bbcrewind.co.uk/search?q=07037182), Footsteps Up Metal Stairs, man, fast, with approach & stop (klipps efter 6 s) | © BBC, RemArc-licens. **Endast privat bruk.** |
| cyberman-rost.mp3 | Cybermannens röst (lucka 6, nej-grenen) | [myinstants: Cyberman, upgrade in progress](https://www.myinstants.com/en/instant/cyberman-upgrade-in-progress/), Doctor Who (Matt Smith-eran) | © BBC. **Endast privat bruk.** |
| tardis-spakar.mp3 | Doktorn drar i spakar vid konsolen (lucka 6) | [BBC Sound Effects 07041054](https://sound-effects.bbcrewind.co.uk/search?q=07041054), Signal Box, signal & point levers (klipps efter 5 s) | © BBC, RemArc-licens. **Endast privat bruk.** |
| snosteg.mp3 | Steg i snön (lucka 6) | [BBC Sound Effects 07004054](https://sound-effects.bbcrewind.co.uk/search?q=07004054), Footsteps in snow, 1 man (klipps efter 5 s) | © BBC, RemArc-licens. **Endast privat bruk.** |
| klonk.mp3 | Cyberbotarnas mekaniska klonk (lucka 6) | [BBC Sound Effects 07014162](https://sound-effects.bbcrewind.co.uk/search?q=07014162), Sharp clunk (specially created electronic sound) | © BBC, RemArc-licens. **Endast privat bruk.** |
| trott-pip.mp3 | Cyberboten piper trött (lucka 6) | [BBC Sound Effects 07055152](https://sound-effects.bbcrewind.co.uk/search?q=07055152), Single bleep (klipps efter 2 s) | © BBC, RemArc-licens. **Endast privat bruk.** |
| platkrasch.mp3 | Cyberbotarna rasar ihop (lucka 6) | [BBC Sound Effects 07022366](https://sound-effects.bbcrewind.co.uk/search?q=07022366), Metal crash (klipps efter 4 s) | © BBC, RemArc-licens. **Endast privat bruk.** |
| knackning.mp3 | Doktorn knackar på Daleken (lucka 6) | [BBC Sound Effects 07037541](https://sound-effects.bbcrewind.co.uk/search?q=07037541), Door knocked on twice (klipps efter 3 s) | © BBC, RemArc-licens. **Endast privat bruk.** |
| sonic.mp3 | Doktorns sonic screwdriver (lucka 6) | [myinstants: Sonic Screwdriver](https://www.myinstants.com/en/instant/sonic-screwdriver/), Doctor Who | © BBC. **Endast privat bruk.** |
| dalek-aktivering.mp3 | Dalekarnas röda lampor tänds, två gånger (lucka 6) | [BBC Sound Effects 07014166](https://sound-effects.bbcrewind.co.uk/search?q=07014166), Hum burst (specially created electronic sound), klipps efter 1,2 s | © BBC, RemArc-licens. **Endast privat bruk.** |
| dalek-brum.mp3 | Hotfullt mekaniskt brum när Dalekarna syns (lucka 6) | [BBC Sound Effects 07043310](https://sound-effects.bbcrewind.co.uk/search?q=07043310), Threatening robotic hum (Futuristic Spot Effect), klipps efter 8 s | © BBC, RemArc-licens. **Endast privat bruk.** |
| katt-andning.mp3 | Kattens svaga andning (lucka 6, Katten i snön) | [BBC Sound Effects 07011208](https://sound-effects.bbcrewind.co.uk/search?q=07011208), Cat snoring, klipps efter 5 s | © BBC, RemArc-licens. **Endast privat bruk.** |
| katt-vaknar.mp3 | Katten vaknar: försiktigt mjau och spinnande (lucka 6) | [BBC Sound Effects 07011193](https://sound-effects.bbcrewind.co.uk/search?q=07011193), A cat miaowing and purring, klipps efter 5 s | © BBC, RemArc-licens. **Endast privat bruk.** |
| hjartslag.mp3 | Skärmen med planeten som blinkar som ett hjärta (lucka 6) | [BBC Sound Effects 07043326](https://sound-effects.bbcrewind.co.uk/search?q=07043326), Machine hum with heartbeat (Futuristic Spot Effect), klipps efter 7 s | © BBC, RemArc-licens. **Endast privat bruk.** |
| dovt-pip.mp3 | Dovt pip-pip-pip till hjärtslaget (lucka 6) | [BBC Sound Effects 07022413](https://sound-effects.bbcrewind.co.uk/search?q=07022413), American Telephone: electronic intermittent dialling tone, nedtonad till 0,7 i hastighet (dovare), klipps efter 7 s | © BBC, RemArc-licens. **Endast privat bruk.** |
| nodsignal.mp3 | Det svaga pipandet (nödsignalen) | [BBC Sound Effects 07014124](https://sound-effects.bbcrewind.co.uk/search?q=07014124), Gentle bleeps (specially created electronic sound) | © BBC, RemArc-licens. **Endast privat bruk.** Inget autentiskt Doctor Who-nödsignalsljud finns att hämta. |
| tardis-dorr.mp3 | Knappen Undersök polisboxen | [BBC Sound Effects 07011003](https://sound-effects.bbcrewind.co.uk/search?q=07011003), Interior, wooden door opened | © BBC, [RemArc-licens](https://sound-effects.bbcrewind.co.uk/licensing): personligt, utbildnings- och forskningsbruk. **Endast privat bruk.** Något autentiskt TARDIS-dörrljud finns inte att hämta utan att ladda ner från YouTube. |
| katt-spinn.mp3 | Mirrnyx spinner (lucka 6, Tillbaka i snön), klipps efter 6 s | [BBC Sound Effects NHU05051250](https://sound-effects.bbcrewind.co.uk/search?q=NHU05051250), Cu purring from a Burmese cat | © BBC, RemArc-licens. **Endast privat bruk.** |
| klocktorn-slag.mp3 | Klocktornets klocka slår (lucka 6, Högst upp i tornet), klipps efter 11 s | [BBC Sound Effects 07040007](https://sound-effects.bbcrewind.co.uk/search?q=07040007), Village Church Bells, single bell tolling | © BBC, RemArc-licens. **Endast privat bruk.** |
| is-spricker.mp3 | Frosten på klockan spricker (lucka 6), klipps efter 5 s | [BBC Sound Effects 07005146](https://sound-effects.bbcrewind.co.uk/search?q=07005146), Ice creaking and cracking | © BBC, RemArc-licens. **Endast privat bruk.** |
| katter-spinner.mp3 | Kattfolket vaknar: många katter spinner och jamar (lucka 6) | ElevenLabs Sound Effects (ingen kör av katter i BBC-arkivet) | Genererat för projektet |
| stenport.mp3 | Den förseglade porten glider upp (lucka 6, ingången gate) | ElevenLabs Sound Effects (ingen tung stenport i BBC-arkivet) | Genererat för projektet |
| tardis-brum.mp3 | TARDIS motorbrum under flygningen (lucka 6, upprepas) | ElevenLabs Sound Effects (det autentiska TARDIS-ljudet finns inte fritt; avfärden och landningen är de autentiska ljuden ovan) | Genererat för projektet |
| vind (gh-vind.mp3), sigill-bryts (hw-sigill-bryts.mp3) | Återanvända effekter under nya namn (`EFFECT_FILE`) | se Greveholm och Hogwarts | se respektive rad |
| Tonpusslets toner | Genereras i webbläsaren (Web Audio, `sequence/Sequence.tsx`), inga filer | Eget | – |

Inför offentlig eller kommersiell användning måste alla tre bytas ut eller licensieras från BBC. TARDIS SFX på YouTube användes inte (nedladdning från YouTube strider mot villkoren, och kanalen äger inte ljuden).

## Musik från Doctor Who (lucka 6, mediebiblioteket)

Filerna kommer från användaren och ligger som ljud i mediebiblioteket (stegets Egen musik, `audioId`). Musik av Murray Gold, © BBC. **Endast privat bruk**; måste bytas ut eller licensieras vid offentlig eller kommersiell användning.

| Spår | Används i lucka 6 |
|---|---|
| I Am the Doctor | Sida 2, in i TARDIS och ankomsten till planeten |
| Abigail's Song (Silence Is All You Know), sång Katherine Jenkins | Från att katten syns, genom Cyberbots, Daleks och gåtorna, tills katten vaknar (spelas vidare utan omstart) |
| Christmas Dinner | Mirrnyx berättar om Meowurus |
| Halfway out of the Dark, Come Along Pond | Importerade, används inte just nu |

Lucka 18 använder samma fem spår (I Am the Doctor, Come Along Pond, Christmas Dinner, Abigail's Song, Halfway out of the Dark), stegets `audioId`; saknade Tennant-spår står i PRODUKTION-BACKLOG.md.

## Temat Greveholm (lucka 2)

Färdiga inspelningar, hämtade 2026-12-01 efter beställarens godkännande. Filerna är oförändrade (Freesounds MP3-version, Wikimedias MP3-version av vinden); `castleAudio.ts` spelar utvalda delar av dem.

| Fil | Titel | Upphov | Licens |
|---|---|---|---|
| gh-musik.mp3 | [Graveyard Shift](https://commons.wikimedia.org/wiki/File:Graveyard_Shift_(ISRC_USUAN1700044).mp3) | Kevin MacLeod | [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/) |
| gh-vind.mp3 | [Howling wind](https://commons.wikimedia.org/wiki/File:Howling_wind.ogg) | Tvabutzku1234 | CC0 |
| gh-roster.mp3 | [Comic Ghost Voice](https://freesound.org/people/Volvion/sounds/609783/) | Volvion | CC0 |
| gh-spoke.mp3 | [Cartoony Ghost](https://freesound.org/people/LaurenPonder/sounds/639426/) | LaurenPonder | CC0 |
| gh-wooo.mp3 | [Woooooo_TreasureIsland](https://freesound.org/people/sierra721/sounds/718952/) | sierra721 | CC0 |
| gh-gubbskratt.mp3 | [Laugh_old_man_6](https://freesound.org/people/deleted_user_2104797/sounds/166150/) | deleted_user_2104797 | CC0 |
| gh-fniss.mp3 | [laugh_giggle_man_witch_cartoon](https://freesound.org/people/3LMN_audio/sounds/754399/) | 3LMN_audio | CC0 |
| gh-port.mp3 | [Door Opening In A Creepy Castle](https://freesound.org/people/gabemiller74/sounds/787804/) | gabemiller74 | CC0 |
| gh-klocka.mp3 | [Grandfather clock](https://freesound.org/people/Ryding/sounds/125968/) | Ryding | CC0 |
| gh-kistlock.mp3 | [Opening Antique Trunk - Latches and Opening](https://freesound.org/people/OverlookHotelRecords/sounds/271378/) | OverlookHotelRecords | CC0 |
| gh-skatt.mp3 | [Treasure Chest Reveal](https://freesound.org/people/Qvantor/sounds/878615/) | Qvantor | CC0 |
| gh-fanfar.mp3 | [Success Fanfare Trumpets](https://freesound.org/people/FunWithSound/sounds/456966/) | FunWithSound | CC0 |

Upphovet till musiken visas för mottagaren i informationsrutan (i-knappen) på varje steg där musiken spelas.

Undersökt originalmaterial som **inte** används (2026-12-01):

| Material | Rättighetsläge | Beslut |
|---|---|---|
| Musiken till Mysteriet på Greveholm (The Creeps, utgiven av Lund Records och Egmont Music) | Skyddad utgåva, ingen fri licens hittad | Ersatt av Graveyard Shift |
| Jeans och Staffans repliker | Del av SVT:s program, ingen fri licens hittad | Ersatt av fria spökröster. Originalljudet hörs bara i SVT:s inbäddade film |

## Temat Albert & Herberts jul (lucka 3)

| Fil | Källa | Upphov | Licens |
|---|---|---|---|
| o-tannenbaum.mp3 (musiken "tension" i frågesporten) | Samma fil som i tabellen ovan | United States Air Force Heartland of America Band | Public domain |
| ah-ring.mp3 (Ring en vän: signal) | [Model 500 Telephone British ring](https://commons.wikimedia.org/wiki/File:Model_500_Telephone_British_ring.ogg), MP3 från Commons | CianMcCann | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/) |
| ah-connect.mp3 (uppkoppling och Spraks räknande) | [Dial up connection (short)](https://commons.wikimedia.org/wiki/File:Dial_up_connection_(short).oga), MP3 från Commons | Ezwa (PDsounds) | [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/) |
| ah-busy.mp3 (Sprak lägger på) | [Toy phone line busy](https://commons.wikimedia.org/wiki/File:Toy_phone_line_busy.ogg), MP3 från Commons | stephan (PDsounds) | Public domain |
| ah-drum.mp3 (trumvirvel vid låst svar) | [Assorted rimshots – 4-second roll](https://commons.wikimedia.org/wiki/File:Kevin_MacLeod_assorted_rimshots_-_4-second_roll.wav), MP3 från Commons | Kevin MacLeod | [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/) |
| protected/musik/haga-jul.mp3 (musiken `haga-jul`: välkomstsidan, de tre filmsidorna och paketet) | [Juleaften, aah hvor er du sød / Nu er det jul igen](https://archive.org/details/78_juleaften-aah-hvor-er-du-sd-nu-er-det-jul-igen_det-gule-pals-orkester_gbia7038556a), 78-varvare (Winner), digitaliserad av Great 78 Project / Leif Druedahl-samlingen på Internet Archive | Det gule Palæs orkester, Köpenhamn (instrumental salongsorkester, inspelningsår okänt, före 1963) | Ingen licens angiven. Melodierna är traditionella och inspelningens närstående rättigheter har troligen löpt ut (EU, inspelningar före 1963), men arrangemanget kan vara skyddat. **Endast privat bruk**, skyddad lagring. Granskas före offentlig lansering |
| ah-crash.mp3 (50/50) | [Crash cymbal](https://commons.wikimedia.org/wiki/File:Crash_cymbal.ogg), MP3 från Commons | Clngre | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/) |

Lucka 3 har ingen egenkomponerad eller syntetiserad musik; den koden är borttagen. Sedan 2026-12-07 (på användarens begäran) har Haga-sidorna, filmsidorna och paketet musiken `haga-jul` (78-varvaren ovan), resultatet fortsätter med quizets O Tannenbaum (`tension`) och vouchern har Deck the Halls (`triumph`). Under filmerna pausas musiken som vanligt. Telefonsignalen spelas på låg volym. Ingen instrumental inspelning av Nu är det jul igen eller Räven raskar över isen med fri licens hittades (bara sjungna arkivinspelningar). Ringsignal, uppkoppling, räknande, upptagetton, trumvirvel och cymbal är inspelningar; bara en bit av varje spelas. Korta pip, glitch, snäpp och glitter är fortfarande syntetiska (ingen fri inspelning hittades). Vinstljudet är godkänt och behålls.

Spraks röst (Ring en vän) och Alberts "Hebbe lille!": 141 färdiga ljudfiler i web/public/julljud/rost/ (16 kHz WAV, namn = textens kontrollsumma, listade i index.json). Gjorda offline med [Piper](https://github.com/OHF-voice/piper1-gpl) 1.8.0 och rösten [sv_SE-nst-medium](https://huggingface.co/rhasspy/piper-voices/tree/main/sv/sv_SE/nst/medium), tränad av KBLab (Kungliga biblioteket) på NST-data från Språkbanken, licens CC0 enligt modellkortet. Piper (GPL-3.0) körs bara lokalt för att skapa filerna och ingår inte i appen; ingen talsyntes körs i PROD. Robotkaraktären (fem halvtoner upp, lätt plåtklang, tvekande pauser vid "...", bip-bop, tankevisslingar och glada pip) skapas i scripts/robot-voice.py; bip-ljuden är genererade, inga inspelningar. Nya repliker: npm run voice:lines -- --file <lucka.json> --generate (Piper i %LOCALAPPDATA%/adventskalendern-piper eller PIPER_HOME). Samma text återanvänder samma fil i kommande luckor.

Sorteringshattens röst (lucka 5): egen röst skapad av användaren med ElevenLabs (Voice Design), inte Spraks Piper-röst. En inspelning med hattens fyra slutrepliker är klippt till åtta mp3-filer i web/public/julljud/rost/ (repliken före avslöjandet och elevhemmets namn, per elevhem; namn = textens kontrollsumma). Användning enligt ElevenLabs villkor för användarens konto (gratisversionen kräver att ElevenLabs anges som källa och tillåter inte kommersiell användning); flaggas för granskning före offentlig spridning. Övriga 17 repliker (16 till ceremonin och uppläsningen av vouchern ”Julmys i Hogsmeade”) är inlästa med samma sparade röst via ElevenLabs API (npm run voice:character, se docs/VOICES.md).

Undersökt originalmaterial som **inte** används (2026-12-02):

| Material | Rättighetsläge | Beslut |
|---|---|---|
| Signaturmelodin och musiken i Albert & Herbert (SVT 1974–1982) | Skyddad, ingen fri licens hittad | Används inte. Haga-sidorna har i stället en gammal 78-varvare med Nu är det jul igen (`haga-jul`, se ovan) |
| Alberts repliker, t.ex. "Hebbe lille!" (Sten-Åke Cederhök) | Del av SVT:s program, ingen fri licens | Text och talsyntes i stället. Originalrösten hörs bara i de inbäddade filmerna |
| Spraks röst från Mysteriet på Greveholm | Del av SVT:s program | Används inte. Undertexter tills Spraks förinspelade röst finns (BACKLOG #17) |

## Temat En kunglig julförväxling (lucka 4)

Riktiga inspelningar, hämtade 2026-12-03 från Wikimedia Commons och oförändrade. Ingen egenkomponerad eller syntetisk musik.

| Fil | Används till | Titel | Upphov | Licens |
|---|---|---|---|---|
| kv-blomstervals.mp3 (musiken `waltz`) | Prinsessorna och logikpusslet | [P.I. Tchaikovsky's Waltz of the Flowers Performed by The U.S. Army Band, c. 2019](https://commons.wikimedia.org/wiki/File:P.I._Tchaikovsky%27s_Waltz_of_the_Flowers_Performed_by_The_U.S._Army_Band,_c._2019.mp3) | The U.S. Army Band "Pershing's Own" | Public domain (amerikanska statens verk) |
| kv-jauchzet.mp3 (musiken `oratorio`, lägre volym) | Skattkammaren | [Jauchzet, frohlocket! – Stellar Brass – United States Air Force Academy Band](https://commons.wikimedia.org/wiki/File:Jauchzet,_frohlocket!_-_Stellar_Brass_-_United_States_Air_Force_Academy_Band.mp3) (J.S. Bach, Juloratoriet) | United States Air Force Academy Band | Public domain (amerikanska statens verk) |

Återanvända, redan godkända ljud: Jingle Bells (bjallerklang.mp3) till tomtens trailersida, Sockerféns dans (sockerfen.mp3) till introduktionen, rebusarna och belöningen, kistans klick, upplåsning, lock och fanfar från lucka 2 (gh-kistlock.mp3, gh-port.mp3, gh-skatt.mp3, gh-fanfar.mp3), samt ratt.mp3, fel.mp3 och magi.mp3.

Undersökt originalmaterial som **inte** används (2026-12-03):

| Material | Rättighetsläge | Beslut |
|---|---|---|
| Musiken ur The Christmas Chronicles och The Princess Switch (Netflix) | Skyddad, ingen fri licens | Används inte. Originalljudet hörs bara i de inbäddade trailerna |

## Tomtesläden (animationen längst ner)

Riktiga inspelningar, hämtade 2026-12-02 efter beställarens godkännande. Filerna är Freesounds MP3-versioner och i övrigt oförändrade; `web/src/components/sleigh/sleighAudio.ts` spelar utvalda delar av dem och tonar in och ut med slädens läge.

| Fil | Titel | Upphov | Licens | Del som spelas |
|---|---|---|---|---|
| slade-bjallror.mp3 | [Sleigh Bells](https://freesound.org/people/Zott820/sounds/261006/) | Zott820 | CC0 | korta sekvenser (0,9–2,2 s) ur delen 16,4–23,3 s, med pauser emellan |
| slade-hohoho.mp3 | [SantaClaus_HoHoHo.wav](https://freesound.org/people/Bollenator/sounds/325180/) | Bollenator | CC0 | 15,05–16,55 s (bara ”Ho, ho, ho!”), vid ungefär 70 % av turerna |
| slade-vind.mp3 | [wind 8](https://freesound.org/people/ZIP.Creates/sounds/726319/) | ZIP.Creates | CC0 | 0,5–12,3 s, svagt |

CC0 kräver ingen kreditering, men källan nämns ändå i kalenderns ©-ruta.

Valda bort (2026-12-02): flera ”Ho ho ho”-ljud på Freesound (bl.a. 172302, 331333, 536245, 610308) eftersom de ligger i kategorin *Processed / Synthetic*.

## Temat Jul på Hogwarts (lucka 5)

Hämtade 2026-12-04 på beställarens begäran. Filerna är oförändrade (Freesounds MP3-förhandsversion i hög kvalitet, Wikimedias MP3-version). `hogwarts/hogwartsAudio.ts` spelar effekterna, med högst två samtidigt; musiken väljs per steg i `sound.ts` och tonas in och ut.

### Musik per scen

| Fil | Används till | Titel | Upphov | Licens |
|---|---|---|---|---|
| hw-trollkarl.mp3 | Brevet, pergamentet (`wizard`) | [Wizardtorium](https://commons.wikimedia.org/wiki/File:Wizardtorium_(ISRC_USUAN1100007).mp3) | Kevin MacLeod | [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/) |
| hw-klockor.mp3 | Filmen, sorteringshatten (`bells`) | [Carol of the Bells](https://commons.wikimedia.org/wiki/File:Carol_of_the_Bells_-_Concert_Band_-_United_States_Air_Force_Band_of_the_Rockies.mp3) | United States Air Force Band of the Rockies | Public domain |
| hw-dalen.mp3 | Trollformlerna (`valley`) | [Enchanted Valley](https://commons.wikimedia.org/wiki/File:Enchanted_Valley_(ISRC_USUAN1200093).mp3) | Kevin MacLeod | [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/) |
| hw-vessla.mp3 | Kartan (`weasel`) | [Scheming Weasel (slower version)](https://commons.wikimedia.org/wiki/File:Scheming_Weasel_(slower_version)_(Kevin_MacLeod)_(ISRC_USUAN1100084).oga) | Kevin MacLeod | [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/) |
| smygande.mp3, sockerfen.mp3, jubel.mp3 | Trolldrycken, paketet, belöningen | se tabellen överst | | |

### Ljudeffekter (alla CC0, Freesound)

| Fil | Används till | Ljud | Upphov |
|---|---|---|---|
| hw-uggla.mp3 | Ugglan hoar | [Owl-4](https://freesound.org/people/SyntaxSeed/sounds/871240/) | SyntaxSeed |
| hw-vingar.mp3 | Vingslag | [bird wings flapping](https://freesound.org/people/21100495/sounds/655322/) | 21100495 |
| hw-swoosh.mp3 | Brevet swooshar fram | [Magic Vortex Swirl](https://freesound.org/people/Qvantor/sounds/880777/) | Qvantor |
| hw-pergament.mp3 | Pergament, kartan vaknar | [Paper Unfolding Quickly](https://freesound.org/people/coolernow123/sounds/547980/) | coolernow123 |
| hw-sigill.mp3 | Vaxsigillet bryts | [Wax seal](https://freesound.org/people/Cerise_Virtuelle/sounds/759526/) | Cerise_Virtuelle |
| hw-vingslag.mp3 | Uggleposten: vingslag när ugglan kommer och lyfter (ersätter hw-vingar) | [Pigeon, Flies Away, Flapping Wings](https://freesound.org/people/Kinoton/sounds/689998/) | Kinoton |
| hw-kattuggla.mp3 | Uggleposten: ett kort, lågt hoande (ersätter hw-uggla) | [Tawny Owl in Molkom, Sweden](https://freesound.org/people/Marcuspepsi/sounds/450214/) | Marcuspepsi |
| hw-kuvert.mp3 | Uggleposten: kuvertet landar | [Picture Drop_Heavy Paper_Near_Mono](https://freesound.org/people/_stubb/sounds/406586/) | _stubb |
| hw-sigill-bryts.mp3 | Uggleposten: sigillet bryts (ersätter hw-sigill) | [choc_unwrap_break](https://freesound.org/people/pbeare70/sounds/851574/) | pbeare70 |
| hw-utveckling.mp3 | Uggleposten: brevet vecklas ut (ersätter hw-pergament) | [opening_note](https://freesound.org/people/dalexgray/sounds/711853/) | dalexgray |
| hw-gnistor.mp3 | Magiska gnistor | [Sparkle Burst](https://freesound.org/people/Qvantor/sounds/880771/) | Qvantor |
| hw-celesta.mp3 | Brevet öppnas, kartan | [Celesta Chime Descending](https://freesound.org/people/Qvantor/sounds/879801/) | Qvantor |
| hw-trollstav.mp3 | Trollstaven | [Soft Magic Spell Cast Whoosh](https://freesound.org/people/Assetsmith/sounds/876167/) | Assetsmith |
| hw-trumvirvel.mp3 | Sorteringshatten funderar | [Drum Roll Please](https://freesound.org/people/Scheffler/sounds/201211/) | Scheffler |
| hw-fanfar.mp3 | Elevhemmet ropas ut, belöningen | [WinFantasia](https://freesound.org/people/Fupicat/sounds/521645/) | Fupicat |

### Originalmusik från filmerna (inte inlagd)

Hedwig's Theme, "Christmas at Hogwarts" och övrig filmmusik av John Williams m.fl. är upphovsrättsskyddad (Warner Bros. / WaterTower Music) och finns inte fritt att ladda ner. Den har **inte** lagts in, eftersom det skulle kräva en olovlig kopia eller att kringgå skyddet i strömningstjänster. Har ni en egen, lagligt köpt fil kan den laddas upp i admin som **Egen musik** på respektive steg; den ersätter då temamusiken. Sådant material ska **markeras och ersättas** före en eventuell offentlig eller kommersiell lansering.

Uggleposten använder bara naturliga inspelningar (alla CC0). Ljudhanteraren spelar den bästa delen av varje inspelning (`from`/`len` i `hogwartsAudio.ts`, uppmätt med ljudnivån). De syntetiska swoosh-, celesta- och gnistljuden används inte längre i brevsekvensen.

**Ljudhanterarens Harry Potter-platser.** Lucka 5 är nu inställd på filmmusiken i stället för fri ersättningsmusik: Brevet `hp-hedwig` (Hedwig's Theme), Sorteringshatten `hp-sorting` (Entry into the Great Hall and the Banquet), Trolldryckslektionen `hp-potions` (Fluffy's Harp), Trollformler/pergamentet/kartan `hp-wondrous` (Harry's Wondrous World) och paketet/belöningen `hp-christmas` (Christmas at Hogwarts). Filerna följer **inte** med projektet (`web/public/julljud/hp/*.mp3` är ignorerade i git, se `web/public/julljud/hp/LASMIG.md`). **Saknas en fil är det tyst**, en varning skrivs i webbläsarens konsol och admin visar att egen fil krävs; ingen generisk musik spelas i stället. Lägg in egna, lagligt anskaffade kopior som filer där eller som **Egen musik** på steget.

**Ugglans vingslag** (2026-12-04) skapas nu i webbläsaren (mjukt, filtrerat sus i takt med animationen, `owlWings` i `hogwartsAudio.ts`), eftersom ugglor flyger nästan ljudlöst och ingen fritt licensierad inspelning av ugglevingar hittades på Freesound. Duvans vingslag (`hw-vingslag.mp3`) används inte längre i Uggleposten.

## Lucka 5, musik per steg (skyddad lagring, `protected/musik/`, hämtad 2026-12-04)

Kevin MacLeod (incompetech.com), CC BY 4.0, namn och licens visas i informationsrutan. Filerna checkas inte in; de skickas till PROD med deploysteget för skyddat material.

| Fil | Spår | Musikval | Steg i lucka 5 |
|---|---|---|---|
| midnatt.mp3 | Midnight Tale | `midnight` | Brevet |
| drommar.mp3 | Dreams Become Real | `dreams` | Sorteringshatten |
| (befintlig smygande.mp3) | Sneaky Snitch (Kevin MacLeod, CC BY 4.0) | `sneaky` | Trolldryckslektionen, den magiska kartan (mjuk loop, samma volym som trolldrycken) |
| fard.mp3 | Enchanted Journey | `journey` | Trollformler, pergamentet |
| frostvals.mp3 | Frost Waltz | `frost` | Paketet och belöningen |

Filmmusiken (`hp-*`, se `protected/hp/LASMIG.md`) kan väljas i admin i stället när den är köpt och inlagd.

## Röster i lucka 6 (ElevenLabs)

Doktorns och spelarens repliker i `web/public/julljud/rost/` är genererade med ElevenLabs (`eleven_v3`) och användarens befintliga röster "Ze Doctor" och "Kvinnlig player", se `docs/VOICES.md`. Källa: ElevenLabs. Villkoren för kommersiell användning beror på abonnemanget. **Endast privat bruk** tills det är kontrollerat.

## Lucka 11 (Shrek – Julkaos i träsket)

### Musik (skyddad lagring, `protected/shrek/`, egna kopior krävs, endast privat bruk) – används inte längre i lucka 11 (2026-12-06), musikvalen finns kvar
Shrek the Halls (2007) har ingen utgiven filmmusik. Lucka 11 använder därför spår ur *Shrek (Original Motion Picture Score)*, Harry Gregson-Williams och John Powell, Varèse Sarabande 2001 (© DreamWorks/Varèse Sarabande). Filerna följer inte med projektet; användaren lägger in egna köpta kopior (se `protected/shrek/LASMIG.md`). Saknas en fil är det tyst. Flaggas inför en eventuell offentlig lansering.

| Musikval | Fil | Spår |
|---|---|---|
| `shrek-fairytale` | fairytale.mp3 | Fairytale |
| `shrek-donkey` | donkey-meets-shrek.mp3 | Donkey Meets Shrek |
| `shrek-guests` | uninvited-guests.mp3 | Uninvited Guests |
| `shrek-starry` | starry-night.mp3 | Starry Night |
| `shrek-end` | the-end.mp3 | Transformation / The End |
| `shrek-eating-alone` | eating-alone.mp3 | Eating Alone (spår 4, samma album) |
| `shrek-wrapping` | christmas-wrapping.mp3 | "Christmas Wrapping", The Waitresses (1981, ZE Records; © respektive rättighetsinnehavare). Låten spelas i *Shrek the Halls* (2007). Egen köpt kopia, endast privat bruk |

### Fri musik (CC BY 4.0, `web/public/julljud/`, inlagd 2026-12-06 kväll)
Användarens nedladdningar. På användarens beslut har lucka 11 bara dessa tre spår (inga Shrek-filer behövs). Valbara i alla luckor.

| Musikval | Fil | Steg i lucka 11 | Spår | Upphov | Licens |
|---|---|---|---|---|---|
| `holiday-weasel` | holiday-weasel.mp3 (1:25) | asnan, klipp1, kaoset, listan, klipp2 | [Holiday Weasel](https://incompetech.com/music/royalty-free/index.html?isrc=USUAN1900028) (ISRC USUAN1900028) | Kevin MacLeod (incompetech.com) | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |
| `sugarplum-dark` | sugarplum-dark.mp3 (2:05) | traskhuset, saknas, rebusen (start 10 s) | [Sugar Plum Dark Mix](https://incompetech.com/music/royalty-free/index.html?Search=Search&isrc=USUAN1100623) (ISRC USUAN1100623) | Kevin MacLeod (incompetech.com) | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |
| `frankincense` | frankincense.mp3 (3:12) | granen, vandningen, traskljus (nivå 50 %), godjul, julkort | [Frankincense and Myrrh](https://www.scottbuckley.com.au/library/frankincense-and-myrrh/) (2021) | Scott Buckley (www.scottbuckley.com.au) | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |

### Ljudbalans i lucka 11 (mätt 2026-12-06)
Integrerad ljudstyrka enligt ITU-R BS.1770 (filerna avkodade lokalt, K-vägning, gating). Referens: "Någon har julstämning" (`holiday-weasel`, spårvolym 0,22, steget 100 %), cirka -32,5 LUFS i spelet. Övriga steg utjämnas med stegets `musicVolume` (admin), inte genom att ändra filerna eller höja alla spår.

| Fil | Integrerad | Topp | Spårvolym | Stegnivå i lucka 11 | I spelet |
|---|---|---|---|---|---|
| holiday-weasel.mp3 | -19,3 LUFS | -4,5 dBFS | 0,22 | 100 % (referens) | ca -32,5 LUFS |
| sugarplum-dark.mp3 | -24,8 LUFS | -3,3 dBFS | 0,22 | 188 % (+5,5 dB) | ca -32,5 LUFS |
| frankincense.mp3 | -17,1 LUFS | -1,8 dBFS | 0,22 | 78 % (-2,2 dB); Träsket tänds 50 % (avsiktligt ca 4 dB lägre för ljusslingans effekter) | ca -32,5 LUFS |
| brasa-stuga.mp3 (atmosfär) | -24,2 LUFS | -1,0 dBFS | 0,32 | × 0,5 under musik | ca -40 LUFS |
| vinter-trask.mp3 (atmosfär) | -18,8 LUFS | -1,0 dBFS | 0,17 (tidigare 0,26, kalibrerad till samma styrka som brasan) | × 0,5 under musik | ca -40 LUFS |

Atmosfären ligger alltså cirka 7–8 dB under musiken i alla scener. Sänkningarna under dialog, röster och effekter (`duck`) gäller ovanpå.

### Atmosfärsljud (Pixabay Sound Effects, Pixabay Content License, `web/public/julljud/`, 2026-12-06)
Pixabay-licensen tillåter fri användning utan attribution; källorna anges ändå. Slingorna är klippta till sömlösa loopar (likeffektsövertoning, mono) och kodade till MP3 lokalt.

| Atmosfär | Fil | Källor |
|---|---|---|
| `brasa-stuga` | brasa-stuga.mp3 (60 s) | "Fireplace Fire Crackling - Loop", SoundsForYou: https://pixabay.com/sound-effects/nature-fireplace-fire-crackling-loop-123930/ |
| `vinter-trask` | vinter-trask.mp3 (38 s) | "Wind Blowing", SoundReality: https://pixabay.com/sound-effects/nature-wind-blowing-457954/ och, svagt under vinden, "Countryside Swamp Insects Environment", CapaholiczSFX: https://pixabay.com/sound-effects/nature-countryside-swamp-insects-environment-402579/ |

### Ljudeffekter (ElevenLabs Sound Effects, `npm run sfx`, 2026-12-06)
Skapade med ElevenLabs (gratisversionen: ElevenLabs anges som källa, ingen kommersiell användning). Ligger i `web/public/julljud/`.

| Effekt | Fil | Beskrivning |
|---|---|---|
| `asne-skratt` | asne-skratt.mp3 | Åsnans hysteriska skratt med iha-gnägg |
| `knack-tradorr` | knack-tradorr.mp3 | Tre tunga knackningar på en trädörr |
| `dorr-small` | dorr-small.mp3 | Trädörr som smälls igen |
| `rap` | rap.mp3 | Komiskt rap |
| `boing` | boing.mp3 | Komiskt boing (även fel svar i pusslen) |
| `glidflojt` | glidflojt.mp3 | Glidflöjt nedåt |
| `snoboll` | snoboll.mp3 | Snöboll som träffar |
| `pynt-klirr` | pynt-klirr.mp3 | Glaspynt som klirrar (julgranspusslet) |
| `ljus-tand` | ljus-tand.mp3 | Julbelysning som tänds (rätt svar i julgranspusslet, träsket tänds) |
| `knaper` | knaper.mp3 | Pepparkaka som knapras |
| `julbjallror` | julbjallror.mp3 | Julbjällror |
| `dorr-knarr` | dorr-knarr.mp3 | Trädörr som knarrar upp (träskhuset) |
| `brasa` | brasa.mp3 | Sprakande brasa (Något värmer i träsket) |
| `burklock` | burklock.mp3 | Lock som skruvas av pepparkaksburken |
| `applad` | applad.mp3 | Några vänner jublar och applåderar (rapet, God jul) |
| `dorr-stangs` | dorr-stangs.mp3 | Trädörr som slås igen, tydlig smäll utan knarr (träskhuset) |
| `snosteg-kort` | snosteg-kort.mp3 | Några tunga steg i djup snö som stannar (början av träskhuset) |
| `ljusslinga` | ljusslinga.mp3 | Mäktig ljusscen: julljusen tänds över träsket (Träsket tänds) |
| `lampa-klick` | lampa-klick.mp3 | Tydligt klick när första lampan i ljusslingan tänds |
| `slinga-stegring` | slinga-stegring.mp3 | Magiskt juligt skimmer som stegras medan ljusvågen går runt rutan (ca 4 s) |
| `slinga-final` | slinga-final.mp3 | Varmt, festligt avslut när hela slingan lyser |
| `fniss` | fniss.mp3 | Avlägset, lekfullt fnissande (träskhuset, tillsammans med bjällrorna) |

### Kaossekvensen `kaos` (Pixabay, 2026-12-06)
`kaos.mp3` (ca 3,9 s, Listan som blev en röra) är en egen mix av fyra riktiga ljudinspelningar från Pixabay, fria att använda enligt [Pixabay Content License](https://pixabay.com/service/license-summary/) (ingen attribution krävs, anges ändå här). Mixad med Web Audio (utdrag, volym, korta toningar) och kodad till MP3 med Windows inbyggda kodare.

| Del | Ljud | Upphov |
|---|---|---|
| Kastruller som skramlar (1,2–2,8 s ur originalet) | [Pots and Pans Clatter 1](https://pixabay.com/sound-effects/household-pots-and-pans-clatter-1-87352/) | freesound_community (Freesound) |
| Julpynt som ramlar och går sönder (0–1,3 s) | [Glass Shattering and Falling](https://pixabay.com/sound-effects/film-special-effects-glass-shattering-and-falling-83039/) | freesound_community (Freesound) |
| Kort cartoon-boing (0,1–0,9 s) | [Cartoon Spring Boing](https://pixabay.com/sound-effects/film-special-effects-cartoon-spring-boing-140378/) | Universfield |
| Pappersprassel (0,15–1,05 s) | [Paper Rustle](https://pixabay.com/sound-effects/film-special-effects-paper-rustle-81855/) | freesound_community (Freesound) |

Återanvänt: `knackning` (lucka 6, © BBC, skyddad lagring, endast privat bruk) och `snosteg`.

### Röster
Shrek, Åsnan och Pepparkaksgubben: egna röster skapade med ElevenLabs Voice Design 2026-12-06 (karaktärstyper, inga imitationer av filmens skådespelare). Spelaren: "Kvinnlig player" (samma som lucka 6). Se `docs/VOICES.md`. ElevenLabs anges som källa; ingen kommersiell användning.

Leveransnotisen i julkortet (2026-12-08): en ny replik för Åsnan ("Jaaa … det där var nog mitt fel …", samma röst, svenska, `lucka11.ts`). Notisens ljud återanvänder `ugnsklocka` (notisen) och `duns` (stämpeln).

### Filmklipp (inbäddade från YouTube, inga nedladdningar)
- "Donkey Crashes the Shrek Family's Christmas [CLIP]", TNT (officiell kanal): https://www.youtube.com/watch?v=Htqw-PBQnyU
- "Shrek the Halls – 'Twas the Night Before Christmas… (Extended Preview)", Universal Pictures At Home (officiell kanal): https://www.youtube.com/watch?v=DFvmzwP6U_E

## Lucka 7: Trolltider – En trollsk jul

- **Musik (befintliga val, ingen ny fil):** `valley` (Enchanted Valley, Kevin MacLeod, CC BY 3.0) i gläntan och klippet, `journey` (Enchanted Journey) i rebusen, `frost` (Frost Waltz) i avslutningen och på julkortet. Seriens egen musik (ledmotivet av Lasse Dahlberg, Multitone/Warner Chappell) finns inte fritt; vill användaren ha den krävs en egen köpt kopia som läggs i `protected/trolltider/` och ett nytt `own`-musikval.
- **Atmosfär:** `vinter-trask` (vintervind) i alla steg utom julkortet.
- **Effekter (befintliga):** `snosteg-kort`, `knaper`, `vind`, `fniss`, `magi`, `trollstav-ratt`, `ljus-tand`, `julbjallror`, `riv`.
- **Röster (ElevenLabs):** Vätten = befintliga "Sorting hat - svenska" (`qHsZ5ZYl4gJQdCsKnJe2`, äldre, varm och sagolik mansröst; samma som Sorteringshatten i lucka 5), Kleva = biblioteksrösten "Jessica - Playful, Bright, Warm" (`cgSgspJ2msm6clMCkdW9`), Dorabella = biblioteksrösten "Lily - Velvety Actress" (`pFZP5JQG7iQjIQuC4Bku`), spelaren = "Kvinnlig player". Alla `eleven_v3` med svenska (`language: sv`). Inga nya anpassade röster (användarens beslut 2026-12-06); Voice Design-proven i `data/local/rostprov/` används inte. Alla 15 repliker, även julkortets replik från Kleva, är inlästa och kontrollerade med `npx tsx data/lucka7/verifiering/kontroll.ts`. Dialogen är nyskriven, inget är hämtat ur serien.

## Lucka 8: Merry Christmas, Mr. Bean!

### Musik (befintliga och fria filer, ingen AI-musik)
Mr. Beans egen musik (ledmotivet "Ecce Homo" och Howard Goodalls musik till serien) är upphovsrättsskyddad och finns inte fritt; vill användaren ha den krävs en egen köpt kopia i `protected/bean/` och ett nytt `own`-musikval. Luckan använder i stället fri, komisk julorkestermusik som redan finns i projektet:

| Steg | Musikval | Fil | Källa | Licens |
|---|---|---|---|---|
| Intro och varuhusklippet | `weasel` | hw-vessla.mp3 | Scheming Weasel, Kevin MacLeod | CC BY 3.0 |
| Julklappskaos, pusslet och kalkonklippet | `holiday-weasel` | holiday-weasel.mp3 | Holiday Weasel, Kevin MacLeod | CC BY 4.0 |
| Quizet och resultatet | `tension` | o-tannenbaum.mp3 | O Tannenbaum (se tabellen överst) | Public domain |
| Avslutningen och julkortet | `merry-christmas` (nytt musikval, lagt sist i `TRACKS`) | god-jul.mp3 | We Wish You a Merry Christmas, Kevin MacLeod (samma fil som luckmusiken) | CC BY 3.0 |

Samma spår i flera steg i rad spelar vidare utan omstart, så musiken byter bara tre gånger.

### Ljudbalans (mätt 2026-12-07)
Integrerad ljudstyrka enligt ITU-R BS.1770, samma metod och referens som lucka 11 (ca -32,5 LUFS i spelet).

| Fil | Integrerad | Spårvolym | Stegnivå (`musicVolume`) | I spelet |
|---|---|---|---|---|
| holiday-weasel.mp3 | -19,3 LUFS | 0,22 | 100 % (referens) | ca -32,5 LUFS |
| hw-vessla.mp3 | -25,4 LUFS | 0,3 (standard) | 148 % | ca -32,5 LUFS |
| o-tannenbaum.mp3 | -23,5 LUFS | 0,3 (standard) | 119 % | ca -32,5 LUFS |
| god-jul.mp3 | -16,7 LUFS | 0,16 (`merry-christmas`) | 100 % | ca -32,6 LUFS |
| varuhus.mp3 (atmosfär) | -30,3 LUFS | 0,65 | × 0,5 under musik | ca -40 LUFS |
| brasa-stuga.mp3 (atmosfär) | -24,2 LUFS | 0,32 | × 0,5 under musik | ca -40 LUFS |

### Atmosfär
`brasa-stuga` i lägenheten (intro, kaos, pussel, kalkonen, resultatet, avslutningen) och `varuhus` i varuhusklippet och quizet. `varuhus.mp3` skapades med ElevenLabs Sound Effects (22 s, "busy British department store at Christmas, soft murmuring crowd, distant till beep, faint brass band") och gjordes om till en sömlös slinga på 19,6 s med 2,5 s överton.

### Ljudeffekter (ElevenLabs Sound Effects, `npm run sfx`, 2026-12-07)
Skapade med ElevenLabs (icke-kommersiellt, ElevenLabs anges som källa). Ligger i `web/public/julljud/`, registrerade sist i `EFFECTS`.

| Effekt | Längd | Beskrivning | Används |
|---|---|---|---|
| `prassel` | 1,3 s | Glansigt julpapper som prasslar | Kaoset, avslutningen, varje paket som ställs på hyllan |
| `paket-ras` | 2,6 s | Paketstapel som välter och rasar ner på trägolv | Kaoset (`[scen: ras]`) |
| `smallkaramell` | 1,6 s | Smällkaramell som dras isär med en smäll | Avslutningen (`[scen: pang]`) |
| `dorrklocka` | 2,2 s | Gammaldags ding-dong-dörrklocka | Introt och avslutningen |
| `tejp` | 1,4 s | Tejp som rivs av rullen | Kaoset, tavelkroken |
| `sugpropp` | 1,2 s | Blött, komiskt smack | Fyllningen i taket |
| `ugnsklocka` | 1,2 s | Äggklocka som plingar | Kalkonen är klar |
| `fotsteg` | 1,8 s | Fotsteg inomhus som närmar sig dörren (filen höjd 12 dB) | Julhälsningen |
| `kedja` | 1,4 s | Säkerhetskedja som rasslar och hakas av | Julhälsningen |
| `harkla` | 1,3 s | En man som harklar sig, utan ord | Julhälsningen |
| `springsteg` | 1,6 s | Hastiga, komiska springsteg över trägolv | Julhälsningen |
| `brak` | 2,0 s | Komiskt brak i ett annat rum | Julhälsningen (`[scen: ras]`) |
| `syrsor` | 3,0 s | En ensam syrsa i den pinsamma tystnaden | Julhälsningen |
| `klocka-tick` | 1,5 s | Armbandsur som tickar (filen höjd 12 dB) | Julhälsningen |
| `nycklar` | 1,2 s | Nyckelknippa som rasslar | Julhälsningen |
| `kassar` | 2,0 s | Prasslande kassar som bärs in i all hast (filen höjd 14 dB) | Julklappskaoset |
| `duns` | 1,5 s | Paket som dunsar ner på trägolv (filen höjd 12 dB) | Julklappskaoset |
| `sax` | 1,5 s | Sax som klipper julpapper (filen höjd 8 dB) | Julklappskaoset |
| `papper-riv` | 2,0 s | Julpapper som rivs upp | Tavelkroken i avslutningen |

Nivåerna mättes (BS.1770) och jämnades ut med `EFFECT_VOLUME` mot `dorrklocka` (ca -15 LUFS i spelet). `fotsteg`, `klocka-tick` och `paket-ras` var mycket svaga från ElevenLabs (-32 till -36 LUFS) och höjdes i filen med 12–14 dB (topp under -1 dBFS); `paket-ras` fick volymen 1,0 i stället för 0,7.

Befintliga: `julbjallror` (rätt ordning på hyllan), `boing` (fel).

### Röster
ElevenLabs, befintliga röster (se `docs/VOICES.md`). Sprak (Ring en vän) läses in med Piper som tidigare.

### Filmklipp (inbäddade från YouTube, inga nedladdningar)
- Julshoppingen: [Christmas Shopping | Funny Clip | Classic Mr Bean](https://www.youtube.com/watch?v=uLmdTP0Nx8o), officiella kanalen Classic Mr Bean, hela klippet (2:08, inget utsnitt). Användarens val 2026-12-07; ersätter julkrubban ur hela avsnittet.
- Extraklippet under filmrutan ("Är du på extra Mr. Beanig humor?"): [Christmas Shopping | Funny Clip | Classic Mr. Bean](https://www.youtube.com/watch?v=W91IK06uv5E), officiella kanalen Classic Mr Bean, 5:25, spelas i samma biograf (`bonus` på videosteget).
- Kalkonen: [Christmas Turkey | Mr. Bean Official](https://www.youtube.com/watch?v=aFgLrWiNHFc), utsnitt 2:30–4:00 (`clipStart` 150, `clipEnd` 240).
Uppladdaren kontrollerad via YouTube oEmbed (författare "Mr Bean"). © Tiger Aspect; visas bara via YouTubes inbäddning.

### Lucka 3: bearbetning och ljudstyrka för `haga-jul` (2026-12-07)

Originalet (mp3 från Internet Archive, 2:51, stereo från en monoskiva) är bearbetat utan filter: 1,95 s tystnad och nålbrus i början borttagen, likspänningsförskjutning borttagen, mono, +6 dB, 0,4 s intoning och 2 s uttoning, 128 kbit/s. Knaster och sus från skivan är kvar (autentiskt).

Integrerad ljudstyrka enligt ITU-R BS.1770 (pyloudnorm, avkodat med miniaudio). Med den mätningen ligger referensen holiday-weasel.mp3 på -17,5 LUFS (-19,3 med mätningen i tabellen för lucka 11), alltså ca -30,7 LUFS i spelet med spårvolym 0,22.

| Fil | Mätt | Spårvolym | Steg | I spelet (ungefär) |
|---|---|---|---|---|
| haga-jul.mp3 | -25,1 LUFS, topp -7,3 dBFS | 0,5 | 100 % | ca -31,1 LUFS (samma nivå som referensen, inom 0,5 dB) |
| o-tannenbaum.mp3 (quizet och resultatet i lucka 3, oförändrat) | -22,7 LUFS | 0,3 (standard) | 100 % | ca -33,2 LUFS |
## Lucka 9, Ensam hemma (homealone)

### Musik i luckan (fri musik, inlagd 2026-12-07)
John Williams filmmusik finns inte i projektet. Luckan använder därför samma fria musik som lucka 8 och 11, plus *Carol of the Bells*, som också hörs i filmen. Alla spår ligger i `web/public/julljud/`; källor och licenser står under respektive lucka ovan (`hw-klockor.mp3` och `hw-vessla.mp3` under lucka 5, `god-jul.mp3` under lucka 8, övriga under lucka 11).

| Steg | Musikval | Spår | Upphov och licens | Stegnivå | Atmosfär |
|---|---|---|---|---|---|
| halsning | `frankincense` | Frankincense and Myrrh | Scott Buckley, CC BY 4.0 | 78 % | `forort-vinterkvall` |
| klipp1, utanfor | `sugarplum-dark` | Sugar Plum Dark Mix | Kevin MacLeod, CC BY 4.0 | 188 % | `forort-vinterkvall` |
| planritning, klipp2 | `holiday-weasel` | Holiday Weasel | Kevin MacLeod, CC BY 4.0 | 100 % | `brasa-stuga` |
| attacken | `weasel` | Scheming Weasel (slower version) | Kevin MacLeod, CC BY 3.0 | 148 % | `brasa-stuga` |
| fragor, resultat | `bells` | Carol of the Bells | U.S. Air Force Band of the Rockies, public domain | 77 % | `brasa-stuga` |
| godjul | `merry-christmas` | We Wish You a Merry Christmas | Kevin MacLeod, CC BY 3.0 | 100 % | `forort-vinterkvall` |

**Ljudbalans (mätt 2026-12-07, ITU-R BS.1770).** Stegnivån ger cirka -32,5 LUFS i spelet, samma referens som lucka 11. Mätt: `hw-klockor.mp3` -17,1 LUFS, `hw-vessla.mp3` -25,4, `god-jul.mp3` -16,7, `holiday-weasel.mp3` -19,3, `sugarplum-dark.mp3` -24,7 och `frankincense.mp3` -17,0.

### Atmosfär
`forort-vinterkvall` (`forort-vinterkvall.mp3`, 22 s): snöig förortsgata en julkväll med vind, vindspel och avlägsna kyrkklockor. Skapad med ElevenLabs Sound Effects 2026-12-07 som sömlös slinga (`npm run sfx -- --loop`) och förstärkt 10 dB. Mätt till -30,7 LUFS; spårvolymen 0,68 ger samma styrka som brasan. **Endast privat bruk** tills villkoren är kontrollerade.

### Valbar filmmusik (skyddad lagring, egen fil krävs, `own: true`, används inte i luckan)
Musikvalen nedan finns kvar i admin. Vill du använda John Williams originalmusik från *Home Alone* (1990, © Twentieth Century Fox / Sony Music): köp albumet *Home Alone (Original Motion Picture Soundtrack)* lagligt (t.ex. iTunes, Amazon Music eller Qobuz, utan kopieringsskydd), lägg filerna i `protected/homealone/` (gitignorerad) och byt stegets musik i admin. **Endast privat bruk.**

| Musikval | Fil | Spår |
|---|---|---|
| `ha-memory` | `somewhere-in-my-memory.mp3` | Somewhere in My Memory |
| `ha-scammed` | `scammed-by-a-kindergartener.mp3` | Scammed by a Kindergartener |
| `ha-trap` | `setting-the-trap.mp3` | Setting the Trap |
| `ha-attack` | `the-attack-on-the-house.mp3` | The Attack on the House |
| `ha-carol` | `carol-of-the-bells.mp3` | Carol of the Bells |
| `ha-finale` | `mom-returns-and-finale.mp3` | Mom Returns and Finale |

### Ljudeffekter (ElevenLabs Sound Effects, `npm run sfx`)
`dorrklocka` (delas med lucka 8, se ovan), `tjuvsteg` (tunga kängor i snö), `dorrknack` (hårda knackningar), `fras` (komiskt fräsande), `strykjarn` (strykjärn i tvättnedkastet och bonk), `blaslampa` (blåslampa), `fargburk` (färgburk som träffar), `polissiren` (amerikansk polissiren, 1990-tal), `skapbil` (skåpbil på tomgång och dörrar som slår igen), `penna` (penna mot papper, planritningen). Genererade 2026-12-06. Omarbetningen 2026-12-07 lade till `skapbil-start` (skåpbilen hostar i gång och kör i väg), `polissiren-bort` (sirener som kör i väg och tonar bort), `pizzakartong` (locket fälls upp), `tugga` (nöjt tuggande), `buzz-steg` (dörr som flyger upp och tunga, arga steg i trappan) och `skivrepa` (skivrepa när musiken tvärstannar). Dessutom återanvänds de gemensamma `prassel`, `kedja`, `dorr-knarr`, `boing`, `lampa-klick`, `klocka-tick`, `snoboll`, `dorr-stangs`, `springsteg`, `glidflojt`, `brak` och `julbjallror`. Filer i `web/public/julljud/`. Villkoren för kommersiell användning beror på abonnemanget; **endast privat bruk** tills det är kontrollerat.

### Röster (ElevenLabs, `eleven_v3`)
Engelska repliker med svenska undertexter, som i lucka 8 (omarbetat 2026-12-07; inga spelarrepliker). Biblioteksröster ur ElevenLabs delade röstbibliotek, tillagda i kontot 2026-12-07 (inga imitationer av skådespelarna): Kevin = "Valf - Young, Playful & Sarcastic" (`loY1uopAz31XyhAEhNSa`, ung amerikansk pojke), Harry = "Jerry B. - New York Italian Mobster" (`QzTKubutNn9TjrB7Xb2Q`), Marv = "Hugo - Loyal Henchman" (`lAqElvydqyTzitpwAdj6`) och Buzz = "Anatoly" (`UgMQ92GJ3C3bUAtHUKyd`, amerikansk tonåring, hörs bara i slutscenen). De designade svenska rösterna från 2026-12-06 och deras 43 röstfiler används inte längre (filerna är borttagna; rösterna ligger kvar i ElevenLabs-kontot). Repliker i `server/src/voice/lucka9.ts`, filer i `web/public/julljud/rost/`. **Endast privat bruk** tills villkoren är kontrollerade.

Sprak (Ring en vän, en gång) har det korta samtalet (`phoneStyle: kort`) med sin vanliga Piper-röst: sex generiska repliker (hej, trött och alternativ A–D) som kan återanvändas i alla luckor.

Julkortet (2026-12-08): Kevins hälsningar i popupen och repliken på kortet (5 filer) och Buzz "KEVIN! Stay out of my room!" och "Don’t touch my stuff!" (2 filer), samma röster, repliker i `server/src/voice/lucka9.ts`. Ny effekt `paket-skak` (julpaket som skakas, något skramlar och piper; ElevenLabs ljudeffekter, `web/public/julljud/paket-skak.mp3`, **endast privat bruk** som övriga genererade effekter) till Buzz julklapp bredvid kortet, tillsammans med `brak`, `kaos` och `duns`.

### Filmklipp
Inbäddade från Movieclips officiella YouTube-kanal: "Kevin Washes Up (1/5)" och "Booby Traps (3/5)", *Home Alone* (1990), © Twentieth Century Fox.


## Lucka 10: Mysteriet i Hogwarts hemliga korridorer

**Lucka 11 sedan luckbytet 2026-12-08.** Ny musik (2026-12-08, användarens egna filer i skyddad lagring `protected/hp/`, gitignorerade, nås via `/api/protected/hp/`; flyttade från `web/public/hogwarts/` där de lades in):

| Musikval | Fil | Steg | Spår | Upphov | Status |
|---|---|---|---|---|---|
| `hp-xmas` | xmas-song.mp3 (2:57, -28,0 LUFS, topp -8,5 dBFS, spårvolym 0,74) | brevet, rummet, brickorna, salen, julkort (början) | Christmas at Hogwarts (*Harry Potter and the Sorcerer's Stone*, ℗ 2001 Warner Records) | John Williams | Upphovsrättsskyddad filmmusik, användarens egen kopia. **Endast privat bruk**, granskas före offentlig lansering. Samma verk som lucka 5:s `hp-christmas` men egen fil och eget id, så att lucka 5 är oförändrad |
| `hp-expecto` | expecto-patronum.mp3 (2:43, -12,8 LUFS, topp +0,4 dBFS, spårvolym 0,16) | julkort: tonas in när kuvertet visas (`cardMusic`) | Harry Potter - Expecto Patronum (Goblins From Mars Trap Remix) | Goblins From Mars, bygger på John Williams filmmusik | Remix av upphovsrättsskyddad filmmusik, användarens egen fil. **Endast privat bruk**, granskas före offentlig lansering |

Nivåer uppmätta enligt BS.1770 (lokalt avkodat): samma upplevda nivå som övrig Hogwartsmusik (`hw-klockor`, `hw-dalen`, `smygande` ca -17 LUFS i filen); remixen ca 2 dB starkare som final. Remixen tar fart efter ca 18 s (första drop), då knappen Bryt sigillet lyser upp. Övriga steg behåller `sneaky` (kartan) och `weasel`/`holiday-weasel` (Peeves delar). Inga nya röster; avslutningen återanvänder hattens befintliga replik och lucka 5:s kuvertljud (`hw-swoosh`, `hw-gnistor`, `hw-sigill-bryts`, `hw-utveckling`, `hw-celesta`, `hw-fanfar`).


### Musik (befintliga och fria filer, ingen AI-musik)
| Steg | Spår | Fil |
|---|---|---|
| Den mörka julaftonen | `midnight` | protected/musik (se lucka 5) |
| Kartan | `sneaky` | smygande.mp3 |
| Bakom ekdörren | `wizard` | hw-trollkarl.mp3 |
| Minnespusslet | `magic` | sockerfen.mp3 |
| Peeves och quizet, resultatet | `weasel`, `holiday-weasel` | hw-vessla.mp3, holiday-weasel.mp3 |
| Stora salen | `valley` | hw-dalen.mp3 |
| Julhälsningen | `bells` | hw-klockor.mp3 |

Harry Potter-filmmusiken (`hp-*`, `hp-cloak`) används inte: filerna finns inte i `protected/hp/`.

### Atmosfär (ElevenLabs Sound Effects, `npm run sfx -- --loop`, 2026-12-07)
| Namn | Fil | Prompt (förkortad) | Volym |
|---|---|---|---|
| `slott-korridor` | slott-korridor.mp3 (22 s, sömlös slinga) | "empty medieval stone castle corridor at night in winter: distant wind, crackling torches, echo" | 0,55 |
| `stora-salen` | stora-salen.mp3 (22 s, sömlös slinga) | "huge medieval great hall at a Christmas feast: distant murmur, clinking goblets, fireplace" | 0,5 |

Nivåerna är satta som varuhus-slingan (samma källa och prompttyp), inte uppmätta: ffmpeg med mp3-stöd saknades. Mät gärna med `ebur128` och justera `AMBIENCES` i `web/src/calendar/sound.ts`. Villkor: ElevenLabs.

### Ljudeffekter
`fotsteg-sten`, `viskningar`, `dorr-knarr-hp`, `trollformel`, `poltergeist-fniss`, `lejonvral`, `gravling`, `ornskri`, `ormvas`, `kort-vand` och `ljus-tands` är skapade med ElevenLabs Sound Effects (`npm run sfx`, 2026-12-06). `celesta` och `uggla` återanvänder hw-celesta.mp3 och hw-uggla.mp3 från lucka 5 (se ovan).

### Röster
Sorteringshatten (`hatten-10`): användarens befintliga röst "Sorting hat - svenska" (samma som i lucka 5). Spelaren (`spelaren-10`): samma röst som i lucka 6 och 11. Repliker i `server/src/voice/lucka10.ts` (eleven_v3), 27 filer i `web/public/julljud/rost`. Peeves (tidigare "Babblarn", bytt 2026-12-08) talar bara i berättartexten (ingen röst).


## Lucka 12: Den missförstådda Krampus

### Musik (`web/public/julljud/`, fri licens)
| Fil / spår | Steg | Källa | Upphov | Licens |
|---|---|---|---|---|
| kr-bergakungen.mp3 (`kr-bergakungen`) | vinternatt, krampus | [Hall of the Mountain King](https://commons.wikimedia.org/wiki/File:Hall_of_the_Mountain_King_(ISRC_USUAN1200072).mp3) (Grieg) | Kevin MacLeod | [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/) |
| (befintlig) `sugarplum-dark` | legenden, filmen | se lucka 11 | Kevin MacLeod | CC BY 4.0 |
| kr-deck.mp3 (`kr-deck`) | kaoset, logikpusslet, klockorna | [Deck the Halls A](https://commons.wikimedia.org/wiki/File:Deck_the_Halls_A_(ISRC_USUAN1100263).mp3) | Kevin MacLeod | [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/) |
| (befintlig) `tension` (O Tannenbaum) | quizet, resultatet | se ovan | United States Air Force Heartland of America Band | Public domain |
| kr-jodler.mp3 (`kr-jodler`) | finalen i stugan | [Andachtsjodler.ogg](https://commons.wikimedia.org/wiki/File:Andachtsjodler.ogg) (Commons MP3-omkodning), traditionell alpin julmelodi | Info des Weltdachverbandes | [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/) |
| kr-stilla-natt.mp3 (`kr-stilla-natt`) | julkortet | [Silent Night](https://commons.wikimedia.org/wiki/File:Silent_Night_(ISRC_USUAN1100075).mp3) (Stille Nacht, Gruber 1818) | Kevin MacLeod | [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/) |

Ljudnivåerna är inte uppmätta i LUFS (ingen ffmpeg på datorn 2026-12-07); spårvolymerna är satta som jämförbara Kevin MacLeod-spår (0,20–0,22) och `musicVolume` 100 % (legenden 188 % som `sugarplum-dark` i lucka 11). Mät och jämna ut vid granskningen. Klockspelet har ingen musik (tonerna bär steget).

### Ljudeffekter och atmosfär (ElevenLabs Sound Effects, `npm run sfx`, 2026-12-07)
`kr-kedjor`, `kr-kyrkklocka`, `kr-skallror`, `kr-vral`, `kr-nysning`, `kr-snoras`, `kr-tramp`, `kr-slade` och atmosfären `alpby-natt` (sömlös slinga, 22 s). ElevenLabs villkor, icke-kommersiellt. Återanvända: `julbjallror`, `prassel`, `fniss`, `brasa`, `brak`, `brasa-stuga`.

2026-12-11 (julkortet från Krampus): `kr-mjau` (glatt mjau), `kr-mjau-kort` (litet kvittrande mrrp) och `kr-spinn` (spinnande, sömlös slinga, 8 s), ElevenLabs Sound Effects, icke-kommersiellt. Finalen återanvänder `syrsor`, `paket-ras`, `glidflojt` och `duns`; julkortet har musiken `tension` (O Tannenbaum, United States Air Force Heartland of America Band, public domain) i stället för Stilla natt.

### Röster
Krampus (Brian) och Sankt Nikolaus (Bill), förinställda ElevenLabs-röster med `eleven_v3` på svenska, se `docs/VOICES.md`.

## Lucka 13: En magisk Luciamorgon

### Musik (`web/public/julljud/`, fri licens)
| Fil / spår | Steg | Källa | Upphov | Licens |
|---|---|---|---|---|
| lu-midnatt.mp3 (`lu-midnatt`) | legenden, filmen, pusslet, sångerna, traditionsquizet, resultatet | [It Came Upon a Midnight Clear](https://commons.wikimedia.org/wiki/File:It_Came_Upon_a_Midnight_Clear_(ISRC_USUAN1100191).mp3) | Kevin MacLeod | [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/) |
| lu-sankta-lucia.mp3 (`lu-sankta-lucia`) | mörkret (första sidan) | [Santa Lucia (song).ogg](https://commons.wikimedia.org/wiki/File:Santa_Lucia_(song).ogg), Sankta Lucia på piano i eget arrangemang | Sabbe och CarinaT (Wikimedia Commons) | Public domain |
| (befintlig) `frankincense` | luciafikat | se lucka 11 | Scott Buckley | CC BY 4.0 |
| lu-tipp-tapp.mp3 (`lu-tipp-tapp`) | julkortet (sedan 2026-12-12) | Tomtarnas julnatt (Midnatt råder, 1898), eget speldosearrangemang: `data/lucka13/verifiering/tipptapp.py` | Melodi: Vilhelm Sefve-Svensson (1849–1929) | Public domain (melodin), eget arrangemang |
| lu-helga-natt.mp3 (`lu-helga-natt`) | används inte längre i luckan (tidigare julkortet) | [Oh Holy Night](https://commons.wikimedia.org/wiki/File:Oh_Holy_Night_(Kevin_MacLeod)_(ISRC_USUAN1100127).oga) (Commons MP3-omkodning) | Kevin MacLeod | [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/) |

Musikquizet har ingen bakgrundsmusik (`music: none`); klippen bär steget.

`lu-sankta-lucia-mjuk` (2026-12-11): samma fil från 21 s, alltså utan den långa tystnaden: pianot tonas in under 9 s direkt när sidan öppnas (Ljuset i mörkret och tv-inslaget Varför firar vi Lucia?), 145 s, -27,5 LUFS, samma volym 0,22. Samma upphov och licens som `lu-sankta-lucia`.

`lu-sankta-lucia` (2026-12-11): 22 s tystnad, sedan pianoinspelningen (46 s) som tonas in under 9 s, spelad tre gånger med 1,5 s paus och uttoning på slutet (166 s). Tystnaden gör att melodin kommer när Lucia presenteras: klockan, tändstickorna och texterna före hennes första replik tar ca 25 s. Normaliserad till -27 LUFS som `lu-midnatt` (samma spårvolym 0,22).

### Atmosfär `lucia-kyrka` (riktiga inspelningar, 2026-12-11)
Ersätter ElevenLabs-slingan `lucia-morgon` i alla kyrkscener (steg 1–9). Sömlös slinga på 50 s (4 s överövertoning), -42 LUFS i filen, `volume` 0,55. Mixad med ffmpeg och numpy av tre inspelningar (Freesound HQ-förhandslyssning):

| Lager | Nivå i mixen | Klipp | Källa | Upphov | Licens |
|---|---|---|---|---|---|
| Tom kyrka (rumsklang) | -42 LUFS | 5–59 s, högpass 40 Hz | [room-tone empty church in village Bokhoven](https://freesound.org/people/klankbeeld/sounds/788451/) | klankbeeld | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |
| Vintervind vid kyrkfönstret | -49 LUFS | 52–106 s, 80 Hz–3 kHz (som inifrån) | [AMB_Wind_Howling_empty Church close to window](https://freesound.org/people/Tonmeister88/sounds/557380/) | Tonmeister88 | CC0 |
| Levande ljus | -55 LUFS | 3–57 s, 300 Hz–7 kHz | [Candle wood wick flame mono 01](https://freesound.org/people/roisin.gleeson/sounds/680474/) | roisin.gleeson | CC0 |

### Nivåer på första sidan (2026-12-11)
Effekterna är satta mot replikerna (ca -19 LUFS) med `EFFECT_VOLUME`: kyrkklockan på avstånd ca -23 LUFS (0,5), tändstickorna nära men små ca -25 LUFS (0,56 och 0,63), springande steg i mittgången ca -24 LUFS (0,79). Atmosfären ligger ca 25 dB under replikerna och sänks till hälften när musiken hörs.

### Ljudklipp i musikquizet (fältet `audio` per fråga)
| Fil | Klipp | Källa | Upphov | Licens |
|---|---|---|---|---|
| lu-santa-lucia.mp3 | 0–20 s | [Santa Lucia.ogg](https://commons.wikimedia.org/wiki/File:Santa_Lucia.ogg) (Commons MP3-omkodning), napolitansk melodi (Cottrau) | se filsidan | CC BY-SA 3.0 |
| lu-tusen-juleljus.mp3 | 0–22 s | [Emmy Köhler - Nu tändas tusen juleljus.ogg](https://commons.wikimedia.org/wiki/File:Emmy_K%C3%B6hler_-_Nu_t%C3%A4ndas_tusen_juleljus.ogg) | äldre inspelning | Public domain |
| lu-staffan.mp3 | 0–22 s | [Staffan, Staffan stalledräng - SMV - SVA BB 5365 25.wav](https://commons.wikimedia.org/wiki/File:Staffan,_Staffan_stalledr%C3%A4ng_-_SMV_-_SVA_BB_5365_25.wav), folkinspelning ur Svenskt visarkiv | Svenskt visarkiv | CC0 |
| (befintlig) bjallerklang.mp3 | 4–24 s | Jingle Bells (Calm), se ovan | Kevin MacLeod | CC BY 3.0 |
| (befintlig) kr-stilla-natt.mp3 | 0–22 s | Silent Night, se lucka 12 | Kevin MacLeod | CC BY 3.0 |

Klippens start och slut är satta utan avlyssning (ingen ffmpeg och inga webbläsartester 2026-12-08). Lyssna vid granskningen och justera `audioStart`/`audioEnd` i admin om ett klipp börjar med tystnad eller tal. Nivåerna är inte uppmätta i LUFS; `sound.clip` spelar på 0,9 × effektnivån och sänker musiken till 6 %.

### Ljudeffekter och atmosfär (ElevenLabs Sound Effects, `npm run sfx`, 2026-12-08)
`lu-tagsteg`, `lu-nysning`, `lu-blas-ut`, `lu-falsksang`, `lu-kaos`. (Atmosfären `lucia-morgon` från ElevenLabs ersattes 2026-12-11 av `lucia-kyrka`, se nedan; filen ligger i `arkiv/lucka13-gamla-media/`.) ElevenLabs villkor, icke-kommersiellt. Återanvända: `kr-kyrkklocka`, `ljus-tand`, `ljus-tands`, `fotsteg`, `tugga`, `julbjallror`, `brasa`, `brasa-stuga`.

### Riktiga ljudeffekter på första sidan (BBC Sound Effects, 2026-12-11)
Ersätter ElevenLabs-effekterna `kr-kyrkklocka`, `ljus-tand`, `ljus-tands` och `fotsteg` i steget Mörkret före gryningen (de används fortfarande i andra luckor). Ligger i skyddad lagring `protected/bbc/` (gitignorerad, följer med tar-steget i `docs/DEPLOYMENT.md`), aldrig i `web/public`. Klippta och nivåjusterade med ffmpeg (loudnorm, topp -1,5 dBTP).

| Effekt / fil | Klipp | Källa | Licens |
|---|---|---|---|
| `lu-kyrkklocka` | 10,2–22,2 s (de fem timslagen, efter kvartsslagen) | [BBC Sound Effects 07054162](https://sound-effects.bbcrewind.co.uk/search?q=07054162), Cathedral bell strikes 5 | © BBC, RemArc-licens. **Endast privat bruk.** |
| `lu-tandsticka`, `lu-tandsticka2` | 3,55–5,45 s och 4,95–6,85 s | [BBC Sound Effects 07067064](https://sound-effects.bbcrewind.co.uk/search?q=07067064), Match struck | © BBC, RemArc-licens. **Endast privat bruk.** |
| `lu-springsteg` | 4,6–9,6 s | [BBC Sound Effects 07004111](https://sound-effects.bbcrewind.co.uk/search?q=07004111), Running, 1 woman on stone (with approach and stop) | © BBC, RemArc-licens. **Endast privat bruk.** |

### Sprak (Ring en vän, 2026-12-11)
Livlinan Ring Sprak är påslagen (två gånger) med de nya luciasamtalen (`phoneStyle: lucia`, fyra samtal i `server/src/services/quiz.ts`). Spraks repliker är inlästa med Piper (`npm run voice:lines -- --file data/lucka13-lucia.json --generate`), samma robotröst och samma bip-, räkne- och glappljud som i övriga luckor. Före ringningen säger Nisse och Lucia var sin replik (`phoneIntro`), inspelade med deras ElevenLabs-röster.

### Röster
Lucia (Sarah) och tomtenissen Nisse (Laura), förinställda ElevenLabs-röster med `eleven_v3` på svenska, se `docs/VOICES.md`.

## Lucka 14: Jul på Åsgränd (Pelle Svanslös)

Inga ElevenLabs-anrop (0 credits). Nya filer i `web/public/julljud/`, hämtade från Wikimedia Commons 2026-12-13:

| Namn | Innehåll | Källa och upphov | Licens |
|---|---|---|---|
| `sv-jul-igen` (musik) | Nu är det jul igen och Anders Perssons stuga, sång och piano, 82 s | [MM78 1946A](https://commons.wikimedia.org/wiki/File:Nu_är_det_jul_igen_-_Anders_Perssons_stuga_-_SMV_-_MM78_1946A.wav), Farbror Sven Olof, Svenskt visarkiv/Musikverket | CC0 |
| `sv-juldagsmorgon` (musik) | När juldagsmorgon glimmar, 178 s | [78F 0227B](https://commons.wikimedia.org/wiki/File:När_juldagsmorgon_glimmar_-_SMV_-_78F_0227B.wav), Polyphon-kvartetten, Svenskt visarkiv/Musikverket | CC0 |

Musikfilerna är klippta, filtrerade och normaliserade till cirka -23,5 dB RMS, med mjuk in- och uttoning. Skivknastret är originalets. Nivåerna är mätta men inte avlyssnade i luckan.
Återanvänt ur biblioteket: musiken `lu-midnatt`, `lu-tipp-tapp`, `sneaky`, `kr-bergakungen`, `accordion` och `kr-stilla-natt` samt effekter och atmosfärer (källor ovan; en del äldre effekter är skapade med ElevenLabs för tidigare luckor).
Sprak (Ring Sprak, två gånger) har egna kattsamtal (`phoneStyle: katt`) inlästa lokalt med Piper, samma robotröst som i övriga luckor (0 credits), se `docs/VOICES.md`.

### Riktiga ljud på introsidan och i tv-steget (2026-12-13)
Inga AI-ljud och 0 credits. Ersätter den tidigare `tv-pa` samt ElevenLabs-effekterna `ljusslinga` och `kr-mjau-kort` i steget Julen 1997 (de används fortfarande i andra steg). Innehåller BBC-material och ligger därför i `protected/bbc/` (gitignorerad, följer med tar-steget i `docs/DEPLOYMENT.md`). Byggs med `data/lucka14/verifiering/ljud.sh`.

| Effekt / fil | Innehåll | Källa | Licens |
|---|---|---|---|
| `tv-pa` (4,6 s, -23 LUFS, nivå 0,5) | Klick och duns, relä, avmagnetisering, brus som växer fram, knaster, uttoning när bilden kommer | [CRT monitor turns on](https://commons.wikimedia.org/wiki/File:CRT_monitor_turns_on.ogg) (Darklanlan); BBC 07027125 Light switch, 0010006 TV static, 07041178 Television sound interference | CC0; © BBC, RemArc-licens. **Endast privat bruk.** |
| `stake-klick` (2,1 s, nivå 0,4) | Sex klick, ett per ljus i staken | BBC 07027125 Light switch, wall mounted | © BBC, RemArc-licens. **Endast privat bruk.** |
| `katt-jam` (1,6 s, -16 LUFS, nivå 0,3) | Ett jamande | BBC 07045202 Tom cat, individual meows | © BBC, RemArc-licens. **Endast privat bruk.** |
| `julrum-97` (atmosfär, slinga 56 s, -24,5 LUFS, nivå 0,26) | Öppen spis och svagt tickande klocka | BBC 07059050 Open fire burning, 07022139 Domestic clock ticking | © BBC, RemArc-licens. **Endast privat bruk.** |

Källsidor: `https://sound-effects.bbcrewind.co.uk/search?q=<nummer>`. Nivåerna är uppmätta men inte avlyssnade.

Originalmusiken till julkalendern 1997 är skyddad och ingår inte. Den kräver en egen köpt fil eller tillstånd.

### Lucka 14, förbättringen: riktiga ljud och ny musik (2026-12-13)
Inga AI-ljud och 0 credits. Byggs med `data/lucka14/verifiering/ljud.sh` (`KJ=1`). BBC-ljuden ligger i `protected/bbc/` (gitignorerad), övrigt i `web/public/julljud/`. Effekter normaliserade till cirka -21 LUFS, topp under -6 dBFS; nivåerna är uppmätta men **inte avlyssnade**. Hanteringen är densamma som för `katt-jam`.

| Effekt (längd, LUFS, topp) | Innehåll | Källa | Licens |
|---|---|---|---|
| `kj-steg` (3,6 s, -24, -6,8), `kj-steg-kort` (1,8 s, -23, -7,2) | Mjuka steg i snö | BBC 07004054 | © BBC, RemArc-licens. **Endast privat bruk.** |
| `kj-smyg` (3,4 s, -25, -7,3) | Smygande steg | BBC 07043090 (likspänning borttagen) | samma |
| `kj-skratt` (2,9 s, -22, -7,3) | Skratt | BBC 07042187 | samma |
| `kj-visselpipa` (1,4 s, -21, -13) | Glidflöjt nedåt | BBC 07042146 | samma |
| `kj-snoras` (3,2 s, -21, -8,6; duns vid 0,8 s) | Snöras | BBC 07039192 + 07034183 | samma |
| `kj-boing` (1,7 s, -21, -12) | Boing | BBC 07042176 | samma |
| `kj-duns` (1,3 s, -22, -7,4) | Duns inifrån huset | BBC 07034183 + 07002080 | samma |
| `kj-klirr` (1,9 s, -23, -7,1), `kj-kok` (8 s, -24, -6,6) | Glas och porslin, kökslivet | BBC 07002080, 07056100, 07067066 | samma |
| `kj-klick` (0,3 s, topp -7,2) | Strömbrytare | BBC 07027125 | samma |
| `kj-bjallror` (4,5 s, -21, -7,3) | Julbjällror | BBC 07012094, 07012095 | samma |
| `kj-papper` (3,5 s, -21, -7,2) | Julklappspapper | BBC 07045125 | samma |
| `kj-knack` (1,4 s, -24, -7,1) | Knackning | BBC 07037541 | samma |
| `kj-jam` (1,2 s, -21, -12), `kj-fras` (1,8 s, -21, -8) | Katt: jamande, fräsande | BBC 07045200, 07042105 | samma |
| `kj-riv` (0,5 s, -22, -6,8) | Papper som rivs | `riv.mp3` i projektet (CC0) | CC0 |

Musik (sömlösa slingor, 4 s överövertoning, -23,5 LUFS, nivå 0,26):

| Fil | Verk | Upphov | Licens |
|---|---|---|---|
| `kj-vakt.mp3` (96 s, topp -10) | Tomtarnas vaktparad | [Wikimedia Commons](https://commons.wikimedia.org/w/index.php?search=Tomtarnas+vaktparad&ns6=1) | CC0 |
| `kj-soldat.mp3` (120 s, topp -9; dynamiken jämnad med kompressor) | Parade of the Wooden Soldiers | United States Air Force Band, [Wikimedia Commons](https://commons.wikimedia.org/w/index.php?search=Parade+of+the+Wooden+Soldiers+USAF+Band&ns6=1) | Public domain |
| `kj-fluff.mp3` (61 s, topp -8) | Fluffing a Duck | Kevin MacLeod ([incompetech](https://incompetech.com/)), Commons | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |

Exakta Commons-filnamn för musiken är inte kontrollerade (söklänkar anges).

### Lucka 14, berättarrösten och atmosfärerna (2026-12-13)
- **Berättarröst:** ElevenLabs, biblioteksrösten "Ola Paulakoski – Deep, Soft and Engaging" (`7UMEOkIJdI4hjmR2SWNq`), `eleven_v3`, nio repliker (354 credits). Villkor: ElevenLabs (betald plan), privat bruk. Se `docs/VOICES.md`.
- **Atmosfärer (sound.ts, AMBIENCES):** promenaden och kattganget `forort-vinterkvall` (befintlig, samma slinga utan omstart); köket `kj-kok-loop` (BBC 07067066 m.fl. som `kj-kok`, korsblandad 1,5 s till en sömlös slinga på 6,4 s, `protected/bbc/`, endast privat bruk, volym 0,25); busstrecket `slade-vind-loop` (Freesound ZIP.Creates 726319, CC0, klippt 0,5-11,5 s och korsblandad 2 s till 8,9 s, volym 0,6). Korsblandningen gjordes i webbläsaren (equal-power) och kodades med VLC.
- **Dörrljud:** `dorr-knarr` på raden "Och in kommer de, alla tre." i granen (befintlig effekt).

- **Berättarrösten, andra omgången (2026-12-14):** 39 nya repliker med samma röst (totalt 48, 1 858 credits). Berättaren gör figurernas repliker. Dörrljudet heter nu `kj-dorr` (alias till `dorr-knarr`, volym 0,2); `dorr-knarr` är oförändrad.

## Tillfälliga Piper-röster (lucka 16–23, 2026-12-14)
Lokalt genererade, endast privat bruk, byts mot ElevenLabs i version 2. Modeller från huggingface.co/rhasspy/piper-voices: en_GB jenny_dioco (se datasetets licens), alan (ej kommersiellt), northern_english_male (CC BY-SA 4.0), alba (CC BY 4.0), samt den svenska modellen enligt docs/VOICES.md.

## Lucka 15: Jul på Liseberg (2026-12-14)
BBC Sound Effects (RemArc, endast privat bruk), `protected/bbc/`, byggda med `data/lucka15/ljud/bygg.py`.

| Fil | Används | Källa |
|---|---|---|
| li-klick.mp3 | Lyckohjulets pinnar mot visaren | 07010170, ratchet screwdriver |
| li-klocka.mp3 | Vinst på hjulet och biljetterna | 07012087, desk bell |
| li-tivoli-loop.mp3 | Nöjesfält på håll | 07022448, general fairground atmosphere |
| li-karusell-loop.mp3 | Slänggungan | 07007141, steam roundabouts |
| li-sorl-loop.mp3 | Julmarknaden | 07035148, murmuring crowd |

Röster: ElevenLabs, förinställda röster (`server/src/voice/lucka15.ts`).

## Lucka 16, Christmas at the Weasleys: ny fri musik (2026-12-15)

Hämtade från incompetech.com (Kevin MacLeod, CC BY 4.0, angivet "Music: Kevin MacLeod (incompetech.com), CC BY 4.0"), omkodade till mp3 112 kbit/s utan filter (Fairytale Waltz höjd 12 dB med begränsare, topp -1,7 dBFS). Mätt med ffmpeg ebur128 (BS.1770); referensen `holiday-weasel` mäts till -17,4 LUFS med samma verktyg. Spårvolym satt för samma upplevda nivå som referensen (0,22). Klang och känsla kräver lyssning. Registrering i `TRACKS` kräver att musiknamnen läggs i `AdventureMusic` (`web/src/types.ts`, `server/src/services/adventure.ts`, `MUSIC` i `AdventureForm.tsx`).

| Fil | Musikval (föreslaget) | Original | Mätt i filen | Spårvolym |
|---|---|---|---|---|
| wz-vinter-reflektion.mp3 | `wz-vinter` | Winter Reflections | -16,6 LUFS | 0,19 |
| wz-dromsk.mp3 | `wz-dromsk` | Dreamy Flashback | -15,9 LUFS | 0,17 |
| wz-sagovals.mp3 | `wz-sagovals` | Fairytale Waltz | -17,0 LUFS | 0,22 |

### Lucka 16: inventering av filmmusik och musikförslag per steg (2026-12-15)

**Vilka filer finns.** Sökt i worktreen, i huvudkatalogens `protected/` och `data/` samt i `arkiv/`. Av alla `hp-*` finns bara två filer, och båda ligger redan i worktreens `protected/hp/` (inget behövde kopieras):

| Musikval | Fil | Finns | Längd / nivå |
|---|---|---|---|
| `hp-xmas` | xmas-song.mp3 (Christmas at Hogwarts) | ja | 2:57, -28,0 LUFS, volym 0,74 |
| `hp-expecto` | expecto-patronum.mp3 (remix) | ja | 2:43, -12,8 LUFS, volym 0,16 |
| `hp-hedwig`, `hp-sorting`, `hp-potions`, `hp-wondrous`, `hp-christmas`, `hp-cloak` | hedwig, sorting, potions, wondrous, christmas, cloak | **nej, finns inte någonstans** (inte i huvudkatalogen, inte i arkiv) | tyst om valt |

`wizard`, `weasel`, `holiday-weasel`, `bells`, `valley` och `hw-celesta` är MacLeod-/CC-spår och effekter i `web/public/julljud/` (finns). Lucka 5:s och 11:s autentiska musik är alltså bara `hp-xmas` och `hp-expecto`; lucka 5:s fem Williams-spår har användaren aldrig lagt in.

**Förslag per steg (autentiskt först, sedan MacLeod).** Nuvarande val i `lucka16-weasley.json` inom parentes.
- dunsen: `lu-midnatt` (behåll, stilla öppning)
- balkongen: `wz-vinter` (behåll)
- brevet: `hp-hedwig` om den köpts, annars `hp-xmas` (nu `wizard`)
- kapsylen: `sneaky` (behåll)
- resan: `hp-wondrous` om köpt, annars `wz-dromsk`
- valkommen: `hp-xmas` (behåll, ankomst)
- tomtarna: `weasel` (behåll)
- huset: `hp-wondrous` om köpt, annars `wz-dromsk`
- vaningarna: `sneaky` (behåll)
- bus: `holiday-weasel` (behåll)
- skjulet, koket: `wz-sagovals` (behåll, stillsamma stunder)
- film: `none`
- middagen: `hp-xmas` (behåll)
- paketet: `hp-christmas` om köpt, annars `wz-vinter`
- kortet: `hp-expecto` som final, annars `wz-vinter`

Med nuvarande filer går bara `hp-xmas` (valkommen, middagen, och som ersättare för brevet) och `hp-expecto` (kortet) att göra autentiskt; övrigt blir MacLeod tills fler köps. `hp-xmas` är samma stycke som `hp-christmas` och kan alltså täcka paketet också. Volymer i `TRACKS` är oförändrade eftersom ingen ny fil lagts in.

**Köpa/lägga in (enligt `protected/hp/LASMIG.md`).** Albumet *Harry Potter and the Philosopher's Stone (Original Motion Picture Soundtrack)*, John Williams (2001), MP3 320, sedan `npm run music:hp`: hedwig.mp3 (Hedwig's Theme), wondrous.mp3 (Harry's Wondrous World), christmas.mp3 (Christmas at Hogwarts; valfritt, `hp-xmas` finns). `sorting`, `potions` och `cloak` behövs inte för lucka 16. Filer läggs i `protected/hp/`, aldrig i `web/public`. Stilreferenser (Ambient Worlds, Jazz for Dinner, ASMR Weekly, Tranquill Scores, Kavosh Science) är bara riktning; inget ljud hämtat därifrån.
| Zero (lucka 20, "Arf!") | Dog_barking.webm, tre skall, ljusare ton och eko | Dr. Nono YesMaybe | CC BY-SA 4.0 | https://commons.wikimedia.org/wiki/File:Dog_barking.webm |

## Lucka 17 (A Christmas Carol), ljud och musik (källor: data/lucka17/v2/ljud/KALLOR.md)

| Fil | Innehåll | Upphov | Licens | Källa |
|---|---|---|---|---|
| cc-mynt.mp3 (protected/bbc/, -20 LUFS) | Kassalåda öppnas, mynt läggs i | BBC Sound Effects 07040185 | © BBC, RemArc, endast privat bruk (granskas före offentlig lansering) | https://sound-effects.bbcrewind.co.uk/search?q=07040185 |
| cc-hovar.mp3 (protected/bbc/, -20 LUFS) | Hansomvagn passerar på kullersten | BBC Sound Effects 07039285 | © BBC, RemArc, endast privat bruk (granskas före offentlig lansering) | https://sound-effects.bbcrewind.co.uk/search?q=07039285 |
| cc-kedja-svag.mp3 (protected/bbc/, -20 LUFS) | Kedjor (släpande), svag version | BBC Sound Effects 07037389 | © BBC, RemArc, endast privat bruk (granskas före offentlig lansering) | https://sound-effects.bbcrewind.co.uk/search?q=07037389 |
| cc-kedja-hog.mp3 (protected/bbc/, -20 LUFS) | Kedjor rasslar kraftigt | BBC Sound Effects 07037386 | © BBC, RemArc, endast privat bruk (granskas före offentlig lansering) | https://sound-effects.bbcrewind.co.uk/search?q=07037386 |
| cc-kedja-slap.mp3 (protected/bbc/, -20 LUFS) | Kedjor som släpas | BBC Sound Effects 07037389 | © BBC, RemArc, endast privat bruk (granskas före offentlig lansering) | https://sound-effects.bbcrewind.co.uk/search?q=07037389 |
| cc-klocka-ett.mp3 (protected/bbc/, -20 LUFS) | Ett kyrkklockslag, Notre Dame | BBC Sound Effects 07030020 | © BBC, RemArc, endast privat bruk (granskas före offentlig lansering) | https://sound-effects.bbcrewind.co.uk/search?q=07030020 |
| cc-kyrkklockor.mp3 (protected/bbc/, -20 LUFS) | Åtta kyrkklockor ringer, Sevenoaks | BBC Sound Effects 07040020 | © BBC, RemArc, endast privat bruk (granskas före offentlig lansering) | https://sound-effects.bbcrewind.co.uk/search?q=07040020 |
| cc-dans-steg.mp3 (protected/bbc/, -20 LUFS) | Stamp på trägolv | BBC Sound Effects 07039241 | © BBC, RemArc, endast privat bruk (granskas före offentlig lansering) | https://sound-effects.bbcrewind.co.uk/search?q=07039241 |
| cc-klapp.mp3 (protected/bbc/, -20 LUFS) | Handklapp i takt | BBC Sound Effects 07018053 | © BBC, RemArc, endast privat bruk (granskas före offentlig lansering) | https://sound-effects.bbcrewind.co.uk/search?q=07018053 |
| cc-snurr.mp3 (protected/bbc/, -20 LUFS) | Tygsvep (tentativ) | BBC Sound Effects 07005055 | © BBC, RemArc, endast privat bruk (granskas före offentlig lansering) | https://sound-effects.bbcrewind.co.uk/search?q=07005055 |
| cc-applad.mp3 (protected/bbc/, -20 LUFS) | Applåder, 50 personer | BBC Sound Effects 07047036 | © BBC, RemArc, endast privat bruk (granskas före offentlig lansering) | https://sound-effects.bbcrewind.co.uk/search?q=07047036 |
| cc-festmingel.mp3 (protected/bbc/, -20 LUFS) | Festprat med skratt och glas | BBC Sound Effects 07018012 | © BBC, RemArc, endast privat bruk (granskas före offentlig lansering) | https://sound-effects.bbcrewind.co.uk/search?q=07018012 |
| cc-marknad.mp3 (protected/bbc/, -20 LUFS) | Marknadsstånd | BBC Sound Effects 07063074 | © BBC, RemArc, endast privat bruk (granskas före offentlig lansering) | https://sound-effects.bbcrewind.co.uk/search?q=07063074 |
| cc-fonster.mp3 (protected/bbc/, -20 LUFS) | Skjutfönster öppnas | BBC Sound Effects 07011118 | © BBC, RemArc, endast privat bruk (granskas före offentlig lansering) | https://sound-effects.bbcrewind.co.uk/search?q=07011118 |
| cc-springsteg.mp3 (protected/bbc/, -20 LUFS) | Springande steg på sten | BBC Sound Effects 07004108 | © BBC, RemArc, endast privat bruk (granskas före offentlig lansering) | https://sound-effects.bbcrewind.co.uk/search?q=07004108 |
| cc-vind-stigande.mp3 (protected/bbc/, -20 LUFS) | Nattvind med vindbyar | BBC Sound Effects 07049090 | © BBC, RemArc, endast privat bruk (granskas före offentlig lansering) | https://sound-effects.bbcrewind.co.uk/search?q=07049090 |
| cc-bubbel.mp3 (protected/bbc/, -20 LUFS) | Kastrull kokar på gas | BBC Sound Effects 07027209 | © BBC, RemArc, endast privat bruk (granskas före offentlig lansering) | https://sound-effects.bbcrewind.co.uk/search?q=07027209 |
| cc-potatis.mp3 (protected/bbc/) | Potatis plumsar ner i grytan | BBC Sound Effects 07012140 | © BBC, RemArc, endast privat bruk (granskas före offentlig lansering) | https://sound-effects.bbcrewind.co.uk/search?q=07012140 |
| cc-mosa.mp3 (protected/bbc/) | Ett mjukt kladdigt tryck (mosning) | BBC Sound Effects 07041184 | © BBC, RemArc, endast privat bruk (granskas före offentlig lansering) | https://sound-effects.bbcrewind.co.uk/search?q=07041184 |
| cc-sas.mp3 (protected/bbc/) | Visp i skål | BBC Sound Effects 07067054 | © BBC, RemArc, endast privat bruk (granskas före offentlig lansering) | https://sound-effects.bbcrewind.co.uk/search?q=07067054 |
| cc-tallrik.mp3 (protected/bbc/) | Porslin ställs på träbord | BBC Sound Effects 07067065 | © BBC, RemArc, endast privat bruk (granskas före offentlig lansering) | https://sound-effects.bbcrewind.co.uk/search?q=07067065 |
| cc-borsta.mp3 (protected/bbc/) | Ett borsttag mot sten | BBC Sound Effects 07002049 | © BBC, RemArc, endast privat bruk (granskas före offentlig lansering) | https://sound-effects.bbcrewind.co.uk/search?q=07002049 |
| cc-golvsteg.mp3 (protected/bbc/) | Ett steg på trägolv | BBC Sound Effects 07037495 | © BBC, RemArc, endast privat bruk (granskas före offentlig lansering) | https://sound-effects.bbcrewind.co.uk/search?q=07037495 |
| gh-gubbskratt.mp3 (effekt cc-skratt-scrooge) | Glad gammal man som skrattar | deleted_user_2104797 (Freesound) | CC0 | https://freesound.org/people/deleted_user_2104797/sounds/166150/ |
| cc-marley.mp3 (`cc-marley`, -16 LUFS, volym 0,2) | Spy Glass | Kevin MacLeod (incompetech.com) | CC BY 4.0 (visas i informationsrutan) | https://incompetech.com/music/royalty-free/index.html |
| cc-coverley.mp3 (`cc-coverley`, -16 LUFS, volym 0,2) | Sir Roger de Coverley, London Dance Orchestra, Columbia 1924 | London Dance Orchestra | Public domain | https://archive.org/details/78_sir-roger-de-coverley_london-dance-orchestra |
| cc-holly.mp3 (`cc-holly`, -16 LUFS, volym 0,2) | The Holly and the Ivy (mandolin och gitarr) | Uppladdare "Pub Domain", Internet Archive | CC BY 2.5 enligt uppladdaren (verifiera före offentlig lansering) | https://archive.org/details/PubDomainTheHollyandtheIvy |

- `cc-klockor-kort.mp3` (protected/bbc/): de första 3,5 s av cc-kyrkklockor.mp3. `cc-brasa-kort.mp3`: de första 2,2 s av brasa.mp3. Samma källa och licens.

| maskin-startar.mp3 | Maskinen kommer igång vid fullträff (lucka 18, Det stora skuttet) | ElevenLabs Sound Effects | Genererat för projektet |

## Lucka 19: Tomtens verkstad, version 3 (2026-12-16)
Byggs med `data/lucka19/ljud/bygg.py` (ffmpeg). Alla nivåer mätta med ffmpeg ebur128 (BS.1770); klang och val av utdrag är **inte avlyssnade** och kräver lyssning. Referensen `holiday-weasel` mäts till -17,4 LUFS i filen (volym 0,22, ca -30,5 LUFS i spelet); musikvolymerna är satta till samma nivå.

| Musikval | Fil | Källa | Mätt i filen | Volym | Licens |
|---|---|---|---|---|---|
| `verkstad-swing` (steg 1–2) | protected/musik/verkstad-swing.mp3 | Benny Goodman Orchestra, Jingle Bells (1935), Internet Archive (78-varvare) | -15,4 LUFS | 0,18 | Äldre inspelning, traditionell melodi, arrangemanget kan vara skyddat. **Endast privat bruk**, skyddad lagring, granskas före offentlig lansering |
| `verkstad-hot` (steg 3–5) | web/public/julljud/verkstad-hot.mp3 | Kevin MacLeod, Hot Swing (incompetech.com) | -16,9 LUFS | 0,21 | CC BY 4.0, "Music: Kevin MacLeod (incompetech.com), CC BY 4.0" (visas i informationsrutan) |
| `verkstad-quiz` (steg 6) | web/public/julljud/verkstad-quiz.mp3 | Kevin MacLeod, Rollin at 5 (incompetech.com) | -17,5 LUFS | 0,22 | CC BY 4.0, som ovan |
| `verkstad-piano` (steg 7–8) | protected/musik/verkstad-piano.mp3 | Erroll Garner, Silent Night / Jingle Bells (Great Christmas, Great 78 Project, Internet Archive) | -24,7 LUFS (källan -30,4, höjd 6 dB utan klippning) | 0,51 | Äldre inspelning. **Endast privat bruk**, skyddad lagring, granskas före offentlig lansering |

Exakta arkivadresser för Goodman och Garner är inte noterade (söklänkar i informationsrutan); fyll i före offentlig lansering.

Riktiga inspelningar ur BBC Sound Effects (© BBC, RemArc-licens, **Endast privat bruk**), utdrag i `protected/bbc/`, normaliserade till -21 LUFS (topp under -6 dBFS), slingor till -24,5 LUFS:

| Effekt (längd, nivå) | Källa | Utdrag |
|---|---|---|
| `liten-bjallra` (2,4 s, 0,45) | BBC 07012088 liten bjällra | första ringningen, uttoning |
| `angvissla` (0,9 s, 0,45) | BBC 07045046 ångvissla (GWR) | det korta signalet |
| `ang-puff` (2,0 s, 0,5) | BBC 07059103 ångventil | början, uttoning |
| `ang-stopp` (4,0 s, 0,55) | BBC 07072091 ångpump som stannar | de sista sekunderna före tystnaden |
| `maskin-start` (3,6 s, 0,55) | BBC 07033055 maskin start och stopp | starten |
| `transportband` (3,0 s, 0,35) | BBC 07054177 transportband | början (osäkert val, kräver lyssning) |
| `mekanism` (5,0 s, 0,4) | BBC 07002238 mekanism | fyra takter |
| `vk-papper` (3,2 s, 0,6) | BBC 07045125 papper som viks och slipas | början, antas vara veckningen (kräver lyssning; används inte än) |
| `vk-verkstad-loop` (48 s, atmosfär 0,3) | BBC 07066108 verkstad | 57–107 s, korsblandad 2 s |
| `vk-brasa-loop` (48 s, atmosfär 0,3) | BBC 07019122 brasa | 180–230 s, korsblandad 2 s |
| `vk-mekanism-loop` (25 s, atmosfär 0,28) | BBC 07002238 mekanism | 62–89 s, korsblandad 2 s (takt 1,25 s, används inte än) |
| `vk-band-loop` (1,7 s, atmosfär 0,3) | BBC 07054177 transportband (utdraget `transportband`) | 0,5–2,7 s ur effektfilen, korsblandad 0,5 s; spelas medan sorteringsfilmen visas (`[scen: amb-vk-band-loop]`) |
| `kj-sniff` (0,3 s) | BBC 07011208 Cat snoring (samma källa som `katt-andning`) | 0,50–0,80 s, ett andetag med in- och uttoning; används som sniffning i Snow-scenen (steget `snow`), kräver lyssning. **Endast privat bruk.** |

Hammaren är `knack-tradorr`, fjädern `kj-boing` (samma källa, BBC 07042176). De ElevenLabs-genererade maskinljuden (`maskin-startar`, `skapbil-start`) används inte längre i lucka 19.
Röster: Piper nst (0 credits): Tomten nst, Nisse nst +2, Knut nst +6, berättaren nst; `server/src/voice/lucka19.ts`.
