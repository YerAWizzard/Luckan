# MANUS lucka 20 – The Nightmare Before Christmas (2026-12-13, omskrivet 2026-12-14)

Gäller före planeringen i `lucka-20.md`. Byggklart: steg, moduler, repliker, ljud och knappar står nedan.

**Röd tråd (fem meningar):** Jack Skellington är trött på Halloween, och Zeros lysande nos leder honom genom en dörr i ett träd till julens värld. Jack bestämmer att Halloween Town ska göra julen i år, och spelaren hjälper Zero att öva på att leta med sin nos i den becksvarta verkstaden. Sally ser att det håller på att gå fel, och orkesterns julsånger i moll och nissarnas frågor bekräftar det. På julnatten kraschar Jacks släde i dimman, och Zeros ljus, som spelaren har tränat, hittar Jack bland gravarna. Jack förstår att julen ska tillhöra den som kan den, det börjar snöa över Halloween Town, och han går upp på kullen till Sally.

**Spelarens insats avgör slutet (godkänt av användaren):** i steg 4 tränar spelaren Zero att leta med nosen (modulen `find`, mörkt läge, skenet är Zero). I steg 9 används samma modul och samma sken för att hitta Jack efter kraschen. Jack säger det i steg 10: Zero lärde sig det i verkstaden, med lite hjälp.

**Form:** tema `nightmare`, 11 steg. Svensk berättartext, engelska repliker (egna, inte citat ur filmen) med `[undertext: …]`. Inga spelarrepliker. Zero är ordlös: hans repliker är ljud (`Zero: Arf!` med `[ljud: gh-spoke]`, ingen röstfil). Kontrast: kalla nattsteg mot varma julstadssteg.
**Spelaren gör något:** steg 2, 4, 6, 7, 9, 11. Inga två sidor i rad utan handling.
**Berättaren:** högst två korta rader per scen.
**Bilder:** fria foton (Haunted Mansion Holiday, natt, måne, pumpor, snöby). Figurer och filmmiljöer som saknas: placeholder och rad nedan.

## Acceptanskriterier
- [ ] Övergången mellan världarna är ett eget, påkostat ögonblick (andra halvan av steg 1, egna scenhändelser)
- [ ] Zero är med i minst fem steg; hans ljus är spelmekaniken i steg 4 och räddar Jack i steg 9
- [ ] Musikpusslet går att höra om, har ledtråd per omgång och synlig takt
- [ ] Spelaren gör något minst varannan sida; berättaren högst två korta rader per scen
- [ ] Den 3D-printade Zero nämns inte
- [ ] Julkortet: kulle, måne, snö, musik och personligt budskap

## Steg
### 1 `halloween` story/conversation med `stage` – "Staden där det alltid är oktober"
Bild: månnatt, pumpor. Musik `sugarplum-dark`, atmosfär `gh-vind`. `stage.effects`: `dark` (från start), `portal` på `dorr`, `glow` och `snow` på `virvel`, `picture` (varm snöby) och `warm` på `julstad`; `dark` tas bort på `julstad`. Musiken byter till varm på `julstad` om det går inom steget, annars spelar den kusliga vidare och nästa steg är varmt. Cast Jack (left, appear), Zero (right, appear). Knapp **Vad är det här?**
> I Halloween Town är alla lite för bra på sitt jobb. [visa: 4]
> Jack: Another scream. Another year. Zero, is there nothing else? [undertext: Ännu ett skrik. Ännu ett år. Zero, finns det ingenting annat?] [scen: jack]
> Zero: Arf! [ljud: gh-spoke] [scen: zero]
> Jack: Follow your nose? Into the woods? At this hour? [undertext: Följa din nos? In i skogen? Nu?] [vänta: 0.6]
> Jack: … Lead the way. [undertext: … Visa vägen.]
> Jack: A door shaped like a Christmas tree. How very peculiar. [undertext: En dörr formad som en gran. Mycket märkligt.] [ljud: dorr-knarr] [scen: dorr]
> Zero: Arf arf! [ljud: gh-spoke]
> Jack: Zero, I don't think we should — whoa — WHOAAA! [undertext: Zero, jag tror inte att vi borde … oj … OJ!] [ljud: slade-bjallror] [scen: virvel] [ljud: glidflojt]
> Ljus. Värme. Doften av kanel. Ingen skriker. [scen: julstad] [visa: 4]
> Jack: Nobody is screaming. Why is nobody screaming? [undertext: Ingen skriker. Varför skriker ingen?]

### 2 `film` video – "What's This?"
YouTube `o36k8upu3Ks` (DisneyMusicVEVO, 3:04), `fit`. Text: *Jack har aldrig sett snö förut. Han tar det precis så lugnt som man kan vänta sig.* Knapp **Ta med julen hem**

