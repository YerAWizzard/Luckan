# Utvecklingsregler – Adventskalendern

## Projektisolering
- Projektet är helt fristående i `Adventskalendern/` med eget Git-repo.
- Påverka aldrig Onsdagslistan, Onsdags-Köpons, Onsdagsreseplaneraren eller andra projekt.
- Egna portar: **5274** (Vite), **4274** (API lokalt), **4275** (TEST på Contabo, endast 127.0.0.1), PROD publicerar ingen port. Vite använder `strictPort`. Parallella luckworktrees har egna portar (lucka 9: 5279/4279, lucka 10: 5280/4280, lucka 11: 5281/4281), se `docs/PARALLELL-UTVECKLING.md`.
- Egna containrar (`adventskalendern-test`, `adventskalendern-prod`), egna Compose-projektnamn, egna datakataloger, eget cookienamn per miljö.
- Inga globala npm-paket eller systemtjänster. Allt installeras lokalt med `npm install`.
- Ändra aldrig något utanför projektkatalogen utan godkännande.

## Kräver alltid godkännande
- Ändringar i andra projekt · globala beroenden · skapa GitHub-repo · publicera externt
- Driftsättning i PROD · ändringar i befintliga tjänster på Contabo · nätverk, DNS eller Caddy-konfiguration · destruktiva databasåtgärder
- Nedladdning av externa bilder till biblioteket

## Versionshantering
- Semantisk versionering (`MAJOR.MINOR.PATCH`), start `0.1.0`. Versionen står i `package.json` och visas i appen och `/api/health`.
- Uppdatera `CHANGELOG.md` och version i `deploy/*.env` (`APP_VERSION`) vid release. Tagga releaser: `git tag v0.1.0`.
- Små, tydliga commits. Ingen data eller hemligheter i Git.

## Databas
- Ändra aldrig en migration som körts i TEST/PROD – lägg till en ny i slutet av `server/src/db/migrations.ts`.
- Migrationer ska vara additiva och inte radera data. Ta backup före uppdatering av PROD.

## TEST/PROD
- TEST och PROD delar **aldrig** databas, uppladdningskatalog eller `CODE_PEPPER`.
- Ny version testas alltid i TEST innan PROD.
- `FAKE_NOW` (låtsasdatum) ignoreras alltid i PROD. `seed:demo` vägrar köras i PROD.

## Säkerhetsregler
- All behörighet och alla datumregler kontrolleras på servern. Lita aldrig på klienten.
- Nya admin-frågor ska alltid filtrera på `owner_id` från sessionen (använd `getOwnedCalendar`, `assertUsableMedia` m.fl.).
- Nya mottagar-endpoints ska gå via `getAccessibleCalendar` och `computeDoorStates`.
- Skicka aldrig blockinnehåll, facit, presentkortskoder eller bild bakom för en lucka som användaren inte öppnat.
- Service workern får aldrig cacha `/api/*`.
- Logga aldrig lösenord, koder eller sessionstoken.
- Hemligheter endast i `.env`/`deploy/*.env` (gitignorerade) eller i datakatalogen.

## Bilder och licenser
- AI-genererade bilder är tillåtna (beställarens beslut 2026-11-30). Ange "AI-genererad" som källa. Övriga bilder: egna eller med kontrollerad licens.
- Ange alltid källa, upphov, licens och länk för biblioteksbilder. Bildfiler checkas aldrig in i Git.

## Publiceringsregler
- GitHub får endast innehålla kod, konfigurationsexempel och dokumentation – aldrig personliga kalenderdata, bilder eller hemligheter.
- Kör `npm test` och `npm run typecheck` före commit/release.
