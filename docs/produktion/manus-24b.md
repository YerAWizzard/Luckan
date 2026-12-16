# MANUS hemlig bonuslucka – Kalle Anka och hans vänner önskar God Jul (2026-12-14)

Gäller före planeringen i backloggen (Lucka 24, Del 3). Byggklart: steg, moduler, repliker, facit, ljud och knappar står nedan. Status PLANNED: inget byggs förrän användaren gett produktionsstart och godkänt den röda tråden. **Inget quiz.** Luckan är hemlig tills TARDIS-överraskningen i lucka 24 (Del 2); se `manus-24.md`.

**Presenten:** julkortet visar bara texten *"God jul! Den sista julklappen väntar på dig. Titta i paketet under granen!"*. Ingen rubrik, replik, bild, bildnamn, alt-text, ljud eller voiceline i luckan får säga, antyda eller ge ledtrådar om vad paketet innehåller.

**Röd tråd (fem meningar):** Klockan tre på julafton ska Benjamin Syrsa leda den stora julhälsningen vid granen, men ingenting är klart, och Kalle Anka är sur för att han står först i programmets namn men aldrig får säga något. Benjamin lovar Kalle ett riktigt äventyr: hämta granen, och spelaren hjälper honom att vinna snöbollskriget mot Piff och Puff, som bor i den. Hemma har Långben slarvat bort alla paketlappar och Pluto har grävt ner allt Musse behöver, även Benjamins hatt, så spelaren reder ut paketen, letar med Pluto och avslöjar vem som ställer till det i granen. När alla äntligen står vid granen får Kalle säga julhälsningen, tar sats … och klockan slår, och Benjamin börjar sjunga, precis som varje år. Kalle blir rasande, alla andra sjunger, och sist kommer ett julkort och en stor julklapp under granen.

**Spelarens insats driver handlingen:** snöbollarna i steg 2 vinner granen (och tar med Piff och Puff hem); paketen i steg 5 får rätt mottagare inför hälsningen; fynden i steg 7 (ljusen, strumporna, Benjamins hatt) syns i steg 9 och på julkortet; steg 8 avgör att Piff och Puff får bo kvar i granen.

**Humorns vändning:** Kalle har tjatat hela luckan om att få säga något (steg 1, 4, 9). När han äntligen får ordet slår klockan tre, och traditionen kör över honom: *"KVACK KVACK KVAAACK!" [undertext: VARJE! ÅR!]*

**Form:** tema `cartoon` (befintligt, 1930-talsfilm: gräddvitt, sepia, dämpat rött). 11 steg. Svenska repliker. Kalle talar kalleska (kvack) med `[undertext: …]` på svenska; hans Piper-röst läser kvacken. Piff, Puff och Pluto talar inte (Piff och Puff fnissar med `fniss`). Inga spelarrepliker. Benjamin Syrsa är värd: han inleder och binder ihop scenerna och vänder sig ibland direkt till besökaren ("du").
**Spelaren gör något:** steg 2, 3 (observationsfråga), 5, 7, 8, 10 (observationsfråga). Aldrig två berättelsesidor i rad.
**Berättaren:** högst en till två korta stumma rader per scen.

## Acceptanskriterier
- [ ] Röda tråden godkänd av användaren före bygge
- [ ] Inget quiz; ingen ny modul
- [ ] Presentens innehåll förekommer inte någonstans i luckans data, klient, API, bilder eller röster
- [ ] Kalles tjat (steg 1, 4) betalas i steg 9
- [ ] Avslutet: *When You Wish Upon a Star* (steg 10) och sedan Robins julkort

## Steg

