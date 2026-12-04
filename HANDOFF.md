# HANDOFF – Onsdagsluckan (2026-12-04)

Läs först `CLAUDE.md`, som innehåller alla obligatoriska regler (design, typografi, höjdanpassning, upphovsrätt, arbetssätt). Dokumentationen finns i `docs/`:
- `ARCHITECTURE.md`
- `DEPLOYMENT.md`
- `DEVELOPMENT-RULES.md`
- `REQUIREMENTS.md`
- `BACKLOG.md`
- `IMAGE-CREDITS.md`
- `SOUND-CREDITS.md`

## Miljöer
- **TEST** är den lokala datorn: webben på `localhost:5274` (Vite) och API:t på `localhost:4274`. Databasen är `data/local/adventskalendern.sqlite`. Bygg aldrig TEST på servern.
- **PROD** är GitHub (`origin/main`) och Contabo (luckan.onsdags.se). Ingenting får committas, pushas eller deployas utan användarens godkännande. Rör inte andra tjänster på Contabo.
- `.env` (ignoreras av git) har `FAKE_NOW=2026-12-05T09:00:00+01:00`, så att lucka 5 kan öppnas lokalt. Ta bort raden efter den 5 december.
- Kommandon:
  - typkontroll: `npm run typecheck`
  - importera en lucka: `npm run door:import -- --file data/lucka5-hogwarts.json --year 2026 --door 5 --replace`

## Git-status
- Branch `main`. Senaste commit är den som lägger till denna fil, *Handoff: …* (se `git log -1`); föregående är `36ea84c`.
- Allt är committat lokalt men inget är pushat: `main` ligger 4 commits före `origin/main`. Pusha bara efter användarens godkännande.
- Följande ignoreras av git och ligger kvar lokalt: `.env`, `data/local/` (databasen) och `protected/` (skyddade medier).
- Rör inte `feature/dariflane`.
- `feat/tomteslade` är redan mergad.

## Luckor (källa: `data/luckaN-*.json`)
Tekniskt färdig betyder att luckan är byggd, importerad och typkontrollerad. Godkänd betyder att användaren uttryckligen har godkänt den.
| Lucka | Tema | Tekniskt färdig | Godkänd av användaren |
|---|---|---|---|
| 2 | Greveholm | Ja | Inte dokumenterat, fråga |
| 3 | Albert & Herbert (frågesport) | Ja | Inte dokumenterat, fråga |
| 4 | En kunglig julförväxling | Ja | Inte dokumenterat, fråga |
| 5 | Jul på Hogwarts | Nej (videosteget kvar) | Delvis: bara brevsekvensen och Sorteringshatten |

## Godkänt – ändra inte
- **Visuellt godkänt 2026-12-04 (lucka 5).** Ändra inte designen utan uttrycklig instruktion:
  - Uggleposten;
  - Hogwarts-brevet;
  - Jul i Stora salen;
  - Sorteringshatten inklusive resultatvyn.
- **Lucka 5: hela brevsekvensen**, det vill säga Uggleposten, kuvert, sigill, flik, brevtext, typsnitt och namnteckning (`hogwarts/Letter.tsx`, brevdelarna i `hogwarts.css`).
- **Lucka 5: Sorteringshatten**, det vill säga textstorlekar, hatten med sin mjuka transparens och bakgrunden.
- **Bakgrundsbilder** får inte bytas utan instruktion. Scenerna `greathall` och `sortinghall` använder `stora-salen-studio.jpg` (filmens Stora sal). Christ Church-bilden används inte.
- **Typografitabellen** i `design-system.css` och `CLAUDE.md`.
- **Hamburgermenyn** och dess storlekar.

## Senast gjort (i senaste commit, typkontroll OK)
- **Ljud:**
  - `soundLevels.calendarEffects()` i `soundSettings.ts`.
  - Slädens ljud i `sleighAudio.ts` följer kalenderns inställning för effekter och är tyst när en lucka är öppen.
