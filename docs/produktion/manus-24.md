# MANUS lucka 24 – How the Grinch Stole Christmas (2026-12-14)

Gäller före planeringen i backloggen (Del 1 och Del 2). Byggklart: steg, moduler, repliker, facit, ljud och knappar står nedan. Status i backloggen är PLANNED: inget byggs förrän användaren gett produktionsstart och godkänt den röda tråden. **Inget quiz.** Bonusluckan har ett eget manus (`manus-24b.md`) och nämns **inte** någonstans i Del 1: inte i rubriker, knappar, repliker, julkort, bildnamn eller alt-texter.

**Röd tråd (fem meningar):** På julafton i Whoville utser borgmästare Augustus Maywho sig själv till årets Cheermeister för tolfte året i rad, men Cindy Lou Who nominerar Grinchen, och borgmästaren skrattar: "Kommer den gröna saken ner från berget ska jag pussa hans hund." Spelaren tar Cindy upp till Mount Crumpit, där Grinchen vägrar, tills han hör om vadet och bestämmer sig för att gå bara för att förstöra borgmästarens kväll. Men Max har gömt allt han behöver, inbjudan också, för Max vill gå på fest, så spelaren letar i grottan, klär Grinchen och startar hans uppfinning för att komma ner. I Whoville måste borgmästaren hålla sitt löfte, Grinchens hjärta växer, och alla dansar runt granen. Cheermeister-medaljen går till slut varken till borgmästaren eller Grinchen, utan till Max, den ende som alla tycker om.

**Spelarens insats driver handlingen:** vägen i steg 2 tar Cindy till grottan; ekot och spåren i steg 4 visar att Max är den skyldige; sakerna i steg 5 (startveven, flugan, tomtedräkten, inbjudan) används i steg 7, 8 och 9; Grinchens svar i steg 10 är det borgmästaren reagerar på i steg 12.

**Humorns vändning:** borgmästarens vad (steg 1) slår tillbaka på honom (steg 9), och den stora medaljen går till hunden (steg 12). Grinchen: *"…Fair."*

**Form:** tema: ny tema-CSS `grinch` (luckans egen fil: Grinchgrönt, Whovilles krokiga pastell, guld; ingen ny modul), reserv `homealone`. 13 steg. Engelska repliker (egna, inga längre citat ur filmen) med `[undertext: …]`, svensk berättartext. Inga spelarrepliker. Max talar inte (det finns inget hundskall i `EFFECTS`); han syns i `stage` och reagerar med rörelser och ljud.
**Spelaren gör något:** steg 2, 4, 5, 7, 8, 10, 11 (observationsfråga), 13 (julkortet med klickbar Max). Aldrig två berättelsesidor i rad. Videon i steg 6 ligger mellan två utmaningar.
**Berättaren:** högst en till två korta stumma rader per scen.
**Figurer:** Grinchen, Max, Cindy Lou Who, borgmästare Augustus Maywho. Martha May Whovier finns bara i bild (steg 12).

## Acceptanskriterier
- [ ] Röda tråden godkänd av användaren före bygge
- [ ] Inget quiz; ingen ny modul
- [ ] Varken bonusluckan eller dess innehåll nämns eller antyds i Del 1; luckan slutar som en vanlig sista lucka
- [ ] Vadet i steg 1 betalas i steg 9; sakerna från steg 5 används i 7, 8 och 9
- [ ] Del 2 spelas en gång per användare, 10 s efter att steg 13 visats (se Del 2)

## Steg

### 1 `whobilation` story/conversation med `stage` – "Julafton i Whoville"
Bild: Whovilles torg i julskrud (krokiga hus, enorm gran, scen med podium). `stage`: borgmästaren vid podiet (`idle: sway`), Cindy längst fram (`idle: bob`), `lights` i granen. Musik `holiday-weasel`, atmosfär `forort-vinterkvall`. Cast Augustus Maywho (right), Cindy Lou Who (left). Knapp **Följ med Cindy**
> Whoville, julafton. Tolfte året i rad har borgmästaren en medalje med sitt eget namn på. [visa: 3]
> Augustus Maywho: Fellow Whos! This year's Holiday Cheermeister is … a humble man. A modest man. Me. [undertext: Kära Whos! Årets Cheermeister är … en ödmjuk man. En blygsam man. Jag.] [ljud: applad]
> Cindy Lou Who: I'd like to nominate someone else. [undertext: Jag vill nominera någon annan.]
> Augustus Maywho: How sweet. Who? [undertext: Så gulligt. Vem?]
> Cindy Lou Who: The Grinch. [undertext: Grinchen.] [musik: tyst] [ljud: skivrepa]
> Augustus Maywho: Ha! That green thing hasn't come down that mountain in fifty-three years. If he shows up tonight, I'll kiss his dog. [undertext: Ha! Den gröna saken har inte kommit ner från berget på femtiotre år. Dyker han upp i kväll ska jag pussa hans hund.]
> Cindy Lou Who: Promise? [undertext: Lovar du?]
> Augustus Maywho: On my magnificent hair. [undertext: På mitt praktfulla hår.]

