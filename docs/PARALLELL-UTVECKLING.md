# Parallell utveckling av luckor (git worktrees)

Kommande luckor utvecklas parallellt, en lucka per branch och worktree. Alla utgår från samma stabila bas,
och varje worktree har egen port, egen databas, egen datakatalog och egna `node_modules`. Ingen skrivbar data delas.

## Översikt

| Miljö | Branch | Katalog | Vite (webb) | API | Datakatalog | Cookie |
|---|---|---|---|---|---|---|
| **TEST** (orörd) | `main` | `C:\Codex\Luckan\Adventskalendern` | 5274 | 4274 | `data/local` | `adventskalendern_local_sid` |
| Lucka 7 | `main` (ocommittad, byggs i TEST) | `C:\Codex\Luckan\Adventskalendern` | 5274 | 4274 | `data/local` | `adventskalendern_local_sid` |
| Lucka 11 | `feat/lucka-11` | `C:\Codex\Luckan\Adventskalendern-lucka11` | 5281 | 4281 | `data/lucka11` | `adventskalendern_lucka11_sid` |

- **Lucka 9 och 10** är mergade i `main` (2026-12-07 natt); deras worktrees och branches är borttagna och ignorerade data arkiverade i `C:\Codex\Luckan\arkiv\worktrees-2026-12-07\`. Nya luckor skapas från `main`.
- **Bas (historik, branchen borttagen):** `feat/luckor-bas` = `main` (c3517de, lucka 6) + stöd för egna portar per worktree (`web/vite.config.ts` läser
  `VITE_PORT`, `VITE_PREVIEW_PORT` och `PORT` från `.env`), `scripts/worktree-init.mjs` och den här dokumentationen.
  Standardvärdena är oförändrade (5274/4274), så TEST påverkas inte.
- Upptagna portar i övrigt: 5284 (Tomteslädens gamla worktree), 5294/4294 (Däriflane), 4275 (TEST på Contabo).
  `vite preview` använder 6279, 6280 och 6281.
- **PROD** (Contabo) berörs aldrig av worktrees.
- `FAKE_NOW` är satt till luckans dag kl. 09.00 i respektive `.env`.
- Cookien har eget namn per miljö, eftersom webbläsaren delar cookies mellan portar på `localhost`.

## Isolering

- **Databas:** varje worktree har en egen SQLite-fil i `data/luckaN/`, skapad som en ögonblicksbild (`VACUUM INTO`,
  skrivskyddad läsning) av TEST-databasen i `main`. Därefter lever den sitt eget liv; inget synkas tillbaka.
- **Datakatalog:** `data/luckaN/` med egna `uploads/`, `secrets.json` (samma `CODE_PEPPER` som kopian av databasen
  behöver) och `LOCAL-CREDENTIALS.txt` (samma inloggningar som i TEST vid kopieringstillfället).
- **Luckornas JSON** (`data/lucka*.json`, gitignorerade) kopieras in som referens; nya luckfiler skapas i worktreens `data/`.
- **Skyddat material** (gitignorerad filmmusik m.m. i `protected/`) kopieras in i worktreen; filer som läggs till där
  stannar i den worktreen.
- **Beroenden:** egna `node_modules` per worktree (`npm ci`).
- Kör aldrig ett skript i en worktree med `DATA_DIR` som pekar på en annan miljös katalog.

## Starta en miljö

```powershell
cd C:\Codex\Luckan\Adventskalendern-lucka9
npm run dev
```

Öppna http://localhost:5279 (lucka 9), 5280 (lucka 10) eller 5281 (lucka 11). Varje miljö har även en post i
`C:\Codex\Luckan\.claude\launch.json` (`lucka9`, `lucka10`, `lucka11`) för förhandsvisningen i Claude.

Skript som läser `.env` (`npm run door:import`, `voice:character`, `backup` m.fl.) arbetar automatiskt mot
worktreens egen datakatalog när de körs i worktreens rot.

### Skapa en ny miljö (t.ex. lucka 12)

```powershell
cd C:\Codex\Luckan\Adventskalendern
git worktree add -b feat/lucka-12 ..\Adventskalendern-lucka12 main
cd ..\Adventskalendern-lucka12
npm ci
node scripts/worktree-init.mjs --lucka 12 --vite 5312 --api 4312
```

### Återställ en miljös data

Stoppa miljöns dev-server, ta bort `data/luckaN/` och `.env` i worktreen och kör `worktree-init.mjs` igen.

## Samordning av gemensamma moduler

Luckspecifikt innehåll (luckans JSON i `data/`, tema-CSS, bilder, ljud, röstfiler, `server/src/voice/luckaN.ts`)
görs i luckans branch. **Ändringar i gemensamma moduler samordnas** för att undvika mergekonflikter och dubbel
funktionalitet:

1. **Kontrollera registret nedan och `docs/MODULES.md`** innan en ny modul, vyvariant eller ändring i en gemensam fil
   påbörjas. Finns det redan en planerad eller pågående ändring som täcker behovet: återanvänd den, bygg inte en egen.
2. **Registrera** ändringen i tabellen nedan (i den branch där den görs) med ägande lucka och status.
3. **Generella moduler byggs i en egen branch** från `feat/luckor-bas` eller `main`, t.ex. `feat/modul-<namn>`, med egen
   worktree om det behövs. Luckbranches som behöver modulen hämtar in den med `git merge feat/modul-<namn>`
   (aldrig kopiera koden). Modulbranchen integreras i `main` före luckorna som använder den.
4. **Kända konfliktfiler** – håll ändringarna små, additiva och samlade:
   - `web/src/main.tsx` (CSS-importer): en rad per nytt tema, inga omflyttningar.
   - `web/src/styles/design-system.css`, `step-layout.css`: bara via samordnad modulbranch.
   - `web/src/calendar/adventure/variants.ts`, `quiz/themes.tsx`, `web/src/calendar/sound.ts` (`TRACKS`, `EFFECTS`):
     lägg nya poster sist i respektive lista.
   - `docs/MODULES.md`, `docs/IMAGE-CREDITS.md`, `docs/SOUND-CREDITS.md`, `CHANGELOG.md`: egna avsnitt per lucka.
   - `web/public/julljud/rost/index.json` genereras: lös konflikter genom att köra `npm run voice:character` igen.
   - `package.json` och `package-lock.json`: nya beroenden bara efter samordning.
5. **Databasmigreringar** (`server/src/db/migrations.ts`): varje migrering körs en gång per versionsnummer, så två
   branches får aldrig använda samma nummer. Reserverade nummerserier:

   | Ägare | Versioner |
   |---|---|
   | `main` och gemensamma modulbranches | 10–69 |
   | Lucka 7 | 70–79 |
   | Lucka 9 | 90–99 |
   | Lucka 10 | 100–109 |
   | Lucka 11 | 110–119 |
   | Lucka 12 | 120–129 |
   | Lucka 13 | 130–139 |
   | Lucka 16 | 160–169 |

   Luckans innehåll ska i första hand gå via luckans JSON och `npm run door:import`, inte via migreringar.
   Säkerhetskopiera worktreens databas före varje migrering (regeln i `CLAUDE.md` gäller även här).

### Register över gemensamma ändringar

| Ändring | Fil/modul | Ägare (branch) | Status |
|---|---|---|---|
| Egen port per worktree | `web/vite.config.ts` | `feat/luckor-bas` | klar i basen |
| Vyvariant `tree` för `puzzle` (bakåtkompatibel, standard `doors`), temat `shrek` | `greveholm/Puzzle.tsx`, `variants.ts`, `Adventure.tsx`, `styles/shrek.css`, `main.tsx` | `feat/lucka-11` | klar i lucka 11 |
| Temat `krampus`, quiztemat med röstad ledtråd (`KrampusHint`), fyra musikspår, åtta effekter och atmosfären `alpby-natt` (bara nya poster sist i listorna) | `krampus.css`, `main.tsx`, `Adventure.tsx`, `quiz/themes.tsx`, `sound.ts`, `types.ts`, `adventure.ts` (`THEMES`, `MUSIC`), `AdventureForm.tsx`, `Credits.tsx` | `feat/lucka-12` | klar i lucka 12 |
| Valfria ljudklipp per quizfråga (`audio`, `audioStart`, `audioEnd`; tomt = oförändrat), `sound.clip`, `AudioClip.tsx`, `.ds-clip`; temat `lucia`, `portraitHint` (Krampus ledtråd oförändrad), två musikspår, fem effekter och atmosfären `lucia-morgon` | `services/quiz.ts`, `types.ts`, `Quiz.tsx`, `quiz/AudioClip.tsx`, `quiz/themes.tsx`, `sound.ts`, `design-system.css`, `lucia.css`, `main.tsx`, `Adventure.tsx`, `adventure.ts` (`THEMES`, `MUSIC`), `AdventureForm.tsx`, `Credits.tsx` | `feat/lucka-13` | klar i lucka 13 |
| Stegtyp `choice`, temat `liseberg` (lucka 7) | `choice/Choice.tsx`, `adventure.ts`, `types.ts`, `AdventureForm.tsx`, `Adventure.tsx`, `main.tsx` | `main` (`2aa8054`) | committad som vilande modul 2026-12-07; lucka 15 i PROD för granskning |

## Liseberg-ögonblicksbilden (historik)

Liseberg-luckan (förut lucka 7, nu lucka 15: stegtypen `choice` och temat `liseberg`) är sedan 2026-12-07 committad i `main` (`2aa8054`). Lucka 9 och 10 är mergade, så ögonblicksbilden finns inte längre i någon worktree. Vid integration: kör `git merge main` i luckans worktree och återställ först de rena Liseberg-filerna till `main`:s version (`git checkout main -- <fil>`; i delade filer behålls luckans egna tillägg). Patchen finns arkiverad i `C:\Codex\Luckan\arkiv\worktrees-2026-12-07\lucka11\`.

## Integrera en färdig lucka i main

Görs bara när användaren godkänt luckan och uttryckligen ber om merge. Ingen push eller deploy utan separat godkännande.

1. **Uppdatera luckbranchen mot main** i luckans worktree: `git merge main`, lös konflikter där (inte i `main`), och kör
   `npm run typecheck` och `npm test`.
2. **Kontrollera migreringsnummer** mot reserverade serier och mot `main`.
3. **Säkerhetskopiera TEST-databasen** i `main` (`VACUUM INTO 'data/local/backup-fore-lucka<N>/adventskalendern.sqlite'`)
   om branchen innehåller migreringar.
4. **Merga lokalt** i `C:\Codex\Luckan\Adventskalendern`: `git merge --no-ff feat/lucka-<N>`.
   Den första luckan som mergas tar med sig `feat/luckor-bas`.
5. **Importera luckans innehåll i TEST.** `data/` är gitignorerad, så luckans JSON följer inte med mergen: kopiera
   `data/lucka<N>-<tema>.json` från worktreen till `main`:s `data/`, säkerhetskopiera TEST-databasen och kör
   `npm run door:import -- --file data/lucka<N>-<tema>.json --year 2026 --door <N>`. Lägg också in eventuellt nytt
   gitignorerat skyddat material i `main`:s `protected/`. Worktreens databas kopieras aldrig till TEST.
6. Användaren testar på http://localhost:5274. Därefter PROD enligt `docs/DEPLOYMENT.md`, efter separat godkännande.
7. **Uppdatera övriga luckbranches** med `git merge main` i deras worktrees, så att de bygger vidare på det integrerade.
8. Städa när luckan är i PROD: `git worktree remove ..\Adventskalendern-lucka<N>` (data/ och .env försvinner med
   katalogen) och `git branch -d feat/lucka-<N>`.

**Lucka 14 (2026-12-13, direkt i `main`, ej committat):** ny generell stegtyp `guess`, vyvarianten `tv` för `video` (`stage`, `playAt`), utökad levande scen (`effects`, `camera`, `lightsShow`, alla med säkra standardvärden) och temat `kattjul`. Additivt i `adventure.ts`, `types.ts`, `AdventureForm.tsx`, `Adventure.tsx` (även `data-step` på sektionen), `Video.tsx`, `LiveStage.tsx`, `variants.ts`, `sound.ts`, `TestTools.tsx`, `themes.tsx`, `Credits.tsx`, `main.tsx` och `testtools.test.ts`. Den tidigare stegtypen `investigate` är borttagen (den var aldrig committad). Ingen migrering. Senare samma dag: `floor` på atmosfärer, `leaveEffect` och `SCENE_BOUND` i `sound.ts`, taggen `[musik: stig]` i `Conversation.tsx` och variabeln `--lit-step` i `live-stage.css` (standard 0.17s); allt utan verkan när det inte används. QA-verktygen i `scripts/qa/` gäller alla luckor och körs även efter en merge.
