# MANUS lucka 25 – Christmas Day (2026-12-14)

Gäller före planeringen i backloggen. Byggklart: steg, moduler, repliker, ljud och knappar står nedan. Status i backloggen är PLANNED: inget byggs förrän användaren gett produktionsstart och godkänt den röda tråden. Lucka 25 är **inte** beroende av att tidigare luckor slutförts, så återblickarna förutsätter inget och avslöjar inget (aldrig lucka 24:s hemliga bonuslucka, därför inga Disney- eller Kalle Anka-klipp).

**Röd tråd (fem meningar):** Det är juldagsmorgon, och tomten kommer hem till sin stuga efter årets längsta natt, så trött att han somnar i den gröna fåtöljen framför brasan med mössan på. Nisse sju vill att tomten ska få en egen jul när han vaknar, men paketen som årets vänner lämnat åt honom ligger gömda i rummet och speldosan på spiselhyllan har tappat sina melodier. Spelaren letar fram paketen, ger speldosan tillbaka dess tre melodier och svarar på tomtens juldagsfrågor medan chokladen värms. Varje paket är en liten hälsning från ett av årets äventyr, och tomten vaknar till musik, ett varmt rum och en strumpa som någon har stoppat full. Dagen slutar i fåtöljen framför brasan, med ett levande julkort och en enda önskan: vila nu.

**Spelarens insats driver handlingen:** paketen i steg 2 ligger i tomtens knä i steg 4 och syns på julkortet; melodierna i steg 3 är det som väcker tomten; frågorna i steg 6 är tomtens sätt att vara vaken medan chokladen blir klar.

**Form:** tema `standard` (varmt, klassiskt; ingen ny tema-CSS i version 1), 7 steg. Svenska repliker. Tomten är samma figur och röst som i lucka 19 (porträtt ur fri vintagebild, Piper sv). Nisse sju är ordlös som i lucka 19: hans repliker är ljudord, ibland med en ljudtagg, aldrig en röstfil. Lugnt tempo, inga tidsgränser.
**Spis:** steg 1 och 4 använder `banner: 'spis'` (originalet `web/public/julmotiv/spis.json`, **oförändrat**). Julkortet i steg 7 är en egen bild med `greeting.effects`; spisanimationen ändras inte och kopieras inte.
**Spelaren gör något:** steg 2, 3, 6 (och öppnar kortet i 7). Aldrig två berättelsesidor i rad.
**Berättaren:** högst en till två korta, stumma rader per scen. Kortens texter i steg 2 är stumma berättarrader (ingen röst), aldrig blandade med en talande berättare.
**Ljud:** få och lugna. Atmosfär `brasa-stuga` genom hela luckan (utom filmen), snöfall i bild. Inga slumpade effekter, inga röstrepliker på julkortet utöver tomtens intro.

## Acceptanskriterier
- [ ] Röda tråden godkänd av användaren före bygge
- [ ] `spis.json` och kalenderns lucka 25-motiv är oförändrade (kontrollera efteråt)
- [ ] Inget i luckan förutsätter att en tidigare lucka är spelad; inget om lucka 24 eller bonusluckan
- [ ] Lugn ljudbild: brasa, musik, högst en effekt per replik, inga onödiga voicelines (bara tomten talar)
- [ ] Julkortet är en egen final (levande kort), `redeemable: false`, ingen fysisk gåva

## Steg
### 1 `morgon` story/conversation, `banner: 'spis'` – "Juldagsmorgon"
Musik `sv-juldagsmorgon` (När juldagsmorgon glimmar, 78-varvare). Atmosfär `brasa-stuga`. Ingen `stage` (bannern är bildramen). Cast Tomten (right), Nisse sju (left). Knapp **Leta efter paketen**
> Juldagsmorgon. Det har slutat snöa på vägen hem. [visa: 3]
> [ljud: snosteg-kort] [ljud: dorr-knarr]
> Tomten: Hemma. Alla paket levererade. Varenda ett.
> Nisse sju: Psst! Psst!
> Tomten: Inte nu, sjuan. Nu ska tomten sitta. Bara en liten stund.
> Tomten: Mm … en … liten … stund. [vänta: 1.5]
> Nisse sju: Sch! [scen: sover]
> Tomten har somnat i fåtöljen. Ingen har gett honom en enda julklapp. Eller?

