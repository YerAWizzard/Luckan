# Lucka 17 – A Christmas Carol, version 2 (total omarbetning 2026-12-16)

Ersätter draft 3. Användarens brief 2026-12-16: kort (4–6 min), brittisk humor, två riktiga minispel, varm final.
Inga hotspots, inga porträttrader, inga bokillustrationer. Presenten (Afternoon Tea, steget `inbjudan`) behålls oförändrad.

**Röd tråd:** Snåle Scrooge vägrar julen; tre andar visar honom vad han glömt (glädjen), vad han inte ser (Cratchits) och vad
som väntar (en ensam grav); han vaknar förändrad, dubblar Bobs lön och har till sist en present kvar, till dig.

**Bildspråk:** en filmversion genomgående (Disney 2009, användarens beslut 2026-12-13) – se Bilder nedan, status: blockerad.
**Röster:** berättaren = ElevenLabs Ola Paulakoski (samma som lucka 16), högst ca 450 tecken. Figurerna Piper (0 credits):
Scrooge `en_GB-alan-medium:-2`, Bob `en_GB-northern_english_male-medium:1`, Fred `en_GB-alan-medium:2`,
Marley `en_GB-alan-medium:-6`, Gångna anden `en_GB-jenny_dioco-medium:2`, Nuvarande anden `en_GB-northern_english_male-medium:-3`,
Mrs Cratchit `en_GB-alba-medium`, Tiny Tim `en_GB-jenny_dioco-medium:5`, Pojken `en_GB-alba-medium:3`.

## Steg

| # | id | typ | Rubrik | Musik | Atmosfär |
|---|---|---|---|---|---|
| 1 | humbug | story/conversation | Bah, humbug! | M1 lekfull pizzicato | gata (hovar, kör på håll) |
| 2 | marley | story/conversation | Ett oväntat besök | M2 mystisk-komisk | `julrum-97` (brasa + klocka) |
| 3 | forr | story/conversation | Klockan slår ett | magi → fest | – |
| 4 | dansen | sequence, variant `dance` | Fezziwigs juldans | M3 Sir Roger de Coverley | festmingel |
| 5 | nutid | story/conversation | Den nuvarande julens ande | M4 Deck the Halls | marknad |
| 6 | middagen | stations (ny modul) | Rädda julmiddagen | M5 Holly and Ivy | `kj-kok-loop` |
| 7 | framtid | story/conversation | Den sista anden | M6 sparsam / tystnad | `slade-vind-loop` |
| 8 | stenen | stations (sweep) | Snön på stenen | M6 | vind |
| 9 | morgonen | story/conversation | Det är juldagen! | M7 We Wish You (från "CHRISTMAS DAY?!") | kyrkklockor |
| 10 | paketet | story/conversation + `banner: 'spis'` (lucka 25:s Lottie, originalet orört) | Ett paket till | M8 varm celesta | `brasa-stuga` |
| 11 | inbjudan | reward/premium (befintlig, orörd) | Scrooges julklapp | M8 | `brasa-stuga` |

Uppskattad tid: 1: 40 s, 2: 35 s, 3: 35 s, 4: 70 s, 5: 40 s, 6: 90 s, 7: 25 s, 8: 25 s, 9: 55 s, 10: 25 s = ca 7 min inkl. spel
→ stryk i första hand repliker i 3, 5 och 9 om genomspelningen blir lång.

## Manus

Format som i luckans JSON. Stycken utan "Namn:" läses av berättaren – därför finns bara fyra sådana i hela luckan.
Rader som bara innehåller taggar är scenhändelser (ingen text, ingen röst).