### 2 `crumpit` map/`route` – "Upp på Mount Crumpit"
Bild (`figureMediaId`): Whoville nedanför och Mount Crumpit ovanför, i snö. Platser: Torget (start), Postkontoret, Bageriet, Borgmästarens staty, Snödrivan, Sopnedkastet, Klippkanten, Grottan (mål). Gångar (`links`): Torget–Postkontoret, Torget–Bageriet, Torget–Statyn, Postkontoret–Sopnedkastet, Bageriet–Snödrivan, Statyn–Snödrivan, Sopnedkastet–Snödrivan, Sopnedkastet–Klippkanten, Snödrivan–Klippkanten, Klippkanten–Grottan. `trails`: små Who-kängor från Torget mot Postkontoret. `unlock: null`. Text: *Cindy har inbjudan i fickan och ingen karta. Hjälp henne upp.*
Ledtrådar (Cindys anteckningar):
- *Pappa sorterar post. Alla mina brev börjar på postkontoret.*
- *Allt Whoville slänger hamnar hos Grinchen. Följ soporna.*
- *Borgmästarens staty pekar alltid åt fel håll.*
- *Snödrivan är mjuk. Ingen har någonsin kommit ut ur den.*
- *Sista biten går längs kanten.*

**Facit (`route`):** Torget → Postkontoret → Sopnedkastet → Klippkanten → Grottan.
found: *Grottans dörr har ett handtag format som en sur min. Cindy knackar.* `[ljud: knack-tradorr]` Knapp **Vänta på svar**

### 3 `grottan` story/conversation med `stage` – "Grinchen är upptagen"
Bild: grottöppningen på Mount Crumpit, snö, grönt sken inifrån. `stage`: Max i dörren (`idle: hop`, `show` på `[scen: max]`). Musik `sugarplum-dark`. Cast Cindy Lou Who (left), Grinchen (right, `appear`). Knapp **Följ efter Max in**
> [ljud: dorr-knarr]
> Grinchen: No. [undertext: Nej.] [ljud: dorr-small]
> Cindy Lou Who: I haven't said anything yet. [undertext: Jag har inte sagt något än.] [ljud: knack-tradorr]
> Grinchen: You were going to. I could hear it. Rosy cheeks. Hope. Disgusting. [undertext: Du skulle. Jag hörde det. Rosiga kinder. Hopp. Äckligt.] [ljud: dorr-knarr]
> Cindy Lou Who: You're invited to the Whobilation. You've been nominated Cheermeister. [undertext: Du är bjuden till Whobilation. Du är nominerad till Cheermeister.]
> Grinchen: Tonight I'm busy. Six o'clock, sulk. Six-thirty, stare at the wall. Seven, sulk again, but louder. [undertext: I kväll är jag upptagen. Klockan sex surar jag. Halv sju stirrar jag på väggen. Klockan sju surar jag igen, fast högre.]
> Cindy Lou Who: The Mayor bet you won't come. He said he'd kiss your dog. [undertext: Borgmästaren slog vad om att du inte kommer. Han sa att han skulle pussa din hund.] [vänta: 1]
> Grinchen: …He said that? Out loud? In front of Whos? [undertext: …Sa han det? Högt? Inför folk?]
> Grinchen: Then I'm coming. Not for cheer. For revenge. Max! My things! [undertext: Då kommer jag. Inte för att det är mysigt. För att hämnas. Max! Mina saker!] [scen: max]
> Max slickar inbjudan ur Cindys hand och försvinner in i grottan. [ljud: springsteg]