### 1 `studion` story/conversation med `stage` – "Klockan tre på julafton"
Bild: gammaldags vardagsrum med öppen spis och en tom plats där granen ska stå. `stage`: Benjamin Syrsa på spiselkransen (`idle: sway`), Kalle (`show` på `[scen: kalle]`, `enter: right`). Musik `sv-juldagsmorgon`, atmosfär `brasa-stuga`. Cast Benjamin Syrsa (left), Kalle Anka (right, `appear`). Knapp **Ut i skogen med Kalle**
> Benjamin Syrsa: God afton, god afton! Snart är klockan tre, och då händer det något i nästan varenda stuga i hela landet.
> Benjamin Syrsa: Alla mina vänner ska samlas vid granen för den stora julhälsningen. Musse, Långben, Pluto, Piff och Puff. Och så …
> Kalle Anka: Kvack! Kvaaack kvack-kvack! [undertext: Och så JAG! Det är MITT namn som står först!] [scen: kalle] [ljud: dorr-small]
> Benjamin Syrsa: Kalle! Du är tidig. Och arg. Redan.
> Kalle Anka: Kvack kvack, kvack-kvack kvaaack. [undertext: Förra året fick jag vara med i tre minuter. I mitt eget program.]
> Benjamin Syrsa: I år får du ett riktigt äventyr. Du ska hämta granen. Den största i skogen.
> Kalle Anka: Kvack? … KVACK! [undertext: Granen? … Äntligen!] [ljud: springsteg]
> Benjamin Syrsa: Det står bara "gran" på listan. Vad kan gå fel?

### 2 `snobollskriget` toss – "Granen är upptagen"
Bild: snöig skog, en stor gran, två små ekorrar som tittar ut bland grenarna. Musik `accordion`, atmosfär `slade-vind-loop`. Text: *Kalle har hittat den största granen i skogen. Den är redan bebodd. Piff och Puff kastar kottar, och Kalle svarar med snöbollar. Kasta när mätaren står i det gyllene fältet.*
`zone` 62–80 (**facit:** fullträff inom zonen), `goal` 3, `throws` 6, `speed` 2, `unit` *meter*, `range` 20. `items`: Snöboll, Stor snöboll, Jättesnöboll. Ljud: kast `kladprassel`, träff `snoboll`, miss `kr-snoras`.
short: *Snöbollen landar på Kalles egna fötter. Det fnissar i granen.* · *Kalle hoppar jämfota av ilska. Det hjälper inte kastet.*
hit: *Pang! Piff tappar sin kotte.* · *Träff! Puff ramlar ner i snön och klättrar genast upp igen.* · *Fullträff! Granen skakar, och två små ekorrar ger upp. Tillfälligt.*
long: *För långt! Snöbollen träffar en tung gren högt upp, och all snön landar på Kalle.*
found: *Kalle fäller granen och drar hem den genom snön. Den är tyngre än den ser ut. Det fnissar fortfarande i den.* Knapp **Hem med granen**

### 3 `forra-julen` video – "En annan jul"
Klipp: *TOY TINKERS Clip – "Santa" (1949)* (JoBlo Animation 4K), YouTube `I0SW0f0ww84`, `fit: true`, utsnitt i bygget (`clipFade: 2`). Text: *Benjamin Syrsa: Kalle och de där två har en lång historia. Så här gick det en annan jul.*
Observationsfråga: *Vad har Kalle klätt ut sig till?* Alternativ: En ren / **Jultomten** ✔ / En snögubbe / En pepparkaksgubbe. (**Facit:** `correct: 1`.)
`bonus`: kicker *Samma sorts gran, en annan jul*, text *Musse, Pluto och en gran som redan är bebodd*, url `https://www.youtube.com/watch?v=Ckf9dBUxA7I`.
Knapp **Någon ringer på**

### 4 `paketkaoset` story/conversation med `stage` – "Långben har en lista"
Bild: vardagsrummet, granen inburen men oklädd, en hög paket i dörren. `stage`: Långben med paketstapel (`show` på `[scen: langben]`, `enter: left`, `acts: slip` på `[scen: ras]`), Kalle vid granen. Musik `circus`, atmosfär `brasa-stuga`. Cast Benjamin Syrsa (right), Långben (left, `appear`), Kalle Anka (left). Knapp **Reda ut paketen**
> [ljud: dorrklocka] [scen: langben]
> Långben: God jul, god jul! Jag har med mig alla paketen. Alla fyra. Alla … [scen: ras] [ljud: paket-ras]
> Långben: Hoppsan. Ingen fara! De var ju redan inslagna.
> Benjamin Syrsa: Vems är vilket, Långben?
> Långben: Det stod på lapparna. Men jag tog bort lapparna, så att de inte skulle skrynkla sig.
> Kalle Anka: Kvack-kvack-kvack?! [undertext: Du tog bort ALLA lappar?!]
> Långben: Men jag kommer ihåg ungefär! Jag skrev upp det. Lite här och lite där. [ljud: prassel]
> Benjamin Syrsa: Fyra paket, fyra mottagare, fyra sorters papper. Vi tar det lugnt och logiskt.
> Långben: Logiskt! Det har jag aldrig provat.
> Kalle Anka: Kvack. Kvack kvack kvack. [undertext: Och jag har fortfarande inte sagt något viktigt.]

