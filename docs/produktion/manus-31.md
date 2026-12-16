# MANUS lucka 31 – New Year's Eve (2026-12-14)

Gäller före planeringen i backloggen. Byggklart: steg, moduler, repliker, ljud och knappar står nedan. Status i backloggen är PLANNED: inget byggs förrän användaren gett produktionsstart och godkänt den röda tråden. Lucka 31 är **inte** beroende av att tidigare luckor slutförts.

**Inga påhittade minnen.** Allt som handlar om parets år (bilder, bildtexter, datum, månadsrubriker, semesterns mål och datum, Robins hälsning) är **placeholders** i hakparentes som byts i admin. Figurerna pratar bara om festen, året i allmänhet och det som står i admin.

**Röd tråd (fem meningar):** Det är nyårsafton 2026, och tomten, som äntligen har semester, har lovat Sprak att hjälpa till med årets sista fest. Sprak har planerat allt utom det svåraste: festen ska sluta med en film om året som gått, och den får inte visas förrän bordet är dukat och gästerna har klarat kvällens frågor. Spelaren dukar nyårsbordet, ställer fram det som ska med ut på balkongen och svarar på Spraks nyårsfrågor. Sedan släcks ljuset och årsfilmen spelas, och efter den blickar alla framåt: 2027, och bara två månader kvar till semestern. När klockan slår tolv går alla ut på balkongen, och året slutar i fyrverkerier och hälsningen *Thank you for an amazing 2026. Here's to our next adventure in 2027!*

**Spelarens insats driver handlingen:** det dukade i steg 2 står på bordet i steg 4 och tas med ut i steg 7 (tomtebloss, raketer, filtar); quizet i steg 3 är villkoret för filmen; valet i steg 6 blir en rad i nyårskortet (`{val}`).

**Form:** tema `standard` i version 1; eget tema `nyar` (svart, guld, champagne, glitter) som luckans egen CSS `web/src/styles/nyar.css` när temat registreras i `grund`. 8 steg. Svenska repliker, slutorden på engelska. Tomten (samma figur och Piper-röst som i lucka 19 och 25) och Sprak (roboten från Ring en vän, samma Piper-röst; visas som osynlig röst i högtalaren om porträtt saknas). Spelaren är ingen figur.
**Spelaren gör något:** steg 2, 3, 4 (spelar upp och styr filmen), 6. Aldrig två berättelsesidor i rad.
**Berättaren:** högst en till två korta, stumma rader per scen.
**Ny modul:** `recap` (steg 4 och 5), generell, se nedan. Allt annat är befintliga moduler.

## Acceptanskriterier
- [ ] Röda tråden godkänd av användaren före bygge
- [ ] `recap` är generell (inget lucka 31-specifikt i koden), allt innehåll i admin, placeholders tills riktiga bilder laddats upp
- [ ] Inga påhittade minnen: varje personlig uppgift är en placeholder i hakparentes
- [ ] Personliga bilder och klipp bakom befintlig behörighet (`/api/media/:id/file`), aldrig i `web/public`
- [ ] Slutorden exakt: "Thank you for an amazing 2026." / "Here's to our next adventure in 2027!"
- [ ] Befintliga luckor oförändrade

## Steg
### 1 `nyarskvall` story/conversation – "Nyårsafton"
Bild: elegant festrum en vinterkväll, dukat till hälften, stora fönster mot stadens ljus. Musik `waltz`. Cast Tomten (left), Sprak (right, osynlig röst om porträtt saknas). Knapp **Duka bordet**
> Nyårsafton 2026. Om fyra timmar tar året slut. [visa: 3]
> Sprak: Bip. Gästlistan är klar. Musiken är klar. Årsfilmen är klar.
> Tomten: Och bordet?
> Sprak: Bordet är … en lista. Jag har inga händer.
> Tomten: Jag har semester, Sprak. Tomten har semester.
> Sprak: Filmen visas när bordet är dukat. Och när gästerna har svarat på mina frågor. Det är reglerna.
> Tomten: Vems regler?
> Sprak: Mina. Bip bop.

