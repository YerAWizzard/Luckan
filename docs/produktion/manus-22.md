# MANUS lucka 22 – Elf: Return to the North Pole (2026-12-14)

Gäller före planeringen i backloggen. Byggklart: steg, moduler, repliker, ljud och knappar står nedan. Status i backloggen är PLANNED: inget byggs förrän användaren gett produktionsstart och godkänt den röda tråden.

**Röd tråd (fem meningar):** Ett år efter filmen tar Buddy med Jovie, lilla Susie, Walter, Emily och Michael hem till Nordpolen för att visa dem världens mest juliga jul. Spelaren leder familjen samma väg som Buddy gick till New York, fast baklänges, och hjälper honom att klä verkstadens gran. Buddys hjälp blir för mycket: nissarna är utslitna, julandan sjunker och Clausometern står nära noll två dagar före julafton. Familjen sjunger tillsammans, spelaren spelar bjällrorna, och tomtens släde lyfter på provflygningen. Kvällen slutar med Buddys egen julmiddag av spaghetti, sirap och godis, och ett presentkort till en filmkväll med obegränsat godis.

**Spelarens insats driver handlingen:** vägen i steg 2 tar familjen fram; granen i steg 5 är det Buddy "överdekorerar" (han hänger på 400 kulor till efter steget, vilket startar problemet); bjällrorna i steg 7 är julandan som får släden att lyfta i steg 8; köket i steg 9 är middagen i steg 11.

**Form:** tema `cartoon` (färgglatt, lekfullt), 12 steg. Engelska repliker (egna, inte citat) med `[undertext: …]`, svensk berättartext. Inga spelarrepliker. Susie är ett spädbarn: bara ljud (`[ljud: fniss]`), ingen röst.
**Spelaren gör något:** steg 2, 3, 5, 7, 9, 10, 12. Aldrig två berättelsesidor i rad.
**Berättaren:** högst en till två korta rader per scen.
**Bilder:** varierade miljöer (godisskog, verkstad, tomtens kontor, kök, matsal), inte samma bakgrund två gånger i rad.

## Acceptanskriterier
- [ ] Röda tråden godkänd av användaren före bygge
- [ ] Clausometern syns (bild + `stage`) i steg 6 och 8 och stiger efter spelarens bjällror
- [ ] 2–3 filmklipp som återblickar till förra julen
- [ ] Ljud bara på det som syns: papper, pynt, bjällror, släde, kök
- [ ] Reward-scenen: godisbuffé, animerat presentkort, Buddys replik om socker; `redeemable: true`, ingen utgångstid

## Steg
### 1 `ankomst` story/conversation med `stage` – "Hem till Nordpolen"
Bild: snöig Nordpol med verkstaden i fjärran. Musik `bells`, atmosfär `slade-vind-loop` (svag). `stage.effects`: `snow`, `glow` på `ljus`. Cast Buddy (left), Jovie (right), Walter (right, appear), Michael (left, appear). Knapp **Visa vägen**
> 22 december. Ett år efter förra julen. [visa: 2]
> Buddy: Everybody ready? This is the best day of my life! [undertext: Är alla redo? Det här är den bästa dagen i mitt liv!]
> Jovie: You said that yesterday. And the day before. [undertext: Det sa du i går. Och i förrgår.]
> Buddy: And I meant it every time! [undertext: Och jag menade det varje gång!] [ljud: julbjallror]
> Walter: Buddy, how exactly do we get there? There's no airport. [undertext: Buddy, hur kommer vi dit egentligen? Det finns ingen flygplats.]
> Buddy: Same way I came, just backwards! [undertext: Samma väg som jag kom, fast baklänges!]
> Michael: Through the Lincoln Tunnel? [undertext: Genom Lincolntunneln?]
> Buddy: First stop! [undertext: Första stoppet!] [ljud: fniss]

