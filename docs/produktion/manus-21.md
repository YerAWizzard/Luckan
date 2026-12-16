# MANUS lucka 21 – Svensson Svensson: Gustavs julkaos (2026-12-14)

Gäller före planeringen i backloggen. Byggklart: steg, moduler, repliker, ljud och knappar står nedan. Status i backloggen är PLANNED: inget byggs förrän användaren gett produktionsstart och godkänt den röda tråden.

**Röd tråd (fem meningar):** Måndag den 21 december sitter Gustav i soffan med kaffe och pepparkakor och är säker på att julen är under kontroll. Lena kommer hem med kassarna, och det visar sig att han har glömt nästan allt han lovat, och dessutom att Lina ska till stallet om en halvtimme. Spelaren räddar inköpslistan, hittar Linas stallgrejer och följer Max ledtrådar till bilnycklarna, så att familjen kommer iväg. I stallet får Gustav mocka medan Lina rider, och spelaren hjälper honom att överleva det. Hemma sjunker Gustav äntligen ner i soffan, och precis då kommer Lena med lista nummer två.

**Spelarens insats driver handlingen:** varorna i steg 2 räddar julmaten, grejerna i steg 4 gör att Lina kan rida, nycklarna i steg 6 startar bilen i steg 8 (`[ljud: nycklar]` när Gustav tar dem). Löpande skämt: Gustav säger "Det är under kontroll" i steg 1, 3, 5 och 11, och det är det aldrig.

**Form:** tema `standard` (inget Svensson-tema finns; 90-talskänslan bärs av bilderna), 12 steg. Svenska repliker, inga undertexter. Inga spelarrepliker. Figurer: Gustav, Lena, Lina, Max (`appear` där de kliver in).
**Spelaren gör något:** steg 2, 4, 6, 7, 9, 10, 12. Aldrig två berättelsesidor i rad.
**Berättaren:** högst en till två korta rader per scen.
**Bilder:** serieporträtt av Gustav, Lena, Lina och Max (användaren tar fram, se backloggens porträttavsnitt), annars placeholder och rad nedan.

## Acceptanskriterier
- [ ] Röda tråden godkänd av användaren före bygge
- [ ] Gustavs "under kontroll" återkommer och betalas av i sista scenen
- [ ] Nycklarna från steg 6 nämns och hörs i steg 8
- [ ] Inga ljud utan koppling till något som syns eller händer; stalljuden provlyssnade av användaren
- [ ] Julkortet: animerat, humoristiskt, från familjen Svensson

## Steg
### 1 `soffan` story/conversation med `stage` – "Under kontroll"
Bild: vardagsrum med soffa, julgran, 90-tal. Musik `sv-jul-igen`, atmosfär `forort-vinterkvall` (svag, `floor` lågt). `stage.effects`: `warm`. Cast Gustav (left), Lena (right, appear). Knapp **Läs listan**
> Måndag den 21 december. Tre dagar kvar. Gustav har det bra. [visa: 3]
> Gustav: Kaffe. Pepparkaka. Tystnad. Så här ska en jul kännas. [ljud: klocka-tick]
> Gustav: Allt är under kontroll.
> [ljud: dorr-stangs] [ljud: kassar]
> Lena: Gustav? Har du köpt skinkan?
> Gustav: Skinkan … ja. Nästan. I tanken.
> Lena: Och senapen, glöggen och julklappen till din mamma?
> Gustav: Lena, jag har det under …
> Lena: Men Gustav, jag sa ju det! Det står på listan som du satt på kylskåpet!
> Gustav: Jaja, men nu löser vi det här! [ljud: harkla]

### 2 `listan` bins – "Rädda julhandlingen"
Bild: köksbänk med kassar. intro/text: *Lena har handlat det hon hann. Sortera allt som kommer på bänken: in i kylen, in i skafferiet, eller tillbaka till affären med Gustav.*
Lådor: `Kylskåpet`, `Skafferiet`, `Gustav får åka tillbaka`.
| Sak | Låda | reply | Ljud |
|---|---|---|---|
| Julskinka | Kylskåpet | Lena: Den ska hålla till julafton. Rör den inte, Gustav. | `duns` |
| Sill i tre smaker | Kylskåpet | Gustav: Tre? Vem behöver tre? Lena: Du. Varje år. | – |
| Glögg | Skafferiet | Gustav: Den här tar jag hand om. Lena: Nej. | `kj-klirr` |
| Pepparkaksdeg | Kylskåpet | Den är redan lite mindre än när den köptes. | – |
| Senap, fel sort | Gustav får åka tillbaka | Lena: Det står ju "skånsk". Gustav: Det är skånskt. Det är skånskt *gult*. | `kassar` |
| Rödkål på burk | Skafferiet | Lena: Mamma gör egen. Vi säger ingenting. | – |
| Tomteluva, barnstorlek | Gustav får åka tillbaka | Gustav: Den passar. Om man inte andas. | `prassel` |
| Julklapp till farmor: en strykjärnshållare | Gustav får åka tillbaka | Lena: Det var den hon fick förra året. | `prassel` |
wrongLines: *Lena tittar på dig. Sedan på Gustav. Mest på Gustav.* · *Gustav: Det var nära. Det var nästan rätt.*
found: *Bänken är tom. Listan är räddad. Gustav har två ärenden kvar, och han vet inte om dem än.* Knapp **Det ringer från övervåningen**