### 2 `julrummet` explore – "Julrummet"
Bild: varmt svenskt vardagsrum en vintermorgon med gran, fönster, fåtölj, vedkorg, bokhylla och spis med strumpor (Carl Larssons interiörer, se Bilder). Cast Nisse sju (left), Tomten (right, sover). `labels: true`. Alla `required`. Text: *Nisse sju vet att årets vänner har varit här i natt. Hitta deras paket innan tomten vaknar.*
| Plats | Samtal (`text`) | Ljud | Ledtråd (`clue`) |
|---|---|---|---|
| Granen | Nisse sju: Ooo! · En blå glaskula som ser ut som en polislåda. Kortet: *Större inuti. God jul. /D* · Tomten (i sömnen): Blå låda … i rabatten … igen. | `pynt-klirr` | En blå kula från Doktorn |
| Fönsterbänken | Nisse sju: Hu! · En uggla har lämnat ett kuvert med vaxsigill. Kortet: *God jul från Hogwarts. Skorstenen i Stora salen är sotad.* · Tomten (i sömnen): Ugglor … i skorstenen … | `uggla` | Ett brev från Hogwarts |
| Fåtöljen | Nisse sju: Mmm! · En stickad tröja med ett stort T. Kortet: *Till tomten, som stickar åt alla andra. Kram, Molly.* · Tomten (i sömnen): Varmt … | `kladprassel` | En tröja från Kråkboet |
| Vedkorgen | Nisse sju: Bläh! · En burk med något grönt. Kortet: *Träskgelé. Hemgjort. Smaka inte. /S och Å* · Tomten (i sömnen): Vem … har öppnat ett träsk? | `burklock` | En burk från träsket |
| Bokhyllan | Nisse sju: Ding? · En liten koklocka med ett rött band. Kortet: *Den ringer bara för snälla. /K* · Tomten (i sömnen): Krampus … snäll … vem kunde tro det. | – | En koklocka från Krampus |
| Strumporna | Nisse sju: Hihi … · Den största strumpan är full. Ett mjukt paket, alldeles för mycket tejp och inget kort. Bara små sotiga fingeravtryck. | `prassel` | Paketet i strumpan: inget kort |
slutfråga `final`: *Paketet i strumpan har inget kort. Vem är det från?* Alternativ: **Nisse sju** ✔ / Molly Weasley / Krampus / Doktorn. right: *Nisse sju: Hihi! [ljud: fniss] · Nya tofflor. Han har slagit in dem själv.* wrong: *Molly, Krampus och Doktorn skrev alla ett kort. Titta på fingeravtrycken. De är väldigt små.*
found: *Fem paket och en strumpa. Nu behövs bara lite musik.* Knapp **Väck speldosan**

### 3 `speldosan` melody, `tone: speldosa` – "Speldosan"
Bild: gammal speldosa på en spiselhylla (se Bilder). Musik ingen (speldosan är musiken), atmosfär `brasa-stuga`. Text: *Speldosan på spiselhyllan har stått tyst sedan i fjol. Lyssna och ge den tillbaka melodierna.* `wrongLines`: *Nisse sju: Mm-mm.* · *Nisse sju: Nej-nej.*
| Omgång | `notes` [midi, slag] | `tempo` | Alternativ (✔ = `correct`) | `reply` | `hint` |
|---|---|---|---|---|---|
| 1 | [64,1],[64,1],[64,2],[64,1],[64,1],[64,2],[64,1],[67,1],[60,1.5],[62,0.5],[64,4] | 150 | **Bjällerklang** ✔ / Stilla natt / Nu tändas tusen juleljus / Hej tomtegubbar | *Nisse sju: Ding-ding! · Tomten rör på mustaschen.* | *Den låter som en släde.* |
| 2 | [67,1.5],[69,0.5],[67,1],[64,3],[67,1.5],[69,0.5],[67,1],[64,3],[74,2],[74,1],[71,3],[72,2],[72,1],[67,3] | 90 | **Stilla natt** ✔ / O helga natt / Bjällerklang / Jingle Bell Rock | *Nisse sju: Sch … · Tomten ler i sömnen.* | *Den är lugn, och natten är det också.* |
| 3 | [67,1.5],[65,0.5],[64,1],[62,1],[60,1],[62,1],[64,1],[60,1],[62,0.5],[64,0.5],[65,0.5],[62,0.5],[64,1.5],[62,0.5],[60,1],[59,1],[60,2] | 140 | **Deck the Halls** ✔ / We Wish You a Merry Christmas / Joy to the World / Bjällerklang | *Speldosan spelar alla tre. Tomten öppnar ett öga.* | *Fa-la-la-la-la.* |
`found`: *Speldosan minns igen.* Knapp **Tomten vaknar**