### 2 `dukningen` bins – "Duka till nyår"
Bild: långbord med vit duk, ljusstakar och tomma platser. Lådor: `Nyårsbordet`, `Till balkongen vid tolvslaget`, `Inte i kväll`. Text: *Allt ligger i en hög vid dörren. Hjälp tomten att duka, och lägg det som ska ut vid midnatt för sig.* `beltSound`: inget.
| Sak | Låda | `reply` | Ljud |
|---|---|---|---|
| Champagneglasen | Nyårsbordet | Sprak: Försiktigt. De är räknade. | `pynt-klirr` |
| Serpentiner | Nyårsbordet | Tomten: Inte i mustaschen, tack. | `prassel` |
| Bordskorten | Nyårsbordet | Sprak: Jag har skrivit dem. Tomten sitter bredvid fönstret. | – |
| Tomtebloss | Till balkongen vid tolvslaget | Tomten: De tänder vi ute. Sist gick brandlarmet. | – |
| Raketerna | Till balkongen vid tolvslaget | Sprak: Jag tänder. Du står långt bort. | – |
| Filtarna | Till balkongen vid tolvslaget | Tomten: Det är minus åtta. Även tomtar fryser. | `kladprassel` |
| Julskinkan | Inte i kväll | Tomten: Vi har ätit den sedan i tisdags. | `duns` |
| Tomtens arbetsmössa | Inte i kväll | Tomten: Semester. Den får vila den också. | – |
wrongLines: *Sprak: Fel låda. Jag noterar det.* · *Tomten: Hm. Nej, det tror jag inte.* found: *Bordet är dukat. Sprak tänder ljusen, ett i taget, i alfabetisk ordning.* `[ljud: ljus-tand]` Knapp **Kvällens frågor**

### 3 `nyarsfragor` quiz – "Spraks nyårsfrågor"
Bild: steg 2:s bord, dukat. Musik `oratorio` låg. `phoneStyle: kort` (Sprak ringer sig själv), `firs: false`, `shuffle: true`. Inget resultatsteg. Text: *Fyra frågor. Sprak säger att det är tradition. Han hittade på traditionen i morse.*
| Fråga | Alternativ (✔ rätt) | Ledtråd |
|---|---|---|
| Vilken dikt läses på Skansen vid tolvslaget? | **Nyårsklockan (Ring, klocka, ring)** ✔ / Jag vill tacka livet / Stilla natt / Den blomstertid nu kommer | Den handlar om klockor. |
| I vilket land äter man tolv vindruvor vid tolvslaget, en för varje slag? | **Spanien** ✔ / Italien / Grekland / Frankrike | Las doce uvas. |
| Vilken sång sjungs i Storbritannien när klockan slagit tolv? | **Auld Lang Syne** ✔ / Jingle Bells / Rule, Britannia! / Greensleeves | Den är skotsk. |
| Vilken av de här storstäderna firar nyår först? | **Auckland** ✔ / Sydney / Tokyo / Dubai | Den ligger längst österut av dem. |
Knapp efter sista frågan **Släck ljuset**

### 4 `arsfilmen` recap – "Året som gått"
Ny modul, se specifikationen nedan. Musik: konfigurerat spår i recap (standard `dreams`, sedan `midnight`; användaren kan välja egna spår). Atmosfär ingen. Intro (stum rad på första kortet): *Sprak släcker ljuset. Filmen börjar.*
Innehåll i version 1 (placeholders, ändras i admin):
| Del | Kort | Text | Visningstid |
|---|---|---|---|
| Inledning | titelkort | **2026** · *[Underrubrik, t.ex. ett år tillsammans]* | 4 s |
| Januari–december | ett kapitelkort per månad + 3 bildkort per månad (36) | kapitel: *[Månad]* · bild: *[Bildtext]* · datum *[datum]* | standard 5 s |
| Grupper (valfritt) | kapitelkort för resa eller händelse i stället för månad | *[Resa eller händelse]* | 4 s |
| Slut | titelkort | *[Avslutande rad, t.ex. Tack för i år]* | 5 s |
Placeholdern för ett bildkort är en neutral yta med månadens namn och texten *Bild läggs in i admin* (layout, ingen illustration). Knapp när filmen är slut **Tänd ljuset**

### 5 `framat` story/conversation – "2027"
Bild: steg 1:s rum, nu med ljus tända och stadens ljus i fönstret. Musik `journey`. Cast Tomten (left), Sprak (right). Knapp **Räkna dagarna**
> Ljuset tänds igen. Ingen säger något på en stund. [visa: 3]
> Tomten: Det var ett bra år.
> Sprak: Jag har räknat bilderna. Det var ett mycket bra år.
> Tomten: Och nästa?
> Sprak: Nästa år börjar med något jag har sett fram emot länge. Om två månader är det semester.
> Tomten: Semester. Det är ett bra ord.
> Sprak: [Resmål]. Jag har redan packat. Jag har inga kläder, men jag har packat.

