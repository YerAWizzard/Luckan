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

## Klart i 0.1.0
Grundsystem, inloggning (kod + lösenord), användare/grupper, kalendrar med bonusluckor, datumregler,
fri placering med separata desktop/mobil-layouter, tre bildlager, öppningsanimation, alla nio blocktyper,
förhandsgranskning, öppningsstatus, bildbibliotek med licensfält, PWA, Docker/Caddy-konfiguration, backup-skript, API-tester.