### 3 `stallet-glomt` story/conversation – "Lina ska till stallet"
Cast Gustav (left), Lina (right, appear), Max (right, appear). Musik `sneaky` låg. Knapp **Hjälp Lina packa**
> Lina: Pappa, du skulle skjutsa mig till stallet halv tre. Det är kvart över.
> Gustav: Halv tre? I dag? Det är ju under kont …
> Lina: Och jag hittar inte hjälmen. Eller stövlarna. Eller någonting.
> Gustav: Max, har du sett Linas grejer?
> Max: Jag? Nej. Varför skulle jag ha sett något? [ljud: fniss]
> Max ler. Det är aldrig ett gott tecken. [visa: 2]

### 4 `hallen` find (`mode: drift`, ljus bild) – "Linas stallgrejer"
Bild: hallen, full av ytterkläder, skor och julpynt. intro: *Allt ligger någonstans i hallen. Hitta Linas grejer innan klockan blir halv tre.*
| Sak | Ledtråd | Svar | Ljud |
|---|---|---|---|
| Ridhjälmen | Den sitter på fel huvud. | Den satt på julgranstoppen. Max tyckte att den behövde skydd. | `pynt-klirr` |
| Ridstövlarna | Stå i dem, inte i dem. | De stod i paraplystället, med två paraplyer i. | `duns` |
| Handskarna | Varma och lite för stora. | Gustav hade dem på sig. Han trodde att de var hans. | – |
| Ridspöet | Det är inte en antenn. | Det satt i tv:n. Bilden blev faktiskt bättre. | `kj-klick` |
| Hästgodiset | Någon har redan smakat. | Påsen är halvfull. Gustav har sockersmak om munnen. | `prassel` |
Decoys: `Gustavs golfhandskar` *Gustav: De där rör ingen.* · `Lenas pulsklocka` *Fel sport, fel person.*
found: *Allt är packat. Nu behövs bara bilnycklarna.* Knapp **Var är nycklarna?**

### 5 `nycklarna` story/conversation – "Max har ett system"
Cast Gustav (left), Max (right), Lena (right, appear). Knapp **Följ ledtrådarna**
> Gustav: Nycklarna hänger alltid på kroken. Kroken är tom. [ljud: nycklar]
> Max: Om man ska ha bilnycklarna, får man lösa min skattjakt.
> Gustav: Max, vi har inte tid med …
> Lena: Gustav. Det var du som lärde honom det. Förra julen.
> Gustav: … Bra. Jättebra. Allt är under kontroll. [ljud: harkla]

### 6 `skattjakten` explore – "Max ledtrådar"
Bild: genomskärning av huset eller köket mot vardagsrummet. Cast Max (left), Gustav (right). `labels: false` (frågetecken tills besökt). Alla `required`.
| Plats | Samtal (`text`) | Ljud | Ledtråd (`clue`) |
|---|---|---|---|
| Kylskåpet | Gustav: En lapp i smöret. "Där pappa sover på dagen." Gustav: Jag sover inte på dagen. Jag vilar ögonen. | `kj-dorr` | Där pappa vilar ögonen |
| Soffan | Gustav: Under kudden. "Där det ringer men ingen svarar." Max: Mormors telefon. | `kj-papper` | Där det ringer men ingen svarar |
| Telefonen i hallen | Max: Kolla luren. Gustav: "Där det är kallt men inte i kylen." | `dorrklocka` (kort) | Kallt men inte i kylen |
| Tvättkorgen | Gustav: Varför tvättkorgen? Max: Den låg bara bra till. Här finns inget. | – | (ingen, en blindväg) |
slutfråga `final`: *Var har Max gömt nycklarna?* Alternativ: **I snölyktan på trappan** ✔ / I frysen / I Gustavs toffel / I julgranen. right: *Max: Det tog bara fyrtio minuter. Ni var bättre än pappa.* wrong: *Max: Kallt, men inte i kylen. Tänk ute.*
found: *Nycklarna är iskalla och har en liten snögubbe på sig.* `[ljud: nycklar]` Knapp **Till bilen**

