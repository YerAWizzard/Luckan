# MANUS lucka 18 – Doctor Who: The Christmas Hop (2026-12-13, omskrivet 2026-12-14)

Gäller före planeringen i `lucka-18.md`. Byggklart: steg, moduler, repliker, ljud och knappar står nedan.

**Röd tråd (fem meningar):** En ny doktor, som ännu inte har träffat oss, landar i vardagsrummet just när något börjar suga energi ur ben i hela galaxen. Spåret leder till planeten Jinglaria, där invånarna i Hoppköping **tvingas hoppa på ett ben**, eftersom utomjordingen Trögl har tömt deras "reservben" på spritt. Vi förhör de hoppande invånarna, följer det enbenta spåret och hittar Trögl, som själv bara har ett ben och trodde att alla andra hade ett över. Doktorn listar ut att spritt som ges bort är starkare än spritt som tas, och spelaren får hela byn att hoppa frivilligt i ett enda stort skutt. Trögls skepp startar, benen vaknar, Trögl får plats i dansen, och doktorn lämnar en extra Sonic Screwdriver i vår hand.

**Form:** tema `tardis`, 16 steg. Dialog på svenska med doktorns engelska uttryck. Spelaren `{namn}` pratar, som i lucka 6 (samma porträtt; undantag från berättelsereglerna, beslutat i lucka 6). Nya doktorn = `Doktorn` med eget porträtt, aldrig lucka 6:s bild eller röst. Inget quiz.
**Kärnskämtet:** Trögl har själv bara ett ben. Han trodde att invånarna hade ett för mycket och tog energin ur "reservbenet". Han är inte ond, bara ensam och dålig på biologi.
**Namn:** planeten *Jinglaria*, byn *Hoppköping* (egentligen *Gångköping*). Utomjordingen *Trögl*. Invånare: borgmästare *Bumla* (hon), bagaren *Knyt*, skridskolärarinnan *Piff*.
**Hoppandet syns hela tiden:** från steg 7 till 13 står varje invånare i `stage` med `idle: hop` (eller hoppar i repliken med `[ljud: boing]`), och ingen i Hoppköping står någonsin stilla på två ben förrän i steg 14. Före Jinglaria syns läckan i små tecken: Snows matskål som hoppar på en kant, spelarens ben som somnar, TARDIS som tappar ström.
**Spelaren gör något:** steg 1 (val), 3, 5, 6, 8, 9, 11, 13, 15 (val), 16. Inga två sidor i rad utan handling.
**Berättaren:** högst två korta rader per scen, i övrigt figurernas repliker.
**Bilder:** fria foton (TARDIS-set i Cardiff, färgglad snöby, maskin). Saknade figurer: tomt porträtt och rad i "Saknade bilder".

## Acceptanskriterier
- [ ] Doktorn känner inte igen oss; insikten kommer stegvis
- [ ] Kontinuitet med lucka 6: Mirrnyx, kattfolket, Meowurus, flugan
- [ ] Invånarna hoppar på ett ben i varje scen på Jinglaria tills skuttet, och orsaken (det tömda reservbenet) är sagd i klartext i steg 7 och 8
- [ ] Problemet löses utan våld och lösningen följer av motivet
- [ ] Spelaren gör något minst varannan sida; berättaren högst två korta rader per scen
- [ ] Presenten nämns inte i rubriker eller knappar före steg 16
- [ ] Lucka 6 är oförändrad

## Steg
### 1 `ljudet` story/`materialize` – "Det där ljudet igen"
Samma figurbild av TARDIS som lucka 6. Knapp **Öppna dörren**. Nej-knapp (`declineButton`) **Göm dig bakom soffan**, `declineText`: *Snow är redan där. Han har hört det här ljudet förut.*
> Fredagskväll i Mölndal. Något väser och brummar mitt i vardagsrummet.
> En blå låda som absolut inte får plats. Den får plats.

### 2 `feldoktor` conversation – "Fel ansikte"
Cast Doktorn left, {namn} right. Ljudspår som i lucka 6 (samma `audioId`). Knapp **Försök förklara**
> {namn}: TARDIS?! Nu igen?
> Dörren flyger upp. Ut kliver en lång man i randig kostym och tygskor. [ljud: tardis-dorr]
> Doktorn: Hello! Oj. Vardagsrum. Fint! Väldigt … beige.
> {namn}: Vem är du? Var är Doktorn?
> Doktorn: Jag är Doktorn.
> {namn}: Nej. Doktorn har fluga.
> Doktorn: Fluga? FLUGA?! Varför skulle jag ha fluga?
> {namn}: Du sa att flugor är coola.
> Doktorn: Det har jag aldrig sagt. Det kommer jag aldrig att säga. [vänta: 1]
> Doktorn: Vänta. Kommer jag att säga det?

