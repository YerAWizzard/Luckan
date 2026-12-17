# Adventskalendern – instruktioner

Allmänna utvecklingsregler (portar, godkännanden, versioner, databas, TEST/PROD): `docs/DEVELOPMENT-RULES.md`.
Arkitektur och stegtyper: `docs/ARCHITECTURE.md`. Media och upphov: `docs/IMAGE-CREDITS.md`, `docs/SOUND-CREDITS.md`.

## Design- och formateringsregler för luckor (OBLIGATORISKA)

Gäller samtliga nuvarande och framtida luckor, alla teman och alla stegtyper. En lucka är inte klar förrän reglerna är uppfyllda. Användaren ska aldrig behöva upprepa dem.

### Layout
1. **Mobil först.** Mottagaren (Frida) använder främst mobilen. Utgå från cirka 375 × 700 px och förbättra sedan för desktop.
2. **Respektera tillgänglig höjd och bredd.** Kompakt höjd med `dvh`; filmer och illustrationer krymper efter höjden; stegnavigeringen ligger under innehållet (inte sticky). Kompakt men luftig: inget får kännas ihoptryckt.
3. **Invändig marginal.** Minst **32 px** på desktop (från 768 px bredd) och minst **20 px** på mobil. Varken text eller illustrationer får ligga nära kanter, inte heller text inne i illustrationer (adresser på kuvert, skyltar, etiketter i SVG), som ska ha minst cirka 10–15 % luft på varje sida och krympa eller radbrytas i stället för att nå kanten.
4. **Begränsad textbredd.** Cirka 60 tecken för brödtext och 28 för rubriker.
5. **Tydlig visuell hierarki och jämn rytm.** Samma avståndssteg (`--step-gap`) mellan rubrik, brödtext, illustrationer och knappar.
6. **Sidräknaren** (stegnavigeringen) har ordentligt avstånd till knappar och innehåll.
7. **Läsbarhet.** Brödtext minst 1rem med radavstånd cirka 1.45 och god kontrast mot bakgrunden, även på pergament och foton.
8. **Responsiv höjdanpassning (alla luckor).** Innehållet anpassas efter både bredd och höjd, i denna ordning:
   1. minska överdrivna mellanrum, invändig marginal överst och nederst samt mediastorlek (bilder, filmer, vapen) med `dvh`;
   2. därefter textstorleken, men bara inom de läsbara gränserna i typografitabellen;
   3. scroll först som sista utväg.
   - Ingen generell `transform: scale` på text; använd verklig `font-size`. Text får inte heller ligga kvar i ett skalat eller bråkdelspositionerat lager efter en animation (det blir suddigt): fyll animationer bakåt (`backwards`) när slutläget är utgångsläget och avrunda positioner till hela pixlar.
   - Videosteg: startytan (filmen spelas i en egen popup) behöver inte vara 16:9. Med `fit` på `Video` mäter `useFitHeight` stegets övriga innehåll och reserverar plats för återkoppling och knappen vidare; startytan får det som blir över (180–380 px på desktop, 140–180 px på mobil). Texten krymper aldrig för filmens skull, och scroll är sista utväg. Nya videosteg använder `fit`.
   - **Videorutor har ingen egen etikett eller rubrik** (t.ex. "🎬 Filmklipp") ovanför filmen, varken i JSX eller via CSS (`::before`/`::after`). Stegets rubrik räcker. Lägg aldrig till en sådan etikett i någon lucka.
   - Stegnavigeringen får aldrig överlappa innehåll eller knappar.
   - Svarsalternativ bryts aldrig mitt i ord (`overflow-wrap: normal`); gör behållaren bredare i stället.
   - Reglerna finns i `web/src/styles/step-layout.css`, punkt 6.

### Tema
8. **Tematisk typografi, grafik, musik och ljudeffekter.** Använd temats egna typsnitt (Hogwarts: Cinzel Decorative för rubriker, IM FELL English för brödtext, Pinyon Script för handskrift) och undvik generiska standardtypsnitt och emojis när det finns tematiska alternativ. Använd originalet som referens för färger, typsnitt, miljöer, ljud och magiska effekter.
8b. **Autentiskt material först**, se avsnittet Upphovsrätt och mediamaterial nedan.
9. **Ljud.** Musiken anpassas efter scenen (inte samma låt genom hela luckan) och tonas in och ut. Ljudeffekter får inte överrösta varandra eller filmklipp och ska följa den globala ljudknappen.

### Animationer
10. **Påkostade och tydliga**, inte små eller generiska. Huvudobjekten ska vara stora och i fokus. Gör hellre en separat introduktionssekvens (som Uggleposten) än att krympa animationen för att få plats med annat innehåll.
11. **Tidigare godkända animationer får inte försämras** när layouten ändras. Kontrollera dem efter varje layoutändring.
12. Respektera `prefers-reduced-motion`.

### Credits och media
13. **Credits ligger i informationsrutan** (i-knappen, `credits/Credits.tsx`), aldrig under innehållet, och obligatorisk attribution behålls.
14. **Media ska kunna bytas i admin.** Upphovsrätt, dokumentation och flaggning: se avsnittet Upphovsrätt och mediamaterial.

### Upphovsrätt och mediamaterial (permanent projektregel)
Onsdagsluckan är ett privat, icke-kommersiellt projekt för personligt bruk, inte en produkt som säljs eller marknadsförs. Gäller alla luckor.

