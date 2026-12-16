# MANUS lucka 23 – The Holiday (2026-12-14)

Gäller före planeringen i backloggen. Byggklart: steg, moduler, repliker, ljud och knappar står nedan. Status i backloggen är PLANNED: inget byggs förrän användaren gett produktionsstart och godkänt den röda tråden. **Inget quiz** (beslut 2026-12-13).

**Röd tråd (fem meningar):** Den 23 december byter Amanda i Los Angeles och Iris i Surrey hus med varandra för att komma bort från allt, och spelaren hjälper dem att packa rätt. Amanda kommer fram till ett snötäckt Rosehill Cottage där strömmen just har gått, och spelaren lyser upp stugan och hittar det som behövs för kvällen. Graham knackar på, och tillsammans handlar de det sista i byn, medan Iris i Los Angeles lär sig av Arthur att ha lite "gumption". Spelaren klär granen så att stugan blir varm och julig, och kvällen slutar framför brasan med snö utanför fönstret. Sedan tonar Rosehill Cottage över i en riktig stuga: Grindstugan vid Tjolöholm, en egen liten holiday för två.

**Spelarens insats driver handlingen:** väskorna i steg 2 gör bytet möjligt; ljusen och veden från steg 4 är brasan och ljusen i steg 10; det som köps i byn i steg 7 står på bordet i steg 10; granen i steg 9 syns i kvällsscenen och i julkortet.

**Form:** tema `dickens` (engelsk landsbygd, varma färger), 11 steg. Engelska repliker (egna, inte citat) med `[undertext: …]`, svensk berättartext. Inga spelarrepliker. Lugnt tempo, inga tidsgränser.
**Spelaren gör något:** steg 2, 4, 5, 7, 8, 9, 11. Aldrig två berättelsesidor i rad.
**Berättaren:** högst en till två korta rader per scen.
**Spis:** steg 10 återanvänder spisanimationen från lucka 25 i en **egen variant** för Rosehill Cottage (beslut 2026-12-13). Originalet `web/public/julmotiv/spis.json` och lucka 25 ändras inte. Hinns varianten inte i version 1: stegets bild av stugans brasa med `stage.effects` `warm`, `glow` och `smoke` svagt.

## Acceptanskriterier
- [ ] Röda tråden godkänd av användaren före bygge
- [ ] Inget quiz
- [ ] Spisvarianten påverkar inte lucka 25 (kontrollera lucka 25 efteråt)
- [ ] Reward-scenen: Rosehill Cottage tonar över i autentiska bilder av Grindstugan, texten "Our Own Little Holiday", info, bilder och länk; ingen automatisk bokning
- [ ] Miljöljud diskreta: brasa, vind, steg i snö, tekokare, dörrar, inget annat

## Steg
### 1 `bytet` story/conversation – "Två hus, en vecka"
Bild: delad bild, solig villa i Los Angeles och snöig stuga. Musik Zimmer *Maestro* (`own: true`, se Musik), annars `dreams`. Cast Amanda (left), Iris (right). Knapp **Packa väskorna**
> Två kvinnor, två kontinenter, en sajt för husbyten. [visa: 3]
> Amanda: Your cottage. Is it really that small? [undertext: Din stuga. Är den verkligen så liten?]
> Iris: It's cosy. Is your house really that big? [undertext: Den är mysig. Är ditt hus verkligen så stort?]
> Amanda: It has a gate that opens by itself. [undertext: Den har en grind som öppnar sig själv.]
> Iris: Mine has a gate that opens if you kick it. [undertext: Min har en grind som öppnar sig om man sparkar på den.]
> Amanda: Tomorrow? [undertext: I morgon?]
> Iris: Tomorrow. [undertext: I morgon.] [ljud: prassel]