### 3 `forklara` choice – "Hur känner vi varandra?"
Fråga: **Doktorn spänner ögonen i dig. Vad berättar du först?**
- `Om katterna på Meowurus` → *"Sjungande katter? En hel planet?" Doktorn sätter på sig glasögonen. "Oh, brilliant. Nej, säg inget mer. Jag vill bli överraskad."*
- `Om flugan och hakan` → *"Haka? Hur stor haka?" Du visar med händerna. Doktorn känner på sin egen och ser bekymrad ut.*
- `Att vi redan har räddat julen ihop` → *"Det låter som jag", säger Doktorn. "Förlorade vi något? Det brukar försvinna en halsduk."*

Knapp **Vänta, nu förstår han**

### 4 `tidslinjen` conversation – "Wibbly-wobbly"
Cast Doktorn left, {namn} right. Knapp **In i TARDIS!**
> Doktorn: Du har träffat mig. Men jag har inte träffat dig. Det betyder …
> {namn}: Att du har dåligt minne?
> Doktorn: Att du har träffat en senare jag! Samma man, nytt ansikte. När jag blir för trasig byter jag ut alltihop. Hår, tänder, smak i kläder.
> Doktorn: Tiden är inget rakt streck. Den är en stor boll av wibbly-wobbly … sak. [undertext: Ungefär: svajig och vinglig.]
> Snows matskål hoppar. Den hoppar på en kant. [ljud: tardis-larm] [scen: skalv]
> {namn}: Vänta. Mitt vänsterben somnade precis.
> Doktorn: Bara det vänstra? Något suger energi ur ben, i hela galaxen, och det läcker in under din soffa. Det där är inte bra. SPRING! [ljud: tardis-larm-stark]

### 5 `korallen` find (mörk, standardläge) – "Hon har tappat strömmen"
Bild: korallinteriören (Cardiff). `leaveSound: tardis-avfard`. Läckan har tömt TARDIS på ljus; skenet följer spelarens finger.
`intro`: *Doktorn: Hon tappar ström! Samma läcka. Hitta tre saker åt mig i mörkret, och ta handbromsen sist!*
| Sak | Ledtråd (`hint`) | Svar (`reply`) | Ljud |
|---|---|---|---|
| Gummiklubban | Doktorns viktigaste verktyg. Tyvärr. | Doktorn: Tack! Nu slår vi på allt som blinkar. | `klonk` |
| Kursratten | Rund, mässing, lite klibbig. | Doktorn: Jinglaria! Där läcker det mest. Jul trehundra dagar om året. | `tardis-spakar` |
| Glasögonen | Han har dem på huvudet. Han vet inte om det. | Doktorn: Där var de! Nej, vänta. De satt på mig. | `knaper` |
| Handbromsen (`finale`) | Bara när allt annat är hittat. | Doktorn: Ingen drar i handbromsen. Utom i dag. Allons-y! [undertext: Då kör vi!] | `tardis-materialisering` |

`decoys`: `En banan` *Doktorn: Den är till senare.* · `En fluga` *Doktorn: Vems är den där? Ingen svarar.*
`lights`: konsolens lampor tänds ett i taget. `found`: *TARDIS lyser igen och kränger iväg.* Knapp **Hur lång tid tar det?**

### 6 `film` video – "Min första jul"
YouTube `WGe4JDbAfEk` (officiella Doctor Who, Attack of the Killer Christmas Trees!, The Christmas Invasion, 2:21): `clipEnd` 140, `clipFade` 3, `fit`. Text: *Doktorn: Två minuter. Eller fyrahundra år. Titta här så vet du vem du åker med. Min första jul i den här kroppen.* Knapp **Vi har landat. Ungefär.**

### 7 `jinglaria` conversation med `stage` – "Hoppköping"
Bild: färgglad snöby. Musik `merry-christmas`. `stage`: tre invånare i bakgrunden med `idle: hop` (placeholder tills bilder finns). Cast Doktorn, {namn}, Borgmästare Bumla (appear). Knapp **Fråga ut byn**
> Rosa snö, randiga hus, och överallt: boing, boing. [ljud: boing] [vänta: 0.6] [ljud: boing]
> {namn}: Varför hoppar alla på ett ben?
> Borgmästare Bumla: Välkomna till Hoppköping! Förr hette det Gångköping. Ursäkta, jag kan inte stanna. Då ramlar jag. [ljud: boing]
> Doktorn: Sedan när måste ni hoppa?
> Borgmästare Bumla: Sedan i måndags. Vi vaknade, och vänsterbenet var slut. Det sitter kvar, men det är inget i det. Man kan inte stå på det. [ljud: boing]
> Doktorn lyser på borgmästarens knä. Knäet piper. [ljud: sonic]
> Doktorn: Tömt på spritt! Det som rycker i foten när man hör musik. Det mest julstinna i universum, och det sitter i benen.
> Borgmästare Bumla: Kan ni fylla på det? Jag har ett möte i eftermiddag. Sittande. [ljud: boing]

