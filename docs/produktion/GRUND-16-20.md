# Gemensam grund för lucka 16–20

Allt är generellt, valfritt och bakåtkompatibelt. Saknade fält = exakt som förut. Inga luckspecifika texter i koden.

## Nya teman
| Tema | Lucka | Uttryck |
|---|---|---|
| `burrow` | 16 | ombonat, stickat, varmt: plommonrött, senapsgult, mossgrönt, trä. Ska inte likna `hogwarts` |
| `dickens` | 17 | viktorianskt tryck: sot, pergament, gaslampsguld, järneksgrönt |
| `tardis` | 18 | finns redan; lucka 18 får egen klass `adventure--hop` bara om det behövs |
| `cartoon` | 19 | 1930-talsfilm: gräddvitt, sepia, dämpat rött och turkos, filmkorn, runda hörn, tjock kontur |
| `nightmare` | 20 | nattsvart, månskensgult, spöklila och kall grön; Christmas Town-steg i varma färger |

Varje tema: post i `THEMES`, `types.ts`, `themes.tsx` (quiztema), egen fil `web/src/styles/<tema>.css` importerad i `main.tsx` på samma plats som övriga teman. Grund skapar filerna med färgvariabler (även `--guess-*`, `--find-*`, `--msg-*`), byggagenterna fyller på.

## Nya moduler
Alla: schema i `adventure.ts`, rättning på servern, `testSolution` + `useTestHandle`, adminformulär, `types.ts`, `MODULES.md`, rad i `KINDS` (`scripts/qa/files.mjs`), tangentbord, träffyta minst 44 px, `prefers-reduced-motion`, inget beroende av att ljudet hörs. Repliker via `sound.voice`/samma väg som `find` och `guess`.

1. **`explore` (utforska, 16 och 18).** Stegets bild med 2–10 platser: `places[{ id, name, mediaId?, x, y, text, sound, clue, required }]`. Klick på en plats öppnar en dialogruta (samma `Dialog`/`[undertext]`-format som konversation, med valfri `cast`) och lägger `clue` i en samlad ledtrådslista. `labels`: visa namnen på platserna (annars "?" tills de besökts, så att inget avslöjas). När alla `required` är besökta visas valfri slutfråga `final{ question, options[2–5], correct, wrong, right }`; utan fråga är steget klart. `found`, `button`.
2. **`toss` (kastspel, 16).** En figur/sak (`mediaId`) i förgrunden och en pendlande kraftmätare. Klick/mellanslag = kast i båge över bilden, med snurr. `throws` (3–8) kast som alla räknas; `zone{from,to}` = fullträff, under = för kort, över = för långt; `lines{short[], hit[], long[]}` korta repliker, `sounds{throw,hit,miss}`, längd i `unit` (t.ex. meter) och poäng. Kortkast ger bara en ny chans, det går inte att misslyckas. Klart efter `goal` lyckade kast. `items[]` (2–6 bilder/namn) växlar mellan kasten. `speed` 1–3. Vid reducerad rörelse går mätaren långsamt och kastet visas som direkt resultat.
3. **`bins` (sortera på band, 19).** Saker kommer en i taget på ett rörligt band och läggs i rätt låda: `bins[2–4]{ name, mediaId }`, `items[4–12]{ name, mediaId?, bin, reply, sound }`, `wrongLines[]`. Klick på låda (eller dra). Fel: saken studsar tillbaka, ny chans, ingen tidspress. `beltSound`. `found`, `button`. Ljudet och rörelsen ligger på ytan, inte i bilden.
4. **`melody` (känn igen melodin, 20).** Omgångar `rounds[1–6]{ notes: [midi, slag][] , tempo, options[2–4], correct, reply }`. Melodin spelas i webbläsaren genom `audioContext()` från `audioEngine.ts` i klangen `tone`: `speldosa`, `orgel`, `pizzicato`. Lysande noter/spröt visar takten. Musiken i steget sänks medan melodin spelas. Spela igen finns alltid. Fel svar: replik ur `wrongLines`, ny chans; `hint` per omgång. Facit skickas först när omgången är löst.

## Utökningar
5. **`find`:** `mode`: `''` = som i lucka 14, `drift` = ljus bild där sakerna svävar i mjuka banor runt sin plats och fångas med klick. `decoys[0–8]` (samma form som items): går att klicka på, svarar med `reply`, men räknas inte. `glowMediaId`: valfri liten bild som följer ljusskenet (t.ex. en lykta eller Zero). `intro` före start.
6. **`sequence`:** `toneStyle: 'ljud'` med `pads[3–6]{ label, mediaId?, sound }`: varje reglage spelar en effekt ur `EFFECTS` och visar bild/etikett som studsar vid anslag. Långsam, jämn takt så att effekterna inte överlappar.
7. **`puzzle`, variant `house`:** platserna är våningar i ett högt hus, första paret överst. Stegets `figureMediaId` visas bredvid (desktop) eller ovanför (mobil). Tryck på sak, sedan våning. Samma spellogik som `doors`.
8. **`stage.effects`:** nya `kind`: `ghost` (kallt, blekt ljus som svävar), `warm` (hela ytan går från kall och mörk till varm på 4 s vid `show`), `portal` (virvel av ljus över ytan vid `show`), `grain` (filmkorn och repor). Formulärfält i admin för alla effekter (i dag rå JSON).
9. **Röst-placeholder:** repliker utan inspelad fil visas som text i normal lästakt, utan fel i konsolen. Kontrollera att detta redan fungerar; ändra annars inget.

## Klart när
Typecheck grön, `testtools.test.ts` grön, en liten testfil visar att varje ny modul löses med sin testlösning, äldre luckors JSON läser in oförändrat (`adventureView` för alla steg), adminformulären öppnas utan fel.