### 2 `vaskorna` bins – "Packa rätt"
Bild: två öppna resväskor på ett golv. Lådor: `Till Surrey (Amanda)`, `Till Los Angeles (Iris)`, `Stannar hemma`. Text: *Amanda ska till ett snöigt England, Iris till ett soligt Kalifornien. Hjälp dem att packa rätt.*
| Sak | Låda | reply | Ljud |
|---|---|---|---|
| Gummistövlar | Till Surrey (Amanda) | Iris: You'll thank me. The lane is mud under the snow. | `duns` |
| Solglasögon | Till Los Angeles (Iris) | Amanda: You'll need them. Even in December. | – |
| Tjock stickad tröja | Till Surrey (Amanda) | Amanda: I don't own one. Iris: Take mine. | `prassel` |
| Baddräkt | Till Los Angeles (Iris) | Iris: In December. Imagine. | – |
| Tolv par högklackat | Stannar hemma | Amanda: Fine. Eleven. | `boing` |
| Paket te | Till Surrey (Amanda) | Iris: There's tea in the cottage. Amanda: Not enough. Nobody has enough. | – |
| Laptop med jobbmejl | Stannar hemma | Amanda: Just one email … Iris: No. | `kj-klick` |
wrongLines: *Iris: That's a very optimistic choice.* · *Amanda: Hm. Packing has never been my strength.* found: *Två väskor, två flyg. Ingen av dem har gjort något så här spontant förut.* Knapp **Landa i snön**

### 3 `ankomsten` story/conversation med `stage` – "Rosehill Cottage"
Bild: Rosehill Cottage i snö, skymning. Musik *Iris and Jasper* (`own`), annars `frost`. Atmosfär `vinter-trask` (bara vinden; byts mot en ren vinterkvällsvind om den finns). `stage.effects`: `snow`, `dark` på `morker`. Cast Amanda (left). Knapp **Leta i mörkret**
> Taxin stannar. Resten av vägen är snö. [ljud: snosteg-kort]
> Amanda: Oh. It's … a postcard. [undertext: Åh. Det är … ett vykort.]
> Amanda: A postcard with no road to it. [undertext: Ett vykort utan väg fram.] [ljud: dorr-knarr]
> Amanda: Hello? Lights? Any lights at all? [undertext: Hallå? Ljus? Något ljus alls?] [scen: morker] [ljud: kj-klick]
> Strömmen har gått i hela Rosehill. [visa: 2]

### 4 `morkret` find (mörk, sken som ficklampa) – "Stugan i mörker"
Bild: stugans kök och vardagsrum i mörker. `finale`: Proppskåpet. `lights`: stearinljus tänds ett efter ett, alla vid sista fyndet. intro: *Amanda har en ficklampa och ingen aning om var något finns. Hitta det som behövs för kvällen. Proppskåpet sist.*
| Sak | Ledtråd | Svar | Ljud |
|---|---|---|---|
| Tändstickor | Små, i en ask, nära spisen. | Amanda tänder en. Den slocknar. Hon tänder en till. | `ljus-tand` |
| Stearinljusen | Vita, i en låda under trappan. | Iris har ljus för en hel vinter. Kanske två. | `ljus-tand` |
| Veden | Den ligger torrt, i en korg vid dörren. | Amanda bär in en famn. Den är tyngre än den ser ut. | `duns` |
| Tekokaren | Den står där den alltid stått. | Den blir användbar så snart strömmen kommer tillbaka. | – |
| Ullfilten | Den är mjuk och luktar lite hund. | Amanda sveper in sig. Hon tänker inte lämna tillbaka den. | `prassel` |
| Proppskåpet (`finale`) | Bakom dörren som gnisslar. | Klick. Lamporna tänds, en efter en. | `kj-klick` |
Decoys: `Paraplyet` *Bra mot regn. Inte mot mörker.* · `Gummistövlarna` *De är Iris. De är för stora.*
found: *Rosehill lyser. Tekokaren börjar sjunga.* `[ljud: tekokare]` Knapp **Sätta sig ett tag**