### 8 `byn` explore – "Fyra hopp genom byn"
`labels: true`. Cast Doktorn, {namn}, Bagaren Knyt, Piff, Borgmästare Bumla. Alla `required`. Text: *Doktorn: Vi delar på oss! Han följer genast efter dig.*
- `bageriet` **Bageriet** (ljud `boing`)
  > Bagaren Knyt: Fyrtio år har jag stått vid den här ugnen. Nu hoppar jag vid den. [ljud: boing]
  > Bagaren Knyt: I natt tappade pepparkaksgubbarna ett ben var. Det vänstra. Och i går köpte någon trettio bullar och bad så hemskt mycket om ursäkt.
  > Doktorn: Artig. Hungrig. Skyldig.
  Ledtråd: *Den skyldiga handlar bullar och är väldigt artig.*
- `rinken` **Skridskobanan**
  > Piff: Jag säljer en skridsko i taget nu. Halva priset. Affärerna har aldrig gått bättre. [ljud: boing]
  > Piff: Men titta på isen. Ett enda spår. Det var där långt innan vi andra började hoppa.
  > {namn}: Någon åkte på ett ben redan före måndagen.
  Ledtråd: *Någon åkte på ett ben redan före måndagen.*
- `granen` **Granen på torget** (ljud `sonic`)
  > Borgmästare Bumla: Här dansar hela byn varje kväll. Ringdansen går på två ben, så nu står den tom. [ljud: boing]
  > Doktorn: En kabel! Varm och surrande. Och den smakar kanel, koppar och dåligt samvete.
  > {namn}: Slickade du precis på en kabel?
  Ledtråd: *En kabel går från dansringen mot berget.*
- `tavlan` **Anslagstavlan**
  > Doktorn: En lapp. "Till er alla. Jag har lånat era reservben, de som ni inte använder. Hoppas det är okej. God jul."
  > {namn}: Ingen underskrift. Bara ett avtryck av en enda stor känga.
  Ledtråd: *Den skyldiga skriver "reservben" och har bara en känga.*

Slutfråga: **Vad vet vi om den vi söker?** `Den hatar julen` · `Den har bara ett ben och tror att två är ett för mycket` ✔ · `Den vill sälja skridskor` · `Den är rädd för bullar`
wrong: *Doktorn: Tänk med benen! Nej, förlåt. Det var okänsligt.*
right: *Doktorn: Den har inte stulit ett ben. Den har tömt RESERVBENET. Oh, that's brilliant. Och helt fel.*
Knapp **Följ spåren**

### 9 `sparen` map/`route` – "Ett spår i snön"
Bakgrund: snölandskap eller by uppifrån. Platser: Torget (start), Bron, Kvarnen, Granskogen, Sjön, Utkiken, Isfallet, Grottan (mål). Rätt väg: Torget → Bron → Granskogen → Isfallet → Grottan. Gångar även till Kvarnen, Sjön och Utkiken; koordinaterna anpassas till bilden. `trails`: enbenta kängavtryck en bit från Torget.
Ledtrådar: *Ett kängavtryck var tredje meter: den hoppar också.* · *Spåren går över vatten, men aldrig på is.* · *Vid kvarnen är snön orörd.* · *Barr har fallit i spåren.* · *Sist går man förbi vatten som har slutat rinna.*
found: *Inifrån berget hörs ett brummande. Och någon som hoppar.* [ljud: duns] Knapp **Gå in**

### 10 `maskinen` conversation – "Benbatteriet"
Bild: stor märklig maskin. Ljud `tardis-brum`. Cast Doktorn, {namn}, Trögl (appear, alias "Någon i mörkret"). Knapp **Vad säger du?**
> Kaffekannor, tandhjul och en tramporgel, stor som en kyrka. En mätare visar: 212 reservben. [visa: 4]
> Doktorn: Den mäter spritt i kiloskutt! Det är inte dumt. Det är riktigt bra.
> Någon i mörkret: Torka av foten, tack. [ljud: duns] [vänta: 0.8] [ljud: duns]
> {namn}: Foten? En?
> Trögl: Jag heter Trögl. Jag har inte gjort något fel. De hade två! Jag tog bara energin ur den de hade över. [scen: trogl]
> Doktorn: Trögl. De använder båda.
> Trögl: … båda? Samtidigt? Hur vet de vilken som är tur?