### 1 humbug
```
[scen: gata] Det fanns en man i London som avskydde julen mer än någon annan. Han hette Ebenezer Scrooge. Och det enda han tyckte mindre om än julen … var att spendera pengar.
[scen: inne] [ljud: mynt]
Bob: Mr Scrooge, might I put another piece of coal on the fire? [undertext: Mr Scrooge, får jag lägga en bit kol till på brasan?]
Scrooge: Another one?! What happened to the one I gave you on Monday? [undertext: En till?! Vad hände med den jag gav dig i måndags?]
Bob: It's Thursday, sir. [undertext: Det är torsdag, sir.]
Scrooge: Exactly. Wasteful! [ljud: penna] [undertext: Precis. Slöseri!]
Fred: Merry Christmas, Uncle! [scen: fred] [ljud: dorr-knarr] [undertext: God jul, morbror!]
Scrooge: BAH! HUMBUG! [scen: small] [ljud: dorr-stangs] [ljud: pynt-klirr] [musik: tyst]
Bob: … Merry Christmas, Mr Scrooge. [undertext: … God jul, mr Scrooge.]
Scrooge: Don't you start. [undertext: Börja inte du också.]
```
Scen: gatan i snö (snöfall, lyktor tänds), kameran åker mot kontorsfönstret; `inne` tonar in kontoret; `fred` = bild på Fred i dörren;
`small` = skakning + kransen ramlar (bild som faller). Knapp: **Stäng kontoret**.

### 2 marley
```
Hemma åt Scrooge sin kvällsgröt. Vid en mycket liten brasa. [ljud: sked]
Scrooge: Hm? [ljud: kedja-svag] [vänta: 1.2] [undertext: Hm?]
Scrooge: Nothing. [ljud: sked] [vänta: 1] [undertext: Ingenting.]
[ljud: kedja-hog] [scen: marley] [musik: fram]
Marley: EBENEEEEEZER! [undertext: EBENEEEEEZER!]
Scrooge: Jacob?! You're dead! [ljud: sked-tappas] [undertext: Jacob?! Du är ju död!]
Marley: Yes. Quite inconvenient, really. [undertext: Ja. Rätt opraktiskt, faktiskt.]
Marley: Three spirits will visit you tonight. Expect the first when the bell tolls one. [undertext: Tre andar kommer att besöka dig i natt. Den första när klockan slår ett.]
Scrooge: Three?! Couldn't they all come at once? [undertext: Tre?! Kan de inte komma allihop på en gång?]
Marley: Good night, Ebenezer. [scen: borta] [undertext: God natt, Ebenezer.]
[ljud: kedja-slap] [vänta: 1.2]
[scen: ett] [ljud: kyrkklocka-ett] [musik: tyst] [vänta: 2]
```
Knapp: **Vem där?**

### 3 forr
```
[scen: ljus] [ljud: magi]
Anden: Come along, Ebenezer! [undertext: Kom nu, Ebenezer!]
Scrooge: I'm in my nightshirt! [undertext: Jag har ju nattskjortan på mig!]
Anden: Nobody will notice. [scen: flyg] [ljud: vind-sus] [musik: stig] [undertext: Ingen kommer att märka något.]
Scrooge: Put me down! Gently! GENTLY! [undertext: Sätt ned mig! Försiktigt! FÖRSIKTIGT!]
[scen: fest] [ljud: festmingel]
Scrooge: Good heavens. Is that me? [undertext: Du milde. Är det där jag?]
Anden: You used to be rather good at this. [undertext: Du var faktiskt rätt bra på det här.]
Scrooge: I most certainly did not dance! [undertext: Jag dansade då rakt inte!]
Anden: Then watch the steps, and help him remember. [undertext: Titta på stegen, då, och hjälp honom att minnas.]
```
Gyllene ljus fyller sovrummet, flygning över snötäckta tak (kamera, guldpartiklar), landning på Fezziwigs fest (varmt). Knapp: **Ut på dansgolvet**.

