# Ändringslogg

Formatet följer [Keep a Changelog](https://keepachangelog.com/sv/1.1.0/) och [semantisk versionering](https://semver.org/lang/sv/).

## [0.1.0] – 2026-11-04
### Tillagt
- Första fungerande versionen av Adventskalendern.
- Inloggning med personlig kod eller användarnamn/lösenord, administratörsval Administration/Kalender.
- Användare, grupper, tilldelning av kalendrar till personer och grupper.
- Kalendrar med 25 standardluckor, bonusluckor, status, duplicering, tidszon.
- Öppningsregler per användare (datum + sekvens) på servern; förhandsgranskning utan registrering.
- Fri placering av luckor med separata layouter för desktop och mobil, tre separata bildlager och öppningsanimation.
- Innehållsblock: hälsning, YouTube, rebus, presentkort, bildgalleri, ljud, quiz, kupong, extern länk.
- Bildbibliotek med uppladdning, kategorier, licensinformation och skydd mot radering av använda bilder.
- PWA (manifest, ikoner, service worker som aldrig cachar API/innehåll).
- Docker Compose för TEST/PROD, Caddy-exempel, backup-skript, dokumentation och API-tester.