### 2 `vagen` map `route` – "Resan till Nordpolen"
Bild (`figureMediaId`): illustrerad karta från New York till Nordpolen. `start`: New York. Platser: Lincolntunneln, Sea of Swirly Twirly Gumdrops, Candy Cane Forest, Seven Levels, Snöflingans bro, Nordpolen, samt blindvägar Isbergsvägen och Pepparkaksträsket. `route`: New York → Lincolntunneln → Sea of Swirly Twirly Gumdrops → Candy Cane Forest → Seven Levels → Nordpolen. `trails`: första biten. `clues`: *Buddy: Tunnel first, it's the scary part.* · *Gumdrops come before candy canes. Always.* · *The forest has seven levels. You go through all of them, no shortcuts.* · *Never step on the gingerbread. It's someone's house.*
Knapp **Framme!**

### 3 `aterblick` video – "Förra julen"
Klipp 1 ur Elf, Buddys resa genom godisskogen och tunneln (YouTube-id ur researchkortet, `fit`, utsnitt ca 40–70 s). Text: *Förra året gick Buddy samma väg åt andra hållet. Det tog honom en natt och ett helt paket tuggummi.* `bonus`: klipp 2, Buddy möter New York (valfritt). Knapp **In i verkstaden**

### 4 `verkstaden` story/conversation – "Papa Elf"
Bild: verkstaden full av nissar och leksaker. Musik `circus` låg, atmosfär `kj-kok-loop` byts mot verkstadsljud om det finns, annars ingen. Cast Buddy (left), Papa Elf (right, appear), Jovie (left). Knapp **Klä granen**
> Papa Elf: Buddy! You brought the whole family! [undertext: Buddy! Du tog med hela familjen!]
> Buddy: Papa, this is Susie. She's a quarter elf. On the inside. [undertext: Pappa, det här är Susie. Hon är en fjärdedels nisse. Inuti.]
> Susie fnissar. [ljud: fniss]
> Papa Elf: The workshop tree isn't dressed yet. Would you … [undertext: Verkstadens gran är inte klädd än. Skulle du …]
> Buddy: YES! [undertext: JA!] [ljud: pynt-klirr]
> Jovie: He'll need help. He always needs help. [undertext: Han behöver hjälp. Han behöver alltid hjälp.]

### 5 `granen` puzzle `tree` – "Verkstadens gran"
Bild: verkstadens stora gran, oklädd. 7 platser (topp, 2+2+... , under granen). Saker: Stjärnan, Godisstången, Snögloben, Leksakståget, Pappersnissen (Buddys egen), Spaghettiknippet (Buddy insisterar), Paketet till tomten. Ledtrådar (Buddy och Papa Elf), t.ex. *Star on top. Obviously.* · *The train goes under the tree, where trains belong.* · *Buddy's paper elf sits right below the star, so it can see.* · *The spaghetti must hang next to the candy cane. They're friends.* · *Santa's gift is never hung. It sits.* Facit skrivs i bygget mot granens platser.
Figur som kommenterar: cast Buddy. `okLine`: *Buddy: It's perfect! [undertext: Den är perfekt!] [ljud: pynt-klirr]* / *Buddy: Now it just needs four hundred more ornaments. [undertext: Nu behövs bara fyrahundra kulor till.]* `failLines`: *Buddy: Hmm. The spaghetti looks lonely. [undertext: Hm. Spaghettin ser ensam ut.]* · *Papa Elf: Gently, Buddy. Gently. [undertext: Varsamt, Buddy. Varsamt.]*
Knapp **Någonting surrar**

### 6 `clausometern` story/conversation med `stage` – "Julandan sjunker"
Bild: tomtens kontor med Clausometern på väggen. `stage.effects`: `quake` på `pang`, `dark` svagt på `morker`. Musik `tension` låg. Cast Santa (right, appear), Buddy (left), Walter (left, appear). Knapp **Spela bjällrorna**
> Buddy hängde fyrahundra kulor till. Sedan sexhundra. [ljud: pynt-klirr] [visa: 2]
> Nissarna har inte sovit på två dagar. En av dem sover i en låda. [ljud: kr-snoras]
> Santa: Buddy, the Clausometer. Look. [undertext: Buddy, Clausometern. Titta.] [scen: pang] [ljud: tardis-larm]
> Santa: Two days to Christmas and the spirit is almost gone. The sleigh won't fly on this. [undertext: Två dagar kvar och julandan är nästan slut. Släden flyger inte på det här.]
> Buddy: That's my fault. I helped too much. [undertext: Det är mitt fel. Jag hjälpte för mycket.] [scen: morker]
> Walter: Then we help differently. What raises it? [undertext: Då hjälper vi på ett annat sätt. Vad får den att stiga?]
> Jovie: Singing. Loud, for everyone to hear. Bells too. [undertext: Sång. Högt, så att alla hör. Och bjällror.]