### 4 dansen (sequence, variant `dance`)
Pads: Vänster (`dans-steg`), Höger (`dans-steg`), Klappa (`klapp`), Snurra (`dans-snurr`). Följder: [0,1,2], [1,0,3,2], [0,2,1,3,2].
Takt efter musiken (Sir Roger ca 112 BPM, mäts). Dansarna i scenen gör rörelsen (lutning, klapp-gnistor, snurr).
- Inledning (Fezziwig, eller Anden): "Watch the band, then follow!" (Titta på orkestern och följ efter!)
- Efter omgång 1: Anden: "Splendid!" — efter omgång 2: Fezziwig: "Faster now!"
- Fel (i tur och ordning): Scrooge: "That floor is clearly uneven!" / "Who moved the floor?" / "I meant to do that."
- Efter två fel i samma omgång: knappen **Visa nästa steg** (markerar nästa rörelse).
- Efteråt (afterDialog): `[ljud: applad]` Anden: "I thought you didn't dance?" / Scrooge: "My foot is acting independently." [vänta: 1.5]
  / Scrooge: "I had forgotten how much fun we had." [musik: fram] [vänta: 2] / Anden: "Come. There is more to see." [ljud: magi]
Knapp: **Följ med anden**.

### 5 nutid
```
[ljud: magi] [scen: ande]
Anden: COME IN! COME IN! [scen: skak] [undertext: KOM IN! KOM IN!]
Scrooge: Do you have to be so loud? [undertext: Måste du vara så högljudd?]
Anden: YES! [ljud: jatteskratt] [undertext: JA!]
[scen: marknad] [ljud: julbjallror]
Anden: Touch my robe, Ebenezer. Somebody needs you. [undertext: Rör vid min mantel, Ebenezer. Någon behöver dig.]
[scen: cratchit]
Mrs Cratchit: Bob! The potatoes aren't mashed, the gravy's lumpy, and the pudding's still in the copper! [undertext: Bob! Potatisen är inte mosad, såsen är klumpig och puddingen ligger fortfarande i kitteln!]
Bob: Then we'll need a little help. [undertext: Då behöver vi lite hjälp.]
Anden: Well? Roll up your sleeves! [undertext: Nå? Kavla upp ärmarna!]
```
Knapp: **Till köket**.

### 6 middagen (stations)
1. **Potatisen** (drag): tre potatisar och en smörklick till grytan (dra eller tryck), sedan mosa (tryck/dra stöten 6 gånger).
   Mrs Cratchit: "Into the pot with them!" — när smöret läggs i: Scrooge: "That is an excessive amount of butter." — klart: Bob: "Smooth as silk!"
2. **Såsen** (stir): tre varv med sleven (dra i cirklar, eller håll in **Rör om**). Mätare klumpig → slät, bilden tonar mot slät sås.
   Scrooge: "Is anybody keeping track of the cost?" — Mrs Cratchit: "Keep stirring, love." — klart: "Not a lump in it!"
3. **Puddingen** (timing): puddingen gungar på fatet; tryck **Stjälp!** när visaren är i mitten. Miss: Bob: "Steady … steady …" (ingen bestraffning).
   Träff: puddingen vänds upp, järnek på toppen, applåder. Scrooge: "… It does look rather good."
Efteråt (afterDialog): `[scen: bordet]` Tiny Tim: "God bless us, every one!" [vänta: 1.5] / Scrooge: "Spirit … does Bob earn enough?" [vänta: 2.5]
/ Scrooge: "Yes, well. I see your point." [ljud: vind] [musik: tyst]. Knapp: **Vart tog alla vägen?**

### 7 framtid
```
[musik: tyst] [scen: gestalt] [ljud: vind-kall] [vänta: 1.5]
Scrooge: I don't suppose you're the cheerful one? [vänta: 2.5] [undertext: Du är väl inte den glada, antar jag?]
Scrooge: No. I thought not. [undertext: Nej. Det trodde jag inte.]
[scen: kontor] [vänta: 2]
[scen: stol] [ljud: kyrkklocka-fjarran] [vänta: 2]
[scen: kyrkogard] [vänta: 1.5]
Scrooge: Spirit … whose grave is this? [undertext: Ande … vems grav är det här?]
```
Tomt kontor, en ensam stol, ingen som knackar, en snötäckt gravsten. Knapp: **Borsta bort snön**.

