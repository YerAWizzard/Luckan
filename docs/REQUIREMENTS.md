# Kravspecifikation – Adventskalendern

Status per version **0.1.0**. ✅ = implementerat · 🟡 = delvis · ⬜ = backlog (se [BACKLOG.md](BACKLOG.md)).

## 1. Projektisolering
| Krav | Status |
| --- | --- |
| Egen katalog `Adventskalendern`, eget Git-repo | ✅ |
| Inget GitHub-repo utan godkännande | ✅ (inget skapat) |
| Egna portar (webb 5274, API 4274, TEST 4275, PROD utan publicerad port) | ✅ |
| Egna containrar, volymer, databaser, miljövariabler, cookienamn | ✅ |
| Inga globala beroenden | ✅ |

## 2. Teknik och arkitektur
| Krav | Status |
| --- | --- |
| React + TypeScript + Vite | ✅ |
| Node.js + TypeScript backend | ✅ Express 5 |
| SQLite med migrationer | ✅ `node:sqlite`, `server/src/db/migrations.ts` |
| Persistent fillagring utanför koden | ✅ `DATA_DIR` |
| Docker Compose + Caddy | ✅ i drift på Contabo sedan 2026-12-01 |
| Installerbar PWA | 🟡 installation ej testad |
| Flera oberoende kalenderägare (egna kalendrar, användare, grupper, bilder, admin, historik) | ✅ datamodell + serverkontroller. UI för att skapa fler ägare ⬜ |

## 3. Miljöer
| Krav | Status |
| --- | --- |
| LOCAL på Windows med egen port och databas | ✅ |
| TEST lokalt (användarens dator) med egen databas | ✅ `npm run dev`, `data/local` (servermiljön TEST togs bort 2026-12-07) |
| PROD på Contabo med persistent data och HTTPS via Caddy + Cloudflare | ✅ `deploy/docker-compose.prod.yml`, `deploy/caddy/onsdagsluckan.caddy` |
| TEST och PROD delar aldrig data | ✅ TEST är lokal, PROD på Contabo |

## 4. Webb och PWA
| Krav | Status |
| --- | --- |
| Responsiv design (mobil, surfplatta, desktop) | ✅ |
| Manifest, ikoner, apple-touch-icon, service worker | ✅ |
| Safe areas, ingen onödig scroll i kalendervyn | ✅ |
| Touch, mus, tangentbord | ✅ |
| Låsta/framtida luckor exponeras aldrig via cache | ✅ service workern cachar aldrig `/api/*`; API svarar `no-store` |
| Offline-läge för redan öppnade luckor | ⬜ |

## 5. Inloggning
| Krav | Status |
| --- | --- |
| Personlig kod och användarnamn/lösenord | ✅ |
| Koder ger aldrig adminbehörighet | ✅ (testat) |
| Hashade lösenord (scrypt) och koder (HMAC-SHA256 med serverhemlighet) | ✅ |
| Säkra sessioner (httpOnly, SameSite=Lax, Secure i TEST/PROD, hashade tokens) | ✅ |
| Begränsning av inloggningsförsök | ✅ per IP och användarnamn |
| Återkalla och skapa nya koder | ✅ |
| Mottagare: direkt till kalender / kalenderväljare | ✅ |
| Administratör: välj Administration eller Kalender, kan delta som mottagare | ✅ |

## 6. Användare och grupper
✅ Skapa, redigera, inaktivera användare · ✅ grupper och medlemmar · ✅ tilldela kalender till användare och/eller grupper ·
✅ flera kalendrar per person · ✅ egen öppningshistorik per användare även i gruppkalender (testat).

## 7. Kalenderhantering
✅ Obegränsat antal kalendrar · ✅ namn, beskrivning, år, start/slut, tidszon, bakgrundsbilder, luckor, mottagare, status ·
✅ standard 25 luckor 1–25 dec · ✅ datum och antal luckor kan ändras (per lucka, lägg till/ta bort) ·
✅ status Utkast/Publicerad/Avpublicerad/Arkiverad · ✅ opublicerad är otillgänglig · ✅ duplicera (t.ex. till nästa år).

## 8. Bonusluckor
✅ Eget namn, datum, innehåll, position och utseende · ✅ ingår i en ordning som administratören styr (↑/↓ samt sortera efter datum).

## 9. Öppningsregler
✅ Datum har inträffat (kalenderns tidszon, standard Europe/Stockholm) · ✅ valfri ordning bland passerade datum (ändrat av beställaren 2026-11-30, ersätter kravet på öppning i sekvens) ·
✅ öppnade luckor kan öppnas igen, men framtida datum är alltid låst för mottagare (utom luckor som administratören låst upp i förväg för mottagaren) · ✅ administratör öppnar alla luckor · ✅ alla kontroller på servern · ✅ framtida innehåll skickas aldrig till klienten
(kalendervyn innehåller inga block; bilder bakom luckor och blockbilder serveras först efter öppning) ·
✅ förhandsgranskning av alla luckor endast för inloggad administratör.

## 10–11. Visuell kalender och bildlager
✅ Sammanhängande motiv med fritt placerade luckor (inget rutnät; rutnät finns som hjälpläge i editorn) ·
✅ dra, ändra storlek, exakt justering, återställ, standardplacering · ✅ relativa koordinater · ✅ separata layouter desktop/mobil ·
✅ A. huvudbild (desktop + mobil, byts utan att positioner påverkas, återanvändbar) · ✅ B. luckans framsida (egen eller standard, numret syns alltid) ·
✅ C. bild bakom luckan (egen eller standard) · ✅ öppningsanimation (helskärm, kartong som böjs i 3D, ljus och gnistor; kan hoppas över) – ej provad i Safari/iPhone · ✅ reducerad rörelse respekteras ·
✅ hela motivet är alltid åtkomligt (contain; vid mycket bred bild på stående mobil: panorering i sidled).