### 6 `nedrakningen` recap (kort, samma modul) + val `choice` – "Två månader kvar"
Två delar i samma steg är inte möjligt; därför **6a** och **6b**:
**6a `nedrakning` recap** med tre kort: titelkort *2027*, bildkort *[Bild från resmålet]* med bildtext *[Resmål]*, nedräkningskort till *[semesterns startdatum, t.ex. 2027-02-27]* med texten *Dagar kvar till semestern* (räknas ut i webbläsaren mot dagens datum; efter datumet visas *Semester!*). Musik `journey` fortsätter. Knapp **Vad ser du fram emot?**
**6b `onskan` choice** – "Nästa äventyr". Text: *Sprak vill veta vad han ska skriva på nyårskortet.* Alternativ (placeholders, ändras i admin; `value` blir `{val}` i kortet):
| `label` | `reply` | `value` |
|---|---|---|
| Semestern | Sprak: Noterat. Jag räknar ner. | semestern |
| Fler äventyr tillsammans | Tomten: Det låter som ett bra år. | fler äventyr |
| Allt vi inte vet om än | Sprak: Det är min favorit. Det går inte att planera. | allt vi inte vet om än |
Knapp **Ut på balkongen**

### 7 `tolvslaget` story/conversation med `stage` – "Tolvslaget"
Bild: stad i snö vid midnatt sedd från en balkong, mörk himmel. Musik ingen fram till tolvslaget, sedan `triumph`. Atmosfär `forort-vinterkvall` (vind, avlägsna kyrkklockor). `stage.effects`: `snow`; `burst` × 3 på himlen (olika ytor) med `show: tolv`; `glow` på tomteblossen med `show: bloss`. Cast Tomten (left), Sprak (right). Knapp **Gott nytt år**
> Filtarna, tomteblossen och raketerna från dörren är med ut. [visa: 3]
> Tomten: Nu, Sprak? [scen: bloss]
> Sprak: Tio. Nio. Åtta. [visa: 2.5]
> Sprak: Sju. Sex. Fem. Fyra. [visa: 3]
> Sprak: Tre. Två. Ett. [visa: 2.5]
> [scen: tolv] [ljud: klocktorn-slag] [musik: fram]
> Tomten: Gott nytt år, Sprak.
> Sprak: Gott nytt år. Bip. [ljud: applad]

### 8 `gott-nytt-ar` reward med `greeting` – "Happy New Year"
Kortets bild (`giftMediaId` = `mediaId`): fyrverkerier över en stad i snö (se Bilder). Musik `triumph`. `confetti: true`. `greeting.stage.effects`: `burst` × 3 i tur och ordning, `snow`; `greeting.effects`: `twinkle` på stadens ljus. `button`: **Öppna nyårskortet**. `intro`: ingen röst (slutorden ska stå för sig själva).
title **Thank you for an amazing 2026.** · subtitle **Here's to our next adventure in 2027!**
text: *Årets sista önskan: {val}.*
`quote` (personlig hälsning från Robin, **placeholder**): name *Robin*, text *[Robins hälsning, skrivs i admin]*, `mediaId` *[Robins porträtt]*, röst: Robins egen inspelning om den laddas upp, annars bara text (ingen Piper-röst för Robin).
footer *Gott nytt år!* `redeemable: false`, ingen voucher.

## Ny modul `recap` (Year in Review) – underlag för `grund`
Generell bildspels- och filmmodul, ingen utmaning (ingen `testSolution`; Slutför = hoppa till slutet). Krav i sin helhet: backloggen, "Ny återanvändbar funktion – Year in Review". Fält (alla med säkra standardvärden):
- `slides[]`: `type` (`title`, `chapter`, `image`, `video`, `countdown`), `mediaId`, `title`, `caption`, `date`, `group`, `seconds` (tomt = `defaultSeconds`), `focus` {x,y} och `crop` (beskärning utan att originalet ändras), `transition` (`crossfade` standard, `fade-black`, `slide`), `kenBurns` (på som standard för bilder, riktning slumpas inom fokus), `videoAudio` (`keep`/`mute`), `target` (datum för `countdown`), `after` (text när `target` passerats).
- `defaultSeconds` (5), `music[]` (spår ur `TRACKS` eller `audioId`, `volume`, `fromSlide`; korsfade mellan spår), `duckForVideo` (true), `placeholder` (visa neutrala kort när `mediaId` saknas), `intro`, `button`.
- Uppspelning: spela/pausa, föregående/nästa, spela igen, diskret progression; förladdar 2–3 kort framåt; integreras med `sound.ts`/`audioEngine` (musiken går via `sound.play`, video sänker med `sound.duck`). Reducerad rörelse: ingen Ken Burns, bara crossfade.
- Admin: massuppladdning, drag and drop, visningstid per kort och global, rubrik, datum, bildtext, grupp, fokus och beskärning, förhandsgranskning av kort och hela filmen.
- Media via `/api/media/:id/file` (befintlig behörighet). Egna filer: `web/src/calendar/adventure/recap/` och rad i `KINDS` i `scripts/qa/files.mjs`; `MODULES.md` uppdateras.