### 8 stenen (stations, en sweep)
Svep snön (bild) från stenen (bild med namnet) med fingret eller musen; alternativ: **Borsta** (knapp, 8 tryck). Ljud `sno-borste` per drag.
Afterdialog: Scrooge: "Wait! These are things that MAY be, aren't they?" / Scrooge: "I can change! I WILL change!" [ljud: vind-stigande] [scen: fall]
(sista raden: vind tilltar, kameran dras bakåt, vitt ljus). Knapp: **Vakna, Scrooge!**

### 9 morgonen
```
[ljud: kyrkklockor] [musik: tyst]
Scrooge: I'm here! I'm alive! [ljud: skratt-scrooge] [musik: tyst] [undertext: Jag är här! Jag lever!]
Scrooge: You there, boy! What day is it? [ljud: fonster] [scen: pojken] [musik: tyst] [undertext: Du där, pojk! Vad är det för dag?]
Pojken: Why, Christmas Day, sir! [musik: tyst] [undertext: Juldagen förstås, sir!]
Scrooge: CHRISTMAS DAY?! [musik: stig] [undertext: JULDAGEN?!]
Scrooge: Buy the biggest turkey in London and send it to Bob Cratchit! [ljud: mynt] [undertext: Köp den största kalkonen i London och skicka den till Bob Cratchit!]
Pojken: The one as big as me? [undertext: Den som är lika stor som jag?]
Scrooge: No, no … the BIG one! [scen: kalkon] [ljud: duns] [undertext: Nej, nej … den STORA!]
[scen: gatan]
Scrooge: Merry Christmas! Merry Christmas, everyone! [ljud: springsteg] [undertext: God jul! God jul allihop!]
[scen: kontoret] [ljud: dorr-knarr]
Scrooge: Mr Cratchit. I will not stand for this any longer. [musik: tyst] [vänta: 1.5] [undertext: Mr Cratchit. Det här tänker jag inte finna mig i längre.]
Scrooge: I'm going to DOUBLE your salary! [musik: fram] [undertext: Jag tänker FÖRDUBBLA din lön!]
Bob: D-double, sir?! [undertext: F-fördubbla, sir?!]
Scrooge: And for heaven's sake, put some more coal on that fire! [ljud: brasa] [undertext: Och lägg för guds skull lite mer kol på brasan!]
```
Knapp: **En sak till**.

### 10 paketet (banner `spis`)
```
Scrooge: Well … I suppose there's one more person I've forgotten. [ljud: prassel] [undertext: Nåja … det finns visst en person till som jag har glömt.]
Scrooge: And I didn't even check the price! [undertext: Och jag tittade inte ens på priset!]
Och så blev Ebenezer Scrooge, till hela Londons stora förvåning, en av de allra bästa på att fira jul.
```
Knapp: **Öppna Scrooges paket**. Därefter `inbjudan` (oförändrad presentlogik).

## Bilder (status: blockerad 2026-12-16)
Behövs per scen (en filmversion): gata i snö + kontoret utifrån; kontoret inifrån (Scrooge, Bob); Fred i dörren; Scrooge hemma i nattmössa;
Marley; gångna anden/sovrum; flygning över tak; Fezziwigs fest; nuvarande anden; julmarknad; Cratchits kök och bord; kommande anden;
tomt kontor/stol; gravsten (snö + namn); juldagsmorgon vid fönstret; pojken; kalkonen; Scrooge på gatan; Bob och Scrooge på kontoret.
Minispelen: friställda föremål (potatis, smör, gryta, potatisstöt, slev, såskanna, pudding, fat, järnek) från Commons.
Källorna till filmstillbilder (movie-screencaps m.fl.) har bot-skydd som inte kringgås → användarens beslut behövs.

## Ljud
Underlag: `data/lucka17/v2/ljud/KALLOR.md`. M3 = Sir Roger de Coverley, London Dance Orchestra 1924 (PD, Internet Archive).
Saknas: M2, M5, hovar/vagnshjul, julkör, mynt, handklapp, mos, snöborste, fönster, kyrkklockor (flera).