### 5 `paketen` logic (`grid`) – "Långbens lappar"
Bild: paketen på golvet framför granen. Kategorier: **Mottagare** Musse, Kalle, Pluto, Benjamin · **Present** Toppstjärna, Slips, Ben, Paraply · **Papper** Rutigt, Rött, Randigt, Grönt.
Ledtrådar (Långbens lappar):
1. *Paraplyet är inslaget i grönt. Så att det ser ut som en liten gran. Eller en gurka.*
2. *Kalle får något att ha runt halsen. Han har inga byxor, men han har en hals.*
3. *Benet ligger i randigt papper.*
4. *Toppstjärnan är inte inslagen i rött.*
5. *Musse ska sätta sitt paket högst upp i granen.*
6. *Benjamin får varken det randiga eller det rutiga paketet.*
**Facit:** Musse – Toppstjärna – Rutigt · Kalle – Slips – Rött · Pluto – Ben – Randigt · Benjamin – Paraply – Grönt. (Entydig: 2 och 5 ger Kalle och Musse; 3 och 6 ger Benjamin paraplyet, alltså Pluto benet; 1, 3 och 4 ger stjärnan rutigt och slipsen rött.)
Text efter lösning: *Långben: Jag visste det! Ungefär.* Knapp **Musse har dukat**

### 6 `musse` story/conversation med `stage` – "Musse har förberett allt"
Bild: Musses mysiga kök och vardagsrum (glögg på spisen, pepparkaksburk, julstrumpor saknas på spiselkransen). `stage`: Pluto i korgen (`idle: breathe`, `acts: wave` på `[scen: pluto]`). Musik `waltz`, atmosfär `brasa-stuga`. Cast Musse Pigg (left), Benjamin Syrsa (right). Knapp **Leta med Pluto**
> Musse Pigg: Hej allihop! Glögg på spisen, pepparkakor i burken och snart ljus i granen. [ljud: burklock]
> Musse Pigg: Fast … var är ljusen? Och julstrumporna? Och pepparkaksformen? [ljud: syrsor]
> Benjamin Syrsa: Och min hatt! Jag kan inte vara värd utan hatt. Då är jag bara en syrsa.
> Pluto viftar på svansen. Det är en svans som vet något. [scen: pluto]
> Musse Pigg: Pluto. Har du grävt ner saker igen?
> Pluto lägger sig på rygg. Det betyder ja.
> Musse Pigg: Han gömmer allt han tycker om. Och han tycker om allt.

### 7 `plutos-gommor` find (`mode: drift`) – "Plutos gömställen"
Bild: Musses hus och trädgård i snö (ljus bild, sakerna svävar). `finale`: Benjamins hatt. `lights`: granljus som tänds efter hand. intro: *Pluto har gömt det som behövs till julen. Hitta allt. Benjamins hatt sist.*
| Sak | Ledtråd | Svar (`reply`) | Ljud |
|---|---|---|---|
| Julgransljusen | I hundkojan, i en prydlig rad. | Musse räknar. Alla är kvar. Ett är lite blött. | `ljus-tand` |
| Julstrumporna | Under soffkudden, där det är varmt. | Fem strumpor. En av dem är Plutos egen, och den är full av ben. | `prassel` |
| Pepparkaksformen | Nergrävd i snön vid dörren. | Formen är en hund. Pluto har förstås valt den. | `duns` |
| Långbens hatt | Uppe på bokhyllan. Ingen vet hur. | Långben trodde att han hade den på sig hela tiden. | `boing` |
| Benjamins hatt (`finale`) | Pluto sitter på den. | Lite tillplattad. Benjamin knackar ut den med paraplyet, och den poppar upp som ny. | `magi` |
Decoys: `Plutos boll` *Den är Plutos. Den får han behålla.* · `En korv` *Ingen vet var den kom ifrån. Pluto vet.*
**Facit:** alla fem, hatten sist.
found: *Strumporna hänger på spisen, ljusen sitter i granen och Benjamin har sin hatt. Men det prasslar i granen.* Knapp **Vad prasslar i granen?**

