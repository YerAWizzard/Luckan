# Harry Potter-filmmusik (egna kopior, checkas inte in)

Filmmusiken är upphovsrättsskyddad och följer inte med projektet. Lägg in egna, lagligt anskaffade kopior här, i skyddad lagring (nås bara inloggad via `/api/protected/hp/`; aldrig i `web/public`)
(eller som Egen musik på steget i admin). Saknas en fil är det tyst; ingen annan musik spelas i stället.

Alla fem spåren finns på albumet *Harry Potter and the Philosopher's Stone (Original Motion Picture Soundtrack)*,
John Williams, 2001 (i USA: *Sorcerer's Stone*). Köp t.ex. som nedladdning utan kopieringsskydd på Qobuz:
https://www.qobuz.com/se-en/album/harry-potter-and-the-sorcerers-stone-2001-original-motion-picture-soundtrack-john-williams/0075678349164
Välj MP3 320 vid nedladdningen och kör sedan `npm run music:hp` (letar i Hämtade filer och Musik, döper om och lägger filerna här).

| Fil | Spår på albumet | Används i lucka 5 |
|---|---|---|
| hedwig.mp3 | Hedwig's Theme | Brevet |
| sorting.mp3 | Entry into the Great Hall and the Banquet | Sorteringshatten |
| potions.mp3 | Fluffy's Harp | Trolldryckslektionen |
| wondrous.mp3 | Harry's Wondrous World | Trollformler, pergamentet, kartan |
| christmas.mp3 | Christmas at Hogwarts | Paketet och belöningen |

Lucka 11 (Hogwarts, 2026-12-08), användarens egna filer:

| Fil | Spår | Används |
|---|---|---|
| xmas-song.mp3 | Christmas at Hogwarts (John Williams) | `hp-xmas`: brevet, rummet, brickorna, salen, julkortet |
| expecto-patronum.mp3 | Expecto Patronum (Goblins From Mars Trap Remix) | `hp-expecto`: julkortets final |