### 4 `grinchgrottan` explore – "Grinchens grotta"
Bild: Grinchens grotta (sopor, uppfinningar, stol vid utsikten). Cast Grinchen (left), Cindy Lou Who (right). `labels: true`. Alla `required`.
| Plats | Samtal (`text`) | Ljud | Ledtråd (`clue`) |
|---|---|---|---|
| Uppfinnarbänken | Grinchen: Who touched my bench? Cindy: There are paw prints in the oil. Grinchen: Coincidence. [undertext: Vem har rört min bänk? / Det är tassavtryck i oljan. / En slump.] | `klonk` | Tassavtryck i oljan |
| Skrivbordet | Cindy: Is that your calendar? Grinchen: It's a list of everyone I hate. Alphabetical. Cindy: You're under "M" for "me". Grinchen: Self-awareness. [undertext: Är det din kalender? / Det är en lista över alla jag hatar. I bokstavsordning. / Du står under "J" som "jag". / Självinsikt.] | `penna` | Lappen har en våt hundnos-fläck |
| Ekot | Grinchen: WHO TOOK MY THINGS? Ekot: …things … things … Grinchen: WHO? Ekot: …Max … Max … Max … [undertext: VEM TOG MINA SAKER? / …saker … saker … / VEM? / …Max … Max … Max …] | – | Ekot vet |
| Sopberget | Cindy: Somebody's been digging. Grinchen: I dig. Recreationally. Cindy: With four feet? [undertext: Någon har grävt här. / Jag gräver. På fritiden. / Med fyra fötter?] | `kassar` | Gropar som en hund gräver |
| Max korg | Grinchen: He's not in his basket. He's always in his basket. Unless he wants something. [undertext: Han ligger inte i korgen. Han ligger alltid i korgen. Om han inte vill något.] | – | Korgen är tom |
Ekot är en stum "figur" i texten (skrivs som `Ekot:`, utan röst i Piper: samma Grinchröst med ekoeffekt är inte möjlig utan ny teknik, så Ekot är bara text, genomgående).
Slutfråga `final`: *Vem har gömt Grinchens saker?* Alternativ: Cindy / Borgmästaren / **Max** ✔ / Ekot.
right: *Grinchen: My own dog. My only friend. A traitor. …Good boy. [undertext: Min egen hund. Min enda vän. En förrädare. …Duktig vovve.]*
wrong: *Grinchen: Think. Who has four feet and no shame? [undertext: Tänk. Vem har fyra fötter och ingen skam?]*
found: *Max sitter längst in i mörkret och viftar på svansen.* Knapp **Leta i mörkret**

### 5 `maxgommor` find (mörk, sken som ficklampa) – "Max gömställen"
Bild: grottans inre i mörker (högar, rör, en tom hundkorg). `finale`: Inbjudan. `lights`: grottans gröna lampor tänds en efter en, alla vid sista fyndet. intro: *Grinchen har en ficklampa. Max har ett försprång. Hitta det han har gömt. Inbjudan sist.*
| Sak | Ledtråd | Svar (`reply`) | Ljud |
|---|---|---|---|
| Startveven | Ett handtag som passar i en maskin. Max gillar att tugga på metall. | Grinchen torkar av den. Den är blöt. | `klonk` |
| Flugan | Röd, sliten, i en sko som ingen använder. | Grinchen hade den en gång, 1987. Han ångrar det fortfarande. | `prassel` |
| Tomtedräkten | Ett rött tygknyte under sopberget. | Grinchen luktar på den och ryggar. Den luktar jul. | `kladprassel` |
| Grinchens tandborste | Den ligger där den alltid ligger: oanvänd. | Grinchen lägger tillbaka den. Ingen anledning att stressa. | `boing` |
| Inbjudan (`finale`) | Under kudden i Max korg, prydligt vikt. | Max har inte tuggat på den. Han har sparat den. | `ljus-tand` |
Decoys: `En gammal Who-pudding` *Den har legat här sedan 1974. Den rör på sig.* · `Ett ben` *Max egendom. Grinchen vågar inte.*
**Facit:** alla fem, inbjudan sist (servern avgör `finale`).
found: *Grinchen: You wanted to go. You wanted to go to a PARTY. [undertext: Du ville gå. Du ville gå på FEST.] Max sätter sig och ser hoppfull ut.* Knapp **Läs inbjudan**