### 8 `granen` guess – "Vem var det?"
Bild: granen i vardagsrummet, halvklädd, kottar och nötskal på golvet. Musik `magic`. `people` (porträtt), med `wrong`:
- Piff: *Piff pekar på Puff. Det gör han alltid.*
- Puff: *Puff ler med gluggen mellan tänderna och ser helt oskyldig ut. Det är han inte alltid.*
- Pluto: *Pluto har alibi: han sov i korgen. Med ett öga öppet.*
- Kalle Anka: *Kalle blir så arg att han hoppar jämfota. Det var inte han. Inte den här gången.*
- Långben: *Långben: Va? Jag? Nej. Tror jag. Kanske. Nej.*

| Omgång | Ledtrådar (en i taget) | Facit | `reply` | Ljud | `motion` |
|---|---|---|---|---|---|
| 1. Vem åt upp nötterna som skulle hänga i granen? | Det var någon som får plats inne i granen. · Nötskalen har märken av två små framtänder med en glugg emellan. · Den skyldige har en stor röd näsa. | **Puff** | Puff har kinderna fulla. Han försöker säga "inte jag". Det låter som "mmf mmf". | `knaper` | `hop` |
| 2. Vem hängde Kalles mössa i toppen av granen? | Den skyldige kom upp i toppen utan stege. · Den skyldige har en liten svart näsa. · Den skyldige fnissar fortfarande. | **Piff** | Piff sitter i toppen och vinkar med Kalles mössa. Kalle hoppar. Piff fnissar högre. | `fniss` | `sway` |
| 3. Vem välte hela granen? | Den skyldige jagade två andra runt granen. · Den skyldige har en egen hundkoja. · Den skyldige viftar på svansen, fast han skäms. | **Pluto** | Pluto jagade två små ekorrar tre varv runt granen. På fjärde varvet följde granen med. Musse reser den igen. | `kaos` | `shake` |
found: *Granen står, nötterna är uppätna, och Piff och Puff får bo kvar i granen över jul. Kalle har sagt ja. Ungefär.* Knapp **Den stora julhälsningen**

### 9 `halsningen` story/conversation med `stage` – "Kalles stora stund"
Bild: vardagsrummet, granen fullt klädd med ljusen från steg 7, strumporna på spisen. `stage`: Musse, Långben, Kalle och Benjamin vid granen (`idle: bob`), Pluto (`idle: breathe`), Piff och Puff i granen (`show` på `[scen: ekorrar]`, `enter: drop`), `lightsShow` på `[scen: ljus]`, `quake` på `[scen: ilska]`. Musik `sv-jul-igen`, atmosfär `brasa-stuga`. Cast Benjamin Syrsa (right), Musse Pigg (left), Kalle Anka (left), Långben (left). Knapp **Ser du stjärnan i det blå**
> Ljusen tänds i granen, ett efter ett. Pluto sitter stilla. Nästan. [scen: ljus] [ljud: ljus-tand]
> Benjamin Syrsa: Mina vänner! Alla är här. Granen står, paketen har rätt lappar, och min hatt är bara lite tillplattad. [scen: ekorrar] [ljud: fniss]
> Musse Pigg: Vem säger julhälsningen i år?
> Benjamin Syrsa: I år ska den som står först i programmets namn få göra det. Kalle?
> Kalle Anka: Kvack? … Kvack! [undertext: Jag? … Äntligen!]
> Kalle kliver fram. Han rättar till rosetten och tar ett djupt andetag. [ljud: harkla] [vänta: 1]
> Kalle Anka: Kvaaa … [ljud: kr-kyrkklocka]
> Benjamin Syrsa: Oj! Klockan! Då är det dags för sången. Den sjunger vi varje år, och den får ingen avbryta.
> Kalle Anka: KVACK KVACK KVAAACK! [undertext: VARJE! ÅR!] [scen: ilska] [ljud: boing]
> Långben: Han säger god jul. Tror jag.