- **Begränsa inte sökningen till CC0, Creative Commons eller upphovsrättsfritt material.** Prioritera autentiskt material från filmerna och förlagorna: logotyper, emblem, filmmusik, karaktärer, filmrekvisita och miljöbilder.
- **Sök aktivt och grundligt** efter autentiskt material för alla bilder och ljud, även på officiella sajter och fansajter som anger källa. **Stanna inte bara för att materialet är upphovsrättsskyddat:** presentera konkreta alternativ (källa, kvalitet, format, licens eller villkor) och flagga eventuella begränsningar, så att användaren kan välja.
- **Inga filter som förstör originalet:** autentiska emblem och bilder visas i originalfärg (ingen grayscale, sepia eller kraftig brightness på emblem). Avvikelser kräver användarens godkännande.
- **Sök även efter officiellt material och material från legitima källor** (officiella webbplatser, presskit och pressbilder, officiella kanaler för film och musik, köpbara filer utan kopieringsskydd, användarens egna lagligt anskaffade kopior) och fritt licensierade foton av rekvisita och miljöer.
- **Ersätt aldrig autentiskt material** med generiska bilder, egenritad SVG-grafik eller generisk musik **utan användarens godkännande**. Rita eller återskapa inte heller upphovsrättsskyddade figurer, logotyper eller emblem själv som ersättning; använd originalmaterialet eller fråga.
- **Kräver materialet licens, tillstånd eller en egen kopia**, informera konkret om vad som behövs: vilket material, var det finns, vad som krävs (köp, tillstånd, egen fil) och var filen ska ligga eller laddas upp i admin.
- **Dokumentera** källa, upphovsrättsstatus och eventuella användningsbegränsningar i `docs/IMAGE-CREDITS.md` och `docs/SOUND-CREDITS.md`, och ange upphovet i informationsrutan.
- **Flagga** material som behöver granskas före en eventuell offentlig lansering.
- **Privat och icke-kommersiell användning innebär inte automatiskt tillstånd.** Följ villkoren hos källan.
- **Gränser som alltid gäller:** inga piratkopior eller olovliga källor och inget kringgående av DRM eller andra åtkomstskydd.
- **Stående godkännande för material (användarens beslut 2026-12-14, alla kommande luckor):** luckorna är ett privat, lösenordsskyddat och icke-kommersiellt projekt för en begränsad krets. Kräv inte CC0 eller kommersiell licens. Material ur lagliga källor som får användas privat eller icke-kommersiellt inom tillämpliga upphovsrättsregler (officiella pressbilder, karaktärsporträtt, filmmaterial där användningen är tillåten) hämtas utan att fråga. Ett korrekt och representativt porträtt av figuren går före en irrelevant fri bild. Dokumentera källan kort (en rad) och gör ingen upprepad licensresearch eller onödiga stopp. Ofritt material ligger i skyddad lagring (se nedan).
- Visuell kvalitet och autenticitet prioriteras framför generiska ersättningar, inom ramen för tillåten användning.
- **Skyddad lagring (permanent regel):** upphovsrättsskyddat material som inte har fri licens (köpt filmmusik, filmens vapen, filmstillbilder m.m.) används bara privat inom den närmaste kretsen (12 § URL) och får **aldrig** ligga publikt i `web/public` eller `web/dist`. Lägg det i `protected/<tema>/` (följer med imagen; musik är gitignorerad och läggs in med t.ex. `npm run music:hp`) eller i `DATA_DIR/protected/`, och referera till det som `/api/protected/<tema>/<fil>`. Adressen kräver inloggning (`requireUser`) och svarar med `Cache-Control: private`. Egna uppladdningar går via admin och `/api/media/:id/file`. Ligger skyddat material kvar på gamla publika platser flyttas det automatiskt vid serverstart (`server/src/services/protectedAssets.ts`); nya sådana platser läggs in i `LEGACY` där och i en databasmigrering som skriver om referenserna. Fritt licensierat material (CC0, CC BY, public domain) får ligga i `web/public`.
- **Exempel, lucka 5 (Jul på Hogwarts):** prioritera det riktiga Hogwartsvapnet, Stora salen från filmerna i julskrud, autentisk Harry Potter-musik, autentiska figurer och filmrekvisita.

### Bildmaterial: inga egenritade illustrationer (permanent regel)
- Skapa aldrig egna illustrationer, byggnader, karaktärer eller dekorativa objekt med CSS, SVG eller Canvas.
- Sök efter befintliga bildresurser först: i projektet (`web/public/`, `protected/`) och därefter fritt licensierade bilder, till exempel från Wikimedia Commons, eller material enligt det stående godkännandet ovan. Dokumentera källan i `docs/IMAGE-CREDITS.md`.
- Saknas lämpligt bildmaterial ska användaren tillfrågas om att tillhandahålla (eller generera) det. Rita aldrig en ersättning.
- CSS får användas för layout och animationer (till exempel snöfall och guldpartiklar ovanpå en bild), inte som ersättning för illustrationer.

### Designsystem: knappar, svarsalternativ och komponenter
**Tre knapptyper, i alla luckor:**
- **Primär navigering** (`.btn.btn--primary`): Fortsätt, Nästa, Till …
- **Sekundär navigering** (`.btn.btn--ghost`): Tillbaka, Spela igen, Visa lösningen.
- **Quizalternativ** (`.ds-choice` via `ChoiceGrid`, med temats klass, t.ex. `hw-option`): alla quizfrågor.
- **Dynamiskt svarsrutnät** (standard i `ChoiceGrid`):
  - 2 svar: två kolumner;
  - 3 svar: tre kolumner;
  - 4 svar: två gånger två;
  - på mobil en kolumn.
  - Använd det för alla quizfrågor; sätt `columns` bara i undantagsfall.

Temat styr färger och typsnitt; form, mått och placering kommer från designsystemet.

**Meddelanden (fel, varningar, ledtrådar, bekräftelser)** gäller alla komponenter och behöver inte upprepas per komponent. Använd `Message` (`quiz/QuizParts.tsx`, `.ds-message--error|warning|hint|ok`). Äldre klasser (`.form-error`, `.feedback.ok/.no`, `.hint`) får samma utformning i `design-system.css`.
- Tydlig kontrast: färgerna kommer i par, text på bakgrund, med minst 4.5:1. Aldrig ljus text på ljus bakgrund.
- Gäller alla statusmeddelanden: rätt svar, fel svar, ledtrådar, varningar och lyckade spelmoment. Tokens: `--ds-fs-status` (18–20 px på mobil, 22–24 px på desktop) och `--ds-status-gap` (20–24 px).
- Textstorlek, marginaler och struktur styrs globalt. Temat byter bara färgpar och typsnitt (`--msg-font`, `--msg-weight`), med god kontrast och utan generisk grön eller röd text. Hogwarts har varmt guld för lyckade moment, karmosin för fel och pergament för ledtrådar.
- 20–24 px avstånd till komponenterna före och efter. Meddelandet ligger alltid i flödet och får aldrig överlappa, vidröra eller gå in i andra objekt.
- Samma padding, typografi och hörn för alla varianter.
- Temat byter bara färgparen (`--msg-*`), utan att försämra läsbarheten. Ljusa ytor som brev och pergament har egna par.
- `.ds-message--inline` används bara för återkoppling inuti en quizgrupp som redan har en egen ruta.
15. **Knappar av samma typ bredvid varandra** har alltid samma bredd, höjd, padding och vertikala position. Primära och sekundära knappar får se olika ut men ska linjera och ha samma höjd i samma knapprad. Hyperlänkar och små textfunktioner är undantagna.
16. **Svarsalternativ i quiz** har identiska dimensioner även när texterna har olika antal rader.
17. **Konsekventa marginaler, padding, hörn (border-radius) och avstånd** mellan komponenter, via designsystemets tokens (`--ds-space-*`, `--ds-radius-*`, `--ds-gap`, `--ds-control-h`).
17b. **Bild och dialogkort är ett kort** (alla luckor): samma bredd, kanter, ram och hörn. Styrs bara av `--frame-w`, `--panel-border` och `--panel-radius` i `design-system.css` ("Bild och kort"). Temat sätter tokens på `.adventure--<tema>`, aldrig egen bredd, ram eller hörn på bilden eller kortet.
18. **Konsekvent typografisk hierarki** (`--ds-h3`, `--ds-text`, `--ds-label`, `--ds-dialog`). Dialog från figurer som pratar är ca 20–22 px på desktop och har samma storlek genom hela sekvensen.
19. **Ingen svårläst röd text och inga dåliga kontraster.** Röd används bara för stora rubriker; återkoppling på ljusa ytor får mörkt bläck.
20. **Centrera** innehåll som är avsett att vara centrerat (knapprader, svarsrutnät, kort, resultat).
21. **Inga layoutförskjutningar** mellan frågor, animationer och resultat: dialogrutor och frågor har fast minsta höjd och svarsrutorna lika höjd. **Ingen onödig scroll på desktop.**
22. Teman får ändra färger, typsnitt, bakgrunder och dekor, men aldrig layoutreglerna. **Befintliga godkända luckor får inte försämras.**

### Typografi (obligatorisk, gäller alla luckor och sidor)
För liten text är ett fel. Storlekarna kommer från designsystemets tokens i `web/src/styles/design-system.css` (`--ds-fs-*`) och sätts där med selektorer som väger tyngre än temanas CSS. Riktvärden på desktop (ca 1440 px); mobil skalar ned responsivt:

| Textelement | Token | Desktop |
|---|---|---|
| Huvudrubrik (stegets h3) | `--ds-fs-title` | 36–44 px |
| Underrubrik (h4, `.ds-subtitle`) | `--ds-fs-subtitle` | 26–30 px |
| Quizfråga (`.ds-question`) | `--ds-fs-question` | 22–26 px |
| Frågeindikator (`QuestionIndicator`) | `--ds-fs-indicator` | 20–22 px |
| Brödtext (stegets grundstorlek) | `--ds-fs-body` | 18–22 px |
| Svarsalternativ (`ChoiceGrid`) | `--ds-fs-choice` | 18–20 px |
| Knapptext | `--ds-fs-button` | 18–20 px |
| Dialogtext (`Dialog`) | `--ds-fs-dialog` | 22–26 px |
| Hyperlänkar (`.ds-link`) | `--ds-fs-link` | 16–18 px |

- **Teman ändrar typsnitt, färg och dekor, inte storleken.** Lokala CSS-regler får inte sätta `font-size` på dessa element; behövs en ändring görs den i tokens.
- **Dekorativa typsnitt kompenseras** för sin visuella storlek med `--ds-font-scale` på elementet (t.ex. Harry P: 1.18). Bedöm den faktiska läsbarheten (versalhöjd, x-höjd, tunna drag), inte bara CSS-värdet.
- **Kontrollera det beräknade värdet** (computed style) innan en storleksändring rapporteras som klar, och att ingen regel med högre specificitet skriver över den.
- Befintliga godkända luckor får inte försämras.

### Gemensamma komponenter (återanvänd före nya)
- **CSS:** `web/src/styles/design-system.css` (tokens och komponenterna `.ds-actions`, `.ds-choices`, `.ds-indicator`, `.ds-dialog`, `.ds-stage`), laddas efter temanas CSS och före `step-layout.css`.
- **React:** `web/src/calendar/adventure/quiz/QuizParts.tsx`: `ActionRow` (knapprad), `ChoiceGrid` (svarsalternativ, `columns` 1, 2 eller `'pair'`), `QuestionIndicator` (frågeindikator) och `Dialog` (figur som pratar).
- **Quizmotorn:** `web/src/calendar/adventure/quiz/engine.ts` och `Quiz.tsx`. Kunskapsquiz (stegtypen `quiz`: facit, poäng, livlinor, ledtrådar och kommentarer på servern, valfri `shuffle`) och personlighetsquiz (stegtypen `sorting`: kategoribaserat resultat, `shuffle` som standard, resultat med `crest`). Temat (`quiz/themes.tsx` och temats CSS) står för färger, typsnitt, figurer som kommenterar, ljud och pynt; scenen (`step.scene` eller egen bakgrund) för bakgrunden och `step.music` för musiken. **Skapa aldrig en separat quizmotor eller quiz-CSS för en lucka.**
- **Unika spelmoment** (t.ex. trolldryckslektionen, trollformler, kartan) har egen spellogik men använder `ActionRow`, `ChoiceGrid` och designsystemets tokens.
- **Karaktärsröster:** se `docs/VOICES.md` (gemensam röstintegration med Piper eller ElevenLabs, inspelade filer, inga röstanrop i spelet).
- **Ljudstandard för repliker och dialoger (iOS/Safari, gäller alla luckor):**
  - **Alla inspelade repliker spelas med `sound.voice(url)`**, som går genom den gemensamma ljudmotorn `web/src/calendar/audioEngine.ts`: en enda AudioContext för hela kalendern, upplåst vid användarens första klick (globala lyssnare), med GainNode per replik.
  - Moduler med egen röstlogik använder `playVoice(url, volym)` från samma motor.
  - **Skapa aldrig ett nytt `new Audio()` för en replik.** Repliker startas efter asynkrona anrop (`voiceUrl`, väntan på föregående replik), alltså utanför klicket, och då spärrar iOS uppspelningen.
  - **En spärrad eller saknad ljudfil får aldrig göra att dialogen rusar förbi.** Repliken tar alltid sin riktiga längd: vid spärrat ljud går dialogen vidare tyst i samma takt, och vid fel finns en kort väntan.
  - Ljudknappen (`SoundButton`) blir då en uppmaning ("Tryck för ljud"). Ett klick var som helst återupptar ljudet, även efter suspended eller interrupted AudioContext, filmer, flikbyten och stängda popups, och rösten kommer in mitt i repliken.
  - Dialoger väntar på repliken med `effectEnded(a)` (eller händelserna `ended`, `pause` och `error`), aldrig på `play()`-löftet. De räknar lästid när `sound.voice` ger `null` (ljud av eller ingen fil).
  - Musik, atmosfär och ljudeffekter spelas med HTMLAudioElement (`sound.ts`). **Sätt aldrig `el.volume` direkt och läs aldrig tillbaka den:** iOS ignorerar volume på ljudelement (värdet ligger kvar på 1). Använd `setVolume(el, v)`, `getVolume(el)` och `releaseMedia(el)` från `audioEngine.ts`. Där volume är låst (`volumeLocked`, bara iOS) styrs volymen med en GainNode i den gemensamma AudioContext, annars med `volume` som förut. Uttoningar räknar steg eller tid, aldrig "tills volymen är 0".
  - **Skapa aldrig en egen `new AudioContext()`** för toner eller syntetiska ljud. Använd `audioContext()` från `audioEngine.ts`, som låses upp av användarens klick. En egen AudioContext som skapas utanför klicket förblir tyst på iOS. (`castleAudio`, `albertAudio` och `sleighAudio` har äldre egna AudioContext med egna upplåsningslyssnare.)
- **Ljudhanteraren:** `web/src/calendar/sound.ts` (`TRACKS`: fil och volym per musikval, mjuk in- och uttoning). Upphovsrättsskyddad musik (`own: true`, t.ex. Harry Potter-filmmusiken i `protected/hp/`, adress `/api/protected/hp/…`) följer inte med projektet. Saknas filen är det tyst och det meddelas (konsol, admin, svar till användaren) – den ersätts **aldrig** tyst med annan musik.

### Modulsystem (permanent regel)
**Återanvändning före nyutveckling (användaren 2026-12-16, gäller alla luckor):**
- Befintliga spel, komponenter, animationer och moduler är alltid förstahandsvalet.
- Variation skapas genom tema, bilder, musik, dialog och innehåll.
- En ny spelmodul är ett undantag, bara när den tillför ett betydande värde till berättelsen.
- Bygg inte en ny komponent när en befintlig kan konfigureras.
- Majoriteten av aktiviteterna i varje lucka återanvänder befintliga moduler.

Luckorna är inga speciallösningar: varje lucka kombinerar återanvändbara moduler (stegtyper) med eget tema, bilder, ljud och innehåll. Registret över moduler och vyvarianter finns i `docs/MODULES.md`.
- **Inventera alltid befintliga moduler** i `docs/MODULES.md` innan ny funktionalitet byggs. Prioritera:
  1. återanvänd befintlig modul om funktionaliteten finns;
  2. skiljer sig bara presentationen: lägg till en **vyvariant** av modulen (`step.variant`, registret i `web/src/calendar/adventure/variants.ts`);
  3. saknas funktionaliteten: skapa en ny **generell** modul, inte en luckspecifik.