### 7 `klippet` video – "Klassiskt Svensson"
Klipp ur Svensson Svensson där Gustav kör bil eller får skulden (YouTube-id ur researchkortet, `fit`, `clipStart`/`clipEnd` ca 60–90 s). Text: *Gustav har kört familjen förut. Det har inte alltid gått som han tänkt.* Knapp **Framme i stallet**

### 8 `stallet` story/conversation med `stage` – "Gustav får en grep"
Bild: stallgång med boxar, vintereftermiddag. Musik `accordion` låg, ny atmosfär stall (saknas, se Ljud). Cast Gustav (left), Lina (right). Knapp **Börja mocka**
> Gustav vrider om nyckeln. Bilen startar på första försöket, vilket ingen räknat med. [ljud: nycklar] [visa: 3]
> Lina: Pappa, du får hjälpa Agneta med boxarna medan jag rider. Det sa du ja till i somras.
> Gustav: Det minns jag inte.
> Lina: Nej. Men Agneta gör det. [ljud: hast-frust]
> Gustav: Hej, häst. Jag heter Gustav. Jag är egentligen ledig.
> Hästen nyser på honom. [ljud: hast-nys]

### 9 `mockningen` toss – "Gustavs stalltjänst"
Bild: box, skottkärra framför. `itemMediaId`/`items`: Grepen med halm, Höbal, Morot, Vattenhink. `throws: 6`, `goal: 4`, `zone {from: 55, to: 75}`, `unit: m`, `range: 6`, `speed: 2`.
lines: short *Gustav: Det var en uppvärmning.* · hit *Rakt i kärran. Gustav tittar runt för att se om någon såg.* · long *Det landade i nästa box. Hästen där ser förvånad ut.*
sounds: throw `kj-boing` (byt mot halmprassel om det finns), hit `duns`, miss `hast-gnagg`.
found: *Fyra fulla kärror. Gustav har halm i håret och ett nytt sätt att se på hästar.* Knapp **Hem igen**

### 10 `forhoret` quiz – "Lena förhör" (`shuffle: true`, `firs: false`, 4 frågor)
Inramning i `phoneIntro`/intro: Lena förhör Gustav i bilen hem för att se om han är vaken. Alla fakta kontrolleras av `rutin` i research före bygge.
1. *Vem spelar Gustav?* **Allan Svensson** / Claes Månsson / Johan Ulveson / Peter Haber (*Samma efternamn som familjen.*) – *Gustav Svensson spelas av Allan Svensson.*
2. *Vem spelar Lena?* **Suzanne Reuter** / Lena Endre / Pernilla August / Helena Bergström (*Hon heter som sin roll i förnamn, nästan.*) – *Suzanne Reuter.*
3. *Vilket år började serien?* **1994** / 1989 / 1999 / 2002 (*Mitt i 90-talet.*) – *Första säsongen sändes i SVT 1994.*
4. *Vad säger Lena oftast till Gustav?* **"Men Gustav!"** / "Nu tar vi det lugnt." / "Du har rätt." / "Vad smart." (*Den vanligaste repliken i huset.*) – *Gustav: Det stämmer inte. Lena: Men Gustav!*
Poängsteg som i lucka 14 om motorn kräver det. Knapp efter quizet **Soffan väntar**

### 11 `lista-tva` story/conversation med `stage` – "Lista nummer två"
Samma vardagsrum som steg 1. Musik `sv-jul-igen`. `stage.effects`: `warm`. Cast Gustav (left), Lena (right, appear). Knapp **Öppna julkortet**
> Gustav: Skinkan i kylen. Lina på hästen. Nycklarna på kroken. [ljud: nycklar]
> Gustav: Allt. Är. Under. Kontroll. [ljud: klocka-tick]
> Han sätter sig. Soffan suckar. [ljud: duns] [vänta: 1]
> Lena: Gustav? [ljud: prassel]
> Lena: Lista nummer två. Granen, glasskålarna och din mamma vill bli hämtad i morgon klockan sju.
> Gustav: … Sju?
> Lena: Men Gustav, jag sa ju det.