### 7 `bjallrorna` sequence (`toneStyle: klocka`) – "Bjällrorna"
Bild: släden i stallet med renar. `speaker`: Buddy. 3 omgångar (`sequences` 3, 4, 5 toner), `tones` 5. `lines`: intro *Buddy: I play, you play it back. Louder every time! [undertext: Jag spelar, du spelar efter. Högre varje gång!]* · efter omgång *Jovie: It's moving! The needle's moving! [undertext: Den rör sig! Visaren rör sig!]* · fel *Buddy: Close! Bells are forgiving. [undertext: Nära! Bjällror förlåter.]* · klart *Santa: Ho ho … HO! [undertext: Ho ho … HO!]* `roundSound` `julbjallror`, `wrongSound` `boing`. Knapp **Provflygning**

### 8 `lyftet` story/conversation med `stage` – "Släden lyfter"
Bild: släden över verkstadstaket. `stage.effects`: `snow`, `glow` på `lyft`, `burst` på `lyft`. Musik `triumph`. Cast Santa (right), Buddy (left), Michael (left). Knapp **Middag!**
> Hela Nordpolen sjunger. Walter sjunger falskt, men högt. [ljud: applad]
> Santa: Full spirit. Hold on to your hats. [undertext: Full julanda. Håll i hattarna.] [scen: lyft] [ljud: julbjallror]
> Michael: We're flying. Dad, we're actually flying! [undertext: Vi flyger. Pappa, vi flyger faktiskt!] [ljud: glidflojt]
> Buddy: Best. Day. Of my life. [undertext: Bästa. Dagen. I mitt liv.]
> Jovie: Again? [undertext: Igen?]
> Buddy: Every time. Now, who's hungry? [undertext: Varje gång. Nu, vem är hungrig?]

### 9 `koket` bins – "Buddys kök"
Bild: Nordpolens kök, kastruller och godisburkar. Lådor: `I spaghettin`, `I såsen`, `På toppen`, `Jovie säger nej`. Text: *Buddy lagar middag åt alla. Lägg sakerna där Buddy vill ha dem, utom det som Jovie stoppar.*
| Sak | Låda | reply | Ljud |
|---|---|---|---|
| Spaghetti | I spaghettin | Buddy: The base of every good meal. | `kj-kok` |
| Lönnsirap | I såsen | Buddy: One bottle. Per person. | `sugpropp` |
| Godisstänger | På toppen | Buddy: Crushed, for crunch. | `kj-klirr` |
| Marshmallows | I såsen | Buddy: They melt into happiness. | – |
| M&M's | På toppen | Buddy: The colorful vegetables. | – |
| Pop-Tarts | I spaghettin | Buddy: Folded in, like lasagna. | – |
| Ketchup | Jovie säger nej | Jovie: There is a line, Buddy. | `boing` |
| Broccoli | Jovie säger nej | Buddy: Why would anyone? Jovie: For once, I agree. | `boing` |
(repliker får `[undertext: …]` i bygget.) wrongLines: *Buddy: Interesting choice! Wrong, but interesting.* · *Papa Elf hostar diskret.* found: *Middagen är klar. Den lyser.* Knapp **Ett kort quiz vid bordet**