- En modul får ha flera visuella mallar. Alla quiz eller pussel behöver inte se likadana ut, men de delar spellogik och designsystem.
- **Separera spellogik (servern och modulens tillstånd) från tema och presentation.** Inga hårdkodade beroenden till en viss lucka. Innehåll, bilder, ljud, färger, typsnitt och vyvariant ska kunna väljas i admin.
- Tomt `variant` = temats standardvy. Ändra aldrig standardvyn så att tidigare luckor påverkas.
- **Ändringar i gemensamma moduler får inte förstöra tidigare luckor.** Kontrollera berörda luckor efter ändringen.
- **Bakåtkompatibilitet och stabila luckor (permanent regel):**
  - **Ändringar i gemensamma komponenter måste vara bakåtkompatibla med samtliga tidigare luckor**, även luckor vars sparade data är äldre än ändringen.
  - **Nya datafält måste ha säkra standardvärden för äldre luckor:** ett standardvärde i schemat (`.default(...)` i `adventure.ts`) som ger exakt samma beteende som när fältet saknas, och kod som tål att fältet saknas. Luckans data läses genom `readAdventure` (schemats standardvärden); skriv aldrig `data as unknown as AdventureData` på nya ställen.
  - **Funktionalitet som införs för en viss lucka får inte oavsiktligt ändra beteendet i andra luckor.** Gör den valfri (tomt fält eller vyvariant = oförändrat) och pröva både med och utan den.
  - **Tidigare godkända luckor är stabila och får inte försämras vid vidareutveckling.** Efter en ändring i en gemensam modul: spela igenom eller kontrollera berörda godkända luckor (minst att varje steg kan visas och nås med sparad data, t.ex. `adventureView` för varje steg i alla luckor i TEST), och registrera ändringen i samordningsregistret.
  - Bakgrund: incidenten 2026-12-07, lucka 3. Resultatsteget kraschade eftersom `bands` (infört i lucka 6) saknades i luckans äldre data, och filmknapparna gick inte vidare eftersom en regel för videofrågor (lucka 4) också stoppade vanliga Fortsätt-knappar.
- **Bevara befintligt innehåll och användarnas sparade framsteg** (`adventure_progress`, block-id, `localStorage`-nycklar). Säkerhetskopiera databasen före import eller migrering.
- **Resurser (bild, ljud, typsnitt):** Hämta och använd tillåtna resurser självständigt, utan att fråga om varje nedladdning. Prioritera autentiska resurser framför generiska AI-ersättningar. Dokumentera källa och licensstatus i respektive credits-fil (`docs/IMAGE-CREDITS.md`, `docs/SOUND-CREDITS.md`, typsnitt i `docs/IMAGE-CREDITS.md` under respektive tema). Upprepa inte licensdiskussionen i rapporterna; vid faktiska rättighetshinder, rapportera kort och fortsätt med övrigt arbete. Onsdagsluckan är ett privat, icke-kommersiellt hobbyprojekt bakom inloggning: märk resurser som bara får användas privat (t.ex. upphovsrättsskyddade ljud ur tv-serier) med "Endast privat bruk" i credits-filen, så att de kan bytas ut inför en eventuell offentlig eller kommersiell användning.
- **Berättelsen avslöjar ingenting i förväg:** Rubriker, knappar, avatarer, figurnamn och dialog får aldrig avslöja information innan den framkommer i berättelsen. Kontrollera vid varje dialogändring stegets rubrik, knapptext och figurer, och även nästa stegs rubrik. Använd `appear` för figurer som ska dyka upp senare och `alias` för figurer vars namn inte är känt ännu (se `docs/MODULES.md`).
- **Godkända voicelines skrivs aldrig över (permanent regel, användaren 2026-12-14):** en befintlig godkänd röstfil får aldrig skrivas över, klippas om eller tas bort utan att originalfilen först har bevarats. Kopiera den till `data/rost-original/<hash>-<ÅÅÅÅMMDD-TTMM>.mp3` (gitignorerad, rensas aldrig) och kontrollera kopian innan den nya tagningen läggs in. Gäller alla luckor, alla röster och alla verktyg, även uttalsrättningar. Är det oklart om filen är godkänd räknas den som godkänd.
- **Nya eller ändrade repliker får alltid nya voice lines** (luckor i version 1 enligt `docs/PRODUKTION.md`: Piper i stället för ElevenLabs)**:** Varje ny eller ändrad replik ska få en ny inspelning med karaktärens befintliga röst i samma arbetsmoment, utan att användaren behöver be om det. Uppdatera replikerna i `server/src/voice/` (t.ex. `lucka6.ts`, `characters.ts`), kör `npm run voice:character -- --character <id>` per berörd karaktär (bara saknade filer genereras) och kontrollera sedan att samtliga repliker i de ändrade scenerna, inklusive alternativa grenar, har en fil i `web/public/julljud/rost/index.json`. Karaktärer utan godkänd röst rapporteras i stället. Nya scenanvisningar som beskriver ljud får samtidigt en ljudtagg.
- **Säkerhetskopiera alltid databasen innan en databasmigrering aktiveras, även i TEST.** Dev-servern (`tsx watch`) kör nya migreringar så fort `migrations.ts` sparas, så ta kopian (t.ex. `VACUUM INTO 'data/local/backup-fore-<namn>/adventskalendern.sqlite'`) *innan* migreringen skrivs in i filen. I PROD tar `deploy-prod.sh` en kopia före start.
- **Verifiera varje databasmigrering mot en kopia av aktuell PROD-data före deployment**, inte bara mot TEST-databasen eller en tom testdatabas. Hämta en färsk kopia från PROD (endast läsning, t.ex. `VACUUM INTO` i containern och `scp` hem), kör migreringen på kopian med PROD:s Node/SQLite-version (i `onsdagsluckan`-imagen) och kontrollera resultatet: `json_type` på ändrade JSON-fält, att innehållet i övrigt är oförändrat och att framstegen finns kvar. Bakgrund: se incidenten 2026-12-05 i `CHANGELOG.md`.
- Inga duplicerade komponenter eller CSS-lösningar. Frikoppla temabundna moduler successivt, när de faktiskt återanvänds, inte genom omfattande refaktorering.
- Uppdatera `docs/MODULES.md` när en modul eller vyvariant tillkommer.
- **Svarsljud (rätt/fel) har en enda hanterare** (`answerSound` i `web/src/calendar/sound.ts`) och är konfigurerbara: globala standardljud i Admin → Ljud och per steg Standard, Eget eller Avstängt. Lägg aldrig till hårdkodade rätt/fel-ljud eller undantag per lucka eller stegtyp i komponenter eller teman; nya ljud läggs i det gemensamma ljudbiblioteket (`EFFECTS`). Framtida moduler använder samma bibliotek och hanterare. Luckornas JSON-filer i `data/` ska innehålla stegens ljudval (`okSound`, `failSound`) så att de bevaras vid import.

### Berättelseregler (permanent regel, 2026-12-07)
Gäller alla nya luckor (från lucka 12). Godkända luckor ändras inte i efterhand för att följa dem.
- **Användaren är normalt inte en karaktär i berättelsen.** Inga repliker, voicelines eller avatar/profilbild för spelaren (`{namn}` i `cast`).
- Karaktärerna pratar med varandra eller vänder sig direkt till besökaren ("du").
- Användaren deltar främst genom de interaktiva utmaningarna (pussel, quiz, spelmoment).
- **Snow är en hankatt (permanent, 2026-12-16):** han, honom, hans; på engelska he, him, his. Gäller berättartexter, dialoger, undertexter och voicelines i alla luckor.
- Undantag bara när deltagandet verkligen tillför något, t.ex. ett framtida juläventyr hos familjen Weasley på The Burrow.
- Prioritera levande handling (repliker, ljud, scenhändelser) framför långa berättartexter.
- Avslutningar ska vara minnesvärda (animation, ljud, en sista komisk eller rörande vändning), inte bara statiska textrutor.