### 3 `planen` story/conversation – "Jack har en idé"
Cast Jack (left), Borgmästaren (right), Sally (right, appear), Zero (left). Knapp **Titta in i verkstaden**
> Hemma igen håller Jack stormöte, med en strumpa, en kula och väldigt lite förståelse. [visa: 4]
> Jack: This year, Christmas is OURS! [undertext: I år är julen VÅR!]
> Borgmästaren: Is it … frightening? [undertext: Är den … skrämmande?]
> Jack: There's a man in red who comes down your chimney at night. [undertext: Det finns en man i rött som tar sig ned genom skorstenen på natten.]
> Borgmästaren: Ooooh! Splendid! [undertext: Oooh! Utmärkt!] [ljud: gh-roster]
> Längst bak sitter Sally. Hon jublar inte. [scen: sally]
> Sally: Jack, what if it goes wrong? [undertext: Jack, tänk om det går fel?]
> Jack: Wrong? Zero will light the way! He just needs a little practice in the dark. [undertext: Fel? Zero lyser upp vägen! Han behöver bara öva lite i mörkret.]
> Zero: Arf? [ljud: gh-spoke]

### 4 `verkstaden` find (mörk, `glowMediaId` Zero om bild finns, annars bara skenet) – "Zeros nos"
Bild: belamrat mörkt rum. intro: *Verkstaden är becksvart. Zero följer ditt finger, och för varje fynd blir han bättre på att leta. Plocka bort paketen som är FÖR läskiga. Låt de snälla ligga.*
| Sak | Ledtråd | Svar |
|---|---|---|
| Ankan med tänder | Något kväker. Något tuggar. | Kvack, säger ankan och biter av snöret. |
| Kransen som kramas | Grön, rund och alldeles för kärleksfull. | Den kramas hårt. Väldigt hårt. |
| Krypande strumpan | Den ligger inte där den låg nyss. | Strumpan har åtta ben. Det är minst sju för många. |
| Dockan som stirrar | Känner du dig iakttagen? | Hon blinkar inte. Hon tycker att du ska göra det. |
| Asken som andas | In. Ut. In. Ut. | Du ställer den försiktigt på andra sidan rummet. Den suckar. |
| Det krympta huvudet | Litet, rynkigt och på gott humör. | "Merry Christmas", säger huvudet. Det är ändå artigt. |

Decoys: `Nallen` *Zero skäller. Det här är bara en nalle. En helt vanlig nalle.* · `Träbilen` *Den rullar. Den bits inte. Låt den ligga.* · `Speldosan` *Den spelar lite falskt, men det har ingen dött av.*
Ljud ur lokala: `knaper`, `ormvas`, `gh-fniss`, `viskningar`, `knackning`.
found: *Sex paket tillbaka i lådan. Och Zeros nos lyser starkare än förut: nu hittar han vad som helst i mörkret.* Knapp **Någon står i dörren**

### 5 `sally` story/conversation – "Sally har en dålig känsla"
Cast Sally (left), Jack (right, appear), Zero (right). Musik mjuk `midnight`. Knapp **Lyssna på orkestern**
> Sally håller en blomma. Den blir en liten gran, och sedan brinner den upp. [ljud: ljus-tand] [visa: 4]
> Sally: I sew for a living, Jack. I know when something's coming apart. [undertext: Jag lever på att sy, Jack. Jag vet när något går upp i sömmen.]
> Jack: Nonsense! Zero can find anything now. And listen, the band already knows the carols. [undertext: Struntprat! Zero hittar vad som helst nu. Och hör på, orkestern kan redan julsångerna.]
> Det kan orkestern inte. Den har övat på en kyrkogård, i moll. [ljud: gh-klocka]

### 6 `orkestern` melody, `tone: speldosa` – "Julsånger i moll"
Text: *Vilken julsång försöker de spela? Lyssna hur många gånger du vill.* Noter = [midi, slag].
1. **Bjällerklang**, tempo 150: [63,1][63,1][63,2][63,1][63,1][63,2][63,1][67,1][60,1.5][62,0.5][63,4][65,1][65,1][65,1.5][65,0.5][65,1][63,1][63,1][63,0.5][63,0.5][63,1][62,1][62,1][63,1][62,2][67,2]. Alternativ: Bjällerklang ✔, Stilla natt, O Tannenbaum. hint *Den åker släde, fast åt fel håll.* reply *Bjällrorna är gjorda av tånaglar. Ingen frågade vems.*
2. **Stilla natt**, tempo 90: [67,1.5][68,0.5][67,1][63,3][67,1.5][68,0.5][67,1][63,3][74,2][74,1][71,3][72,2][72,1][67,3]. Alternativ: Nu är det jul igen, Stilla natt ✔, Bjällerklang, Vi önskar er en god jul. hint *Den är lugn. Här är den lite FÖR lugn.* reply *Så stilla har det aldrig varit. Till och med spindlarna håller andan.*
3. **O Tannenbaum**, tempo 100: [55,1][60,0.75][60,0.25][60,1.5][62,0.5][63,0.75][63,0.25][63,1.5][63,0.5][62,0.5][63,0.5][65,1][59,1][62,1][60,2]. Alternativ: Stilla natt, Deck the Halls, O Tannenbaum ✔. hint *Den handlar om ett träd. Här är trädet dött, men stolt.* reply *Granen i Halloween Town har inga barr. Den har åsikter.*
4. **Deck the Halls**, tempo 130: [67,1.5][65,0.5][63,1][62,1][60,1][62,1][63,1][60,1][62,0.5][63,0.5][65,0.5][62,0.5][63,1.5][62,0.5][60,1][59,1][60,2]. Alternativ: O Tannenbaum, Deck the Halls ✔, Bjällerklang, Vi önskar er en god jul. hint *Fa la la la la, men tveksamt.* reply *Fa la la la aaargh. De var nära.*