## 12. Bildbibliotek
| Krav | Status |
| --- | --- |
| Ladda upp egna bilder, miniatyrer, filtrera på kategori, återanvända, byta | ✅ |
| Källa och licens per bild | ✅ metadatafält, visas i biblioteket |
| Radera endast oanvända bilder (visar var bilden används) | ✅ |
| Lokal lagring, inget beroende av externa bildservrar | ✅ |
| Gemensamt bibliotek med licenskontrollerade bilder | 🟡 mekanismen finns (`npm run library:import`, kräver källa + licens). **Inga stockbilder medföljer ännu** – varje bild ska licenskontrolleras och laddas ned med godkännande. |
| AI-genererade bilder tillåtna, med källa angiven | ✅ ändrat av beställaren 2026-11-30, ersätter tidigare förbud. Uppladdade bilder ligger i `DATA_DIR`, aldrig i Git |

**Licenskontroll inför import** (gäller varje bild): tillåten lokal nedladdning och lagring, användning i webbapp,
eventuell kommersiell användning, krav på attribuering (fyll i *Attribuering*), begränsningar för vidaredistribution
(bilder får inte checkas in i Git eller distribueras med appen utan rätt licens), inga vattenstämplar.

## 13. Innehållsblock
Alla typer använder samma blockarkitektur (`{ id, type, data }`, validerad per typ). Lägg till, redigera, flytta och ta bort i admin.

| Typ | Status |
| --- | --- |
| A. Hälsning (rubrik, text med stycken, valfri bild) | ✅ |
| B. YouTube (inbäddad via youtube-nocookie, alternativlänk) | ✅ |
| C. Rebus (symboler/emoji/text, ledtråd, kontroll av svar på servern, visa lösning) | ✅ |
| D. Presentkort (titel, beskrivning, bild, värde, kod, giltighet, markera använt) | ✅ |
| E. Bildgalleri (flera bilder, bläddring/svep, bildtexter) | ✅ |
| F. Ljudhälsning | ✅ |
| G. Quiz (frågor, alternativ, rätt svar kontrolleras på servern, återkoppling) | ✅ |
| H. Kupong (beskrivning, giltighet, markera använd) | ✅ |
| I. Extern länk | ✅ |
| J. Kombinerade luckor | ✅ |
| K. Juläventyr i flera steg (berättelse, bildrebus, belöning; steg och facit låses på servern; scener och egen musik) | ✅ servern testad automatiskt; flödet provat i Chromium (dator och mobilstorlek). Ej provat i Safari/iPhone, ljudet ej avlyssnat |

## 14. Administration
✅ Kalenderöversikt (namn, år, status, antal luckor, skapa, duplicera, arkivera) · ✅ kalenderredigerare (alla delar) ·
✅ användar- och grupphantering, återställ lösenord, skapa/återkalla koder · ✅ bildbibliotek ·
✅ förhandsgranskning som mottagare, även framtida luckor, utan att registreras (testat) · ✅ öppningsstatus per mottagare.

## 15. Design
✅ Lekfull, varm och julig kalendervy med fysiska luckor (perforerad kant, 3D-öppning, sken på dagens lucka) ·
✅ enkel och funktionell admin · ✅ helskärmsläge (menyn) · ✅ tangentbord och skärmläsaretiketter.

## 16. Öppningshistorik
✅ Lucka, tidpunkt (första och senaste), kalender, användare, antal öppningar · ✅ återbesök ·
✅ admin ser status per mottagare · ✅ presentkort/kuponger har separat användningsstatus.

## 17. Säkerhet
✅ Rollbaserad behörighet · ✅ ägarseparering i varje fråga (testat: ID-byte ger 404) · ✅ säker filuppladdning
(innehållskontroll av filtyp, SVG/HTML nekas, storleksgränser, slumpade filnamn) · ✅ privata filer endast via behörighetskontroll ·
✅ indatavalidering (Zod) · ✅ CSP, säkerhetsheaders (Helmet), CSRF-skydd (egen header + SameSite) ·
✅ säkerhetslogg utan hemligheter (`security_events`).

## 18–19. Databas, lagring, backup
✅ Datamodell enligt kravlistan, migrationer · ✅ data separerat från kod · 🟡 backup-skript och dokumenterad återställning (ej provkörda) ·
✅ nya containrar/uppdateringar raderar inte data (bind mount + additiva migrationer).

## 22. Definition av färdig 0.1.0
| # | Steg | Status |
| --- | --- | --- |
| 1–3 | Starta lokalt, logga in som admin, välj Administration/Kalender | ✅ |
| 4 | Skapa två användare och en grupp | 🟡 implementerat, ej provat i webbläsaren |
| 5–6 | Kalender med 25 luckor, bonusluckor | ✅ |
| 7–10 | Ladda upp kalenderbild, placera luckor fritt, framsidor, bilder bakom | 🟡 implementerat, uppladdning ej provad i webbläsaren |
| 11–13 | Innehåll, tilldela, publicera | 🟡 implementerat, tilldelning och publicering ej provade i webbläsaren |
| 14–16 | Logga in med kod / lösenord, se rätt kalender | ✅ |
| 17–18 | Öppna enligt datum i valfri ordning, återbesöka | ✅ |
| 19–20 | Mobil, installera som PWA | 🟡 PWA-installation ej testad (kräver byggd version via HTTPS/localhost – se DEPLOYMENT) |
| 21 | Andra användares privata data inte åtkomliga | ✅ automatiska tester |