## Ljud
Bara befintliga ur `EFFECTS`: `pynt-klirr`, `prassel`, `kladprassel`, `duns`, `ljus-tand`, `klocktorn-slag` (provlyssnas: antal slag), `applad`. Atmosfär `forort-vinterkvall`. Musik (befintliga `TRACKS`): `waltz` (1–2), `oratorio` (3), `dreams`/`midnight` (4, eller användarens egna spår i recap), `journey` (5–6), `triumph` (7–8).
**Saknas:** ett fyrverkeriljud finns inte i biblioteket. Tolvslaget klarar sig med klockslag, applåd och musik; ett fyrverkeriljud läggs bara till om användaren ber om det.

## Röster (Piper i version 1, svenska)
Tomten (ca 10 repliker, samma röst som 19 och 25), Sprak (ca 16, befintlig Piper-röst). Robin: bara egen inspelning. `server/src/voice/lucka31.ts`. Genereras inte förrän produktionsstart.

## Bilder (Wikimedia Commons, sökord)
| Bild | Steg | Sök på Commons | Status |
|---|---|---|---|
| Festrum, stora fönster, stadens ljus | 1, 5 | `New Year's Eve party table`, `ballroom chandelier`, `Grand Hôtel Stockholm interior` | saknas |
| Långbord med vit duk och ljusstakar | 2, 3 | `festive table setting candles`, `champagne glasses table` | saknas |
| Stad i snö vid midnatt från balkong | 7 | `Stockholm night winter`, `Stockholm New Year fireworks`, `Category:New Year's Eve in Stockholm` | saknas |
| Fyrverkerier över stad i snö | 8 | `New Year fireworks Stockholm`, `Category:Fireworks in Sweden`, `fireworks over city snow` | saknas |
| Föremål i dukningen (8 st) | 2 | `champagne flute`, `serpentine streamers`, `place card`, `sparkler`, `fireworks rocket`, `wool blanket`, `Christmas ham`, `Santa hat` | saknas |
| Placeholder för årsfilmen | 4, 6 | ingen bild: neutral yta (`placeholder`) tills användaren laddar upp | – |
| Porträtt Tomten | alla | återanvänd lucka 19:s | finns i 19 |
| Porträtt Sprak | alla | befintlig bild om sådan finns, annars osynlig röst | kontrolleras |
| Robins porträtt och hälsning | 8 | användaren laddar upp | saknas |

## Filmklipp
Inget filmklipp krävs. Valfri reserv om användaren vill ha riktiga fyrverkerier som ett `video`-steg mellan 7 och 8:
| Klipp | YouTube-id | Verifierat | Kommentar |
|---|---|---|---|
| BBC: London Fireworks 2026 | `FuzyX3q1crY` | oEmbed 2026-12-14: "Happy New Year Live! London Fireworks 2026", BBC | livesändning; `clipStart` vid tolvslaget mäts vid bygget |
| City of Sydney: NYE 2025 midnight fireworks | `59APC56aml4` | oEmbed 2026-12-14: City of Sydney, officiell | hela fyrverkeriet; utsnitt ca 60 s |

## Kvalitetspass 16 dec
- `narratorVoice` på story, bins, quiz och choice (berättare nst +2, som i 25, eftersom tomten har samma modell). recap-stegen och deras platshållare är orörda.
- Dukningen har cast och slutar med tomtens fråga och Spraks "Först frågorna"; quizet börjar med Sprak/Tomten om "traditionen" och slutar med att Sprak visar årsfilmen (leder in i recap).
- Nyårskortet: `backdropMediaId` Ny31Stad och en kort dialog i kortets intro (Sprak skrev det, tomten läste det). Robins hälsning är kvar som platshållare för admin.
- Röster: Sprak robotrösten, tomten albert (robot-voice.py, som ljud.py). server/src/voice/lucka31.ts är inte uppdaterad (kod), så ljud.py:s kontroll säger att nya repliker saknas där.