### 6 `inbjudan` video – "Inbjudan"
Klipp: *The Grinch's Christmas Invitation* (Screen Bites), YouTube `ighWFrw5wWo`, `fit: true`, utsnitt sätts i bygget (ca 60–90 s, `clipFade: 2`). Ingen fråga. Text: *Så gick det i filmen, när Cindy kom med inbjudan första gången.* `bonus`: kicker *Mer Max*, text *Grinchen ropar på sin hund*, url `https://www.youtube.com/watch?v=3ySYCXSPa7s`. Ljud: musiken pausas under klippet. Knapp **Klä om Grinchen**

### 7 `garderoben` bins – "Något festligt"
Bild: Grinchens garderob (spegel, sopor, en klädstång). Lådor: `På Grinchen`, `På Max`, `Tillbaka i sopberget`. Text: *På inbjudan står "Klädsel: festlig". Grinchen vill se fin ut, men inte glad. Max ska se ut som en ren.* `beltSound`: `prassel`.
| Sak | Låda (facit) | `reply` | Ljud |
|---|---|---|---|
| Tomtedräkten | På Grinchen | Grinchen: It itches. Good. I'll be miserable in style. [undertext: Den kliar. Bra. Då är jag olycklig med stil.] | `kladprassel` |
| Flugan | På Grinchen | Grinchen: Red. Like the Mayor's face will be. [undertext: Röd. Som borgmästarens ansikte kommer att bli.] | – |
| Ett horn av ståltråd | På Max | Max ser ut som en ren. Nästan. En ren som har haft en svår vecka. | `boing` |
| Bjällerhalsband | På Max | Det plingar varje gång Max viftar. Han viftar hela tiden. | `julbjallror` |
| Lackskor | Tillbaka i sopberget | Grinchen: My feet are free-range. [undertext: Mina fötter går fritt.] | `duns` |
| En glad julslips med renar | Tillbaka i sopberget | Grinchen: Festive, yes. Happy, never. [undertext: Festlig, ja. Glad, aldrig.] | `duns` |
| Hårgelé | På Grinchen | Grinchen: For the hair. All of it. Everywhere. [undertext: Till håret. Allt hår. Överallt.] | `sugpropp` |
wrongLines: *Grinchen: Do I look like I'd wear that? [undertext: Ser jag ut som någon som skulle ha på sig det där?]* · *Cindy: Maybe not that one. [undertext: Kanske inte den.]*
found: *Grinchen ser sig i spegeln. Spegeln spricker inte. Det är en början.* Knapp **Ner till festen**

### 8 `nedforsbacken` sequence (`toneStyle: ljud`) – "Nedförsbacken 3000"
Bild: Grinchens egen släde-uppfinning (snickrad av sopor) på bergets kant. `speaker`: Grinchen. Reglage (`pads`): 0 `Tandhjulet` (`klonk`), 1 `Fjädern` (`boing`), 2 `Plåtrutschen` (`platkrasch`), 3 `Bromsen` (`glidflojt`). `wrongSound`: `kaos`. `roundSound`: `kj-klick`.
lines:
- intro: *Grinchen: Startveven goes in, and then the sequence. I designed it to be impossible for Whos. [undertext: Startveven i, och sedan följden. Jag konstruerade den så att Whos aldrig skulle klara den.]*
- efter omgång 1: *Grinchen: It's warming up. So am I. Don't tell anyone. [undertext: Den värms upp. Det gör jag också. Säg det inte till någon.]*
- efter omgång 2: *Grinchen: Max, hold on to something. Not me. [undertext: Max, håll i dig i något. Inte i mig.]*
- vid fel: *Grinchen: No, no, the brake is LAST! That's the whole point of a brake! [undertext: Nej, nej, bromsen kommer SIST! Det är hela poängen med en broms!]*
- klar: *Grinchen: Whoville, here I come. Brace yourselves. [undertext: Whoville, här kommer jag. Håll i er.]*
**Facit (`sequences`):** `[0,1,2]` · `[1,0,2,3]` · `[0,0,1,2,1,3]`. `doneAudioId`: tomt.
Knapp **Släpp bromsen**