### 5 `klippet-ett` video – "Amanda kommer fram"
Klipp ur The Holiday där Amanda kommer till stugan (YouTube-id ur researchkortet, `fit`, utsnitt ca 60 s). Text: *Så såg det ut i filmen. Hon höll på att åka hem igen efter sex timmar.* Knapp **Någon knackar**

### 6 `graham` story/conversation – "Graham knackar på"
Bild: stugans dörr inifrån, varmt ljus. Musik `waltz` låg. Cast Amanda (left), Graham (right, appear). Knapp **Gå till byn**
> [ljud: knackning]
> Graham: Sorry. I'm Iris's brother. I didn't know she had a guest. [undertext: Förlåt. Jag är Iris bror. Jag visste inte att hon hade gäst.]
> Amanda: She has a tenant. For a week. [undertext: Hon har en hyresgäst. En vecka.]
> Graham: The village closes at six. Have you got anything for tonight? [undertext: Byn stänger klockan sex. Har du något till i kväll?]
> Amanda: I have tea. And a blanket that smells of dog. [undertext: Jag har te. Och en filt som luktar hund.]
> Graham: Then come on. I'll show you where everything is. [undertext: Kom då. Jag visar var allt finns.] [ljud: snosteg-kort]

### 7 `byn` explore – "Christmas in Surrey"
Bild: liten engelsk by i snö, butiker med upplysta fönster. Cast Graham (left), Amanda (right). `labels: true`. Alla `required`.
| Plats | Samtal (`text`) | Ljud | Ledtråd (`clue`) |
|---|---|---|---|
| Slaktaren | Graham: He'll ask about Iris. Say she's well. Amanda: Is she? Graham: She will be. | `dorrklocka` | Fågel till julaftonsmiddagen |
| Bagaren | Amanda: What's a mince pie? Graham: Disappointing, and you'll eat six. | `dorrklocka` | Mince pies |
| Granförsäljaren | Graham: Small, so it fits under the beams. Amanda: I've never chosen a tree myself. | `snosteg-kort` | En liten gran |
| Puben | Graham: One drink. Amanda: One. Graham: We'll see. | `kj-klirr` | (ingen, de stannar en stund) |
slutfråga `final`: *Vad saknas fortfarande till granen?* Alternativ: **Pynt, det finns inget i stugan** ✔ / Ljusslinga / Julgransfot / En stjärna av glas. right: *Graham: Iris keeps it in the loft. In a box labelled "Do not open before December". [undertext: Iris har det på vinden. I en låda där det står "Öppnas inte före december".]* wrong: *Graham: Think. Iris never throws anything away. It's still in the house.*
found: *Kassarna är fulla och granen är buren uppför backen. Nu ringer det från Kalifornien.* Knapp **Samtidigt i Los Angeles**

### 8 `gumption` video – "Gumption"
Klipp ur The Holiday med Iris och Arthur (eller Iris och Miles), YouTube-id ur researchkortet, `fit`, utsnitt ca 60 s. Musik *Gumption* (`own`) efter klippet om filen finns. Text: *I Los Angeles får Iris ett gott råd av en gammal manusförfattare: man ska vara huvudperson i sitt eget liv.* Knapp **Klä granen**

### 9 `granen` puzzle `tree` – "Granen i Rosehill"
Bild: stugans vardagsrum med den lilla granen, oklädd. Platser: topp, 2, 2, under granen (6). Saker: Halmstjärnan, Glaskulan från mormor, Pepparkakshjärtat, Mistelkvisten, Lilla tennsoldaten, Paketet till Iris. Ledtrådar från Iris i telefon och Graham, t.ex. *Iris: The straw star goes on top. It's older than me.* · *Graham: Grandmother's glass ball hangs high, away from the cat that isn't there anymore.* · *Iris: The gingerbread heart faces the window.* · *Graham: Mistletoe never goes on the tree. Well. Almost never.* · *The present waits underneath.* Facit skrivs i bygget mot granens platser.
Figur som kommenterar: cast Iris (telefon) och Amanda. `okLine`: *Amanda: It's the first tree I've ever done myself. [undertext: Det är den första granen jag klätt själv.]* / *Iris: Then it's perfect. [undertext: Då är den perfekt.] [ljud: pynt-klirr]* `failLines`: *Iris: Close. Grandmother would forgive you. [undertext: Nära. Mormor hade förlåtit dig.]* · *Graham: It's leaning. Or I am. [undertext: Den lutar. Eller så är det jag.]*
Knapp **Kvällen**