### 10 `stjarnan` video – "Ser du stjärnan i det blå"
Klipp: *Jiminy Cricket – When You Wish Upon a Star* (The MDCC Channel), YouTube `Lqq8UxbHego`, `fit: true`, hela sången (`clipFade: 3` om utsnitt behövs). Text: *Och som varje julafton sjunger Benjamin Syrsa. Kalle sjunger med. Han är fortfarande arg.*
Observationsfråga: *Vad önskar man på i sången?* Alternativ: En snöflinga / **En stjärna** ✔ / En gran / En syrsa. (**Facit:** `correct: 1`.)
Knapp **Ett sista julkort**

### 11 `julkortet` reward med `greeting` – "God jul"
Kort: hela gänget vid den upplysta granen (sammansatt av steg 9:s bild och figurer), med ett stort inslaget paket under granen. `greeting`:
- `stage`: alla figurer vinkar (`idle: wave`), Kalle (`idle: hop`), Piff och Puff i granen (`idle: bob`), Pluto (`idle: breathe`).
- `effects`: `snow` i fönstret, `twinkle` i granen, `flame` i ljusen, `fire` i brasan, `burst` mjukt när popupen öppnas, `glow` över paketet.
- `intro`: *Benjamin Syrsa: Det här kortet är inte från oss. Det är från någon som har följt dig genom hela kalendern.* · *Kalle Anka: Kvack. [undertext: God jul. Nu sa jag det.]*
- `hotspot` Kalle: bildbiten gungar, hjärtan stiger, nästa ljud ur `sounds` (`boing`, `fniss`, `julbjallror`).
- `lines` (slumpas): *Musse Pigg: God jul! Glöggen räcker till alla.* · *Långben: Jag har satt tillbaka alla lappar. Tror jag.* · *Benjamin Syrsa: Hatten har nästan hämtat sig.* · *Kalle Anka: Kvack kvack. [undertext: Nästa år säger jag hälsningen.]*
- `ambience`: `brasa-stuga`. Musik `sv-jul-igen`. **Önskat:** *When You Wish Upon a Star* som egen köpt fil (`own: true`, `protected/disney/`), annars `sv-jul-igen`.
`button` *Öppna julkortet*.
**Personlig julhälsning från Robin** (`text`; förslag, Robin skriver om eller godkänner): *Kära Frida! Sedan första december har du blivit jagad av spöken på Greveholm, hämtad av en TARDIS i vardagsrummet, firat jul i ett träsk, botat en Krampus med snuva, tänt ljus i en tom kyrka och lockat ner en grön surpuppa från ett berg. Tack för att du öppnade varenda lucka. God jul! / Robin*
`gift`: `label` tom, `title` tom, `text`: **God jul! Den sista julklappen väntar på dig. Titta i paketet under granen!** `giftMediaId`: ett stort inslaget julpaket (neutralt, utan etikett eller text), animerat med `burst`, `glow` och `pynt-klirr` när det visas.
`quote` Benjamin Syrsa: *"Tack för i år. Det har varit en ära att vara värd, även med tillplattad hatt."*
`closing`: *Från Benjamin, Kalle, Musse, Långben, Pluto, Piff och Puff.* `footer`: *God jul!* `confetti: true`. `redeemable: false`. **Inga voucherfält** (luckan ska inte synas i Mina vouchers).

## Ljud
Alla finns i `EFFECTS`: `dorr-small`, `springsteg`, `kladprassel`, `snoboll`, `kr-snoras`, `dorrklocka`, `paket-ras`, `prassel`, `burklock`, `syrsor`, `ljus-tand`, `duns`, `boing`, `magi`, `knaper`, `fniss`, `kaos`, `harkla`, `kr-kyrkklocka`, `julbjallror`, `pynt-klirr`. Atmosfärer `brasa-stuga`, `slade-vind-loop`.
Musik (befintliga `TRACKS`): `sv-juldagsmorgon`, `accordion`, `circus`, `waltz`, `magic`, `sv-jul-igen`. **Önskat, kräver användarens egna filer:** klassisk Disneyjulmusik och *When You Wish Upon a Star* (`own: true`, `protected/disney/`); saknas filerna används spåren ovan och det meddelas.
Inte med: hundskall och Kalles riktiga röst (finns inte; Pluto är tyst, Kalle får en Piper-röst som läser kvacken).