### 9 `ankomsten` story/conversation med `stage` – "Grinchen kommer"
Bild: Whovilles torg, festen pågår. `stage`: Grinchen och Max kommer in från vänster (`show` på `[scen: grinchen]`, `enter: left`), borgmästaren vid podiet; `effects`: `quake` på `[scen: landning]`, `snow`. Musik `circus` (låg). Cast Augustus Maywho (right), Grinchen (left, `appear`), Cindy Lou Who (left). Knapp **Borgmästarens present**
> Ett avlägset skrammel uppifrån berget. Det kommer närmare. [ljud: kaos] [scen: landning]
> Augustus Maywho: Ha ha. An avalanche. Probably. Carry on, everyone. [undertext: Ha ha. En lavin. Antagligen. Fortsätt, allihop.]
> Grinchen: Good evening, Whoville. I hear somebody made a promise. [undertext: God kväll, Whoville. Jag hör att någon har lovat något.] [scen: grinchen] [ljud: julbjallror]
> Cindy Lou Who: You said, on your magnificent hair. [undertext: Du sa: på mitt praktfulla hår.]
> Augustus Maywho: I … I meant it … metaphorically. [undertext: Jag … jag menade det … bildligt.] [musik: tyst] [ljud: syrsor]
> Grinchen: Max. Cheek. [undertext: Max. Kind.]
> Borgmästaren böjer sig ner. Max slickar honom först. Över hela frisyren. [ljud: sugpropp] [ljud: applad]
> Augustus Maywho: My hair! Very well. I have a gift for you, Grinch. Something to make you look … presentable. [undertext: Mitt hår! Nåväl. Jag har en present till dig, Grinchen. Något som får dig att se … presentabel ut.] [ljud: prassel]

### 10 `rakapparaten` choice – "Vad svarar Grinchen?"
Bild: borgmästaren håller fram en elektrisk rakapparat med rosett (filmens present). Fråga: **Borgmästaren ger Grinchen en rakapparat inför hela Whoville. Vad svarar Grinchen?** Inget rätt eller fel; valet sparas och visas i steg 12.
- `"Thank you. I'll shave your hair with it."` → *Grinchen tar rakapparaten, tittar länge på borgmästarens frisyr och slår på den. Vrrrrr. Borgmästaren tar två steg bakåt.* (`value`: *rakapparaten*)
- `"I don't have a gift for you. I have something better: I came."` → *Det blir tyst. Sedan börjar någon längst bak att klappa. Det är Cindy. Sedan alla.* (`value`: *att han kom*)
- `"Max, fetch."` → *Max tar rakapparaten och springer. Den går inte att hitta igen förrän i mars.* (`value`: *Max apport*)
Knapp **Något händer med Grinchen**

### 11 `hjartat` video – "Tre storlekar"
Klipp: *How the Grinch Stole Christmas – His Heart Grows Three Sizes* (Movieclips), YouTube `vs5U4tSfKGo`, `fit: true`, utsnitt i bygget (`clipFade: 2`). Text: *Mitt i alltihop känner Grinchen något konstigt i bröstet.*
Observationsfråga: *Hur mycket växer Grinchens hjärta?* Alternativ: En storlek / Två storlekar / **Tre storlekar** ✔ / Det krymper. (**Facit:** `correct: 2`.)
Knapp **Dansen runt granen**

### 12 `dansen` story/conversation med `stage` – "Cheermeister"
Bild: Whovilles torg med den upplysta granen, Martha May Whovier i bild. `stage`: alla dansar (`idle: dance`), Max med horn (`idle: hop`), `lightsShow` på `[scen: ljus]`, `burst` på `[scen: medalj]`, `snow`. Musik `merry-christmas`. Cast Cindy Lou Who (left), Augustus Maywho (right), Grinchen (left). Knapp **Ett julkort från berget**
> Granen tänds. Hela Whoville tar varandra i händerna, och Grinchen står mitt i ringen och vet inte vad han ska göra med sina. [scen: ljus] [ljud: ljusslinga]
> Augustus Maywho: Ahem. After all that … the Cheermeister medal goes to … [undertext: Ehum. Efter allt det där … går Cheermeister-medaljen till …]
> Grinchen: Don't. I'll panic. [undertext: Låt bli. Då får jag panik.]
> Cindy Lou Who: To Max. He brought the Grinch. He kept the invitation. And he's the only one everybody likes. [undertext: Till Max. Han tog hit Grinchen. Han sparade inbjudan. Och han är den ende som alla tycker om.] [scen: medalj] [ljud: applad]
> Augustus Maywho: …Including me. He has a very soft tongue. [undertext: …Inklusive mig. Han har en väldigt mjuk tunga.]
> Grinchen: …Fair. [undertext: …Rimligt.] [vänta: 1]
> Grinchen: Max. Don't let it go to your head. [undertext: Max. Låt det inte stiga dig åt huvudet.] [ljud: julbjallror]

