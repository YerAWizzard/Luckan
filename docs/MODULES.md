# Modulregister

Onsdagsluckan är modulbaserad: varje lucka (ett `adventure`-block) kombinerar återanvändbara **stegtyper** (moduler) med ett **tema** och eget innehåll (text, bilder, ljud, facit). En modul får ha flera **vyvarianter** (visuella mallar) ovanpå samma spellogik och designsystem.

Läs det här registret innan ny funktionalitet byggs, och uppdatera det när en modul eller vyvariant tillkommer.

## Begrepp

| Begrepp | Var | Väljs i admin |
|---|---|---|
| Modul (stegtyp, `step.kind`) | Spellogik på servern i `server/src/services/adventure.ts`, vy i `web/src/calendar/adventure/` | Lägg till steg |
| Tema (`data.theme`) | Färger, typsnitt, scener, figurer, ljud: `web/src/styles/<tema>.css`, `quiz/themes.tsx`, `sound.ts` | Äventyrets tema |
| Vyvariant (`step.variant`) | Registret `web/src/calendar/adventure/variants.ts` | Steg → Vyvariant (tomt = temats standardvy) |
| Ruta (`step.look`) | `box`, `letter` (uggleposten), `parchment` | Steg → Rutans utseende |
| Scen, musik, banner, egen bakgrund och figur | `step.scene`, `step.music`, `step.banner`, `step.mediaId`, `step.figureMediaId` | Steg |

Tomt `variant` ger alltid samma vy som före vyvarianterna, så befintliga luckor påverkas inte.

## Moduler (stegtyper)

| Modul | Komponent | Används i | Vyvarianter | Kommentar |
|---|---|---|---|---|
| Berättelse `story` | `Adventure.tsx` (`Story`), `Dialog`/`Duo` | alla | via `look` (brev, pergament) | Figurer som pratar: `Dialog` i `quiz/QuizParts.tsx`, röster `docs/VOICES.md` |
| Kunskapsquiz `quiz` | `quiz/Quiz.tsx`, `engine.ts` | 3, 4, 5 | `standard`, `albert` | Livlinor, ledtrådar och kommentarer på servern. Tema via `quiz/themes.tsx` och temats CSS |
| Resultat `score` | `albert/Show.tsx` (`Score`) | 3 | – | Gräns för godkänt och nytt försök |
| Personlighetsquiz `sorting` | `hogwarts/SortingHat.tsx` | 5 | – (Hogwarts-vy) | Kategoribaserat resultat med `crest`. Ny vy: lägg till variant |
| Bildrebus/textgåta `rebus` | `Adventure.tsx` (`RebusStep`), `RebusGlyphs.tsx` | 2, 4, 5 | – | Glyfer, ledtrådar, siffra eller symbol till kistan |
| Parpussel/dörrval `puzzle` | `greveholm/Puzzle.tsx` | 2 | – (Greveholm-vy) | Para ihop föremål med platser |
| Logikpussel `logic` | `logic/LogicGrid.tsx` | 4 | – | Rutnät med ledtrådar |
| Kodlås och kista `chest` | `greveholm/Chest.tsx`, `symbols/Symbols.tsx` | 2, 4, 5 | `wood`, `royal` | Sifferkod eller symbollås från tidigare steg |
| Video `video` | `greveholm/Video.tsx` | 2, 5 | `popup`, `hogwarts` | YouTube/Dailymotion i popup, valfri observationsfråga, `fit` för höjdanpassning |
| Trolldryck/ingredienser `potion` | `hogwarts/Potion.tsx`, `Ingredients.tsx` | 5 | – (Hogwarts-vy) | Kombinationspussel |
| Situationsval `spells` | `hogwarts/Spells.tsx` | 5 | – (Hogwarts-vy) | Rätt val per situation, effekt |
| Klickbar karta `map` | `hogwarts/MagicMap.tsx` | 5 | – (Hogwarts-vy) | Hitta delar i en bild |
| Julpaket `gift` | `albert/Show.tsx` (`Gift`) | 3 | – | Paket som öppnas |
| Belöning/voucher `reward` | `Adventure.tsx`, `hogwarts/HogsmeadeVoucher.tsx` | alla | – | Kod, värde, presentbild, Markera som använt |

## Gemensamma byggstenar