## Röster (Piper i version 1, svenska)
Benjamin Syrsa (ca 20 repliker), Musse Pigg (ca 7), Långben (ca 8), Kalle Anka (ca 12, kvack; samma Piper-röst genom hela luckan, undertexten bär betydelsen). `server/src/voice/lucka24b.ts` (namnet bestäms i `grund`; filnamnet får inte avslöja luckan för klienten). Genereras inte förrän produktionsstart.

## Bilder
Sök i första hand på Wikimedia Commons; annars pressbilder och stillbilder ur kortfilmerna (skyddad lagring, `protected/disney/`) enligt det stående godkännandet. Inga bildnamn eller alt-texter som beskriver paketets innehåll.
| Bild | Steg | Sök efter | Status |
|---|---|---|---|
| Gammaldags vardagsrum med öppen spis | 1, 4, 6, 9, 11 | Commons: "Christmas living room fireplace vintage"; annars stillbild ur *Pluto's Christmas Tree* | saknas |
| Snöig skog med en stor gran | 2 | Commons: "snowy spruce forest" | saknas |
| Paket på golvet framför granen | 5 | Commons: "Christmas presents under tree" | saknas |
| Musses kök och trädgård i snö (ljus) | 6, 7 | Commons: "snowy cottage garden" / "Christmas kitchen"; annars stillbild | saknas |
| Granen med kottar och nötskal | 8 | Commons: "Christmas tree pine cones" | saknas |
| Stort neutralt julpaket | 11 | Commons: "large wrapped Christmas present" (utan text eller etikett) | saknas |
| Porträtt Benjamin Syrsa, Kalle Anka, Musse Pigg, Långben, Pluto, Piff, Puff | alla | Commons: "Jiminy Cricket Disneyland", "Donald Duck Disneyland", "Mickey Mouse Disneyland", "Goofy Disneyland", "Pluto Disneyland", "Chip and Dale Disneyland" (fria foton av figurerna i parkerna); hellre officiella porträtt/stillbilder ur kortfilmerna i skyddad lagring, friställd PNG | saknas |
| Föremål (snöbollar, ljus, strumpor, pepparkaksform, hattar, boll, korv) | 2, 7 | Commons, enkla föremålsfoton, friställda | saknas |

## Filmklipp (verifierade med oEmbed 2026-12-14)
| Steg | YouTube-id | Titel (kanal) |
|---|---|---|
| 3 | `I0SW0f0ww84` | TOY TINKERS Clip – "Santa" (1949) Donald Duck (JoBlo Animation 4K) |
| 3, extraklipp | `Ckf9dBUxA7I` | [4k] Pluto's Christmas Tree 1952 (johntown) |
| 10 | `Lqq8UxbHego` | Jiminy Cricket – When You Wish Upon a Star (The MDCC Channel) |
| reserv | `iT-cj3U5gtM` | Donald Duck – Kalle Anka – Toy Tinkers 1080 HD (kjelleklund) |
| reserv | `1D08gFbHj9M` | Pluto's Christmas Tree (1952) (Kids Classic Toons) |
Ingen av kanalerna är Disneys egen; inbäddning är inte kontrollerad. Utsnitt sätts i bygget efter tittning.

## Kvalitetspass 16 dec
- `narratorVoice` på alla berättarsteg. Snöbollskriget börjar med Kalles replik (cast Kalle/Benjamin); filmklippet 3 har Benjamin i cast; Musse knyter an till Långbens paket ("alla paketen har fått rätt lappar").
- Vem var det? använde lucka 21:s vardagsrum (Sv21Rum); nu Kv24Musse (Musse klär granen). Julkortet: `backdropMediaId` Kv24Paket.
- Upplåsning, överraskning (dorr.ts) och julkortets gåvotext är oförändrade. Inget `premium`-paket tillagt: den riktiga presenten ligger fysiskt under granen och kortet hänvisar dit.
- Röster: svenska Piper som rost.py (Benjamin +3/1.05, Musse +6/1.2, Långben −3/1.0, Kalle +8/1.15). server/src/voice/lucka24b.ts är inte omgenererad (kod, ägs av annan agent).
