# Produktionsbacklog – lucka 16–25 och 31

Processen: [PRODUKTION.md](PRODUKTION.md). Ett kort per lucka: `docs/produktion/lucka-N.md`. Raden uppdateras vid varje statusbyte.
Luckorna ska vara i PROD före öppningsdagen; release kräver användarens OK.
**Produktionsstart given för lucka 16–20 (2026-12-13).** Lucka 21–24 väntar fortfarande och rörs inte av produktionen. Alla kommande luckor byggs i två faser: spelbar version 1 med Piper-röster, sedan version 2 med ElevenLabs när användaren godkänt berättelsen (se PRODUKTION.md).
`PLANNED` = idén är inlagd, men inget arbete (research, produktion, röster, kod, QA) får starta förrän användaren ger produktionsstart för luckan. Nya idéer är alltså inte startsignal. Användaren lämnar idéer till samtliga luckor först.

| Lucka | Öppnar | Tema | Status | Agent | Credits | Nästa steg |
|---|---|---|---|---|---|---|
| 16 | ons 16 dec | [Christmas at the Weasleys](produktion/lucka-16.md) | **i PROD (0.8.0)** | – | 0 / 500 | porträtt, röster, se Kompletteringar |
| 17 | tors 17 dec | [A Christmas Carol](produktion/lucka-17.md) | utkast 2 klart (i TEST, natten 16 dec) | – | 0 / 500 | porträtt, röster, se Kompletteringar |
| 18 | fre 18 dec | [Doctor Who: The Christmas Hop](produktion/manus-18.md) | utkast 2 klart (i TEST, natten 16 dec) | – | 0 / 500 | porträtt, röster, se Kompletteringar |
| 19 | lör 19 dec | [Tomtens verkstad](produktion/manus-19.md) | version 3 klar i TEST (16 dec, nytt manus, Piper-röster, riktiga ljud) | – | 0 / 500 | bilder väntar på bildpaketet (platshållare), se bildpaket-19.md |
| 20 | sön 20 dec | [The Nightmare Before Christmas](produktion/manus-20.md) | utkast 2 klart (i TEST, natten 16 dec) | – | 0 / 500 | porträtt, röster, se Kompletteringar |
| 21 | mån 21 dec | [Svensson Svensson](produktion/manus-21.md) | utkast 2 klart (i TEST, natten 16 dec) | – | 0 / 500 | porträtt, röster, se Kompletteringar |
| 22 | tis 22 dec | [Elf](produktion/manus-22.md) | utkast 2 klart (i TEST, natten 16 dec) | – | 0 / 500 | porträtt, röster, se Kompletteringar |
| 23 | ons 23 dec | [The Holiday](produktion/manus-23.md) | utkast 2 klart (i TEST, natten 16 dec) | – | 0 / 500 | porträtt, röster, se Kompletteringar |
| 24 | tors 24 dec | [Grinchen & The Secret Christmas Finale](#lucka-24--grinchen--the-secret-christmas-finale) (med hemlig bonuslucka) | utkast klart (i TEST) | – | 0 / 500 | användaren spelar |
| 25 | fre 25 dec | [Christmas Day](#lucka-25--christmas-day) | utkast klart (i TEST) | – | 0 / 500 | användaren spelar |
| 31 | tors 31 dec | [New Year's Eve](#lucka-31--new-years-eve) (med ny modul Year in Review) | utkast klart (i TEST) | – | 0 / 500 | användaren spelar |

**Pausat 2026-12-13 på användarens begäran (usage).** Detaljerad överlämning: överst i `C:\Codex\Luckan\HANDOVER.md`.

Lucka 24 är tänkt som en större avslutning. Animationen med öppna spisen och fåtöljen (`spis`) är bevarad till lucka 25; lucka 23 använder en egen anpassad variant och originalet ändras inte.

## Kreativ granskning 16 dec (efter kvalitetspasset, i TEST på 5284)
Tekniken är genomgången en runda. Det här är val som bara behöver ett ja eller nej; detaljer per lucka under "Kvalitetspass 16 dec" i `docs/produktion/manus-NN.md`.
- [ ] 18: julkortet från Gångköping och paketet med Sonic. Spelaren har repliker med Piper-röst (som i lucka 6); vill du hellre stryka dem?
- [ ] 19: nya scenen "Fem minuter till" där tomten pratar i sömnen. Ska berättaren läsa stumfilmsskyltarna alls?
- [ ] 20: Sallys rad om sorgmarschen efter orkestern.
- [ ] 21: Lenas quiz utspelar sig nu hemma i soffan i stället för i bilen.
- [ ] 22: Buddys julkort och paket ("I wrapped it myself. Twice."). Rösterna för Buddy, Jovie och Walter i de nya raderna bör lyssnas på.
- [ ] 23: Iris julkort och paket ("Open it slowly. Some things are worth the wait.").
- [ ] 24: Ekot i grottan som egen figur. Julkortet säger "Merry Christmas, Frida".
- [ ] 24½: ingen animerad paketöppning, eftersom presenten ligger fysiskt under granen. Vill du ha en ändå?
- [ ] 25 och 31: berättaren är två halvtoner ljusare för att inte låta som tomten.
- [ ] 31: fyll i bilder, `[Underrubrik]`, `[Resmål]`, datum och Robins hälsning i admin.

Kända rester: ingen autentisk Doctor Who-musik i 18; höbal/vattenhink saknas i 21; Buddys köksaker saknar bilder; `El22Kontor` är nästan svart; 31 har samma bakgrund i flera steg.

## Kompletteringar 2026-12-14 (nästa arbete, i denna ordning)
- [x] 16: porträtt, Kråkboet, engelska Piper-röster (2026-12-14). Tidigare beskrivning: karaktärsporträtt (fria foton av skådespelarna på Wikimedia Commons), Kråkboet-bilden i steg 5, Piper-röster för alla repliker utan inspelning
- [ ] 17–18: porträtt; 18 svenska Piper-röster (17 engelska klara)
- [ ] 19–21: porträtt, Piper-röster (19 har redan några), svaga bilder i 20 (Zero)
- [ ] 22–23: porträtt (22 engelska röster klara), Grindstugans foton i 23 (tillåtet att hämta; ej web/public)
- [ ] Användaren spelar och godkänner 16 (öppnar 16/12) före PROD
- [x] 24, 24½, 25, 31: manus och drafts i TEST (2026-12-14); status och brister överst i HANDOVER.md

## Upplägg för finalen och bonusluckorna (**bekräftat** 2026-12-13)
| Nr | Lucka | Blir synlig | Kan öppnas tidigast |
|---|---|---|---|
| 1 | Lucka 24: Grinchen (ordinarie lucka) | som en vanlig lucka | 24 december |
| 2 | Hemlig bonuslucka: Kalle Anka och hans vänner | avslöjas genom TARDIS-överraskningen efter att lucka 24 är slutförd | enligt upplåsningsreglerna under lucka 24 |
| 3 | Lucka 25: Christmas Day | befintlig synlighet behålls | befintlig upplåsning behålls |
| 4 | Lucka 31: New Year's Eve | befintlig synlighet behålls | befintlig upplåsning behålls |

- Synlighet, upplåsningstid och beroenden mellan luckor ska vara dynamiskt konfigurerbara från admin.
- Endast den hemliga bonusluckan (nr 2) är en hemlig överraskning.
- Lucka 25 och 31 är **inte** beroende av att tidigare luckor slutförts.

## Lucka 21 – Svensson Svensson: Gustavs julkaos
**Status: PLANNED** (idé från användaren 2026-12-13). Ingen produktion påbörjas förrän användaren ger produktionsstart.

**Omfattning:** mellanstor lucka med fokus på humor, sammanhängande berättelse och flera varierade interaktiva moment. Opus får utveckla dialogerna, situationerna och minispelen vidare.

### Berättelse och interaktiva moment
1. Måndag den 21 december, tre dagar kvar till julafton.
2. Gustav sitter hemma i soffan, dricker kaffe, äter pepparkakor och njuter av lugnet. Han tycker att julförberedelserna är under kontroll.
3. Lena kommer hem efter julhandlingen. Det visar sig att Gustav har glömt flera saker som han lovat att ordna.
4. Klassisk dialog mellan Gustav och Lena: "Men Gustav, jag sa ju det!" – "Jaja, men nu löser vi det här!"
5. **Adventure – Rädda julhandlingen:** hjälp till att hitta saknade varor, lösa inköpslistan och få ordning på julförberedelserna.
6. Lina påminner Gustav om att hon ska till stallet. Det har han naturligtvis också glömt.
7. **Adventure – Stallutrustningen:** hjälp Lina att hitta ridhjälm, ridstövlar, handskar och övrig utrustning.
8. Max har hittat på något djävulskap och gömt bilnycklarna. Följ hans ledtrådar genom huset.
9. Gustav får ta konsekvenserna och hjälpa till i stallet medan Lina rider.
10. **Minispel – Gustavs stalltjänst:** hjälp Gustav att mocka, mata hästarna eller sortera stallutrustningen, med humoristiska kommentarer.
11. Gustav kommer äntligen hem och sjunker ner i soffan igen. Precis när han ska koppla av kommer Lena med ytterligare en lista.

Vävs in i berättelsen, placering inte bestämd:
- 1–2 passande klassiska filmklipp från Svensson Svensson.
- Ett mindre humoristiskt quiz om serien och familjen.

### Design, musik och dialog
- Svensk 90-talsnostalgi och autentiska miljöer från serien.
- Svenska dialoger med karaktärsporträtt.
- Fånga personligheterna och familjens typiska humor.
- Mysig julmusik, autentiska stalljud och situationsanpassade ljudeffekter.
- Inga slumpmässiga ljudeffekter utan koppling till handlingen.
- Förbered voicelines men generera dem inte ännu.

### Avslutning och reward
Ett genomarbetat, humoristiskt och animerat julkort från familjen Svensson.

Julkortet är tills vidare luckans avslutning och reward (beslut 2026-12-13). Alla luckor behöver inte innehålla en fysisk gåva eller betald upplevelse.

Möjligt tillägg, **inte bekräftat**: en ridupplevelse.

## Lucka 22 – Elf: Return to the North Pole
**Status: PLANNED** (idé från användaren 2026-12-13). Ingen produktion påbörjas förrän användaren ger produktionsstart.

**Omfattning:** mellanstor lucka med fokus på humor, julglädje, familj och varierade interaktiva moment. Opus får utveckla berättelsen och dialogerna vidare.

### Berättelse
1. Den 22 december, två dagar kvar till julafton och ett år efter filmens händelser.
2. Buddy återvänder till Nordpolen tillsammans med Jovie, deras barn och resten av familjen.
3. Ett glatt återseende med Papa Elf, tomten och nissarna.
4. Buddy visar familjen runt på Nordpolen och berättar om sin uppväxt.
5. Han försöker hjälpa till med julförberedelserna, med blandat resultat.
6. Något går naturligtvis fel som Buddy och familjen behöver lösa tillsammans.
7. Berättelsen avslutas med en mysig familjemiddag på Nordpolen.

### Interaktiva moment
- **Adventure – Resan till Nordpolen:** ta vägen genom godisskogen och förbi de magiska miljöerna.
- **Adventure – Buddys julförberedelser:** hjälp Buddy att dekorera, slå in paket eller hitta saknade julklappar.
- **Buddys kök:** hjälp honom att komponera sin märkliga julmiddag med spaghetti, sirap och godis.
- Ett mindre humoristiskt quiz om filmen, Buddy och hans julvanor.
- 2–3 korta filmklipp från Elf som naturliga återblickar till föregående jul.

### Design och animationer
- Följ filmens färgglada och lekfulla estetik.
- Nordpolen ska kännas magisk, levande och överdrivet julig.
- Animerade godisstänger, juldekorationer, snö, leksaker och paket.
- Variera miljöerna och återanvänd inte samma bakgrund överallt.
- Fånga Buddys extrema julentusiasm och humor.

### Musik och ljud
- Glad, energisk julmusik med swing och orkester.
- Passande musik från filmen där rättigheter tillåter det.
- Engelska dialoger och svensk berättartext.
- Ljudeffekter ska matcha faktiska händelser och animationer.
- Förbered voicelines men generera dem inte ännu.

### Avslutning och reward
Ett färgglatt, humoristiskt och genomarbetat animerat julkort från Buddy och familjen på Nordpolen.

#### Reward – Buddy's Christmas Movie Night (**bekräftad** 2026-12-13)
En julfilmskväll med:
- Valfri julfilm.
- Obegränsat godis och snacks.
- Valfri hämtmat.
- Robin tar emot beställningen och hämtar allt från godisbutiken och restaurangen.

#### Reward-animation
En genomarbetad, färgglad och humoristisk reward-scen i samma estetik som resten av luckan.
- Buddy presenterar kvällens överdrivet stora godis- och snacksbuffé.
- Animerade godisstänger, popcorn, godispåsar och juldekorationer.
- Glad julmusik och passande ljudeffekter.
- Ett animerat presentkort som avslöjar erbjudandet.
- Gärna en humoristisk replik från Buddy om mängden socker.

## Lucka 23 – The Holiday
**Status: PLANNED** (idé från användaren 2026-12-13). Ingen produktion påbörjas förrän användaren ger produktionsstart.

**Omfattning:** kort till mellanstor lucka. Fokus på romantik, filmnostalgi och julmys snarare än utmanande quiz.

### Berättelse och upplevelse
1. Den 23 december, dagen före julafton.
2. Utgå från filmens koncept med husbyte och en spontan julresa till den engelska landsbygden.
3. Ankomst till ett snötäckt Rosehill Cottage.
4. Utforska stugan med dess mysiga kök, sovrum, badrum och öppna spis.
5. Besök den lilla engelska byn och gör de sista julförberedelserna.
6. Avsluta med en mysig kväll framför brasan, levande ljus, julgran och snö utanför fönstret.

2–3 korta filmklipp från The Holiday integreras där de passar berättelsen.

### Interaktiva moment
- **Adventure – Rosehill Cottage:** utforska huset och hitta saker som behövs för en perfekt julkväll.
- **Adventure – Christmas in Surrey:** besök byn, handla julmat, välj julgran och hitta något trevligt till kvällen.
- Ett interaktivt pussel inspirerat av filmens karaktärer, miljöer och husbytet. **Inget quiz** (beslut 2026-12-13).
- Gärna något kreativt moment där man får göra stugan extra julmysig.

Opus får utveckla bättre idéer med direkt inspiration från filmen.

### Design och atmosfär
- Följ filmens estetik så nära som möjligt.
- Engelsk landsbygd, varma färger, snötäckta stenhus och gammaldags juldekorationer.
- Levande eldstad, fallande snö, stearinljus och mjuka animationer.
- Undvik generiska julbakgrunder.
- Återanvänd den befintliga spisanimationen från lucka 25 (`spis`: öppen spis, julstrumpor, paket och grön fåtölj), men anpassa miljön till Rosehill Cottage (beslut 2026-12-13).
- **Originalanimationen bevaras för lucka 25.** Ändringar för lucka 23 görs i en egen variant och får inte påverka originalet.

### Musik och ljud
- Prioritera originalmusiken från The Holiday, komponerad av Hans Zimmer, där tillgänglighet och rättigheter tillåter det.
- Undersök särskilt musikstyckena Maestro, Iris and Jasper, Cry och Gumption.
- Diskreta och naturliga miljöljud: brasa, vind, fotsteg i snön, tekokare och dörrar.
- Engelska karaktärsdialoger och svensk berättartext.
- Voicelines är valfria och ska inte genereras ännu.

### Avslutning och reward
Ett vackert animerat julkort från Rosehill Cottage: snöfall utanför fönstret, sprakande brasa, romantisk musik och en varm julhälsning.

#### Reward – Our Own Little Holiday (**bekräftad** 2026-12-13)
En romantisk övernattning för två i Grindstugan vid Tjolöholms slott: https://www.tjoloholm.se/Boende/33/grindstugan

Datum bestäms tillsammans senare. **Ingen automatisk bokning.**

#### Reward-scen
Ska vara ett extra genomarbetat, animerat och romantiskt avslöjande där Rosehill Cottage övergår till den riktiga Grindstugan.
- Börja med Rosehill Cottage från filmen.
- En vacker animerad övergång till bilder av den riktiga Grindstugan.
- Autentiska bilder av stugan och dess interiör.
- Levande ljus, snöfall, sprakande brasa och romantisk atmosfär.
- Passande musik från The Holiday där rättigheterna tillåter det.
- Avslöja presenten med texten "Our Own Little Holiday".
- Information om boendet, bilder och länk till hemsidan.
- Ett vackert presentkort i engelsk cottagestil.

## Lucka 24 – Grinchen & The Secret Christmas Finale
**Status: PLANNED** (idé från användaren 2026-12-13). Ingen produktion påbörjas förrän användaren ger produktionsstart.

Kalenderns stora final: två separata upplevelser (lucka 24 och en hemlig bonuslucka) med en oväntad Doctor Who-överraskning emellan.

### Del 1 – How the Grinch Stole Christmas
Utgå från filmen från 2000 med Jim Carrey: estetik, karaktärer, humor och miljöer.

**Berättelse och interaktioner**
- Julafton i ett färgglatt och julpyntat Whoville.
- Vi träffar invånarna och den självupptagna borgmästaren. Humoristiska situationer där vi driver med honom.
- Adventure: från Whoville upp till Mount Crumpit med hinder, ledtrådar, frågor och roliga möten längs vägen.
- Interaktiv rundtur i Grinchens grotta med flera utforskningsbara områden.
- Hjälp Grinchen att hitta rätt julkläder.
- Leta efter föremål som Max har gömt.
- Ytterligare ett humoristiskt moment med Grinchens märkliga uppfinningar.
- 2–3 korta filmklipp, naturligt integrerade i berättelsen.
- Tillbaka till Whoville för julfirande och dans runt granen.
- Avslutas med ett extra genomarbetat, animerat och personligt julkort från Grinchen och Max.

**Design och ljud**
- Så nära filmens estetik som möjligt: Grinchens gröna palett, Whovilles märkliga arkitektur, överdrivna juldekorationer.
- Filmens originalmusik prioriteras där rättigheterna tillåter det.
- Engelska karaktärsdialoger, svensk berättartext.
- Levande animationer och situationsanpassade ljudeffekter.
- Voicelines förbereds men genereras inte ännu.

### Del 2 – Det falska avslutet
Lucka 24 avslutas precis som en vanlig lucka. Användaren ska tro att kalendern är färdig. Efter 10 sekunder:
- Det välbekanta TARDIS-ljudet hörs och TARDIS flyger runt över kalendern.
- Animerade tidseffekter, blinkande lampor och musik.
- David Tennants doktor dyker upp. Grinchen reagerar förvånat och ropar på Max. Rolig dialog mellan dem.
- Doktorn uppmanar oss att titta på kalendern. En tidigare helt osynlig bonuslucka materialiseras och börjar blinka.

**Dialogriktning (exempel)**
> Grinchen: "What on earth is THAT?! Max! Come and look at this!"
> Doctor: "Oh! Christmas Eve! Right. Slight miscalculation. A bit of timey-wimey business. I seem to have brought you another Christmas door!"
> Grinchen: "Another one?! You've got to be kidding me!"

**Bonusluckans upplåsning**
- Får inte avslöjas innan överraskningen.
- Blir synlig 10 sekunder efter att lucka 24 har slutförts.
- Kan öppnas tidigast kl. 10.00 på julafton, svensk tid, **och** minst två timmar efter att lucka 24 öppnades första gången. Båda villkoren måste vara uppfyllda.
- För tidigt klick: animerad nedräkning med passande dialog från doktorn och Grinchen.
- Upplåsning och progression sparas på servern per användare. Omladdning eller byte av enhet nollställer inte nedräkningen.
- Överraskningen spelas inte upp oavsiktligt flera gånger.
- Admin kan testa, återställa och kringgå väntetiden.
- Funktionaliteten ska vara dynamisk och återanvändbar.

### Del 3 – Kalle Anka och hans vänner önskar God Jul (hemlig bonuslucka)
Separat bonuslucka med klassisk svensk Disneyjul. Benjamin Syrsa är värd, introducerar upplevelserna och binder samman scenerna.

**Karaktärer:** Benjamin Syrsa, Kalle Anka, Långben, Musse Pigg, Pluto, Piff och Puff.

**Upplevelser**
- Klassisk Disneyestetik och gammaldags tecknade animationer.
- Flera nostalgiska, korta filmklipp.
- Humoristiskt adventure med Kalle Anka.
- Ett tokigt julpussel med Långben.
- Mysiga julförberedelser med Musse Pigg.
- Hjälp Pluto att hitta gömda föremål.
- Julgransäventyr med Piff och Puff.
- Opus får utveckla en sammanhängande berättelse och föreslå ytterligare kreativa interaktioner.

**Musik och ljud**
- Klassisk Disneyjul och originalmusik där rättigheterna tillåter det. Avsluta gärna med *When You Wish Upon a Star*.
- Autentiska cartoon-ljudeffekter. Inga generiska eller slumpmässiga ljud.

**Den riktiga julfinalen**
- Ett exceptionellt genomarbetat animerat julkort med personlig julhälsning från Robin.
- Gärna små återkopplingar till tidigare luckor och juläventyr.
- En stor animerad julklapp presenteras med texten: "God jul! Den sista julklappen väntar på dig. Titta i paketet under granen!"

#### Reward (**bekräftad** 2026-12-13) – HEMLIG
Fysisk present i paketet: en övernattning i Ullared för två och shopping på Gekås.

**Innehållet får INTE avslöjas i kalendern.** Det får därför bara stå här, aldrig i luckans JSON, API-svar, klientkod, bildnamn, alt-texter, julkortet eller voicelines.

### Kvalitetskrav
- Ska tillsammans med lucka 16 vara kalenderns mest genomarbetade upplevelse.
- Prioritera berättelse, humor, animationer, autentisk musik och ljuddesign, varierade interaktioner och ett minnesvärt avslut.
- Återanvänd befintlig funktionalitet där det går. Dynamisk adminhantering, bakåtkompatibilitet och fungerande progression.

### Att avgöra vid produktionsstart
- ~~Är bonusluckan samma sak som lucka 25?~~ Avgjort 2026-12-13: nej, de är två separata luckor. Spisanimationen (`spis`) hör till lucka 25.
- Servern får inte lämna ut att bonusluckan finns (antal luckor, API-svar, förladdade bilder) före överraskningen. Gäller bara den hemliga bonusluckan, inte lucka 25 och 31.

## Lucka 25 – Christmas Day
**Status: PLANNED** (idé från användaren 2026-12-13). Ingen produktion påbörjas förrän användaren ger produktionsstart.

**Omfattning:** cirka 5–7 steg som riktmärke. En kort, avkopplande och genomarbetad bonuslucka.

**Synlighet:** befintlig synlighet och upplåsning behålls. Inte beroende av att tidigare luckor slutförts.

### Koncept och berättelse
- Juldagsmorgon den 25 december.
- Efter gårdagens alla äventyr är det äntligen dags att koppla av.
- Snö utanför fönstret, varm choklad, julklappar och en sprakande brasa.
- Återanvänd den sparade originalanimationen med öppen spis, julstrumpor, paket och grön fåtölj (`spis`).
- Gärna små nostalgiska återblickar till tidigare luckor.

### Interaktiva moment
- Ett enklare adventure, exempelvis att utforska julrummet och hitta gömda julföremål.
- Ett lättsamt Christmas Day-quiz med 4–5 frågor.
- Gärna ett mindre observations- eller musikpussel.
- 1–2 korta, mysiga filmklipp med Christmas Day-tema. Undersök gärna klassiska julfilmer eller animerade kortfilmer.

### Design och ljud
- Klassisk, varm och romantisk julestetik.
- Lugn instrumental julmusik.
- Naturligt sprakande brasa och diskreta miljöljud.
- Mjuka animationer, levande ljus och snöfall.
- Inga onödiga voicelines eller slumpmässiga ljudeffekter.

### Avslutning och reward
Ett vackert animerat julkort med en personlig hälsning och önskan om en riktigt mysig juldag.

**Ingen ytterligare fysisk reward behövs.**

## Lucka 31 – New Year's Eve
**Status: PLANNED** (idé från användaren 2026-12-13). Ingen produktion påbörjas förrän användaren ger produktionsstart.

**Synlighet:** befintlig synlighet och upplåsning behålls. Inte beroende av att tidigare luckor slutförts.

### Berättelse och upplevelse
- Nyårsafton den 31 december 2026.
- Elegant och festlig nyårsestetik med svart, guld, champagne, glitter och fyrverkerier.
- En personlig återblick på året vi haft tillsammans.
- Ett mindre nyårsquiz och ett enklare adventure med nyårsförberedelser.
- Blicka framåt mot 2027.
- Uppmärksamma att det bara är två månader kvar till semestern, gärna med en animerad nedräkning.
- Avsluta med fyrverkerier och en personlig nyårshälsning.

### Ny återanvändbar funktion – Year in Review
En dynamisk slideshow-/recap-modul som kan konfigureras helt från adminvyn. Resultatet ska kännas som en personlig, genomarbetad årsfilm, inte ett vanligt bildspel.

**Mediahantering i admin**
- Stöd för cirka 20–100 bilder samt videoklipp.
- Massuppladdning av bilder.
- Drag and drop för att ändra ordningen.
- Individuell visningstid per bild.
- Global standardtid för samtliga bilder.
- Datum, rubriker och personliga bildtexter.
- Gruppering av bilder efter månad, resa eller händelse.
- Förhandsgranskning av individuella bilder och hela återblicken.
- Beskära och positionera bilder utan att originalfilen förändras.

**Visuell upplevelse**
- Mjuka filmiska övergångar.
- Ken Burns-effekter med långsam panorering och zoom.
- Crossfade och andra valbara övergångar.
- Varierade bildkompositioner.
- Stöd för både stående och liggande bilder.
- Snygga övergångar mellan månader och olika händelser.
- Undvik att ansikten eller viktiga delar av bilder beskärs felaktigt.

**Musik och video**
- Ett eller flera konfigurerbara musikspår.
- Musik som passar en nostalgisk, romantisk och stundtals glad återblick.
- Mjuka övergångar mellan musikspår.
- Individuell volymkontroll.
- Behålla eller stänga av originalljudet i videoklipp.
- Automatisk sänkning av bakgrundsmusiken när videoklipp med ljud spelas.

**Uppspelning**
- Spela upp, pausa, föregående och nästa.
- Spela upp hela återblicken igen.
- Visa diskret progression.
- Förladda kommande bilder och klipp utan att ladda samtliga 100 bilder samtidigt.
- Bra prestanda på mobil och desktop.
- Integrera med befintlig audioEngine.

### Avslutning
Övergå från årets sista bild till en festlig nyårsscen med fyrverkerier, musik och texten:

> Thank you for an amazing 2026.
> Here's to our next adventure in 2027!

Gärna en personlig hälsning från Robin.

### Tekniska krav
- Återanvändbar för framtida kalendrar, årsdagar, resor och andra tillfällen.
- Allt innehåll ska kunna ändras från admin.
- Personliga bilder och videoklipp ska skyddas av befintlig behörighetshantering.
- Använd placeholders tills användaren laddat upp årets riktiga bilder.
- Befintliga luckor får inte påverkas.

## Porträtt som användaren tar fram (lucka 16–20)
Format: kvadratiskt, minst 800×800, JPG eller PNG, ansikte och axlar i mitten, lugn bakgrund, ingen text. Samma stil inom varje lucka.

| Lucka | Behövs | Kan hämtas fritt |
|---|---|---|
| 16 | Molly, Arthur, Fred, George, Ginny, Errol (ugglan). Ron bara om han ska synas, han har ingen replik i utkastet | – |
| 17 | inga måste | Scrooge, Bob, Fred, Marley, Tiny Tim, Pojken ur gamla bokillustrationer (Leech, Rackham) |
| 18 | Doktorn (tionde), Trögl (snäll jätte), Borgmästare Bumla | Doktorn: råfoto finns. Spelaren har samma porträtt som i lucka 6 |
| 19 | inga måste | Tomten: vykort finns bland råfilerna |
| 20 | Jack, Sally, Borgmästaren, Zero (friställd på genomskinlig bakgrund) | Jack, Sally och Zero: bara foton av utklädda och pynt |

## Redan använt (undvik att upprepa)
Upplägget *samtal → film → samtal → pussel → quiz → poäng → samtal → julkort* finns med små variationer i lucka 8, 10, 11, 12, 13 och 14. Bryt det.

| Lucka | Tema | Huvudmoment | Quiz |
|---|---|---|---|
| 2 | Greveholm | rebusar, pussel, kista | nej |
| 3 | Albert & Herbert | filmfrågor, gåva | ja |
| 4 | Kunglig julförväxling | rebusar, logik, kista | nej |
| 5 | Hogwarts | sortering, trolldryck, trollformler, karta | nej |
| 6 | Doctor Who | förgrenade samtal, rebusar, filmfrågor, sekvens | ja |
| 7 | Trolltider | samtal, rebus | nej |
| 8 | Mr. Bean | hyllpussel | ja |
| 9 | Shrek | logik, rebus, pynta granen | nej |
| 10 | Ensam hemma | planritning | ja |
| 11 | Hogwarts | karta med rutt, memory | ja |
| 12 | Krampus | logik, sekvens | ja |
| 13 | Lucia | hyllpussel | ja |
| 14 | Åsgränd | gissa katten, leta i ljusskenet | ja |
| 15 | Liseberg | quiz | ja |

- **Lite använda moduler:** `memory`, `guess`, `find`, `sorting`, `potion`, `spells`, `map`, `sequence`. `choice` är aldrig använd.
- **Quiz i 10 av 14 luckor, i alla sedan lucka 10:** högst ungefär var tredje ny lucka bör ha quiz.

## Gemensamma tekniska behov
| Behov | Status |
|---|---|
| Spärr och liggare för ElevenLabs-credits per lucka | klar; kostnad per tecken och sekund är uppskattad tills första riktiga körningen |
| Sceneffekter (`stage.effects`) redigeras i admin bara som rå JSON; formulärfält önskvärda | öppen, görs i första `grund` om en ny lucka använder effekter |

## Lucka 18: saknade originalspår (2026-12-16)

Önskad musik från David Tennants era (Murray Gold, © BBC). Inget av spåren finns i mediebiblioteket eller bland användarens filer. Lägg in när användaren har filerna (privat bruk).

| Saknat spår | Tänkt plats | Tills vidare |
|---|---|---|
| The Doctor Forever | TARDIS och ankomst (steg 2–4) | I Am the Doctor |
| All the Strange, Strange Creatures | Det stora skuttet (steg 16) | I Am the Doctor |
| The Doctor's Theme | Mysteriet och grottan (steg 5, 11–15) | Come Along Pond |
| The Runaway Bride | Gångköping (steg 7–10) | Christmas Dinner |
| Song for Ten | Dansen (steg 17) | Abigail's Song |
| The Stowaway | Hemresan (steg 18–20) | Halfway out of the Dark |