Valet i steg 10 syns i julkortet (steg 13, `{val}` ersätts bara i belöningens text).

### 13 `julkortet` reward med `greeting` – "Merry Christmas from Mount Crumpit"
Kort: Grinchen och Max i grottöppningen, Whoville glittrar nedanför (bilden från steg 3 i kvällsljus eller ett eget julkortsmotiv). `greeting`:
- `effects`: `snow` över hela bilden, `twinkle` i Whovilles fönster, `fire` i en liten brasa i grottan, `flame` i ett ljus i Max korg.
- `stage`: Grinchen (`idle: sway`), Max med medalj och horn (`idle: hop`); på `[scen: hjarta]` en `glow` över Grinchens bröst.
- `intro`: *Grinchen: I don't write cards. This is not a card. It's a … warning, with snow on it. [undertext: Jag skriver inte julkort. Det här är inget julkort. Det är en … varning, med snö på.]* · *Grinchen: Merry Christmas, Frida. Max insisted. [undertext: God jul, Frida. Max tjatade.]* `[scen: hjarta]`
- `hotspot` Max: bildbiten gungar, hjärtan stiger, nästa ljud ur `sounds` (`julbjallror`, `boing`).
- `lines` (slumpas medan popupen är öppen): *Grinchen: My heart is still three sizes too big. It's very inconvenient. [undertext: Mitt hjärta är fortfarande tre storlekar för stort. Det är väldigt opraktiskt.]* · *Grinchen: The Mayor has been washing his hair since Tuesday. [undertext: Borgmästaren har tvättat håret sedan i tisdags.]* · *Grinchen: Max wears the medal to bed. I've stopped arguing. [undertext: Max sover med medaljen. Jag har slutat bråka.]*
- `ambience`: `brasa-stuga`. Musik `merry-christmas`.
`button` *Öppna julkortet från Mount Crumpit*. Ingen julklappsruta (`gift` tom), `confetti: true`.
`quote` Grinchen: *"Christmas came anyway. It always does. Annoying, isn't it?" [undertext: Julen kom ändå. Det gör den alltid. Irriterande, eller hur?]*
`closing`: *Efter {val} är Whoville sig inte riktigt likt. God jul från berget, och från en hund med medalj.* (`{val}` från steg 10.)
`footer`: *God jul!* `redeemable: false`. Inga voucherfält (julhälsning, syns inte i Mina vouchers).

---

## Del 2 – Det falska avslutet (TARDIS och tionde Doktorn)
Kräver den planerade funktionen för den hemliga bonusluckan (backloggen, Del 2: upplåsning per användare på servern, admin kan testa, återställa och kringgå). **Ingen ny stegmodul:** sekvensen spelas i kalendervyn med `Conversation` (samma format, `cast`, `[ljud: …]`, `[scen: …]`, `[undertext: …]`) ovanpå kalendern, och TARDIS-figuren använder `materialize`/`dematerialize`-animationen från lucka 6.

**Utlösning:** användaren stänger lucka 24 efter julkortet och ser kalendern som vanligt. Efter **10 s** (en gång per användare, sparat på servern) startar sekvensen. Fram till dess finns inget i klient, API eller förladdade bilder som visar att det finns en lucka till.
**Cast:** Grinchen (left), Doktorn (right, `appear`; tionde Doktorn, samma porträtt och röst som lucka 18). Max i `stage` (`idle: hop`). Musik: lucka 18:s ljudspår (`audioId`), annars ingen.