wrongLines: *Orkestern stannar. Någon tappar en arm.* · *Zero lägger tassarna över öronen.* · *Nej, men varulven nynnar med ändå.*
found: *Fyra julsånger, alla lite fel och ganska fina. Sally ser inte lugnare ut.* Knapp **En frågestund före avfärd**

### 7 `fragor` quiz – "Zeros frågor" (`shuffle: true`, `firs: false`)
1. *Vad lyser på Zero?* **Nosen** / Svansen / Ögonen / Halsbandet (*Den visar vägen.*) – *Den ser ut som en liten pumpa, och han är mycket stolt över den.*
2. *Vad kallar Jack jultomten?* **Sandy Claws** / Santa Jaws / Red Bones / Mister Snow (*Han hörde fel.*) – *Klor av sand. Jack har läst på, men inte noga.*
3. *Vad är Oogie Boogie fylld med?* **Kryp och insekter** / Sand / Halm / Godis (*Det rör sig.*) – *Säcken är full. Och den pratar.*
4. *Vem har skapat Sally?* **Doktor Finkelstein** / Jack / Borgmästaren / Oogie Boogie (*Han har labb.*) – *Hon har sytt ihop sig själv många gånger sedan dess.*
5. *Vem regisserade filmen från 1993?* **Henry Selick** / Tim Burton / Danny Elfman / Walt Disney (*Inte den som alla tror.*) – *Tim Burton hittade på berättelsen och producerade, men Henry Selick regisserade.*

Poängsteg som i lucka 14 om motorn kräver det. Knapp efter quizet **Julnatten**

### 8 `fallet` story/conversation – "Det gick fel"
Cast Jack (left), Zero (right). `stage.effects`: `quake` och `smoke` på `small`, `dark` på `morker`. Musik kuslig. Knapp **Följ Zeros ljus**
> Julnatten. Jack flyger över taken i en kista dragen av skelettrenar, med Zero längst fram. [ljud: slade-vind] [visa: 4]
> Jack: Ho ho … HOWL! Merry Christmas, everyone! [undertext: Ho ho … VRÅL! God jul, allihop!]
> Zero: Arf! [ljud: gh-spoke]
> Jack: Why is everyone screaming? I thought nobody screamed at Christmas! [undertext: Varför skriker alla? Jag trodde att ingen skrek på jul!] [ljud: gh-fniss]
> Jack: And why are they pointing searchlights at us? [undertext: Och varför riktar de strålkastare mot oss?]
> Sedan smäller det. [ljud: brak] [scen: small]
> Jack: Zero? Zero, where are y— [undertext: Zero? Zero, var är d—] [scen: morker] [ljud: gh-vind]

### 9 `raddningen` find (mörk, `glowMediaId` Zero, samma sken som steg 4) – "Zeros ljus"
Bild: kyrkogård i dimma med en stenängel. `finale`: Jack. `lights`: dimman lättar och gravljusen tänds ett efter ett, alla vid sista fyndet. intro: *Dimman är tät och Jack svarar inte. Zero har övat i verkstaden. Led hans ljus, och hitta det som föll ur kistan. Jack sist.*
| Sak | Ledtråd | Svar | Ljud |
|---|---|---|---|
| Fladdermusflugan | Den fladdrar fortfarande. | Zero lägger den varsamt i munnen. Han bär den åt Jack. | `knaper` |
| Tomteluvan | Röd, med ett sotigt hål. | Den ryker lite. Det är en bra början på slutet. | `gh-vind` |
| Kistans med | Lång, krokig och mycket trasig. | Släden flyger inte mer i år. | `knackning` |
| Ett paket som fnissar | Det hörs innan det syns. | Zero morrar. Paketet slutar fnissa. | `gh-fniss` |
| Jack (`finale`) | Där ljuset är svagast. Han rör sig inte. | I famnen på en ängel av sten ligger Jack. Han öppnar ena ögonhålan. | `gh-spoke` |