### 10 `brasan` story/conversation med spisvariant – "Kvällen vid brasan"
`banner`: Rosehill-varianten av `spis` (se Form), granen från steg 9 bredvid. Musik *Cry* eller *Maestro* (`own`), annars `midnight`. Atmosfär `brasa-stuga`. `stage.effects`: `warm`, `snow` i fönstret, `glow` på ljusen. Cast Amanda (left), Graham (right), Iris (right, appear, i telefon). Knapp **En sista överraskning**
> Ljusen från lådan under trappan brinner. Veden från korgen sprakar. [ljud: brasa] [visa: 3]
> Graham: You lit the fire yourself? [undertext: Tände du brasan själv?]
> Amanda: In the dark. With matches. Like a pioneer. [undertext: I mörkret. Med tändstickor. Som en nybyggare.]
> Iris: Is it snowing there? [undertext: Snöar det där?] [ljud: kj-klick]
> Amanda: It never stopped. I came here to be alone, and I'm not, and it's the best part. [undertext: Det har inte slutat. Jag kom hit för att vara ensam, och det är jag inte, och det är det bästa.]
> Iris: Happy Christmas from California. Keep the blanket. [undertext: God jul från Kalifornien. Behåll filten.]

### 11 `holiday` reward – "Our Own Little Holiday"
Reward-scen i tre delar på samma kort (`greeting` med `stage`):
1. **Rosehill:** bilden från steg 10 med `fire` (brasa), `flame` (ljusen), `snow` i fönstret. `intro`: *Amanda: Some places you only find by accident. [undertext: Vissa platser hittar man bara av en slump.]*
2. **Övergången:** `stage.effects` `picture` tonar in Grindstugan i snö över Rosehill (långsam, ca 3 s), `camera` åker in mot fönstret, `snow` fortsätter genom bytet. Sedan Grindstugans interiör (andra `picture`).
3. **Avslöjandet:** titel *Our Own Little Holiday*, `burst` mjukt, levande ljus (`flame`) i fönstret. Musik *Maestro* (`own`), annars `waltz`; `ambience` `brasa-stuga`.
gift: title **Our Own Little Holiday**, text: *En romantisk övernattning för två i Grindstugan vid Tjolöholms slott. Datum bestämmer vi tillsammans.* Länk https://www.tjoloholm.se/Boende/33/grindstugan i texten (öppnas i ny flik). Presentkortet i engelsk cottagestil (temat `dickens`).
closing: *Man behöver inte byta hus för att få en jul att minnas. Bara hitta en liten stuga, och någon att tända brasan med.* footer *I morgon är det julafton!*
voucherTitle *Our Own Little Holiday* · voucherSubtitle *En natt i Grindstugan vid Tjolöholm* · voucherText *Övernattning för två i Grindstugan vid Tjolöholms slott. Datum bestäms tillsammans.* · `voucherMediaId` Grindstugan · giltighet: ingen (Ingen utgångstid). Inget `bookedDate`. **Ingen automatisk bokning.** `redeemable: true`.