### 11 `prata` choice – "Vad säger man till en jätte?"
Fråga: **Trögl ser ut att vilja sjunka genom jorden. Vad säger du?**
- `Varför behöver du energin?` → *"Skeppet", säger Trögl och pekar. "Det stannade här för trehundra år sedan. Jag ville bara hem till jul. Sedan ville jag hem till nästa jul."*
- `Varför frågade du inte bara?` → *Trögl vrider på halsduken. "De dansade. Alla höll varandra i handen. Det fanns ingen plats i ringen, och den där dansen går på två."*
- `Vill du ha en bulle?` → *"Jag har trettio", säger Trögl. "Men ingen att äta dem med." Doktorn vänder sig bort och putsar glasögonen länge.*

Knapp **Doktorn har en idé**

### 12 `iden` conversation med `stage` – "Fråga snällt"
`stage`: Borgmästare Bumla med `idle: hop` vid grottöppningen. Cast Doktorn, Trögl, Borgmästare Bumla (appear), {namn}. Knapp **Samla byn på torget**
> Trögl: Jag ville bara starta skeppet. Det behöver ett riktigt stort skutt.
> Doktorn: Så du tog lite ur varje reservben, i hemlighet. Vet du vad som ger tusen gånger mer?
> Trögl: Två maskiner?
> Doktorn: Att fråga. Spritt som man ger bort är starkare än spritt som någon tar. Det är fysik. Nästan.
> {namn}: Så om hela byn hoppar samtidigt, frivilligt …
> Doktorn: … startar skeppet, och varje ben får tillbaka sitt. Molto bene! [undertext: Mycket bra!]
> Borgmästare Bumla: Hoppa kan vi. Vi har inte gjort annat på en vecka. [ljud: boing]
> Borgmästare Bumla: Och du kunde ha knackat på, Trögl. Vi har alltid bullar.
> Trögl: Jag hade redan köpt alla.

### 13 `skuttet` toss – "Det stora skuttet"
Bild: torget, `stage` med hela byn i `idle: hop`. Text: *Doktorn: Alla håller varandra i handen! Tryck när mätaren står i det gyllene fältet.* `goal` 3, `throws` 6, `speed` 2, `unit` "kiloskutt". Saker: `Borgmästaren`, `Bagaren Knyt`, `Piff`, `Hela byn`. Ljud: kast `boing`, träff `jubel`, miss `duns`.
short: *Halva byn hoppade. Andra halvan sa "va?".* · *"Lite mer julafton!" ropar Doktorn.*
hit: *BOING! Maskinen plingar, och ett vänsterben vaknar.* · *Trögl hoppar med. Marken gungar.* · *Skeppet under snön hostar till och börjar lysa!*
long: *För högt. Borgmästaren sitter i granen. Hon vinkar.*
found: *Tvåhundratolv ben landar på en gång. Det låter som ett enda hjärtslag.* Knapp **Känn efter i benen**

### 14 `dansen` conversation – "Båda benen i marken"
Bild: upplyst julby. Musik `sv-jul-igen`. `stage`: ljus tänds (`lightsShow` på `ljus`), `burst`; invånarna står still (inget `hop`) för första gången. Cast Borgmästare Bumla, Trögl, Doktorn, {namn}. Knapp **Hemåt!**
> Borgmästare Bumla: Jag står! På två! Gångköping! Vi heter Gångköping igen! [ljud: jubel]
> Trögl: Då åker jag väl. Tack för skuttet.
> Borgmästare Bumla: Åker? Nu är det ju dans. Och vi har en ny. Den går på ett ben.
> Ringen öppnar sig. Det finns plats för en till. Det har det alltid gjort. [scen: ljus]
> Doktorn: Niohundra år, och det här tröttnar jag aldrig på.
> {namn}: Gråter du?
> Doktorn: Det är snö. I ögat. Inifrån.

### 15 `avskedet` conversation – "Samma kväll, fyra minuter senare"
Bild: vardagsrummet/vinterkväll hemma. Cast Doktorn, {namn}. Knapp **Öppna handen**. Nej-knapp **Följ med en sväng till**, `declineText`:
> Doktorn: I kväll? Snow har redan satt sig i förarsätet, och han ser ut att bitas.