### 10 `bordsquiz` quiz – "Buddys frågor" (`shuffle: true`, `firs: true`, 4 frågor)
Fakta kontrolleras av `rutin` före bygge.
1. *Vilka är nissarnas fyra näringsgrupper?* **Godis, godisstänger, godismajs och sirap** / Kakor, mjölk, godis och snö / Spaghetti, sirap, glass och kaffe / Pepparkakor, glögg, gröt och skinka (*Allt är sött.*) – *Buddy: A balanced diet.*
2. *Var arbetade Walter?* **På ett bokförlag** / På en leksaksfabrik / På ett varuhus / På en bank (*Han tryckte barnböcker.*) – *Greenway Press, i Empire State Building.*
3. *Vad jobbade Jovie med när Buddy träffade henne?* **Hon var tomtenisse på varuhuset** / Servitris / Sångerska på en klubb / Lärare (*Gimbels.*) – *Och hon sjöng i duschen.*
4. *Vem spelar Buddy?* **Will Ferrell** / Jim Carrey / Steve Carell / Ben Stiller (*Han är väldigt lång för att vara nisse.*) – *Will Ferrell, 2003, regi Jon Favreau.*
Poängsteg som i lucka 14 om motorn kräver det. Knapp **Kvällen vid bordet**

### 11 `middagen` story/conversation med `stage` – "Familjemiddag"
Bild: långbord i Nordpolens matsal, alla samlade. Musik `merry-christmas`. `stage.effects`: `warm`, `snow` i fönstret. Cast Buddy (left), Walter (right), Papa Elf (right), Jovie (left). Knapp **Buddy har en överraskning**
> Walter: I've eaten in the best restaurants in New York. [undertext: Jag har ätit på de bästa restaurangerna i New York.]
> Walter: This is … the sweetest thing I've ever eaten. [undertext: Det här är … det sötaste jag någonsin ätit.] [ljud: sugpropp]
> Papa Elf: He means it kindly, Buddy. [undertext: Han menar det snällt, Buddy.]
> Buddy: I know. Last year he didn't even know my name. [undertext: Jag vet. I fjol visste han inte ens vad jag hette.]
> Susie fnissar och har sirap i håret. [ljud: fniss]
> Buddy: One more thing. A present. For someone very special. [undertext: En sak till. En present. Till någon alldeles särskild.] [ljud: prassel]

### 12 `filmkvallen` reward – "Buddy's Christmas Movie Night"
greeting: `button` **Öppna Buddys present**, titel *Merry Christmas from the North Pole*, bild godis- och snacksbuffé framför en filmduk (utbytbar). `stage`: Buddy framför bufféen (`idle: dance`), godisstänger, popcorn och godispåsar faller in (`enter: drop`, `burst`), `snow`, `twinkle`. `intro`: *Buddy: I made a small snack table. [undertext: Jag gjorde ett litet snacksbord.]* → bufféen fäller ut → *Buddy: Okay, it's not small. It's the size of the workshop. [undertext: Okej, det är inte litet. Det är lika stort som verkstaden.]* `lines` (slumpade): *Buddy: The doctor said one candy a day. I said, one candy … per minute? [undertext: Doktorn sa ett godis om dagen. Jag sa: ett godis … per minut?]* · *Jovie: Pick a movie. Any movie. Except the one he's seen forty times. [undertext: Välj en film. Vilken som helst. Utom den han sett fyrtio gånger.]* Musik `merry-christmas`, `sounds`: `smallkaramell`, `prassel`.
gift: title **Buddy's Christmas Movie Night**, text: *En julfilmskväll med valfri julfilm, obegränsat godis och snacks och valfri hämtmat. Robin tar emot beställningen och hämtar allt från godisbutiken och restaurangen.*
voucherTitle *Buddy's Christmas Movie Night* · voucherSubtitle *Från Buddy och familjen på Nordpolen* · voucherText *Valfri julfilm, obegränsat godis och snacks och valfri hämtmat. Robin hämtar allt.* · giltighet: ingen (Ingen utgångstid). `redeemable: true`. footer *2 dagar kvar till julafton!*