## Ljud
Finns i `EFFECTS`/lokala: `prassel`, `duns`, `boing`, `kj-klick`, `kj-klirr`, `snosteg-kort`, `dorr-knarr`, `ljus-tand`, `knackning`, `dorrklocka`, `pynt-klirr`, `brasa`. Atmosfärer `brasa-stuga`, `vinter-trask` (provlyssnas; ren vind önskas).
**Saknas, skapas och provlyssnas av användaren före bygge:** `tekokare` (vattenkokare som börjar vissla, ca 3 s). Inga andra nya ljud.
Musik: Hans Zimmer, *Maestro*, *Iris and Jasper*, *Cry*, *Gumption* kräver användarens egna köpta filer (`own: true`, `protected/holiday/`, adress `/api/protected/holiday/<fil>`). Saknas filerna används reservspåren ovan och det meddelas.

## Röster (Piper i version 1, engelska; valfria enligt backloggen)
Amanda (ca 16 repliker), Iris (ca 10), Graham (ca 11). `server/src/voice/lucka23.ts`. Genereras inte förrän produktionsstart.

## Saknade bilder
| Bild | Steg | Bildbeskrivning för generering | Format | Placeholder | Status |
|---|---|---|---|---|---|
| Villa och stuga, delad bild | 1 | Split image: sunny modern Los Angeles villa with pool on the left, snowy English stone cottage on the right, no people, no text | 16:9, minst 1600 px | tom | saknas |
| Två resväskor | 2 | Two open suitcases on a wooden floor, soft daylight, no people | 16:9 | tom | saknas |
| Rosehill Cottage i snö | 3, 11 | Small English stone cottage in deep snow at dusk, ivy, wooden gate, footpath, Surrey countryside, film still look, no people (filmstillbild i skyddad lagring om användaren väljer det) | 16:9 | tom | saknas |
| Stugan i mörker | 4 | Cosy English cottage kitchen and living room at night without electric light, low beams, Aga stove, staircase, basket of logs, no people | 16:9 | tom | saknas |
| Dörren inifrån | 6 | Inside of a cottage front door, coats on hooks, warm lamp light, snow visible through glass, no people | 16:9 | tom | saknas |
| Byn i snö | 7 | Tiny English village street in snow at dusk, butcher, bakery, pub, Christmas tree seller, lit shop windows, no text on signs | 16:9 | tom | saknas |
| Vardagsrum med liten gran | 9, 10 | Cottage living room, low beams, small undecorated fir tree, armchair, fireplace, warm light | 16:9 | tom | saknas |
| Grindstugan ute och inne | 11 | **autentiska foton** från tjoloholm.se eller användaren; kräver användarens godkännande före nedladdning, skyddad lagring om villkoren kräver | 16:9 | tom | saknas |
| Porträtt Amanda, Iris, Graham | alla | filmstillbilder (skyddad lagring) eller användarens val | friställd PNG | streckad initial | saknas |

## Komplettering 2026-12-16 (natt, efter lärdomarna från lucka 16)
- Granpusslets ledtrådar stod som Iris repliker men läses inte upp. De är nu Iris lappar ("På Iris lapp: …"), vilket passar husbytet.
- Julkortet: Amandas stumma rad (översättning i parentes) är nu en dialog med röst: Amanda, Graham och Iris (Piper alba/alan/jenny).
- Grahams två repliker i byns slutfråga fick röst.
- Kontrollerat: alla repliker har röst, import. Ej granskat: ljud, layout.

## Kvalitetspass 16 dec
- `narratorVoice` på alla berättarsteg. Övergångar: find slutar med att Amanda ler, första klippet leder till knackningen, Gumption-klippet leder till Iris samtal om granen.
- Belöningen delad som i lucka 17: julkort "God jul från Rosehill" (ny dialog Amanda/Graham/Iris, Grindstugebilden borttagen ur hälsningen), paket `premium` "Iris julklapp" (id `holiday`) med oförändrade gåvo- och voucherfält; slutraden ligger i paketsteget.
- Röster: Amanda alba, Iris jenny, Graham alan (enligt loggen).