### 4 `vaknar` story/conversation, `banner: 'spis'` – "God morgon"
Musik `waltz` låg (`musicVolume` 70). Atmosfär `brasa-stuga`. Ingen `stage` (bannern är bildramen). Cast Tomten (right), Nisse sju (left). Knapp **Se på film**
> Tomten: Vem har lagat speldosan?
> Nisse sju: Psst! [scen: paket]
> Tomten: En tröja. Ett brev. En klocka. En burk jag inte tänker öppna.
> Tomten: Och tofflor. Med väldigt mycket tejp.
> Nisse sju: Hihi! [ljud: fniss]
> Tomten: Tack, sjuan. Nu sätter vi på chokladen. Och en film. Ingen av oss ska någonstans i dag.

### 5 `filmen` video – "Father Christmas"
Klipp ur Raymond Briggs *Father Christmas* (1991), `fit`, se Filmklipp. Ingen fråga. Text: *En annan trött tomte, i en annan stuga. Han längtar också efter ledigt.* Knapp **Chokladen är klar**

### 6 `juldagsfragor` quiz – "Tomtens juldagsfrågor"
Bild: steg 4:s bild (samma rum, nu med lampor tända). Musik `kr-stilla-natt` låg. `phoneStyle: kort`, `firs: false`, `shuffle: true`. Ingen figurkommentar per fråga (standardåterkopplingen), inget resultatsteg. Text: *Tomten frågar och Nisse sju svarar fel med flit. Hjälp honom.*
| Fråga | Alternativ (✔ rätt) | Ledtråd |
|---|---|---|
| Vad heter gudstjänsten tidigt på juldagsmorgonen? | **Julotta** ✔ / Midnattsmässa / Aftonsång / Högmässa | Man går dit med facklor i mörkret. |
| Vilket datum är Boxing Day i Storbritannien? | **26 december** ✔ / 24 december / 25 december / 1 januari | Dagen efter juldagen. |
| Vad får man första dagen i *The Twelve Days of Christmas*? | **En rapphöna i ett päronträd** ✔ / Två turturduvor / Fem guldringar / Tre franska hönor | Den sjungs sist i varje vers. |
| Vem höll det första kungliga jultalet i radio, 1932? | **Kung George V** ✔ / Drottning Victoria / Drottning Elizabeth II / Kung Edward VII | En kung, inte en drottning. |
| Vilken julsång börjar med att juldagsmorgonen glimmar? | **När juldagsmorgon glimmar** ✔ / Nu tändas tusen juleljus / Hej tomtegubbar / Staffan var en stalledräng | Du hörde den i början av luckan. |
Knapp efter sista frågan **Julkortet**