### Gemensamma kvalitetskrav för nya luckor (2026-12-07)
Kvalitetsreferenser: lucka 11 (Shrek) och lucka 8 (Mr. Bean).
- Bakgrundsmusik genom hela luckan, balanserade nivåer (`musicVolume`, LUFS-tabellen i `docs/SOUND-CREDITS.md`), atmosfärsljud och synkroniserade ljudeffekter.
- Kompletta karaktärsanpassade voicelines för alla repliker (även resultatets reaktioner och julkortets citat).
- Tematiska ikoner, karaktärsbilder och bakgrundsbilder. Inga placeholders och ingen generisk AI-musik.
- Konsekvent CSS, typografi, marginaler och knappstorlekar enligt designsystemet; mobilanpassning enligt reglerna ovan.
- Fungerande testverktyg (`testSolution` och `useTestHandle`) för varje utmaning.
- Dokumenterade källor och rättigheter (credits-filerna och informationsrutan).
- Inga nya fysiska gåvor eller upplevelsevouchers utan att användaren uttryckligen ber om det; avsluta hellre med ett julkort (`reward` med `redeemable: false`).

### Voucherstandard (permanent regel, 2026-12-07)
Gäller alla vouchers, belöningar, presentkort och kuponger i översikten Mina vouchers (menyn i kalendern) och presentkort och kuponger i luckorna. Ett gemensamt kort: `web/src/calendar/VoucherCard.tsx`, CSS `.vcard` i `design-system.css`, data från `GET /api/calendars/:id/vouchers` (`server/src/services/vouchers.ts`). Luckornas egna temade belöningskort (`reward` i äventyren) påverkas inte.
- **Struktur, uppifrån (samma på alla kort, uppdaterad 2026-12-08):**
  1. Bild i 16:9 (`object-fit: cover`), alltid samma yta och placering. Bilden ska visa själva upplevelsen eller gåvan, i första hand en befintlig bild från luckan. Saknas bild visas en neutral yta med lucknumret.
  2. Vouchertyp och lucknummer: liten, diskret text (lucknumret läggs till automatiskt; "· 001" och "· LUCKA 3" i överraden tas bort).
  3. Titel: **själva gåvan eller upplevelsen** (t.ex. Middag på Pinchos, Frukost på sängen, Filmkväll med varm choklad), aldrig en temarubrik som "Mysteriet är löst!".
  4. Undertitel: kort tematisk text (valfri). **Aldrig avsändare ("Från: …") eller datum** ("Bokningsdatum: …", "Lördag 5 december 2026", "Giltig …"); sådana värden hoppas över automatiskt (`isSubtitleCandidate`).
  5. Beskrivning: vad som faktiskt ingår, en eller två meningar. Berättelsetexter hör hemma i luckan, inte i översikten.
  6. Bokat datum (om det finns), egen rad.
  7. Giltighetstid, alltid: "T.o.m. 13 december 2026", "12–13 december 2026" (intervall) eller **"Ingen utgångstid"** när inget datum finns. Hitta aldrig på utgångsdatum.
  8. Eventuell kod och Markera som använd.
- **Layout:** samma typografi, marginaler och struktur på alla kort; lika höga kort i samma rad på desktop (två kolumner från 768 px, en på mobil); julkalenderns tema (granmörkt grönt, krämvitt, guld). **Sortering: lucknummer** (servern och Mina vouchers).
- **Data för nya belöningar** (admin, Belöning → "Mina vouchers: …"): `voucherTitle` (gåvans namn), `voucherSubtitle` (kort tematisk undertitel), `voucherText` (vad som ingår), `voucherMediaId` (bild, tomt = `giftMediaId`), `validFrom` och `validUntil` (Giltig t.o.m.) samt `bookedDate` (bokat datum). Alla är valfria med säkra standardvärden; tomma fält härleds för äldre luckor: julklappens namn eller stegets rubrik, underrubriken eller värdet (utom avsändare och datum), julklappens text eller brödtextens första stycke om det är högst 160 tecken. Kuponger och presentkort använder rubrik, värde och beskrivning. Fälten påverkar inte luckans eget kort.
- **Markera som använt** är påslaget som standard och kan stängas av i admin. Belöningar utan inlösen, kod, giltighetstid eller bokat datum (julhälsningar, t.ex. lucka 8, och fysiska gåvor som lucka 2, 9 och 11) visas inte i Mina vouchers.
- Ändra aldrig gåvans innehåll, värde eller giltighetstid när kortet formateras om.

### Godkänt och fryst (permanent regel)
- **Godkända luckor och delar ändras inte igen** utan att användaren ber om just den ändringen. Den aktuella listan över vad som är godkänt (luckor 1–11, där 9 är Shrek, 10 Ensam hemma och 11 Hogwarts efter luckbytet 2026-12-08, designsystem, typografi, meddelanden, svarsljud, Dialog och röster, ljudmotorn för repliker m.m.) finns i `C:\Codex\Luckan\HANDOVER.md`, avsnitt 11.
- Gäller både funktion och utseende. Behöver en gemensam ändring röra en godkänd del: gör den bakåtkompatibel enligt reglerna ovan och kontrollera den godkända luckan efteråt.

### Testverktyg (godkänt 2026-12-07, committat i `daaa6b8`)
- Behörigheten "Testverktyg" sätts per användare och kalender (Admin → Julkalender → Redigera → fliken Mottagare, panelen Testverktyg; tabellen `calendar_test_users`). Den är avstängd som standard och kontrolleras alltid på servern (`testAllowed` i `server/src/routes/calendars.ts`). Knapparna Autofyll, Slutför och Nollställ ligger diskret under stegnavigeringen (`web/src/calendar/adventure/testing/TestTools.tsx`).
- **Slutför går alltid genom utmaningens ordinarie skicka-funktion**, med alla animationer, ljud, repliker, bedömning och resultat. Ingen extra automatisk vidarebläddring.
- Utmaningar i flera delar kan ge handtaget `submitAll` (Slutför alla): Trollformler (Slutför situation) och kartan (Slutför del). Tidigare delar löses tyst (`act(…, { deferSound: true })`), den sista genom det vanliga flödet.
- Quiz har Slutför fråga och Slutför quiz (popup med antal rätt; `finishQuiz` i `adventure.ts` hoppar till quizets resultatsteg).
- Ett äventyr där testverktyget har använts får `progress.test = true`. Inlösen registreras då inte som riktig vinst och skickar inga vinstnotiser.
- **Nya utmaningar** (stegtyper med svar) ska få ett fall i `testSolution` (`server/src/services/adventure.ts`) och anropa `useTestHandle({ fill, submit })` i sin komponent, där `submit` återanvänder modulens vanliga skicka-funktion.
- `server/test/testtools.test.ts` kontrollerar att varje utmaning i luckorna i `data/` löses med sin testlösning genom de vanliga åtgärderna. Kör den efter ändringar i en utmaning.
- Status finns i `HANDOVER.md`, avsnitt 6. Migrering 10 är verifierad mot en PROD-kopia (2026-12-07); releaseplanen står i avsnitt 13.

