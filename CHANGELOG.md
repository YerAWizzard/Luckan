# Ändringslogg

Formatet följer [Keep a Changelog](https://keepachangelog.com/sv/1.1.0/) och [semantisk versionering](https://semver.org/lang/sv/).

## [Unreleased]

## [0.11.0] – 2026-12-18
> Lucka 19, Tomtens verkstad (öppnas 19 december). Ingen migrering; nya fält har säkra standardvärden.
### Tillagt
- Lucka 19 med ElevenLabs-röster (Tomten, Nisse, Knut, berättaren), filmscener och filmat julkort.
- Generellt filmstöd: loopande film som scenbakgrund (`stage/Backdrop.tsx`), tidsstyrd filmscen i berättelsesteg (`story.film`, `stage/FilmClip.tsx`), film i julkortet (`MediaPicture`), mp4/webm i mediabiblioteket.
- Videosteg: valfritt `afterTalk` (filmen visas efter dialogen). Bandmodulen: pendlande band med rullar, `beltMediaId`, `rollerMediaId`.
- Ljud: verkstadsmusik, BBC-effekter och atmosfärer för lucka 19.
### Ändrat
- Dialog: sista talarens ikon lyser tills repliken är uppläst. Tom dialog visar ingen omspelningsknapp.
- Reglagemodulen: fyra reglage på en rad, två och två på mobil.
- QA-processen: snabbkontroll i 1700 × 1440 före användarens godkännande.

## [0.10.2] – 2026-12-17
> Första release med det nya releaseflödet (`deploy/release-prod.sh`): git-hämtning med egen deploy key och cachade Docker-lager. Inga funktionsändringar. Ingen migrering.
### Ändrat
- Driftsättning: `Dockerfile` med beroenden och julljud i egna cachade lager, `deploy/release-prod.sh` och `deploy/setup-git-prod.sh`, rutinen i `docs/DEPLOYMENT.md`.

## [0.10.1] – 2026-12-16
> PROD-rättning på användarens begäran: lucka 18 importeras om. Ingen migrering.
### Ändrat
- Lucka 18: presentkortet och paketanimationen nämner inte längre tionde eller elfte modellen, bara Sonic Screwdriver (bilden oförändrad).
- Tardis-temat: knappen ”Öppna paketet igen” har mörk platta och vit text mot TARDIS-bakgrunden.

## [0.10.0] – 2026-12-16
> PROD-release på användarens begäran: lucka 18 (Doctor Who, The Christmas Hop) importeras i PROD. Ingen migrering. Utkasten till lucka 19 och framåt importeras inte.
### Tillagt
- Lucka 18: ElevenLabs-röster, Murray Gold-musik, rebusar och logikpussel i Gångköping, julkort med popup och premiumpaket med Sonic Screwdriver.
- Kastspel: vyvarianten `crowd` (en hel folkmassa hoppar, knapparna väntar på rösten). Effekten `maskin-startar`.
- Julkort: valfritt talarnamn per rad i `greeting.intro`.
### Ändrat
- Porträttrader med fyra figurer radbryts och centreras, ledtrådars sista rad centreras, logikpusslets svarsrutor bryter inte ord.

## [0.8.0] – 2026-12-16
> PROD-release 2026-12-16 på användarens begäran (alternativ 1): all kod från arbetsgrenen följer med, men bara lucka 16 (Christmas at the Weasleys) importeras i PROD. Utkasten till lucka 17–31, hemliga luckan och återblicken är inaktiva: deras dörrar är tomma i PROD och ingen dörr har en hemlig inställning. Röstfiler som bara hör till utkasten (420 st) är bortfiltrerade ur releasen. Migrering 160 (`users.show_translations`, standard 0) är additiv.
### Tillagt
- Lucka 16: temat `burrow`, Portkey-effekter, scenens surr (`hum`), berättarröst i reaktioner och val (`narratorVoice`), undertexter med kontoinställning (migrering 160), ElevenLabs-röster för familjen Weasley.
- Belöning: `offers` (alternativkort i popup och Mina vouchers, passerade datum markeras), `cast`/`button` (dialog på kortet), `showcase` (helskärmsvisning med repliker).
- Stegtyperna och modulerna från arbetsgrenen (bl.a. `memory`, `toss`, `sequence`, `melody`, `bins`, `recap`, hemlig lucka och videouppladdning i admin), inaktiva utan innehåll.
- `voice:character`: efterbearbetning (`post`: tonhöjd och ljudnivå, kräver ffmpeg).
### Ändrat
- Globala QA-rättningar från `main` (kontrast, ornamentpiller, stegmarkörer, testverktyg för sorting och val).
### Rättat
- Paketsteget (`gift`) går vidare även vid återbesök av ett klarat steg.

## [0.7.0] – 2026-12-14
> PROD-release 2026-12-14 på användarens begäran: lucka 15 (Jul på Liseberg) importeras i PROD. Ingen migrering. Koden för utkasten till lucka 16–25 och 31, hemliga luckan, återblicken och adminarbetet med öppningsstatus ingår inte.
### Tillagt
- Lucka 15 som äventyr: nya stegtyper `wheel` (lyckohjul) och `explore` (utforska platser), parpusslets vyvariant `ride`, belöningens vyvariant `premium` (paket och biljetter före den vanliga vouchern) och bannern med öppettider (`schedule`).
- Regel i `CLAUDE.md`: godkända voicelines skrivs aldrig över utan att originalfilen bevaras.
### Ändrat
- Bild och dialogkort delar bredd, ram och hörn i alla teman. Figurnamn i dialog bryts inte. Breda julkort centreras.

## [0.6.0] – 2026-12-14
> PROD-release 2026-12-14 på användarens begäran: lucka 14 (Jul på Åsgränd, Pelle Svanslös) importeras i PROD. Ingen migrering. Adminarbetet med öppningsstatus, QA-verktygen och modulerna för lucka 16–20 (ocommittade) ingår inte.
### Tillagt
- Lucka 14: temat `kattjul`, berättarröst utan figur, Spraks kattsamtal (`phoneStyle` `katt`), ljud och musik enligt `docs/SOUND-CREDITS.md`.
- Nya stegtyper `guess` (Vem är det?) och `find` (Hitta prydnaderna), vyvarianten `tv` för film, scenens effekter och kamera (`stage.effects`, `stage.camera`) och `backdropMediaId`.
- Val: `text`, `value` och vyvarianten `ticket` (biobiljetter).
### Ändrat
- Val: svar och värde skickas till spelaren först när alternativet är valt. `{val}` fylls även i voucherns texter.

## [0.5.0] – 2026-12-12
> PROD-release 2026-12-12 på användarens begäran: lucka 13 (En magisk Luciamorgon) importeras i PROD. Ingen migrering. Adminarbetet med öppningsstatus (Öppna och slutför, ocommittat i `main`, under granskning) ingår inte.
### Tillagt
- Lucka 13: Lucias och Nisses röster, kyrkans atmosfär, riktiga inspelningar i första scenen (skyddad lagring), Sankta Lucia på piano, Spraks luciasamtal (`phoneStyle` `lucia`) och julkortet med Adèle Söderbergs Lucia och Tomtarnas julnatt (Tipp tapp) på speldosa.
- Filmsteget: valfri uttoning av ljudet före klippets slut (`clipFade`, bara YouTube).
### Rättat
- Samtalen: `[bild: id]` visas även på en figurs replik, inte bara på berättarrader, och raden centreras igen när bilden laddats.

## [0.4.1] – 2026-12-12
### Rättat
- Musikvolymen styrs rätt på iPhone och iPad.

## [0.4.0] – 2026-12-11
> PROD-release 2026-12-11 på användarens begäran: lucka 12 (Den missförstådda Krampus) importeras i PROD. Ingen migrering. Adminarbetet med öppningsstatus (ocommittat i `main`, under granskning) ingår inte. Lucka 13 ingår fortfarande bara som kod.
### Tillagt
- Lucka 12: nya porträtt (arg Krampus i entrén, snäll efter avslöjandet), slutsamtalet i byn (NIKOLAUS! … HAN SA JA!, dans, halkning, ett mjau bakom släden) och julkortet hemifrån Krampus och Strudel von Bisse med levande effekter, inledande repliker, mjau och spinnande, klickbar katt och O Tannenbaum. Ring Sprak (kort samtal) i quizet. Nya röster och uttal (Kåleegor, baara, fäns, GRRRAAAH, Jösses), koklockor.
- Samtalstaggen `[porträtt: id]` byter en figurs porträtt från en viss replik.
- Tonsekvensen: valfria `speaker`, `toneStyle` (`klocka` = klockklang), `wrongText`, `wrongSound`, `roundSound`.
- Julhälsningen: valfria `effects` (snö, låga, brasa, ånga, belysning), `intro`, `ambience`, `sounds`, `hotspot`, `speaker` och `stage`; `reward.confetti` (standard på).
- Ny modul levande scen (`stage/LiveStage.tsx`, `story.stage`), förberedd för friställda figurbilder.
- Ljudeffekterna `kr-mjau`, `kr-mjau-kort`, `kr-spinn`.
### Ändrat
- Logikrutnätets rubriker skalas med `--ds-font-scale` (Krampus-temat 1.25; övriga luckor oförändrade).
- Spisanimationen är borttagen ur lucka 12:s final (finns kvar för lucka 25).

## [0.3.0] – 2026-12-08
> PROD-release 2026-12-08 kväll på användarens godkännande: luckorna 9 (Shrek), 10 (Ensam hemma) och 11 (Hogwarts) efter luckbytet samt den globala översynen av Mina vouchers. Ingen migrering. Luckorna 12, 13 och 15 ingår som kod men importeras inte (15 finns sedan tidigare för granskning). Se `HANDOVER.md`.
### Ändrat
- Luckbyte: Shrek 11 → 9, Ensam hemma 9 → 10, Hogwarts 10 → 11 (`data/lucka9-shrek.json`, `lucka10-ensamhemma.json`, `lucka11-hogwarts.json`). Röstfilernas kodnamn behålls.
- Mina vouchers: samma struktur på alla kort (bild 16:9 med reservyta, typ och lucka, titel, undertitel, beskrivning, bokat datum, giltighetstid eller "Ingen utgångstid", Markera som använd), sortering efter lucknummer, avsändare och datum blir aldrig undertitel (`isSubtitleCandidate`). Nya valfria belöningsfält `voucherSubtitle`, `voucherMediaId`, `validFrom` och `bookedDate` (admin). Lucka 4 får giltighet 12–13 december ur sin egen text, lucka 3 bokat datum 12 december (även i luckan), lucka 15 visas med bokat datum 16 december. Voucherbilder för luckorna 3–7 och 15 (nya biblioteksbilder `Vo3HagaJul`, `Vo4Sangkammare`, `Vo5Hogsmeade`).
- Luckans belöningskort upprepar inte "Giltig t.o.m." när avslutande rad redan anger giltigheten.
### Tillagt
- Lucka 9 (Shrek): leveransnotisen (`reward.notice`, stämpeln FÖRSENAD och Åsnans replik).
- Lucka 10 (Ensam hemma): julkort med Buzz julklapp (`reward.prop`) och specialgåvan (`reward.special`).
- Lucka 11 (Hogwarts): Hogwarts-julkortet (vyvarianten `hogwarts-card`) med kuvert som öppnas, kortet som växer ur kuvertet, presenten som materialiseras i Patronus-sken, handskriven hälsning (`gift.note`) och fyrverkeri; minnespusslet med Slutför i testverktygen, klickbara ledtrådar i vägvalet, Peeves.
### Ändrat
- Efterstädning efter release 0.2.0: versionsnumret i `package.json` är 0.2.0 (health och serverloggen visade 0.1.0). Server-TEST (`docker-compose.test.yml`, `test.env.example`) är borttagen; TEST är den lokala datorn. Oanvända filer borttagna: `web/public/hogwarts/stora-salen.jpg` (Christ Church Hall, ersatt av `stora-salen-studio.jpg`) och typsnittet `IMFellEnglishSC-Regular.ttf` med licensfil (ingen `@font-face` använde det). Ny permanent regel om efterstädning i `CLAUDE.md`.

## [0.2.0] – 2026-12-07
> Släppt i PROD 2026-12-07 natt: `ba27861` (image `onsdagsluckan:0.2.0`). Allt nedan till och med lucka 8 är i PROD. Migrering 10 kördes; luckorna 3–8 och 15 importerades (framsteg, öppningar och voucherstatus bevarade, kontrollerat mot backupen) och lucka 1 fick giltighet till 2026-12-13 och voucherfälten. Lucka 15 (Jul på Liseberg) finns i PROD för granskning med ordinarie datumspärr till 15 december och är inte slutgodkänd. Se `HANDOVER.md`, avsnitt 13.
> Status 2026-12-07 sen kväll: användaren har testat och godkänt luckorna 1–8 och 11 (ljud, animationer, utmaningar), testverktygen med Autofyll, Stäng lucka och Mina vouchers med voucherstandarden (version 1). Allt är committat per ämne i lokal `main` (`6bd200c`) och väntar på nästa samlade PROD-release (se `HANDOVER.md`, avsnitt 13). Migrering 10 är provkörd mot en kopia av PROD-databasen utan anmärkning. Lucka 15 (Liseberg) ingår bara som vilande kod och importeras inte.
### Tillagt
- Stegtypen `choice` och temat `liseberg` som vilande modul (koden för lucka 15; luckan publiceras inte).
- Lucka 25:s animation med öppna spisen och fåtöljen (`spis`) är dokumenterad som återanvändbar (`docs/MODULES.md`: stegfältet `banner` eller scenen `workshop`) och skyddad mot oavsiktlig omfördelning i `Festive.tsx`.
- Admin: Stäng lucka (för test). En öppnad lucka räknas som oöppnad igen och mottagarens framsteg i den tas bort (`DELETE /api/calendars/:id/doors/:doorId/opening`, bara admin, loggas som `door_reset`).
- Lucka 7: rubriken på julkortet är julröd med guldkontur, som lucka 8, så att den syns mot det ljusa kortet.
- Voucherstandard: ett gemensamt voucherkort (`VoucherCard`, `.vcard`) för Mina vouchers och för presentkort och kuponger i luckorna. Överrad med typ och lucka, gåvan som största rubrik, tematisk underrubrik, kort beskrivning, och giltighet, kod och Markera som använd inuti kortet; lika höga kort och bilder i 16:9. Nya fält på belöningen, `voucherTitle` och `voucherText` (admin: "Mina vouchers: …"), härleds för äldre luckor. Luckorna 1 och 3–7 har gåvans namn som rubrik i översikten (t.ex. Middag på Pinchos, Filmkväll med varm choklad); innehåll, värden och giltighetstider är oförändrade.
- Mina vouchers i kalenderns meny: alla kuponger, presentkort och upplåsta belöningar i öppnade luckor som kort (flikarna Att använda och Använda, lucka, värde, kod med Kopiera, Giltig t.o.m. och Gick ut). Oanvända sorteras efter närmast utgångsdatum. Nya kuponger, presentkort och belöningar har "Markera som använt" påslaget som standard (kan stängas av i admin). Markera som använd är samma markering som i luckan. Ny endpoint `GET /api/calendars/:id/vouchers` (`server/src/services/vouchers.ts`); inget visas från oöppnade luckor eller belöningar som inte är nådda, och ren julhälsning utan inlösen räknas inte.
- Lucka 3: bakgrundsmusik på de sex sidor som var tysta. Välkomstsidan, de tre filmsidorna och paketet har en gammal 78-varvare med Nu är det jul igen (Det gule Palæs orkester, nytt musikval `haga-jul`, skyddad lagring i `protected/musik/`, volym kalibrerad mot övriga luckor). Kvällens resultat fortsätter med quizets O Tannenbaum. Quizet, filmerna och vouchern är oförändrade.
- Testverktyg för utvalda användare (alla luckor): Autofyll, Slutför och Nollställ under stegnavigeringen. Behörigheten sätts per användare och kalender under Redigera → Mottagare (migrering 10 `calendar_test_users`, avstängd som standard, kontrolleras på servern). Slutför går genom utmaningens ordinarie flöde; testade äventyr ger ingen registrerad inlösen. Öppningsstatus visar testare och testade luckor.
- Parallell utveckling av luckor i git worktrees: egen Vite-port per worktree (`VITE_PORT`, `VITE_PREVIEW_PORT` i `.env`), `scripts/worktree-init.mjs` (egen .env, databasögonblicksbild och datakatalog) och arbetssättet i `docs/PARALLELL-UTVECKLING.md`.
- Lucka 6 (Doctor Who): hela äventyret med TARDIS-quiz, Ring en vän med samtal, quizresultat med Doktorns reaktion, tonpussel vid konsolen, tornet med frost som spricker, staden som vaknar, avslutning och voucher.
- Generella moduler: tonsekvens (`sequence`), resultatintervall och frågegenomgång i quizresultatet (`score.bands`, `review`), samtalstaggarna `[vänta: n]` och `[scen: namn]`, staden vaknar (`awaken`), frost som spricker (`frost`), portingång (`entrance: gate`), spelarens avatar (Man/Kvinna, migrering 9 `user_player_gender`).
- Doctor Who-ljud som är © BBC ligger i skyddad lagring (`protected/doctorwho/`).
- Lucka 11 (Shrek – Julkaos i träsket): temat `shrek`, vyvarianten `tree` för parpusslet (`puzzle`, julgranen; lucka 2 oförändrad), logikpussel om julklappar och julmat, bildrebus från Pepparkaksgubben, två filmklipp, träsket som tänds (`awaken`), julkort, designade svenska röster för Shrek, Åsnan och Pepparkaksgubben (68 inspelade repliker), elva nya ljudeffekter och Shrek-filmmusiken som egna filer i `protected/shrek/`.
- Lucka 9 (Ensam hemma: Operation Rädda julen): Kevins julhälsning, två filmklipp, Harry och Marv utanför huset, planritning med fyra fällor (logikpussel med exakt en lösning), inbrottsförsöket med serietidningseffekter och ljud, tre quizfrågor om filmen, resultat och Kevins julhälsning. Röster (ElevenLabs) för Kevin, Harry, Marv och spelaren, tio nya ljudeffekter och sex musikval för John Williams filmmusik (egen fil krävs, `protected/homealone/`). Innehållet i `data/lucka9-ensamhemma.json`.
- Generellt: vyvarianten `floorplan` (planritning) för logikpusslet, temat `homealone`, scenens cue-lager (`scene__cue--<namn>` för `[scen: namn]`) och per-steg-fältet `fit` för videosteg (samma ändring som lucka 11).
### Incident 2026-12-05: äventyrsluckor trasiga några minuter i PROD
- Orsak: migrering 7 (`answer_sounds`) byggde om `steps` med `json_set` och en underfråga med `json_group_array`. PROD:s SQLite tappade JSON-typen från underfrågan, så `steps` sparades som text i alla 8 äventyrsblock. Lokalt behölls typen, så felet syntes inte i TEST.
- Påverkan: lucka 2, 4 och 5 (äventyren) kunde inte visas i ett par minuter efter deployen. Inga framsteg eller öppnade luckor gick förlorade (13 äventyrsframsteg och 26 öppningar före och efter).
- Åtgärd: migrering 8 (`repair_adventure_steps_json`) gör om texten till en lista, testad på en kopia med identiskt resultat. Migrering 7 omsluts nu av `json()`. Backup togs före båda deployerna.
- Lärdom: migreringar verifieras mot en kopia av aktuell PROD-data före deployment (regel i `CLAUDE.md`).
### Incident 2026-12-07: lucka 3 gick inte att spela klart (TEST; troligen även PROD)
- Orsak 1: sedan lucka 4 stannade ett videosteg kvar efter varje åtgärd, för att videofrågor ska hinna visa rätt/fel. Det gällde också knappen vidare på filmer utan fråga, så "Till första frågerundan!" gjorde ingenting när filmen var det senast nådda steget.
- Orsak 2: lucka 6 införde resultatintervall (`score.bands`). Lucka 3:s sparade data är äldre och saknar fältet, och servern läste luckans JSON utan schemats standardvärden, så "Visa resultatet!" gav Internt fel.
- Åtgärd: videosteg stannar bara vid svar. Luckans data läses nu genom schemat (`readAdventure`), så att alla fält som saknas i äldre luckor får sina standardvärden. Kontrollerat för alla luckor i TEST: bara saknade fält läggs till, inga befintliga värden ändras, och de tillagda standardvärdena tolkas som ett saknat fält.
- Lärdom: permanenta regler om bakåtkompatibilitet och stabila luckor i `CLAUDE.md`.
### Ändrat
- Svarsljud: en gemensam ljudhanterare för alla quiz och pussel. Admin → Ljud väljer standardljud för rätt och fel svar (med provlyssning), och varje steg kan välja Standard, ett eget ljud eller Avstängt. Kistorna har inget svarsljud och Trollformler i biblioteket har egna trollstavsljud. Dubbla ljud är borta.
- Lucka 5, Sorteringshatten: dunsen och trumvirveln i början av hattens repliker är borttagna.
- Kistmodulen i admin visar rätt kod (symbol per hjul eller siffror) och vilka steg som ger den. Facit skickas aldrig till spelarna.
- TEST-adressen är nu http://localhost:5274 i dokumentationen (YouTube vägrar vissa inbäddningar från 127.0.0.1).
- Gemensam voucher-footer (`VoucherFooter`, `.ds-voucher-footer`): Markera som använt är centrerad, med lika mycket luft ovanför och nedanför och designsystemets typografi och avstånd, i alla vouchers. Kan fortfarande döljas per voucher.
- Lucka 4, skattkammaren: symbollåset har lika breda kolumner så att rumsnamnen (t.ex. Vinterträdgården) ryms på en rad, alla hjul är lika stora och på samma höjd, märkesförklaringen har större text och mer luft, instruktionstexten använder mer av bredden, och Öppna kistan och ledtrådsknappen ligger i designsystemets knapprad (`Hints` tar en valfri huvudknapp, `primary`). Greveholms sifferlås är oförändrat.
- Videorutorna visar inte längre etiketten "🎬 Filmklipp" ovanför filmen, i någon lucka.
- Rutan tar bara bort sin överkant när bildramen (t.ex. slottet med släden i lucka 4) faktiskt ligger direkt ovanför.

### Tillagt
- Modulsystem: vyvarianter per steg (`step.variant`, registret `web/src/calendar/adventure/variants.ts`) som väljs i admin för kista (trä, kunglig), video (popup, Hogwarts) och quiz (standard, tv-studio). Tomt val ger temats standardvy, så tidigare luckor är oförändrade. Modulregistret `docs/MODULES.md` och permanenta regler för modulsystemet i `CLAUDE.md`.
- Designsystemet skalar luckornas innehåll: rutan får vara upp till 1120 px bred och texten växer med skärmen (ca 20 px på desktop); knappar, svarsrutor och dialog mäts i em och följer med.
- Lucka 5: Sorteringshatten är ett foto av filmrekvisitan med diskret animation (andas, talar, funderar, darrar) och mjukt ljus i stället för strålkastare. Sorteringen sker i Christ Church Hall utan de tecknade granarna. Brevet har kapitäler som det riktiga brevet, större text och vapen, ett vapen som kan bytas i admin, och ugglan glider långsammare iväg. Uggleposten använder naturliga inspelningar: vingslag, ett lågt kattugglehoande, kuvert som landar, sigill som bryts och papper som vecklas ut.
- Designsystem för alla luckor (`design-system.css`, `quiz/QuizParts.tsx`): design tokens, knapprader med lika breda och höga knappar, svarsalternativ med identiska mått, frågeindikator, dialogruta med fast storlek och bättre kontrast på ljusa ytor. Reglerna är obligatoriska i CLAUDE.md. Logikrutnätet, återbesöksmenyn, quizet, trollformlerna, sorteringshatten och trolldrycken använder dem.
- Gemensam quizmotor (`quiz/engine.ts`): kunskapsquiz och personlighetsquiz med slumpad men stabil ordning på svarsalternativen (`shuffle`), kategoribaserade och poängbaserade resultat.
- Lucka 5 Sorteringshatten: ny detaljerad hatt med mun, bryn, ögon och veck som rör sig när den pratar och funderar, en sorteringsceremoni (funderar, tvekar och darrar, ljusstråle och utrop) och elevhemmens riktiga vapen. Dialogen är större och har samma storlek genom hela sekvensen, svaren slumpas och bakgrunden är Stora salen med julgranar, snö och svävande ljus.
- Lucka 5 Trolldryckslektionen: ny järnkittel över eld med bubblor, ånga, rök och magiska partiklar, illustrerade ingredienser som faller ner i kitteln, ett tydligare recept, knappraden enligt designsystemet och ett foto av trolldryckssalen som bakgrund.
- Ljudhanteraren har konfigurerbara spår med volym och platser för Harry Potter-filmmusiken (egna filer krävs, saknas de är det tyst och det meddelas).
- Lucka 5: Uggleposten spelas varje gång luckan öppnas. Kuvertet ser ut som originalet: krämvitt papper med adressen i grönt bläck, inskjuten rad för rad (titel per förnamn, t.ex. Miss Frida, annars bara namnet), och på baksidan en svängd flik med Hogwarts vapen tryckt i svart ovanför det röda vaxsigillet. Brevets insida följer originalbrevet: vapnet överst, Till-adress, hälsning med namnet, namnteckning av professor McGonagall och skolans sidfot. Adress och titlar redigeras i admin (`envelope` på brevsteg).
- Lucka 5 Jul på Hogwarts: ugglan levererar ett brev med vaxsigill över Hogwarts i snö, officiellt klipp "Christmas at Hogwarts" med observationsfråga, sorteringshatten (fyra frågor, elevhem med färg och vapen), trolldryckslektion (fyra av sju ingredienser i rätt ordning, kittel som skiftar färg och visar hur många som låg rätt), sex trollformler med trollstavssvep och effekter, ett pergament från tvillingarna, en magisk karta som väcks med rätt ord och visar vem som är var och fotspår som leder till Krävandets rum, ett paket och en Magisk voucher (valfri Harry Potter-print i 3D). Nytt tema `hogwarts` med riktiga foton och målningar (se `docs/IMAGE-CREDITS.md`), flytande ljus, ånga och gnistor. Nya återanvändbara stegtyper `sorting`, `potion`, `spells` och `map`, utseendet `look` (vanlig ruta, brev eller pergament), allt redigerbart i admin.
- Sprak pratar: 141 förinspelade repliker med ljus, lekfull robotröst (Piper, svensk röst sv_SE-nst-medium, CC0-data), bip-bop och tankevisslingar. Undertexten följer talet. Ingen talsyntes körs i PROD.
- Lucka 4 En kunglig julförväxling (The Christmas Chronicles + The Princess Switch): introduktion, Netflix-trailer med tomten, tre bildrebusar med ökande svårighetsgrad som ger symbolerna ängel, krona och tiara, Netflix-trailer med Stacy, Margaret och Fiona, logikrutnät (3 prinsessor × 3 julklappar × 3 rum, 7 ledtrådar, exakt en lösning), kunglig kista med symbollås, julstoft och fanfar, och en Royal Voucher (Frukost på sängen, giltig 12–13 december 2026). Nytt tema `royal` med sammet och guld, riktiga målningar och foton som bakgrund (se `docs/IMAGE-CREDITS.md`) och musiken Blomstervalsen (U.S. Army Band) och Jauchzet, frohlocket! (U.S. Air Force Academy Band), båda public domain.
- Återanvändbara pusseldelar för kommande luckor: steget **logikrutnät** (`logic`, 2–4 kategorier, ✓/✗ med automatisk uteslutning, avbockningsbara ledtrådar, markeringarna sparas i webbläsaren), **symboler** (`symbol` på rebus, logikpussel och logikrutnät, med symbolrad högst upp), **bildrebus** (`glyphs`: bilder med anvisningar som "−S") och **symbollås** på kistan (`lock`: ett hjul per etikett, facit stannar på servern). Allt kan redigeras i admin. Kistan har ett kungligt utseende utöver träkistan.
- Frågesporten är nu återanvändbar för alla luckor: gemensam komponent, teman, gemensam stil (quiz.css) och slumpade kommentarer (globala, temats och luckans egna, aldrig samma två gånger i rad). Luckans egna kommentarer kan skrivas i admin.
- Lucka 3: första sidan har en halvgenomskinlig ruta med Albert och Herbert på var sida på bred skärm. Frågesporten är julig (mörkrött, grangrönt, guld, ljusslinga, granar och snö) och cirka 28 % större på dator. Däcket mellan stegen är ett slitet skrotdäck som skumpar långsammare längs underkanten. Sprak och Albert kan spela inspelade repliker (`npm run voice:lines`), med talsyntes som reserv. Film 2 är nu YouTube-vinjetten i stället för Dailymotion-klippet. All egenkomponerad musik är borttagen; bara quizet har bakgrundsmusik (O Tannenbaum), övriga sidor är tysta. Frågesporten utspelar sig i en tomteverkstad (handkolorerat julkort från ca 1909) med dansande granar bredvid rutan, och vouchern ligger på ett foto av Haga Nygata i julbelysning. Telefonsignal, uppkoppling, upptagetton, trumvirvel och cymbal är riktiga inspelningar.
- Temat Albert & Herberts jul för lucka 3: frågesport i två rundor med fyra alternativ, livlinorna 50/50, Ring en vän (Sprak från lucka 2 svarar med robotröst och undertext) och Fråga Albert, resultat med gräns för godkänt och nytt försök, ett julpaket som öppnas och en voucher med Haga Nygata. Facit, ledtrådar, samtal och livlinor hanteras på servern och sparas i mottagarens framsteg. Egna teckningar, syntetiserad dragspels- och spänningsmusik.
- Flerstegsluckor har nya steg: quizrunda, quizresultat och julklapp att öppna. Frågor, ledtrådar, kommentarer, gräns och antal livlinor redigeras i admin.
- Film i flerstegsluckor kan komma från Dailymotion som alternativ till YouTube.
- Tomtesläde med fyra flygande renar (galopperande ben) och ett diskret glitterspår, som ny animation längst ner bredvid jultåget. Animationerna visas en åt gången med slumpade pauser och aldrig samma två gånger i rad, fångar aldrig klick, är mindre på mobil och står stilla vid reducerad rörelse.
- Pampigare tomtesläde, hela ekipaget 20 % större på dator (oförändrat på mobil), med guldornament, filigran, medaljong och dubbla medar med spiraler; uttrycksfullare tomte med fylligt skägg och stor luva; mycket stor säck som sticker upp bakom tomten, med stora, färgglada julklappar. Ibland ramlar ett eller två väl synliga paket ur, snurrar och försvinner i ett glittermoln. Släden flyger cirka 17 % fortare och glitterspåret är något fylligare.
- Ljud till tomtesläden i kalendern: korta bjällersekvenser med pauser och mjuk vind som tonar in och ut med släden, och ibland ett ”Ho ho ho!”. Riktiga CC0-inspelningar från Freesound (se `docs/SOUND-CREDITS.md`). Följer kalenderns ljudknapp.
- Inställning under kalenderns utseende: Blandat (standard), Endast jultåg, Endast tomtesläde eller Avstängt, plus val av vilka animationer som ingår i blandat läge, hur ofta de visas och förhandsvisning av var och en. Sparas i kalenderns tema (ingen migration). Nya animationstyper läggs till i `web/src/components/parade/acts.ts`.
- Jultåg på räls längst ner i kalendern, vid inloggning och i kalendervalet. Det stannar ibland för ett rådjur, en ekorre eller en tomte på spåret och väntar olika länge mellan turerna. Egenritad SVG med ånga på canvas; ligger ovanpå utan att minska kalendern eller luckan, åker även framför en öppen lucka och står stilla vid reducerad rörelse.
- Fliken Öppningsstatus: markera en eller flera rutor (eller hela rader och kolumner) och lås upp, lås, markera som öppnad eller ej öppnad för flera mottagare och luckor samtidigt. Upplåsta framtida luckor (🔓) kan öppnas direkt av just den mottagaren, inklusive bilder och innehåll, utan administratörsrättigheter.
- Upplåsning lagras per mottagare och lucka i `door_unlocks` (migration 4). Den tillfälliga flaggan `users.early_access` (migration 3) konverteras automatiskt till upplåsningar och används inte längre.

### Drift
- PROD flyttad från planerad NAS till Contabo-VM:en: https://luckan.onsdags.se bakom Cloudflare (Full strict) och den delade Caddy. Ingen publicerad port, data i bind mount, nattlig backup via cron och `deploy/deploy-prod.sh` för uppdateringar. TEST nås bara via SSH-tunnel.

### Ändrat
- Lucka 5, Uggleposten: egen filmisk introduktion före brevet. En stor snöuggla flyger in med brevet och flaxar, släpper det, brevet swooshar fram och växer, landar med mottagarens namn handskrivet i rött (Pinyon Script), vänds, det röda vaxsigillet spricker, fliken öppnas och brevet tonar över i brevsidan. Visas en gång, kan hoppas över och spelas upp igen. Brevsidan har realistiskt pergament, Hogwarts vapen och skolans namn. Ny ljudbild: musik per scen (Wizardtorium, Carol of the Bells, Enchanted Valley, Scheming Weasel) som tonas in, och effekter för uggla, vingar, swoosh, pergament, sigill, gnistor, trollstav, trumvirvel och fanfar (`hogwarts/hogwartsAudio.ts`). Utökade obligatoriska designregler i `CLAUDE.md` och `step-layout.css` (sidräknarens avstånd m.m.).
- Gemensamma formateringsregler för alla luckor (`web/src/styles/step-layout.css`, dokumenterade som obligatoriska i `CLAUDE.md`): minst 20 px invändig marginal på mobil och 32 px på desktop, begränsad radlängd och jämn rytm mellan rubrik, text, illustrationer och knappar. Lucka 5: kuvertet har mottagarens förnamn i rött bläck med luft till kanterna, och ugglan bär kuvertet i klorna, stannar och släpper det.
- Lucka 5, sida 1 och sorteringshatten: kuvertet är adresserat i grönt bläck ("Till dig, unga häxa eller trollkarl / Sovsalen · Hogwarts"), rubriker i Cinzel Decorative och brev och pratbubblor i IM FELL English (OFL, lokalt i `web/public/fonts`). Ny, skrynklig sorteringshatt med hängande spets, buskiga bryn, blinkande ögon och en reva till mun. Hatten och pratbubblan står bredvid varandra, frågan ligger på ett eget kort och det är jämnare luft mellan delarna. Sorteringen har en ny bakgrund, ett foto av Stora salen i Warner Bros. Studio Tour London (scenen `sortinghall`).
- Lucka 4 förbättrad (BACKLOG #18): kompaktare layout för alla flerstegsluckor efter både bredd och höjd (dvh), mobil först, med mindre marginaler, figurer som ligger in i rutans överkant, film och kista som krymper efter höjden, symbolraden i toppraden och stegnavigeringen fast längst ner. Bild-, musik- och filmupphov visas i en informationsruta bakom en i-knapp i popupens hörn i stället för under innehållet. ÄNGEL-rebusen har ett vägguttag med stickkontakt (EL) i stället för blixten, TIARA-rebusen en röd ara (egna illustrationer). Listorna i logikrutnätet är vinröda med guldtext, även i webbläsarens egna listor. Trailers ersatta med klippen "Kate and Teddy Catch Santa" och "The Three Vanessa Hudgens Meet For The First Time" (officiella Netflix-kanaler, inbäddning kontrollerad), som nu leder in i rebusarna respektive logikpusslet och har var sin observationsfråga.
- Lucka 4, sida 1: en stor bildram över hela bredden och halva höjden med slottet i vinterskrud och tomtens släde som svävar fram och tillbaka över himlen, och en kort, rolig introduktion. Sida 2: tomteklippet i en egen filmsektion och observationsfrågan. Symbolraden visas först från första utmaningen, och det är mer luft ner till stegräknaren. Bildramen är återanvändbar (`banner` på steget, redigerbar i admin).
- Lucka 4, logikpusslet: knappen "Jag behöver en ledtråd" ger fyra extra ledtrådar med stigande tydlighet och visar hur många som finns kvar. Visade ledtrådar sparas på servern och redigeras i admin.
- Sparade framsteg i alla flerstegsluckor: inskrivna rebussvar, logikrutnätets markeringar och listval och symbollåsets lägen sparas i webbläsaren; klarade steg, symboler och ledtrådar på servern. En klarad utmaning man går tillbaka till erbjuder Fortsätt, Visa lösningen eller Spela igen. Spela igen nollställer bara den utmaningen och servern prövar svaret utan att ändra det registrerade genomförandet. Kistans öppning och filmerna kan spelas igen. Nya delar: `progress/Saved.tsx`, `credits/Credits.tsx`, observationsfråga på filmsteg (`question`, `options`, `correct`) och egna bilder i bildrebusar (`pic` som sökväg, `alt`).
- Luckornas popup använder nästan hela skärmhöjden och är cirka 27 % bredare på dator (högst 1500 px eller 92 % av fönstret), med en cirka 20 % bredare centrerad innehållsruta: mindre luft ovanför och nedanför, mindre utfyllnad och mellanrum. Innehållet skrollar med mushjul, rullist och touch, stäng- och ljudknappen ligger alltid kvar överst, och jultåget och tomtesläden ligger bakom popupen.
- Luckor vars datum passerat kan öppnas i valfri ordning. Framtida luckor är fortfarande låsta.
- Nytt utseende "Tecknad" med ett eget SVG-motiv (bred och stående version), valbart per kalender.
- Ny lucköppning för alla kalendrar: luckan lyfts fram i helskärm, rivs upp och böjs som kartong, med ljus, gnistor och mjuk övergång till innehållet som visas nästan i helskärm. Klick eller Escape hoppar över.
- Äventyrets steg kan ha en egen figurbild, och cirkusmusik på låg volym kan väljas.
- Administratören kan öppna alla luckor i ägarens publicerade kalendrar, oavsett datum och tilldelning. För mottagare är luckor med framtida datum alltid låsta, även om de öppnats tidigare.
- Administratören kan ändra öppnad status per mottagare och lucka. Framtida luckor kan inte markeras som öppnade.
- `npm run start:lan` delar den byggda appen på det lokala nätverket.
- Julmusik och ljudeffekter (färdiga fria inspelningar) i kalendern, luckorna och äventyret, med ljudknapp. Källor i docs/SOUND-CREDITS.md.
- Luckans popup och äventyrets scener har färdiga Lottie-animationer och snöfall framför kalenderns egen bild, i stället för enfärgade ytor och ritade scener. Källor i docs/IMAGE-CREDITS.md.
- AI-genererade bilder är tillåtna om källan anges.
- Luckans nummer syns även när luckan är öppnad.
- Flerstegsluckor ("juläventyr"): introduktion, rebus, mellansekvens och belöning byggs i administrationen, med scener, musik, ledtrådar och konfetti.
### Rättat
- Lucköppningen laggade: tåget står still medan luckan öppnas och ritas i egna lager, och luckans animation hämtas i förväg, byggs efter övergången och spelas i sin egen bildtakt.
- En kalender som står öppen över midnatt uppdateras till den nya dagen.
- Trasiga svenska tecken i mottagarnas felmeddelanden.

## [0.1.0] – 2026-11-04
### Tillagt
- Första fungerande versionen av Adventskalendern.
- Inloggning med personlig kod eller användarnamn/lösenord, administratörsval Administration/Kalender.
- Användare, grupper, tilldelning av kalendrar till personer och grupper.
- Kalendrar med 25 standardluckor, bonusluckor, status, duplicering, tidszon.
- Öppningsregler per användare (datum + sekvens) på servern; förhandsgranskning utan registrering.
- Fri placering av luckor med separata layouter för desktop och mobil, tre separata bildlager och öppningsanimation.
- Innehållsblock: hälsning, YouTube, rebus, presentkort, bildgalleri, ljud, quiz, kupong, extern länk.
- Bildbibliotek med uppladdning, kategorier, licensinformation och skydd mot radering av använda bilder.
- PWA (manifest, ikoner, service worker som aldrig cachar API/innehåll).
- Docker Compose för TEST/PROD, Caddy-exempel, backup-skript, dokumentation och API-tester.