### 7 `julkort` reward med `greeting` – "God jul"
Kortets bild (`giftMediaId` = `mediaId`): vintage julkort med tomte och brasa (Jenny Nyström, se Bilder). Musik `waltz`, `ambience` `brasa-stuga`. `confetti: false`.
`greeting.effects`: `fire` på brasan (om den finns i bilden), `flame` på ljusen, `snow` i fönstret, `twinkle` i granen. `button`: **Öppna julkortet**. `intro` (Tomten, röst):
> Tomten: Det finns en dag om året när tomten inte jobbar. Det är i dag.
`lines`: inga (inga slumpade repliker). `sounds`: inga.
title **God jul** · subtitle *Juldagen 2026* · text (personlig hälsning, **placeholder som byts i admin**): *Nu är alla luckor öppnade och alla paket uppackade. I dag gör vi ingenting alls, tillsammans. God jul.* · closing *Varm choklad, brasa och ingenstans att vara.* · footer *Gott nytt år önskas i lucka 31.*
`redeemable: false`, ingen voucher, ingen `gift`-ruta.

## Ljud
Bara befintliga ur `EFFECTS`: `snosteg-kort`, `dorr-knarr`, `pynt-klirr`, `uggla`, `kladprassel`, `burklock`, `prassel`, `fniss`. Atmosfär `brasa-stuga`. Speldosan skapas i webbläsaren (`melody`, `speldosa`).
Musik (befintliga `TRACKS`): `sv-juldagsmorgon` (steg 1–2), `waltz` (4, 7), `kr-stilla-natt` (6). Inga nya ljud.

## Röster (Piper i version 1, svenska)
Tomten, samma röst som i lucka 19: 6 repliker i steg 1 och 4, 5 sömnrepliker i steg 2, introt i steg 7 (totalt ca 12). Nisse sju: ingen röst. `server/src/voice/lucka25.ts`. Genereras inte förrän produktionsstart.

## Bilder (Wikimedia Commons, sökord)
| Bild | Steg | Sök på Commons | Status |
|---|---|---|---|
| Vardagsrum med gran, fåtölj, spis | 2 | `Carl Larsson Ett hem`, `Carl Larsson interior`, `Category:Carl Larsson`, `Carl Larsson Juleaftonen` (public domain) | saknas |
| Speldosa | 3 | `music box antique`, `Category:Music boxes`, `Spieluhr` | saknas |
| Tomtens rum med lampor tända (steg 4, 6) | 4, 6 | samma som steg 2, eller `Swedish Christmas interior 19th century` | saknas |
| Julkort med tomte | 7 | `Jenny Nyström tomte`, `Category:Jenny Nyström`, `God Jul vykort Jenny Nyström` (public domain) | saknas |
| Blå glaskula / polislåda | 2 | `TARDIS Christmas ornament`, `TARDIS replica`, `police box` | saknas |
| Uggla med brev | 2 | `Snowy owl`, `wax seal envelope` | saknas |
| Stickad tröja | 2 | `knitted jumper`, `Weasley jumper` | saknas |
| Glasburk med grönt innehåll | 2 | `jar of jam green`, `mason jar` | saknas |
| Koklocka med band | 2 | `cowbell Switzerland`, `Category:Cow bells` | saknas |
| Julstrumpa | 2 | `Christmas stocking fireplace` | saknas |
| Porträtt Tomten, Nisse sju | alla | återanvänd lucka 19:s porträtt | finns i 19 |

## Filmklipp
| Steg | Klipp | YouTube-id | Verifierat | Kommentar |
|---|---|---|---|---|
| 5 | Father Christmas (1991), officiellt klipp från Illuminated Films | `9weGcklDK4c` | oEmbed 2026-12-14: "Father Christmas Clip", Illuminated Films, 33 s | Innehållet i klippet är inte granskat. Hela juldagsscenen finns inte officiellt på YouTube; fanuppladdningen `ACkncBpYGkw` (UK FlashBack, "Another Blooming Christmas") kan försvinna och används bara om användaren väljer den |

## Kvalitetspass 16 dec
- `narratorVoice` på steg 1–6. Berättaren är `sv_SE-nst-medium` +2 halvtoner, eftersom tomten har samma modell utan tonhöjd och annars låter likadant.
- Filmklippet får tomtens reaktion efteråt (`found`, cast Tomten/Nisse sju). Quizet börjar och slutar med tomten, som leder över till julkortet. Nisse sju är fortfarande ordlös (avsiktligt utan röst).
- Julkortet: `backdropMediaId` Ju25Rum. Ingen gåva (enligt backlog).