### Utvecklingsregler
- Läs och följ den här filen före varje ändring.
- Återanvänd komponenter före att skapa nya, och gemensam CSS före lokal CSS.
- Tematisera komponenterna i stället för att duplicera dem.
- Åtgärda grundorsaken i den gemensamma komponenten eller CSS:en i stället för att lägga individuella CSS-fixar ovanpå problemet.
- Visuell kvalitet är ett krav, inte en efterföljande förbättring.

### Så genomförs reglerna
- Reglerna ligger i **gemensam CSS**: `web/src/styles/design-system.css` (komponenter och tokens) och `web/src/styles/step-layout.css` (stegens marginal, textbredd och rytm), som laddas sist av luckornas stilar i `web/src/main.tsx`. Variablerna `--step-pad`, `--step-measure` och `--step-gap` styr marginal, textbredd och rytm.
- Gör **inga** individuella CSS-speciallösningar som kringgår reglerna. Behövs en ändring görs den i `design-system.css` eller `step-layout.css`, så att den gäller alla luckor.
- En komponent med egen intern layout (t.ex. ett kort med `gap`) får nollställa marginaler på sina egna element, men aldrig rutans invändiga marginal eller textbredden.
- Kontrollera varje ny eller ändrad sida mot reglerna på mobil (cirka 375 px) och desktop innan den lämnas över.

## Arbetssätt

- **Aktuellt läge:** läs `C:\Codex\Luckan\HANDOVER.md` och `C:\Codex\Luckan\SAMORDNING-LUCKOR.md` först. Där finns status per lucka, skillnaderna mellan `main`, TEST och PROD, releaseloggen och vad som återstår. HANDOVER gäller före äldre uppgifter här.