- **Höjdanpassning** (`step-layout.css`, punkt 6):
  - stegnavigeringen är inte längre sticky;
  - filmens höjd följer den lediga höjden;
  - svarsalternativen i observationsfrågan bryts inte mitt i ord.
- **Kuvertet:** skärpefix (avrundade positioner, ingen transform kvar efter animationen).
- **Kvar:**
  - **”Jul i Stora salen”** (videosteget, `greveholm/Video.tsx`, `Observation`) påbörjades men är inte ändrat:
    - ta bort rubriken FILMKLIPP (`.video-card::before`) och strecket mellan filmen och frågan;
    - en enkel ram runt filmen;
    - fråga, svar och återkoppling som en grupp med `ChoiceGrid` och `hw-option`, som i Sorteringshatten;
    - återkopplingen ”Helt rätt! 10 poäng till ditt elevhem.” (bara Hogwarts, eftersom komponenten delas med andra luckor);
    - tydlig separation mot ”Till sorteringen”;
    - en bättre `RevisitBar` (”Lösningen / Tillbaka / Fortsätt”, `progress/Saved.tsx`).
  - **Tre knapptyper globalt:**
    - primär (`btn--primary`): Fortsätt, Nästa, Till …;
    - sekundär (`btn--ghost`): Tillbaka, Spela igen, Visa lösningen;
    - quizalternativ (`.ds-choice`).
    - Temat styr bara färger och typsnitt. Andra steg ska inte göras om.
  - **Overifierat i webbläsaren:** att brevet och videosteget ryms utan scroll på en vanlig desktop.

## Gemensamma system
- **Designsystem:** `web/src/styles/design-system.css` (tokens, `.ds-actions`, `.ds-choices`, `.ds-indicator`, `.ds-dialog`, inställningskomponenter) och `step-layout.css` (laddas sist).
- **Quizdelar:** `calendar/adventure/quiz/QuizParts.tsx` (`QuestionIndicator`, `ChoiceGrid`, `Dialog`, `ActionRow`) och quizmotorn `quiz/engine.ts`.
- **Stegrubriker:** `adventure/StepTitle.tsx`. Hogwarts-typsnitten saknar Å, Ä och Ö och använder därför `hogwarts/Diacritics.tsx`.
- **Ljud:**
  - `calendar/sound.ts` (musik, `TRACKS`).
  - `calendar/soundSettings.ts` (`soundLevels`: plats kalender eller lucka, musik och effekter). Användarinställningarna sparas via `GET`/`PUT /api/auth/sound-settings` (migration 6), och dialogen är `SoundSettingsDialog.tsx` (menyn, Inställningar).
  - Effektmotorer: `hogwartsAudio.ts`, `castleAudio`, `albertAudio` och `sleighAudio`. Allt ljud ska gå via `soundLevels`.

## Musik och skyddade medier
- `protected/` (ignoreras av git) serveras via `/api/protected/...` (migration 5). Synk till PROD beskrivs i `docs/DEPLOYMENT.md`.
  - `protected/hogwarts/`: filmens vapen.
  - `protected/musik/`: kalendermusik.
  - `protected/hp/`: HP-musik.
- **HP-filmmusik saknas.** Användaren måste köpa den (Qobuz); spårlistan finns i `protected/hp/LASMIG.md`. Importera med `npm run music:hp`.
- Fria ljud och bilder ligger i `web/public/` (`julljud/`, `hogwarts/`, `fonts/`). Krediterna finns i `docs/`.
- Ladda aldrig ner, och kringgå aldrig DRM. Fråga alltid användaren innan något laddas ner.

## Kända buggar och begränsningar
- **Vite serverar ibland en gammal modul** (blank sida) om samma fil skrivs två gånger i snabb följd. Skriv varje fil en gång, `touch`:a den och verifiera med `fetch('/src/...')`.
- **Uggleljudet** är syntetiskt, eftersom inga fria inspelningar av ugglevingar finns.
- **Licenser:** filmens vapen och fotona från Studio Tour är flaggade för granskning före en eventuell offentlig spridning (`IMAGE-CREDITS.md`).