Decoys: `Stenängelns vinge` *Kall och stilla. Inte Jack.* · `En pumpa` *Zero nosar. Fel sorts huvud.*
found: *Zeros nos lyser starkare än någonsin, och dimman släpper.* Knapp **Hjälp Jack upp**

### 10 `sno` story/conversation – "Vitt över Halloween Town"
`stage.effects`: `warm` svagt, `snow` på `snon`. Musik `frankincense`. Cast Jack (left), Zero (left), Sally (right, appear). Knapp **Gå upp på kullen**
> Jack: You found me, old boy. In all that fog. Where did you learn that? [undertext: Du hittade mig, gamle vän. I all den där dimman. Var har du lärt dig det?]
> Zero: Arf! [ljud: gh-spoke] [scen: zero]
> Jack: In the workshop? With a little help, I see. [undertext: I verkstaden? Med lite hjälp, ser jag.]
> Jack: I wanted to give them something wonderful. I gave them a snake. [undertext: Jag ville ge dem något underbart. Jag gav dem en orm.]
> Sally: Jack! [ljud: snosteg-kort] [scen: sally]
> Jack: Nobody asked me to be someone else, did they? [undertext: Ingen bad mig att vara någon annan, eller hur?]
> Sally: No. Let Christmas belong to the one who knows it. I've already let him out of the sack. [undertext: Nej. Låt julen tillhöra den som kan den. Jag har redan släppt ut honom ur säcken.]
> Tomten flyger ett varv över Halloween Town, och det börjar snöa. [ljud: slade-hohoho] [scen: snon] [visa: 4]
> Jack: Snow. Here. Sally … will you walk up the hill with me? [undertext: Snö. Här. Sally … vill du gå upp på kullen med mig?]

### 11 `kortet` reward – "Under månen"
greeting: `button` **Se upp mot månen**, titel *God jul från Halloween Town*, bild kulle och måne (utbytbar), `snow`, `glow` för månen, `burst`, figurerna som `actors` när bilder finns (Zero svävar med `idle: bob`). Musik `frankincense` eller annan varm.
closing: *En del försöker göra julen perfekt. Andra står bredvid en i snön. Du är den andra sorten. God jul, och tack för att du finns.*
Text: *Jack hade letat överallt efter det som saknades. Det stod på kullen hela tiden. Och Zero hittade vägen dit.* footer *4 dagar kvar till julafton!* `redeemable: false`. Avsändare kan skrivas i admin.

## Ljud (finns i `EFFECTS` eller luckans lokala ljud)
`gh-spoke`, `gh-vind`, `gh-roster`, `gh-klocka`, `gh-fniss`, `dorr-knarr`, `slade-bjallror`, `slade-vind`, `slade-hohoho`, `glidflojt`, `brak`, `ljus-tand`, `snosteg-kort`, `knaper`, `ormvas`, `viskningar`, `knackning`. Saknas något av `gh-*`/`slade-*` rapporteras det.

## Röster (Piper i version 1)
Jack (19 repliker), Sally (4), Borgmästaren (2). Zero har ingen röst, bara ljud. `server/src/voice/lucka20.ts`.

## Saknade bilder
| Bild | Steg | Bildbeskrivning för generering | Format | Placeholder | Status |
|---|---|---|---|---|---|
| Kyrkogård i dimma med stenängel | 9 | Foggy gothic graveyard at night, crooked tombstones, a stone angel statue with open arms, moonlight through mist, stop-motion miniature look, no text | 16:9, minst 1600 px bred | tom bakgrund | saknas |

## Komplettering 2026-12-16 (natt, efter lärdomarna från lucka 16)
- Zeros skall ("Arf!", "Arf arf!", "Arf?") har nu ljud: tre skall ur Dog_barking.webm (CC BY-SA 4.0, `docs/SOUND-CREDITS.md`), med ljusare ton och eko för spökhunden. De ligger som Zeros repliker i `rost/`, så dialogen väntar på dem.
- Julkortet har fått en kort avslutning med röst (Jack, Sally och Zero, Piper alan/jenny). Den personliga slutraden och den animerade hälsningen är kvar.
- Kontrollerat: alla repliker har ljud, import, testtools. Ej granskat: ljud, layout.

## Kvalitetspass 16 dec
- `narratorVoice: true` på alla steg utom julkortet; berättarraderna inlästa med Piper nst (47 nya).
- Orkestern (melody) → quiz: orkestersteget har nu `cast` och en kort dialog i `found` (Sally: sorgmarsch, Jack: "any last questions?", Zero: Arf!) som leder in i Zeros frågor. Röster: Jack alan (1), Sally jenny +3 (1).
- Julkortet har `backdropMediaId` Nm20Manen. Ingen present (som tidigare).