- Designsystem: `web/src/styles/design-system.css`, `step-layout.css`. React: `ActionRow`, `ChoiceGrid`, `QuestionIndicator`, `Dialog`, `Message` i `quiz/QuizParts.tsx`.
- Ljud: `sound.ts` (musik per scen), temaljud i `greveholm/castleAudio.ts`, `albert/albertAudio.ts` och `hogwarts/hogwartsAudio.ts`.
- Framsteg: `progress/Saved.tsx` och tabellen `adventure_progress` (servern äger facit och framsteg).
- Credits: `credits/Credits.tsx`.
- Voucher-footer: `VoucherFooter` i `quiz/QuizParts.tsx` med CSS `.ds-voucher-footer` i `design-system.css`. Rutan "Markera som använt" är centrerad vågrätt och lodrätt, har lika mycket luft ovanför och nedanför (12–16 px, `--ds-space-3`–`--ds-space-4`), höjd efter innehållet och samma typografi (`--ds-fs-link`) och mått (`--ds-space-*`) på mobil och desktop. Används av alla vouchers: äventyrens belöning (`reward`) samt kupong och presentkort (`BlockView.tsx`). Döljs per voucher med `redeemable: false` (admin: "Visa rutan Markera som använt"). Temat byter bara bakgrunden via `--ds-voucher-footer-bg`. Lägg aldrig till en egen footer eller luckspecifik CSS för den.
- Ljudeffekter: det gemensamma biblioteket är `EFFECTS` i `web/src/calendar/sound.ts` (namn och etikett för admin, volym per effekt i `EFFECT_VOLUME`, följer ljudknappen och ljudinställningarna) med filerna i `web/public/julljud/`. Effekter: `ratt`, `fel`, `magi`, `riv`, `trollstav-ratt` (magiskt, filmiskt rätt svar, ca 1,3 s) och `trollstav-fel` (misslyckad trollformel med sprakande och puff, ca 0,8 s). Nya effekter skapas med `npm run sfx -- --name <namn> --seconds <s> --text "<beskrivning>"` (ElevenLabs Sound Effects), läggs i `EFFECTS` och dokumenteras här och i `docs/SOUND-CREDITS.md`. Temaljud som bara används av ett tema ligger i temats ljudfil (t.ex. `hogwartsAudio.ts`).
- Svarsljud (rätt och fel svar i alla quiz och pussel): en enda hanterare, `answerSound(step, correct)` i `sound.ts`. Den anropas av äventyrets `act` för alla stegtyper. Ett steg som avslöjar svaret senare (quizet) skickar `deferSound` och anropar `answerSound` själv vid avslöjandet. Globala standardljud väljs i Admin → Ljud (tabellen `app_settings`, `GET/PUT /api/settings/answer-sounds`). Per steg (`okSound`, `failSound`, admin: Ljud vid rätt/fel svar): tomt = Standard (följer det globala ljudet automatiskt), `off` = Avstängt, annars ett eget ljud ur `EFFECTS`, med provlyssning. Teman och komponenter spelar aldrig egna rätt/fel-signaler; de får bara lägga till pynt (t.ex. glitter) och mekaniska ljud som hör till spelmomentet (kistans lås, hjulens klick). Migrering 7 bevarade tidigare beteende: kistorna har Avstängt och Trollformler i biblioteket har Eget med trollstavsljuden. Samma val står i `data/lucka*.json`, och `door:import` behåller `okSound` och `failSound` (stegschemat i `server/src/services/adventure.ts`). Det finns ingen exportfunktion; JSON-filerna är källan vid import. Nya moduler använder samma bibliotek och hanterare, aldrig egna rätt/fel-ljud.
- Ledtrådar: `Hints.tsx`. Med `primary` hamnar stegets huvudknapp i samma knapprad (`ActionRow`) som ledtrådsknappen, som i kistan.

## Lägga till en vyvariant

1. Lägg varianten i `VARIANTS` i `variants.ts` (id och etikett för admin). Ändra inte `DEFAULTS`, som är temats standard.
2. Låt den befintliga komponenten ta emot varianten (prop eller CSS-modifierare) i stället för att kopiera komponenten.
3. Lägg varianten i tabellen ovan. Kontrollera att tidigare luckor ser oförändrade ut.

## Kandidater för frikoppling (görs först när de återanvänds)

`Puzzle`, `Chest`, `Video` (ligger under `greveholm/`) samt `SortingHat`, `Potion`, `Spells` och `MagicMap` (under `hogwarts/`) har generell logik men temabunden vy. Flytta ut logiken och gör vyn till en variant först när en ny lucka behöver modulen.