Replikerna:
> TARDIS landar. Snow har tagit din plats i soffan. [ljud: tardis-materialisering]
> {namn}: Mitt ben är vaket igen.
> Doktorn: Så. Vi ses. För dig har vi redan setts. För mig blir det en överraskning.
> {namn}: Kommer du att komma ihåg mig? Sedan?
> Doktorn: Säg det du. Kände han igen dig?
> {namn}: Han frågade vem jag var. Men han log, som om han visste något.
> Doktorn: Sådana är vi. Usla på födelsedagar, bra på att låtsas. Här. Jag har en extra.
> Doktorn: Merry Christmas! Och hälsa katterna. Nej, vänta, säg inget! [undertext: God jul!]

### 16 `gavan` reward – "Souvenir från Jinglaria"
Bild: tionde doktorns Sonic Screwdriver (fri bild, annars placeholder). `enterSound`/ljud `sonic`, sedan `tardis-avfard`; blått ljus, `burst`, snö.
gift label *Din present*, titel *Your very own Sonic Screwdriver*, text *En riktig Sonic Screwdriver, av samma modell som den tionde doktorn bär. Den öppnar nästan allt. Den fungerar inte på trä.*
quote Doktorn: *"Rikta och tänk. Och om det börjar ryka: spring. Allons-y!"*
Text: *Den är 3D-printad, och du får den i handen på riktigt.* footer *6 dagar kvar till julafton!* `redeemable: false` (fysisk gåva).

## Ljud (alla finns i `EFFECTS` eller lucka 6)
`tardis-dorr`, `tardis-larm`, `tardis-larm-stark`, `tardis-spakar`, `tardis-materialisering`, `tardis-avfard`, `sonic`, `klonk`, `knaper`, `boing`, `duns`, `jubel`. Kontrollera att `jubel` och `tardis-brum` finns; annars `applad` respektive atmosfär utan brum.

## Röster (Piper i version 1)
Doktorn (ny röst), Borgmästare Bumla, Bagaren Knyt, Piff, Trögl och spelaren (befintlig röst från lucka 6). Alla repliker i steg 2, 4, 7, 8, 10, 12, 14, 15 samt nej-grenen i 15 och citatet i 16. `server/src/voice/lucka18.ts`.

## Saknade bilder
| Bild | Steg | Bildbeskrivning för generering | Format | Placeholder | Status |
|---|---|---|---|---|---|

## Komplettering 2026-12-16 (natt, efter lärdomarna från lucka 16)
- Doktorn var stum i hitta-steget (5) och i utforska-stegets inledning och slutfråga (8) fast han talar i resten av luckan. Hitta-modulen läser nu upp inledning, svar och slutrad om de har en inspelning (`useSpeaker`, nyckel = hela texten, som toss och bins); 10 nya repliker med Doktorns röst (nst +1, `data/local/voice-sv-lines.py`).
- Filmsteget (6) och kastspelet (13) läser inte upp stegtexten: Doktorns rad där är nu en kort scenanvisning.
- Spelarens repliker ({namn}) har medvetet ingen röst.
- **Saknas:** autentisk Doctor Who-musik. Steg 1–4 och 15 är utan musik (bara TARDIS-ljud). Inget Doctor Who-spår finns i `TRACKS` eller `protected/`; generisk musik läggs inte in utan godkännande. Behövs: Doctor Who-temat eller ett julspår ur serien (egen fil i `protected/doctorwho/`).
- Kontrollerat: typecheck, testtools. Ej granskat: ljud, layout (bara text och röst ändrade).

## Kvalitetspass 16 dec
- `narratorVoice: true` på alla steg utom belöningarna; berättarraderna inlästa med Piper nst (29 nya).
- Avslutningen följer lucka 17: nytt steg 16 `dw18-kortet` (julkort "God jul från Gångköping", dialog Doktorn + Borgmästare Bumla, showcase med Dw18Julby, bakgrund Dw18Julby, knapp "Öppna julklappen") och steg 17 `dw18-gavan` som `premium`-paket (Kj14Paket, kj-riv, vinstljud `sonic`, Doktorn säger hälsningen). Gåvan (text, titel, citat, `redeemable`) oförändrad. Tidigare hälsningskort med rubriken "Din Sonic Screwdriver" avslöjade presenten och är borttaget.
- Steg 15: knappen "Öppna handen" → "Vad har du i handen?" (leder till kortet).
- Nya röster: Doktorn nst +1 (6 repliker + paketets hälsning), Bumla nst −4 (3). Några extra filer för find/explore-repliker skapades av english-voice.py men används inte.
- Kvar: autentisk Doctor Who-musik (se ovan). Spelaren ({namn}) talar fortfarande, som beslutat i lucka 6.