**Sekvens (`[scen: tardis]` startar TARDIS-figurens flygning över kalendern; ljud i ordning):**
> [ljud: tardis-materialisering] [scen: tardis] [visa: 3]
> Grinchen: What on earth is THAT?! Max! Come and look at this! [undertext: Vad i hela världen är DET DÄR?! Max! Kom och titta!] [ljud: tardis-brum, upprepa]
> TARDIS cirklar över kalendern, lampan blinkar. Max gömmer sig bakom Grinchen. [scen: landa]
> [ljud: tardis-dorr]
> Doktorn: Oh! Christmas Eve! Right. Slight miscalculation. Hello! Is this a calendar? I love a calendar. [undertext: Åh! Julafton! Just det. Liten felräkning. Hej! Är det här en kalender? Jag älskar kalendrar.]
> Grinchen: Who are you, and why is your box bigger on the … why does it hum? [undertext: Vem är du, och varför är din låda större på … varför brummar den?]
> Doktorn: I'm the Doctor. And we've met, haven't we? Not you. You, there. Jinglaria. One leg each. Good times. [undertext: Jag är Doktorn. Och vi har träffats, eller hur? Inte du. Du, där. Jinglaria. Ett ben var. Härliga tider.]
> Grinchen: I just finished being nice. I'm exhausted. Please leave. [undertext: Jag är precis färdig med att vara snäll. Jag är slut. Snälla, gå.]
> Doktorn: Can't. Bit of timey-wimey business. I seem to have brought you another Christmas door. [undertext: Går inte. Lite tidstrassel. Jag verkar ha tagit med mig en julucka till.] [scen: lucka] [ljud: materialisering]
> Grinchen: Another one?! You've got to be kidding me! [undertext: En till?! Du skämtar!]
> Doktorn: Look at the calendar. Go on. Look! [undertext: Titta på kalendern. Seså. Titta!] [ljud: ljus-tand]
> Doktorn: Allons-y! [undertext: Nu kör vi!] [scen: avfard] [ljud: tardis-avfard]
> Grinchen: He left the hum behind. [undertext: Han lämnade brummet kvar.] [vänta: 1]

På `[scen: lucka]` materialiseras bonusluckan i kalendern och börjar blinka (lucka 6:s materialiseringsanimation på luckans ruta). På `[scen: avfard]` dematerialiseras TARDIS och `tardis-brum` tonas ut. Sekvensen kan stängas med ×; den spelas inte upp igen. Luckan förblir synlig.

**För tidigt klick (nedräkning, Conversation i popup med nedräkningen under):** en av två varianter, växelvis.
- A:
> Doktorn: Not yet! Time travel has rules. Well, guidelines. Well, I have them written down somewhere. [undertext: Inte än! Tidsresor har regler. Nja, riktlinjer. Nja, jag har dem nedskrivna någonstans.]
> Grinchen: So we wait. I'm excellent at waiting. I waited fifty-three years. [undertext: Så vi väntar. Jag är utmärkt på att vänta. Jag väntade i femtiotre år.]
- B:
> Grinchen: It's locked. Good. Locked doors are my favourite kind. [undertext: Den är låst. Bra. Låsta dörrar är min favorit.]
> Doktorn: It's not locked, it's early. Very different. Ask anyone who's ever been early. [undertext: Den är inte låst, den är för tidig. Stor skillnad. Fråga vem som helst som har kommit för tidigt.]
Ljud: `trott-pip` när popupen öppnas. Knapp **Jag väntar** (stänger popupen).