### 12 `kortet` reward – "God jul från familjen Svensson"
greeting: `button` **Öppna kortet**, titel *God jul önskar Gustav, Lena, Lina och Max*, bild familjen framför granen (utbytbar), `snow` i fönstret, `twinkle` på granen, `stage`: Gustav sover i soffan (`idle: breathe`), Max smyger förbi med en tomteluva (`enter: left`, `idle: sway`), Lina vinkar (`idle: wave`). `lines` (röster): *Gustav: Allt är under kontroll.* · *Lena: Men Gustav!* · *Max: Jag har gömt något till dig också.* · *Lina: God jul från stallet!*. `ambience` ingen; musik `sv-jul-igen`.
closing: *Vissa jular går som planerat. De flesta går som hos Svenssons. God jul, och hoppas att din lista är kortare.* footer *3 dagar kvar till julafton!* `redeemable: false`. Ridupplevelse ej bekräftad, ingår inte.

## Ljud
Finns i `EFFECTS`/lokala: `klocka-tick`, `dorr-stangs`, `kassar`, `harkla`, `duns`, `prassel`, `kj-klirr`, `kj-klick`, `kj-dorr`, `kj-papper`, `kj-boing`, `pynt-klirr`, `fniss`, `nycklar`, `dorrklocka`. Atmosfär `forort-vinterkvall`.
**Saknas, skapas och provlyssnas av användaren före bygge:** `hast-frust` (häst som frustar), `hast-nys` (häst som nyser, komiskt), `hast-gnagg` (kort gnäggning), atmosfär `stall` (hästar som tuggar, hovar mot trä, svag vind). Inga andra nya ljud.

## Röster (Piper i version 1, svenska)
Gustav (ca 24 repliker), Lena (ca 12), Lina (4), Max (6). Filen `server/src/voice/lucka21.ts`. Genereras inte förrän produktionsstart.

## Saknade bilder
| Bild | Steg | Bildbeskrivning för generering | Format | Placeholder | Status |
|---|---|---|---|---|---|
| Vardagsrum 90-tal | 1, 11, 12 | Swedish 1990s suburban living room at Christmas, beige sofa, pine bookshelf, decorated tree, coffee cup and gingerbread on table, warm lamp light, no people, no text | 16:9, minst 1600 px | tom bakgrund | saknas |
| Köksbänk med kassar | 2 | 1990s Swedish kitchen counter with paper grocery bags, fridge with magnets, winter afternoon light, no people | 16:9 | tom | saknas |
| Hallen | 4 | Cluttered Swedish family hallway, coats, boots, umbrella stand, small Christmas tree, mirror, daylight, no people | 16:9 | tom | saknas |
| Huset i genomskärning | 6 | Cutaway view of a Swedish suburban house interior, kitchen, living room, hallway with phone, laundry basket, snowy front step with snow lantern, no people | 16:9 | tom | saknas |
| Stallgång | 8, 9 | Swedish riding stable aisle in winter, wooden stalls, horses looking out, hay, wheelbarrow, soft daylight | 16:9 | tom | saknas |
| Porträtt Gustav, Lena, Lina, Max | alla | användaren tar fram | friställd PNG | streckad initial | saknas |
| Sakbilder steg 2, 4, 9 | 2, 4, 9 | friställda föremål (skinka, sill, glögg, ridhjälm, stövlar, grep, höbal …) | PNG | bara namn | saknas |

## Komplettering 2026-12-16 (natt, efter lärdomarna från lucka 16)
- Julkortet: de fyra hälsningarna låg på en enda stum rad. Nu en dialog med röst (Gustav, Lena, Max, Lina; Piper nst −2/+4/+3/+6) och familjens porträtt. Slutraden och hälsningen är kvar.
- Max två repliker i skattjaktens slutfråga fick röst.
- Kontrollerat: alla repliker har röst, import. Ej granskat: ljud, layout. Kvar sedan tidigare: höbal och vattenhink saknas som bilder i stallet.

## Kvalitetspass 16 dec
- `narratorVoice` på alla berättarsteg (Piper nst). Övergångar: bins slutar med fotsteg från övervåningen, find slutar vid den tomma nyckelkroken, skattjakten får Max inledning och Gustavs "Bilen. Nu. Alla.", videon presenteras som bilfärden, mockningen får Linas syfte (fyra kärror) och slutrad hemma i soffan, quizet blir Lenas förhör hemma (cast Lena, Gustav). Billjud `skapbil-start`, hästens nysning `kr-nysning`.
- Bins: cast Gustav/Lena; tre svar med två talare i samma rad skrevs om till en talare, fyra nya rader med röst (helradsnyckel).
- Julkortet: `backdropMediaId` Sv21Rum, konfetti. Ingen present (julhälsning), ingen påhittad.
- Kvar: porträtt Lena/Lina/Max ej kontrollerade, höbal/vattenhink-bilder. Ej visuellt granskat.