- **Miljöer (permanent definition):** **TEST = användarens lokala dator** (localhost, `npm run dev`: http://localhost:5274, API 4274). **PROD = den publicerade versionen via GitHub och Contabo** (https://luckan.onsdags.se). "Testa", "TEST" eller "merga till TEST" betyder alltid lokalt: merga lokalt till `main` och låt användaren testa på localhost. Bygg, starta eller ändra **aldrig** något på servern (inte heller containern `onsdagsluckan-test` eller mappar under `~/onsdagsluckan`), och pusha eller deploya aldrig, utan uttryckligt godkännande i chatten. Servermiljön "TEST" i `docs/DEPLOYMENT.md` används inte.
- Arbeta lokalt. Inga commits, push eller publicering utan användarens godkännande i chatten.
- **Release till PROD (permanent, 2026-12-16):** följ `docs/DEPLOYMENT.md`, avsnitt 3: höj versionen, commit, push och sedan `ssh onsdagsluffen '~/onsdagsluckan/app/deploy/release-prod.sh <version>'` (git fetch med egen deploy key, versionskontroll, `prod.env`-kopia, backup, cachat bygge, healthcheck, två images behålls). Skicka aldrig hela repot med `git archive` när git-klonen på servern är installerad, och ändra inte lagerordningen i `Dockerfile` (julljud och beroenden i egna cachade lager) utan att mäta om.
- Kör inte tester, typecheck eller webbläsarkontroller när användaren har sagt att hen testar själv.
- Rör inte andra branches eller worktrees (t.ex. Däriflane) utan att användaren ber om det.

### Produktion av lucka 16–24 (från 2026-12-13)
Lämnar användaren idéer till en eller flera luckor är det startsignalen: följ `docs/PRODUKTION.md` genom hela listan utan godkännande mellan luckorna, med status i `docs/PRODUKTION-BACKLOG.md`. Luckorna byggs i två faser: först en spelbar version 1 med tillfälliga Piper-röster, sedan version 2 med ElevenLabs när användaren godkänt berättelsen (500 credits per lucka är riktmärke, inte tak). Bygge sker direkt i TEST-katalogen i stället för i worktrees.

### Modellstyrt arbetssätt och obligatorisk QA (permanent regel, 2026-12-13)
Gäller alla nuvarande och framtida luckor. Användaren ska aldrig behöva be om visuell granskning, ljudgranskning eller modellval. Detta är användarens stående begäran om delegering till subagenter.

| Roll | Modell | Uppgift |
|---|---|---|
| Huvudagenten | Opus | leder: planering, arkitektur, delegering, svåra avvägningar, slutliga beslut |
| `implementator` | Sonnet | kodändringar, felsökning, QA-rättningar |
| `visual-qa` | Sonnet | oberoende visuell granskning i webbläsaren, ändrar aldrig kod |
| `audio-qa` | Sonnet | oberoende ljudgranskning i webbläsaren, ändrar aldrig kod |
| `rutin` | Haiku | filinventering, sökning, logganalys, enkel research, rutinkontroller |

- **Delegera aktivt till den billigaste modell som klarar uppgiften.** Opus skriver själv bara små ändringar och sådant som kräver helheten. Agenter utanför tabellen startas alltid med uttrycklig `model`; de ärver annars Opus.
- **Begränsa sammanhanget:** ge agenten filer, luckor, steg och vad som är klart, inte bakgrundshistorien. Fortsätt med samma agent (`SendMessage`) vid omgranskning.
- **En skribent per fil.** Två agenter eller sessioner ändrar aldrig samma fil samtidigt.
- Agentfilerna ligger i `C:\Codex\Luckan\.claude\agents\` och läses in när sessionen startar. Saknas de i en session: starta `general-purpose` med rätt `model` och be agenten följa agentfilen.

**QA före och efter användarens godkännande (permanent regel, användaren 2026-12-17, gäller alla luckor och går före allt annat om QA här):**
- **Före användarens manuella godkännande:** typecheck, import till lokal TEST och EN snabb visuell kontroll i **1700 × 1440** (`qa:shots --viewports granska`), högst 60–90 sekunder totalt, **bara ändrade sidor**. Kontrollera CSS, tema, typografi, kontrast, marginaler, ramar, konsekventa knappar, överlapp och avklippt innehåll. Ingen regression, ingen omfattande ljud-QA, ingen responsivitetstestning, ingen genomspelning eller väntan. Rapportera framsteg löpande ("3/7 sidor kontrollerade"). Kvitto: `npm run qa:status -- visual SNABB --doors N` (spärren i hooken släpper då). Lämna sedan över till användaren för manuell granskning i TEST.
- **Efter användarens manuella godkännande, inför publicering:** riktad mobilkontroll, ljud-QA och relevant automatisk regression, `visual-qa` och `audio-qa` parallellt, **högst 3 minuter per agent**. Kvitto PASS krävs före release.
- Korta agentprompter, inga väntaloopar, inga upprepade rundor. Saknas riktiga bilder görs ingen visuell kontroll; platshållare granskas inte.
- Arbetsflödet och de särskilda kontrollerna nedan gäller bara efter godkännandet, och då i den begränsade omfattningen ovan.

**Arbetsflöde efter användarens godkännande (inför publicering):**
1. Implementera.
2. Typecheck och import till lokal TEST.
3. `npm run qa:changes` visar ändrade luckor och steg och vilka äldre luckor som ska regressionstestas.
4. Starta `visual-qa` och `audio-qa` **parallellt**, i samma meddelande. De har egna testanvändare och webbläsare men samma TEST-server. En agent vars lista är tom startas inte.
5. Invänta båda. Samla felen (sida, viewport eller ljud, bild eller mätvärde, rekommendation) och rätta allt tillsammans, via `implementator`.
6. Låt samma agenter kontrollera bara det rättade, parallellt.
7. Upprepa tills inga blockerande eller betydande fel kvarstår, **högst tre rundor**, där rundorna efter den första bara är riktade omkontroller (omfattning och tidsriktmärken: `docs/PRODUKTION.md`, QA-omfattning). Därefter rapporteras det som återstår till användaren.

- **Obligatoriska kontroller:** design och kontrast, marginaler och symmetri, mobil 390×844, liten 320, tablet 768 och desktop 1440×900, animationer och övergångar, navigation och dialoger; ljudens laddning, nivåer, överlapp, ljudknapp och stegbyten. Fullständiga listor finns i agentfilerna.
- **Särskilda kontroller för varje ny eller ändrad lucka (infördes 2026-12-15; PASS i det vilande läget `complete` räcker inte, det visar utmaningar som "redan klarat" och färdiga dialoger):**
  1. `qa:shots --door N --viewports mobil,liten --replay`: layouten mäts medan dialogen växer (Spela om, ljudet snabbspolat).
  2. `qa:user --state fresh`, sedan `qa:shots --door N --steps 1 --play 1,3,6 --viewports mobil,liten`: animationsstart och intro.
  3. `qa:shots --door N --steps <utmaningar> --act` (kör `qa:user --state complete` före och mellan stegen, ett steg per körning): Nollställ, Autofyll, Slutför och Slutför alla, quizsvar med riktigt klick, layout i lösta lägen. Varje utmaning har testverktyg (`testFillable` i `adventure.ts`, inklusive `sorting` och `choice`).
  4. `qa:audio --door N --flow`: ljudstart (spärrad AudioContext som på iOS), "Tryck för ljud", återupptagning, stegbyte med högst tre loopar.
  5. `qa:status` skriver ut en påminnelse (OBS) när 1–4 inte körts sedan senaste ändringen (`data/local/qa/luckaN/kontroller.json`). Redovisa dem då som ej granskade.
  Bilder som inte setts av en agent räknas som ej visuellt granskade (kontaktark: lägg 4 steg bredvid varandra med PIL och låt visual-qa läsa dem).
- **Lucka 14 är inte en kvalitetsreferens** (användaren 2026-12-14): svag röd tråd, för mycket berättartext, dåliga ljudeffekter och för mycket QA. Reglerna som följer av det står i `docs/PRODUKTION.md`, "Lärdomar av lucka 14".
- **Innehåll före mätvärden (gäller alla luckor, även 16–24):** QA bedömer det besökaren upplever. Varje ljud motiveras av något som syns eller händer, annars tas det bort. Berättelsen har en röd tråd där varje scen leder till nästa, och bild, text, animation och ljud säger samma sak. Berättelsesidor granskas i start, mitt och färdigt läge. Nya interaktiva moduler stöder Autofyll, Slutför, Slutför alla (flera delar, `PARTS` i `TestTools.tsx`) och Nollställ. Känns luckan inte genomarbetad är den FAIL.
- **Huvudagentens helhetsgranskning (före överlämning, alla luckor):** läs hela luckan från början till slut och jämför med en godkänd lucka. Någon ska tala med någon, inte bara bli beskriven. Den som talar hörs alltid: blanda inte uppläst och stum text med samma berättare. Stumma rader är korta scenanvisningar. Uppenbara brister i berättelse, dialog, övergångar, bild och ljud rättas samlat utan att användaren behöver påpeka dem, och utan redesign. Det går före små CSS-detaljer och upprepade tekniska tester.
- **Kvalitetskraven från lucka 16 och 17** (`docs/PRODUKTION.md`, "Kvalitetskrav från lucka 16 och 17", användaren 2026-12-16) gäller varje lucka före överlämning: syfte och övergång med dialog kring varje aktivitet, berättarröst (`narratorVoice`) och röster inne i minispel, tematisk bakgrund i alla steg, presenten avslöjas inte i förväg. Huvudagenten rättar själv, utan att användaren behöver påpeka det.
- **Huvudagenten läser själv** berättelsen och ljudlistan i ordning och tittar på en översiktsbild av alla steg innan luckan lämnas till användaren. Gröna tester och PASS från agenterna räcker inte.
- **Aldrig PASS utan granskning:** har sidan inte öppnats och bilden setts, eller ljudet inte spelats, är resultatet BLOCKED eller EJ GRANSKAT. Agenterna kan inte lyssna: klang och känsla rapporteras som "kräver lyssning".
- **Feltyper hanteras globalt (permanent regel, 2026-12-15):** hittas ett fel av en typ som kan drabba andra luckor (avskiljare som blir ensamma, pillrar som bryts, för låg kontrast, rekvisita som tränger ut ur kortet, etiketter som krockar på smal skärm, kvarlämnade tomma ytor efter animation) rättas den i den gemensamma CSS:en eller komponenten (`design-system.css`, `step-layout.css`, `adventure.css`, `quiz.css`, modulens egen CSS), aldrig med en luckspecifik regel, och verktygen (`scripts/qa/layout.mjs`) får en kontroll som hittar typen nästa gång. Exempel 2026-12-15: överraden `TYP · LUCKA N` delas i delar utan avskiljare på smal skärm (`KickerText`, `.voucher__kicker-part`), `.voucher__footer` balanserar radbrytningen, `.ah-option.is-dim` har opacity 0,72, vågiga understrykningar används inte, biljettens rivna kontrollremsa lämnar inget tomt utrymme, `.explore-pin` krymper på bilder under 300 px.
- **Tokenhushållning:** ändrade sidor först, äldre luckor bara när något gemensamt har ändrats, inga upprepade identiska skärmbilder eller mätningar, korta rapporter.
- **Verktyg** (`scripts/qa/`, underlag i `data/local/qa/`, bara lokal TEST): `qa:changes`, `qa:user` (testanvändare), `qa:shots` (skärmbilder och mått), `qa:audio` (ljudlogg, LUFS, överlapp, ljudknapp), `qa:status` (kvitto per område och lucka; vägrar PASS utan färskt underlag). Lucka 0 = kalendersidan. Lägg aldrig in luckspecifika undantag i verktygen. Får en ny modul egna filer: lägg till raden i `KINDS` i `scripts/qa/files.mjs`, annars räknas den som gemensam och alla luckor testas.
- **Hookar** (`C:\Codex\Luckan\.claude\settings.json` → `scripts/qa/gate.mjs`): påminner vid start, nekar agenter utan modellval, loggar vilken modell varje agent faktiskt kördes med (`data/local/qa/models.jsonl`) och skickar tillbaka arbetet en gång om ändringar saknar PASS.
- **QA granskar färdig implementation (permanent produktionsregel, användaren 2026-12-15):** starta aldrig `visual-qa`, `audio-qa` eller andra QA-agenter medan en implementation, import eller omgenerering av röster pågår. Låt implementatorn bli klar, importera till TEST och kontrollera sedan **bara de rättade delarna**. Inga nya fullständiga QA-rundor, inga väntaloopar (`sleep`) och ingen vidareutveckling av QA-systemet i samband med att en lucka färdigställs. Pågående slutkontroller avbryts när en ändring startas.
- Har användaren sagt att hen testar själv gäller det. Skriv då att QA inte är gjord.
- **QA stödjer produktionen av luckor, den dominerar den inte.** Riktad omkontroll av det rättade, inga upprepade testloopar. Kvarvarande problem och blockerare dokumenteras, och arbetet fortsätter med annat.
- **Kommandon:** rimlig tidsgräns på alla skalkommandon och QA-verktyg. Sök bara i relevanta projektmappar, aldrig i hela filsystemet. Avbryts en uppgift avslutas även dess underliggande processer (kontrollera att de är borta; bara egna processer). Ett misslyckat kommando upprepas inte förrän orsaken är känd.

### Effektiv research (permanent regel, 2026-12-14)
Gäller huvudagenten och alla subagenter, i alla luckor. Skicka med reglerna i agentuppdrag som innehåller research.
- **Befintligt först:** kontrollera alltid befintliga bilder, ljud och tidigare research innan något söks.
- **Högst två sökrundor och 3 minuter** per enskild bild, ljudeffekt eller annan resurs. Är resursen tillräckligt bra avslutas sökningen.
- **Timeout på alla externa kommandon**, normalt 30–60 sekunder. Svarar en tjänst långsamt: avbryt och använd en alternativ källa.
- **Upprepa inte** misslyckade sökningar eller research som redan är gjord.
- **Saknas en mindre viktig resurs:** använd en tydligt markerad platshållare, notera den och fortsätt produktionen. (Egna ritade ersättningar är fortfarande inte tillåtna.)
- Lägg inte oproportionerligt mycket tid på dekorativa detaljer. Särskilt viktiga bilder får motivera mer research, men bara som ett medvetet och uttalat beslut.

### Efterstädning (permanent regel, obligatorisk)
Efterstädning är en del av varje avslutad utvecklingsuppgift, merge och release. Den görs utan att användaren påminner om den och redovisas i slutrapporten (vad som togs bort, vad som behölls och varför). En uppgift är inte klar förrän den är gjord.
- **Verifiera före borttagning:** sök efter filnamnet och namnet utan ändelse i koden, i `data/*.json`, i TEST- och PROD-databasens innehåll och i pågående worktrees (nya luckor). Effekter och musik refereras ofta via register (`EFFECTS`, `TRACKS`) eller mallsträngar (`/julljud/${namn}.mp3`, `gh-${namn}`), så ett namn utan träff kan ändå användas.
- **Git:** ta bort färdigmergade worktrees (`git worktree remove`) och branches (`git branch -d`, aldrig `-D` på omergat). Arkivera först ignorerade filer (`data/`, `.env`, `protected/`) i `C:\Codex\Luckan\arkiv\`, eftersom `git worktree remove` raderar dem. En `node_modules`-junction tas bort som länk (`(Get-Item …).Delete()`), aldrig rekursivt. Behåll aktiva branches och allt pågående arbete.
- **Processer och containrar:** stoppa dev-servrar för borttagna eller färdiga worktrees, men inte TEST (5274) eller pågående luckor som andra sessioner kan använda. Rör aldrig andra projekts containrar eller images (Onsdagsluffen, Onsdagsquizzen, Onsdagslistan, Kopons, Caddy).
- **Docker i PROD:** behåll aktuell image och föregående fungerande version för rollback; ta bort äldre `onsdagsluckan`-images. `release-prod.sh` gör det automatiskt. Ingen global `docker image prune` eller `builder prune` på servern.
- **Filer:** ta bort verifierat oanvända och duplicerade mediefiler, temporära skript och filer i scratchpad och `/tmp` (lokalt, på servern och i containern). Licens- och credits-filer behålls så länge resursen finns. Uppdatera credits-filerna när en resurs tas bort.
- **Säkerhetskopior:** behåll de senaste backuperna i TEST och PROD:s rotation (`backup-prod.sh`, 14 st). Äldre TEST-backuper flyttas till arkivet i stället för att raderas.
- **Dokumentation:** rensa eller uppdatera instruktioner som inte längre gäller (`CLAUDE.md`, `docs/`, HANDOVER, SAMORDNING, `.claude/launch.json`).
- **Version:** vid release stämmer `package.json`, `package-lock.json`, `APP_VERSION` och CHANGELOG överens.
- **Bevaras alltid:** lucka 25:s animation med öppna spisen och fåtöljen (`web/public/julmotiv/spis.json`, se `docs/MODULES.md`), användardata och fungerande PROD-tjänster.

### Parallell utveckling av luckor (git worktrees)
Kommande luckor utvecklas parallellt, en lucka per branch och worktree, från `main` (lucka 9 och 10 är mergade i `main` 2026-12-07 och deras worktrees borttagna). Fullständig beskrivning (start, isolering, samordning, integration): `docs/PARALLELL-UTVECKLING.md`.

| Lucka | Branch | Katalog | Webb / API | Data |
|---|---|---|---|---|
| TEST | `main` | `C:\Codex\Luckan\Adventskalendern` | 5274 / 4274 | `data/local` |
| Ny lucka N | `feat/lucka-N` | `…\Adventskalendern-luckaN` | enligt `scripts/worktree-init.mjs` | `data/luckaN` |

- **Arbeta bara i den egna luckans worktree och branch.** Starta med `npm run dev` i worktreens rot; portar, datakatalog, cookie och `FAKE_NOW` kommer från worktreens `.env` (skapad av `scripts/worktree-init.mjs`).
- **Ingen delad skrivbar data:** varje worktree har en egen SQLite-ögonblicksbild av TEST, egna uploads, egna `node_modules`. Peka aldrig `DATA_DIR` mot en annan miljö. TEST (5274, `main`) och PROD rörs inte från en luckworktree.
- **Gemensamma moduler samordnas:** kontrollera registret i `docs/PARALLELL-UTVECKLING.md` och `docs/MODULES.md` först, registrera ändringen där, bygg generella moduler i en egen branch (`feat/modul-<namn>`) som luckorna mergar in i stället för att kopiera kod. Nya poster i gemensamma listor (`main.tsx`, `variants.ts`, `themes.tsx`, `sound.ts`) läggs sist.
- **Migreringsnummer är reserverade:** `main`/moduler 10–69, lucka 7: 70–79, lucka 9: 90–99, lucka 10: 100–109, lucka 11: 110–119, lucka 12: 120–129, lucka 13: 130–139.
- **Integration i `main`** sker först när användaren ber om det: `git merge main` i luckans worktree och lös konflikter där, kontrollera migreringsnummer, säkerhetskopiera TEST-databasen, `git merge --no-ff feat/lucka-<N>` lokalt i `main`, kopiera luckans JSON (`data/` är gitignorerad) och kör `npm run door:import` i TEST. Ingen push eller deploy utan separat godkännande.

## Presentupplevelsen: godkända referenser (användaren 2026-12-16, permanent)
- Paketöppningar utgår från lucka 3, 5 och 6 (tematisk panel över bakgrunden, rubrik, stort klickbart paket, tydlig uppmaning).
- Vouchers utgår från lucka 5 och 15 (befintlig gemensam voucherkomponent, bilden överst, en ram, kompakt nederdel).
- Julkort utgår från Mr Bean (lucka 8) och Krampus (lucka 12).
- Tematiska speciallösningar, som Hogwartsbrevet i lucka 11, är tillåtna när berättelsen motiverar det.
- Återanvänd befintliga komponenter och anpassa temat. Uppfinn inte en ny presentation för varje lucka.
- Visual QA jämför resultatet visuellt med respektive referens.
