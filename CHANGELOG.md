# Ändringslogg

Formatet följer [Keep a Changelog](https://keepachangelog.com/sv/1.1.0/) och [semantisk versionering](https://semver.org/lang/sv/).

## [Unreleased]
- Sprak pratar: 141 förinspelade repliker med ljus, lekfull robotröst (Piper, svensk röst sv_SE-nst-medium, CC0-data), bip-bop och tankevisslingar. Undertexten följer talet. Ingen talsyntes körs i PROD.
### Tillagt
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