## Ljud
Finns i `EFFECTS`/lokala: `julbjallror`, `fniss`, `pynt-klirr`, `kr-snoras`, `tardis-larm`, `applad`, `glidflojt`, `boing`, `sugpropp`, `prassel`, `smallkaramell`, `kj-kok`, `kj-klirr`. Atmosfär `slade-vind-loop`.
**Provlistas för användaren:** `tardis-larm` som Clausometerns larm (byts mot en liten mekanisk ringklocka om det låter fel; saknas i så fall och skapas). Inga andra nya ljud.
Musik: lucka-egna spår ur `TRACKS` (`bells`, `circus`, `tension`, `triumph`, `merry-christmas`). Filmmusik från Elf (John Debney) bara om användaren har en egen fil (`own: true`, `protected/elf/`).

## Röster (Piper i version 1, engelska)
Buddy (ca 26 repliker), Jovie (7), Papa Elf (5), Santa (4), Walter (4), Michael (2). Susie: bara ljud. `server/src/voice/lucka22.ts`. Genereras inte förrän produktionsstart.

## Saknade bilder
| Bild | Steg | Bildbeskrivning för generering | Format | Placeholder | Status |
|---|---|---|---|---|---|
| Nordpolen i snö | 1 | Whimsical North Pole village in deep snow, colorful workshop with candy-striped chimneys, warm windows, twilight, playful storybook style, no text | 16:9, minst 1600 px | tom | saknas |
| Karta NY–Nordpolen | 2 | Illustrated whimsical map from New York skyline to the North Pole: tunnel, sea of gumdrops, candy cane forest with seven levels, ice bridge, gingerbread swamp, no labels | 16:9 | tom | saknas |
| Verkstaden | 4, 5 | Bustling elf workshop interior, toy shelves, conveyor belts, a tall undecorated fir tree in the middle, bright colors | 16:9 | tom | saknas |
| Tomtens kontor med Clausometer | 6 | Santa's cozy office with a big brass gauge on the wall, needle near zero, maps and letters, warm light | 16:9 | tom | saknas |
| Släden över taket | 7, 8 | Santa's sleigh with reindeer lifting off above a snowy workshop roof, night sky, sparkle | 16:9 | tom | saknas |
| Nordpolens kök | 9 | Colorful festive kitchen, pots, jars of candy, syrup bottles, spaghetti, playful | 16:9 | tom | saknas |
| Matsalen | 11 | Long festive dinner table in a wooden North Pole hall, candles, garlands, snow outside windows, no people | 16:9 | tom | saknas |
| Godisbuffé framför filmduk | 12 | Over-the-top candy and snack buffet in front of a home cinema screen, popcorn buckets, candy canes, bags of sweets, fairy lights | 16:9 | tom | saknas |
| Porträtt Buddy, Jovie, Papa Elf, Santa, Walter, Michael | alla | filmstillbilder (skyddad lagring) eller användarens val | friställd PNG | streckad initial | saknas |

## Komplettering 2026-12-16 (natt, efter lärdomarna från lucka 16)
- Granpusslets ledtrådar stod som Buddys repliker men läses inte upp (checklista). Talarprefixet är borttaget.
- Julkortet (filmkvällen) har nu en dialog med röst: Buddy, Walter (som lovar att stanna uppe utan telefon, en sista vändning) och Jovie. `bygg.py` behåller [undertext] i belöningar med cast.
- Kontrollerat: alla repliker har röst, import. Ej granskat: ljud, layout.

## Kvalitetspass 16 dec
- `narratorVoice` på alla berättarsteg. Kartan får syfte och övergång till filmklippet, klippet leder till verkstaden, köket börjar med slädlandningen och slutar med Buddys kritquiz.
- Belöningen delad som i lucka 17: steg 12 julkort "God jul från Nordpolen" (ny dialog Buddy/Jovie/Walter, avslöjar inte gåvan; godis- och popcornfigurerna borttagna ur hälsningen), steg 13 paket `premium` "Buddys julklapp" med oförändrade gåvo- och voucherfält (id `filmkvallen` behållet).
- Röster: Buddy alan+4, Jovie jenny 0, Walter alan−1 (härledda ur befintliga filers längd, loggen saknade dem). Papa Elf okänd: inga nya Papa Elf-repliker.
