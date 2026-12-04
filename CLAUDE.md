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
   - Filmer får höjden från den lediga höjden med bevarade proportioner, så att fråga, svarsalternativ och knapp syns utan scroll.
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
- **Gränser som alltid gäller:** inga piratkopior eller olovliga källor, inget kringgående av DRM eller andra åtkomstskydd, och användarens godkännande före nedladdning av filer.
- Visuell kvalitet och autenticitet prioriteras framför generiska ersättningar, inom ramen för tillåten användning.
- **Skyddad lagring (permanent regel):** upphovsrättsskyddat material som inte har fri licens (köpt filmmusik, filmens vapen, filmstillbilder m.m.) används bara privat inom den närmaste kretsen (12 § URL) och får **aldrig** ligga publikt i `web/public` eller `web/dist`. Lägg det i `protected/<tema>/` (följer med imagen; musik är gitignorerad och läggs in med t.ex. `npm run music:hp`) eller i `DATA_DIR/protected/`, och referera till det som `/api/protected/<tema>/<fil>`. Adressen kräver inloggning (`requireUser`) och svarar med `Cache-Control: private`. Egna uppladdningar går via admin och `/api/media/:id/file`. Ligger skyddat material kvar på gamla publika platser flyttas det automatiskt vid serverstart (`server/src/services/protectedAssets.ts`); nya sådana platser läggs in i `LEGACY` där och i en databasmigrering som skriver om referenserna. Fritt licensierat material (CC0, CC BY, public domain) får ligga i `web/public`.
- **Exempel, lucka 5 (Jul på Hogwarts):** prioritera det riktiga Hogwartsvapnet, Stora salen från filmerna i julskrud, autentisk Harry Potter-musik, autentiska figurer och filmrekvisita.

### Designsystem: knappar, svarsalternativ och komponenter
15. **Knappar av samma typ bredvid varandra** har alltid samma bredd, höjd, padding och vertikala position. Primära och sekundära knappar får se olika ut men ska linjera och ha samma höjd i samma knapprad. Hyperlänkar och små textfunktioner är undantagna.
16. **Svarsalternativ i quiz** har identiska dimensioner även när texterna har olika antal rader.
17. **Konsekventa marginaler, padding, hörn (border-radius) och avstånd** mellan komponenter, via designsystemets tokens (`--ds-space-*`, `--ds-radius-*`, `--ds-gap`, `--ds-control-h`).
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
- **Ljudhanteraren:** `web/src/calendar/sound.ts` (`TRACKS`: fil och volym per musikval, mjuk in- och uttoning). Upphovsrättsskyddad musik (`own: true`, t.ex. Harry Potter-filmmusiken i `protected/hp/`, adress `/api/protected/hp/…`) följer inte med projektet. Saknas filen är det tyst och det meddelas (konsol, admin, svar till användaren) – den ersätts **aldrig** tyst med annan musik.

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

- **Miljöer (permanent definition):** **TEST = användarens lokala dator** (localhost, `npm run dev`: http://localhost:5274, API 4274). **PROD = den publicerade versionen via GitHub och Contabo** (https://luckan.onsdags.se). "Testa", "TEST" eller "merga till TEST" betyder alltid lokalt: merga lokalt till `main` och låt användaren testa på localhost. Bygg, starta eller ändra **aldrig** något på servern (inte heller containern `onsdagsluckan-test` eller mappar under `~/onsdagsluckan`), och pusha eller deploya aldrig, utan uttryckligt godkännande i chatten. Servermiljön "TEST" i `docs/DEPLOYMENT.md` används inte.
- Arbeta lokalt. Inga commits, push eller publicering utan användarens godkännande i chatten.
- Kör inte tester, typecheck eller webbläsarkontroller när användaren har sagt att hen testar själv.
- Rör inte andra branches eller worktrees (t.ex. Däriflane) utan att användaren ber om det.