## Ljud
Alla finns i `EFFECTS`: `applad`, `skivrepa`, `knack-tradorr`, `dorr-knarr`, `dorr-small`, `springsteg`, `klonk`, `penna`, `kassar`, `prassel`, `kladprassel`, `boing`, `ljus-tand`, `julbjallror`, `duns`, `sugpropp`, `platkrasch`, `glidflojt`, `kaos`, `kj-klick`, `syrsor`, `ljusslinga`, `materialisering`, `trott-pip`, `tardis-materialisering`, `tardis-brum`, `tardis-dorr`, `tardis-avfard`. Atmosfärer `forort-vinterkvall`, `brasa-stuga`.
Musik (befintliga `TRACKS`): `holiday-weasel`, `sugarplum-dark`, `circus`, `merry-christmas`. **Önskat, kräver användarens egna köpta filer** (James Horner, *How the Grinch Stole Christmas*, t.ex. *Whoville*, *Christmas, Why Can't I Find You?*): nya `own: true`-spår i `protected/grinch/` läggs in i `grund`. Saknas filerna används spåren ovan och det meddelas.
Inte med: hundskall (finns inte i `EFFECTS`; Max är tyst).

## Röster (Piper i version 1, engelska)
Grinchen (ca 40 repliker), Cindy Lou Who (ca 12), Augustus Maywho (ca 12), Doktorn (befintlig röst från lucka 18, ca 8 i Del 2). Ekot: bara text. `server/src/voice/lucka24.ts`. Genereras inte förrän produktionsstart.

## Bilder
Sök i första hand på Wikimedia Commons; annars pressbilder och filmstillbilder (skyddad lagring, `protected/grinch/`) enligt det stående godkännandet.
| Bild | Steg | Sök efter | Status |
|---|---|---|---|
| Whovilles torg i julskrud | 1, 9, 12 | Commons: "Whoville Universal Studios" / "Seuss Landing Grinchmas"; annars filmstillbild | saknas |
| Whoville och Mount Crumpit uppifrån | 2 | Commons: snöigt berg ovanför en upplyst by i skymning; annars filmstillbild av Mount Crumpit | saknas |
| Grottöppningen på Mount Crumpit | 3, 13 | filmstillbild (Grinchens grotta, exteriör) | saknas |
| Grinchens grotta, ljus och mörk | 4, 5 | filmstillbild (grottans interiör); mörka versionen görs med `find`-skenet | saknas |
| Grinchens garderob | 7 | filmstillbild eller grottbilden från steg 4 | saknas |
| Släde-uppfinningen på bergskanten | 8 | filmstillbild (Grinchens släde på Mount Crumpit) | saknas |
| Rakapparat med rosett | 10 | Commons: "electric razor" (vintage), friställd | saknas |
| Porträtt Grinchen, Max, Cindy Lou Who, Augustus Maywho | alla | Commons: "The Grinch Universal Studios" (utklädd figur, fritt foto); annars pressbilder/filmstillbilder, friställd PNG | saknas |
| Max med horn (friställd) | 5, 7, 12, 13 | pressbild/filmstillbild av Max som ren | saknas |
| Bildytor för föremål (startvev, fluga, tomtedräkt, tandborste, inbjudan, kläderna i steg 7) | 5, 7 | Commons, enkla föremålsfoton, friställda | saknas |
| TARDIS (friställd) | Del 2 | samma figurbild som lucka 6/18 | finns |
| Tionde Doktorn | Del 2 | samma porträtt som lucka 18 | finns (lucka 18) |

## Filmklipp (verifierade med oEmbed 2026-12-14)
| Steg | YouTube-id | Titel (kanal) |
|---|---|---|
| 6 | `ighWFrw5wWo` | The Grinch's Christmas Invitation (Screen Bites) |
| 6, extraklipp | `3ySYCXSPa7s` | How the Grinch Stole Christmas: Ooh Max (Calling the Dog) (Jim Carrey) |
| 11 | `vs5U4tSfKGo` | How the Grinch Stole Christmas 4K – His Heart Grows Three Sizes (Movieclips) |
| reserv | `KEJQaHk8kjs` | How the Grinch Stole Christmas 4K – Jim Carrey Unleashed as The Grinch (Movieclips) |
| reserv | `0mGmEE20CR0` | How the Grinch Stole Christmas (1/9) – The Grinch and Whovenile Delinquents (Movieclips) |
Inbäddning är inte kontrollerad; utsnitt sätts i bygget efter tittning.

## Kvalitetspass 16 dec
- `narratorVoice` på steg 1–12 (Piper `sv_SE-nst-medium`). "medalje" rättat till "medalj".
- Kartan får Cindy i cast med replik före och vid grottdörren (knackning leder in i steg 3). Grottans uppdrag motiveras ("Grinchens saker är borta, och Max likaså"); Ekot är nu figur i casten (porträtt = grottbilden, Grinchens röst −6 halvtoner), så berättaren läser inte "Ekot:".
- Max gömställen slutar med en berättarrad; Grinchens "You wanted to go to a PARTY" flyttad till filmklippets inledning, där Cindy presenterar klippet. Garderoben slutar med dialog (Cindy/Grinchen) som leder till släden. Hjärtklippet får dialog före och Grinchens reaktion efter.
- Julkortet: `backdropMediaId` Gr24FBerg. Ingen riktig gåva i lucka 24 (falskt avslut), så inget paketsteg.
- Röster: Grinchen northern_english_male −3, Cindy jenny +4, borgmästaren alan −1 (som roster.py).
