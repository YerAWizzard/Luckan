# Backlog – Adventskalendern

Prioritet: **P1** nästa version · **P2** snart · **P3** senare. Status: Öppen / Pågår / Klar.

| # | Uppgift | Prio | Status |
| --- | --- | --- | --- |
| 1 | Välja och licenskontrollera ett första urval stockbilder (Pexels/Unsplash/Pixabay) och importera med `npm run library:import`. Kräver godkännande för nedladdning. | P1 | Öppen |
| 2 | Verifiera PWA-installation på iPhone och Android via HTTPS | P1 | Öppen |
| 3 | Bildoptimering: generera miniatyrer och webboptimerade storlekar vid uppladdning (t.ex. med `sharp`) | P2 | Öppen |
| 4 | Dra-och-släpp av block och luckor i listor (nu: ↑/↓-knappar) | P2 | Öppen |
| 5 | Pinch-zoom i kalendervyn på mobil för mycket detaljerade motiv | P2 | Öppen |
| 6 | Offline-stöd för redan öppnade luckor (krypterad/klientbunden cache, aldrig låsta luckor) | P3 | Öppen |
| 7 | UI för superadministratör: skapa fler kalenderägare (datamodell och behörigheter finns redan) | P2 | Öppen |
| 8 | Självregistrering och e-postverifiering inför publik lansering | P3 | Öppen |
| 9 | Persistent rate limiting (överlever omstart) och kontolåsning med avisering | P2 | Öppen |
| 10 | Admin-vy för säkerhetsloggen (`security_events`) | P3 | Öppen |
| 11 | Push-notis "Dagens lucka är öppen" (Web Push) | P3 | Öppen |
| 12 | Regenerera ordinarie luckor efter ändrad period (nu: lägg till/ta bort/ändra datum per lucka) | P3 | Öppen |
| 13 | Export/import av en kalender (JSON + bilder) | P3 | Öppen |
| 14 | Kopiera PROD-backuper från Contabo till annan plats (t.ex. NAS hemma) | P2 | Öppen |
| 15 | E2E-tester i webbläsare (Playwright) för huvudflöden | P3 | Öppen |
| 16 | Flera språk (sv/en) | P3 | Öppen |
| 17 | Spraks förinspelade robotröst i lucka 3 (Ring en vän): Piper 1.8.0 och sv_SE-nst-medium är installerade lokalt i `%LOCALAPPDATA%dventskalendern-piper` (ej i repo). Kvar: kontrollera röstmodellens licens (NST-data, CC0 enligt modellkortet), ta fram ett provsamtal med retro robotkaraktär och komiska pauser, få det godkänt, generera alla 141 repliker (`npm run voice:lines`) till `web/public/julljud/rost/` och gör röstfunktionen återanvändbar. Tills dess: undertexter och webbläsarens talsyntes som reserv | P1 | Klar lokalt 2026-12-02 (ej driftsatt) |
| 18 | Förbättra lucka 4 (En kunglig julförväxling) – se avsnittet nedan. Väntar på resten av specifikationen (punkt 8 och framåt) | P1 | Klar lokalt 2026-12-03 (punkt 1–7, ej driftsatt). Punkt 8 väntar på mer info |

## Klart i 0.1.0
Grundsystem, inloggning (kod + lösenord), användare/grupper, kalendrar med bonusluckor, datumregler,
fri placering med separata desktop/mobil-layouter, tre bildlager, öppningsanimation, alla nio blocktyper,
förhandsgranskning, öppningsstatus, bildbibliotek med licensfält, PWA, Docker/Caddy-konfiguration, backup-skript, API-tester.

## #18 Lucka 4 – förbättringar (noterat 2026-12-03, väntar på mer info)

**Från granskning i webbläsaren**
- Bildcrediten (t.ex. "Foto: Schloss Neuschwanstein im Winter, Gliwi, CC BY 3.0") ska bort från innehållsrutan och visas vid hover på ljudknappen eller i en inforuta.
- Papegojan i TIARA-rebusen (ARA) ska vara en röd ara, inte den rosa emoji-papegojan.

**1. Höjd och mobilanpassning (högsta prioritet, löses på komponentnivå även för framtida luckor)**
- Anpassa efter både tillgänglig bredd och höjd, använd `dvh`, prioritera mobil (Frida öppnar på mobilen).
- Mindre marginaler, padding och tomma ytor. Behåll popupens ytterdimensioner.
- Ingen horisontell scroll. Intern vertikal scroll bara när innehållet kräver det.
- Viktiga knappar och navigering lätta att nå.
- Behåll animationerna men låt dem ta mindre höjd, t.ex. husanimationen integrerad i innehållsrutans överkant. Reservera inte stora tomma ytor för animationer.

**2. Credits**
- Flytta synliga bild- och ljudcredits till en diskret informationsikon i popupens hörn. Klick öppnar en ruta med fullständig attribution (upphovsperson, källa, licens).
- Kontrollera att varje licens tillåter placeringen. Behåll all obligatorisk attribution.

**3. Bildrebusar**
- ÄNGEL-rebusen: byt blixten mot en tydlig bild av elektricitet (t.ex. vägguttag med stickkontakt), så att den läses som EL och inte som åska.

**4. Dropdown-menyer**
- Nästan vit text på vit bakgrund. Anpassa `select` och `option` till vinrött/guld med god kontrast, även i webbläsarens och mobilens egna listor.

**5. Navigering och sparade framsteg (återanvändbart)**
- Spara och återställ: rebussvar, upplåsta symboler, alla markeringar i logikrutnätet, val i dropdowns, symbollåsets positioner, avklarade utmaningar och använda ledtrådar.
- Vid återbesök av avklarad utmaning: Fortsätt / Visa lösningen / Spela igen (nollställ).
- Nollställning tar inte bort registrerat genomförande och påverkar inte andra utmaningar.
- Filmklipp och animationer ska kunna spelas upp igen.

**6. Byt trailers mot filmklipp (officiella Netflix-kanaler, kontrollera inbäddning)**
- The Christmas Chronicles – Kate and Teddy Catch Santa: https://www.youtube.com/watch?v=531639NS6yo
- The Princess Switch: Switched Again – The Three Vanessa Hudgens Meet For The First Time: https://www.youtube.com/watch?v=eJ5KYxBCFHM

**7. Ge filmklippen ett syfte i berättelsen**
- Christmas Chronicles: tomten har landat vid slottet, blandat ihop prinsessornas klappar och använder hemliga symboler i stället för namn. Det leder in i rebusarna.
- Princess Switch: introducerar de tre nästan identiska prinsessorna Stacy, Margaret och Fiona, förklarar förväxlingen och leder in i logikpusslet.
- Gärna en kort observationsfråga per klipp, om svaret faktiskt syns i klippet.
- Behåll rebusar, logikpussel och skattkammare.

**8. …** (specifikationen avbröts här, inväntar resten)
