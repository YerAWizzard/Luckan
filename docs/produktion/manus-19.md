# Lucka 19 – Tomtens verkstad (version 3, ombearbetning 2026-12-16)

Tidigare version: `manus-19-v2-arkiv.md`. Bildpaket: `bildpaket-19.md`.

**Röd tråd (fem meningar):** Fem dagar före julafton ligger tomtens verkstad för första gången före schemat. Uppfinnarnissen Knut vill få det att gå ännu fortare och kopplar in sin "förbättrade" paketeringsmaskin, som går baklänges och blandar ihop julklappar, instrument och tomtens garderob. Besökaren sorterar upp allt och startar sedan om den stannade maskinen med Knuts startsekvens. Tomten visar Knut en gammal film om en annan nisse som också ville effektivisera, och ser till att Knut kan sin julhistoria innan han får röra en skruvmejsel igen. När allt är klart rullar ett sista paket fram: tomten har slagit in det själv, till Frida.

**Stil:** Cuphead-inspirerad 1930-talsanimation (rubber hose, kraftiga konturer, akvarellbakgrunder, filmkorn). Tema `cartoon`, `grain` på alla scener.

**Figurer och röster (Piper nst, 0 credits):**
| Figur | Personlighet | Röst |
|---|---|---|
| Tomten | varm, lugn, torr humor; säger mycket med lite | nst, ingen tonhöjdsändring (stil `albert`, samma som tidigare tomtrepliker) |
| Nisse | erfaren verkstadschef, perfektionist, klippbräda och penna bakom örat | nst +2, något snabbare |
| Knut | entusiastisk uppfinnarnisse, för stort självförtroende, skyddsglasögon i pannan | nst +6, snabbare |
| Berättaren | korta scenanvisningar | nst `--narrator` |

Gamla figurer (Nisse sju, Nisse tre) och alla ordlösa repliker (Fiiit!, Fit-fit!, Hiii-hiii! osv.) är borttagna ur luckan. Röstfilerna ligger kvar på disk (godkända filer raderas aldrig).

**Musik:**
| Id (förslag) | Spår | Används i |
|---|---|---|
| `verkstad-swing` | Benny Goodman Orch., *Jingle Bells* (1935), archive.org, skyddad lagring | steg 1–2 |
| `verkstad-hot` | Kevin MacLeod, *Hot Swing* (CC BY 4.0) | steg 3–4 |
| `verkstad-quiz` | Kevin MacLeod, *Rollin at 5* (CC BY 4.0) | steg 6 |
| `verkstad-piano` | Erroll Garner, *Silent Night / Jingle Bells* (Great 78), skyddad lagring | steg 7–8 |
| – | filmen: musiken hålls (`sound.hold`) | steg 5 |

**Ambience/SFX (riktiga inspelningar, BBC Sound Effects, endast privat bruk):** verkstadsatmosfär (07066108), mekanism/kugghjul (07002238), maskin start/stopp (07033055), ångpump som stannar (07072091), ångventil (07059103, kort puff), ångvissla (07045046), liten bjällra (07012088), fjäder/boing (07042176, verifiera), brasa (07019122), paketpapper (07045125, bara veckningen). Plus befintliga: `klonk`, `kaos`, `prassel`, `duns`, `paket-ras`, `kj-bjallror`, vind (`slade-vind`). Nivåer: SFX lågt, högst två samtidigt, varje ljud motiveras av något som syns.

---

## Steg 1 – Fem dagar kvar (`kvall`, story/conversation)
Bild: `To19Utsida` (verkstaden utifrån en snöig kväll) → kameran glider in mot fönstret, sedan `To19Golvet` via `[bild:]`. Stage: `grain`, `snow`, lampor i fönstren som tänds (`lights`), ångpuffar ur skorstenen (`smoke`). Musik `verkstad-swing`. Ambience: verkstadsatmosfär lågt.
Cast: Tomten (right), Nisse (left), Knut (left, `appear`, kommer in vid sin första replik).

Text:
- Den nittonde december. Fem dagar kvar till julafton. [ljud: kj-bjallror]
- I tomtens verkstad går maskinerna för fullt. [bild: To19Golvet] [ljud: mekanism]
- Tomten: Jaha, Nisse. Hur ligger vi till?
- Nisse: Alla önskelistor är genomgångna, renarna är utfodrade och kvällens sista julklappar är snart färdiga.
- Tomten: Redan? Då kanske jag till och med hinner äta gröten medan den är varm.
- Knut: Och det kommer att gå ännu fortare när ni får se min senaste uppfinning!
- Nisse: Knut … vad har du gjort?

Knapp: **Visa uppfinningen**

## Steg 2 – En liten förbättring (`forbattring`, story/conversation)
Bild: `To19Maskinen` (paketeringsmaskinen och transportbandet). Stage: Knut vid spaken (`FigKnutSpak`), kamera på spaken; vid `[scen: start]` kugghjul som snurrar (bild med `idle` sway/shake), `quake` vid `[scen: kaos]`, föremål ur föremålsarket flyger ut (`enter: tumble/drop`, `show: kaos`): nallen, trumpeten, långkalsongerna, tofflan. Musik `verkstad-swing` → `[musik: tyst]` vid stoppet.
Cast: Knut (left), Nisse (right), Tomten (right, `appear`).

Text:
- Knut: Damer och herrar … och Nisse. Den automatiska paketeringsmaskinen, modell nitton!
- Knut drar i spaken. [ljud: klonk] [scen: start]
- Maskinen spinner igång. Det går alldeles utmärkt. [ljud: maskin-start]
- Sedan lite fortare. Och ännu lite fortare. [ljud: angvissla] [scen: fort]
- Bandet går baklänges. Allt flyger åt alla håll. [ljud: kaos] [scen: kaos]
- Maskinen hostar till och stannar. [ljud: ang-stopp] [musik: tyst]
- Nisse: Varför ligger tomtens långkalsonger på transportbandet?
- Knut: Den är fortfarande under utveckling.
- Tomten: Det hoppas jag verkligen.
- Nisse: Kvällens leverans går om en timme. Allt måste sorteras. Kan du hjälpa oss?

Knapp: **Börja sortera**

## Steg 3 – Rätt sak i rätt låda (`bandet`, bins)
Bild/bakgrund: `To19Bandet` (bandets omgivning). Transportbandet: bandtextur `To19Band` (sömlös) och rulle `To19Rulle`. Lådor: `To19LadaLeksak`, `To19LadaMusik`, `To19LadaTomte`. Musik `verkstad-hot`. Ljud: bandet (`beltSound`) lågt, rätt = `duns` + lådans studs, fel = `boing`.

Text: *Nisse: Leksaker, musikinstrument och mina … förlåt, tomtens egna saker. Peka på rätt låda när saken stannar framför dig.*

Föremål (bin 0 = Leksaker, 1 = Musikinstrument, 2 = Tomtens egna saker), med återkoppling för rätt svar:
| Föremål | Bild | Låda | Rätt-replik |
|---|---|---|---|
| Nallebjörn | To19Nalle | 0 | Nallen landar mjukt. Den har väntat hela året på det här. |
| Trumpet | To19Trumpet | 1 | Den ger ifrån sig ett litet tut när den landar. Ren ton, till och med. |
| Långkalsonger | To19Kalsonger | 2 | Röda, ylle och nystoppade i knäna. Vi säger inget mer. |
| Leksakståg | To19Tag | 0 | Tuff, tuff. Det parkerar sig självt i hörnet. |
| Trumma | To19Trumma | 1 | Bom. Lådan studsar i takt. |
| Tofflor | To19Tofflor | 2 | Varma än. Tomten har haft dem på sig i hela kväll. |
| Snurra | To19Snurra | 0 | Den snurrar hela vägen ned och ett varv till. |
| Dragspel | To19Dragspel | 1 | Det drar ett sista, lite sorgset andetag. |
| Tomteluva | To19Luva | 2 | Den riktiga. Reservluvan ligger redan på hans huvud. |

Felrepliker (`wrongLines`, roterar, föremålet åker tillbaka till bandet): *Nisse: Nej, den hör inte hemma där.* · *Nisse: Titta en gång till.* · *Knut: Det hade jag också gissat. Fel, alltså.*

found: *Nisse: Nio saker, tre lådor, noll kalsonger på bandet. Men … varför är det så tyst?* Knapp **Titta på maskinen**

## Steg 4 – Starta maskinen (`maskinen`, sequence, befintlig modul)
Återanvänder `sequence` med `toneStyle: 'ljud'` och fyra knappar med bild (vyvariant från en godkänd lucka, ingen ny modul). Bakgrund `To19Panel` (den gammaldags kontrollpanelen). Musik `verkstad-hot` (lägre). Knappar:
| Knapp | Bild | Ljud |
|---|---|---|
| Bjällra | To19KnappBjallra | liten bjällra (BBC 07012088, ett pling) |
| Ångvissla | To19KnappVissla | ångvissla (BBC 07045046, kort) |
| Hammare | To19KnappHammare | hammarslag (befintligt `knack-tradorr` eller BBC-utdrag) |
| Fjäder | To19KnappFjader | fjäder/boing (BBC 07042176 eller `kj-boing`) |

Sekvenser (tre rundor): `[0, 2, 1]`, `[1, 3, 0, 2]`, `[2, 0, 3, 1, 0]`.
Repliker (`lines`, med röst):
- intro: *Knut: Ingen fara! Maskinen stannar bara när den blir förvirrad. Jag visar startsekvensen, du gör likadant.*
- rounds: *Nisse: Kugghjulen rör sig. Fortsätt.* · *Knut: Nu kommer den svåra. Den har jag själv glömt två gånger.*
- wrong: *Knut: Hoppsan. Vi tar det från början, i lugn och ro.*
- done: *Knut: Precis som jag hade planerat!* följt av *Nisse: Du står på nödstoppet.*
Efter lyckad sekvens: maskinen startar (ljud `maskin-start`), kugghjulen snurrar, lamporna tänds och ett korrekt inslaget paket (`To19PaketRatt`) kommer ut (bild/animation i modulens färdigläge eller i stegets `found`).
Knapp: **Till tomtens kontor**

## Steg 5 – En gammal film från verkstaden (`film`, video, befintlig modul)
Bild/startyta: `To19Kontor` (tomtens mysiga kontor, brasa, projektor). Musik hålls under filmen. Ambience: brasa lågt före och efter.
Text (dialog, med röst):
- Tomten: Knut, kom och sätt dig. Jag vill visa dig något.
- Tomten: Det här är Patch. Han hade också en idé om hur verkstaden skulle gå fortare.
- Knut: Och hur gick det för honom?
- Tomten: Titta själv.

Film: *Santa Claus: The Movie* (1985), "Patch's Promotion", officiell kanal The Dollar Theater (Lionsgate), https://www.youtube.com/watch?v=QC3xmv37hn4, `clipStart: 270`, `clipEnd: 426` (2 min 36 s), `clipFade: 3`, `fit: true`. Innehåll verifierat med bildrutor 2026-12-16: tävlingen i verkstaden, Patchs maskin som massproducerar leksaker, nissarna jublar. 1080p, inbäddning tillåten. Rätt efter klippet slutar scenen (kanalens eftertext börjar ca 428 s).
Efter filmen (`after`/feedback eller sista textstycke): *Knut: Han verkar ju väldigt duktig.* · *Tomten: Hans leksaker gick sönder på julafton.* · *Knut: … Jag ska nog läsa på lite.*
Knapp: **Läs på med tomten**

## Steg 6 – Tomtens julkunskap (`fragor`, quiz, befintlig modul)
Bakgrund `To19Kontor`. Musik `verkstad-quiz`. Livlinor som förut (`fifty: 2, phone: 0, albert: 2`). `shuffle: true`.
Intro: *Tomten: Innan Knut får röra en skruvmejsel igen ska han kunna sin julhistoria. Hjälp honom gärna, han behöver det.*
Frågor (första alternativet är rätt i datan; blandas):
1. **I dikten från 1823 där tomtens renar namngavs för första gången, hur många renar drar släden?** Åtta / Nio / Sex / Tolv. Ledtråd: *Rudolf kom långt senare.* Förklaring: *Åtta: Dasher, Dancer, Prancer, Vixen, Comet, Cupid, Donner och Blitzen. De två sista hette först Dunder och Blixem, nederländska för åska och blixt.*
2. **Rudolf med röda mulen skapades 1939. Till vad?** Ett gratis reklamhäfte för ett varuhus / En reklamkampanj för Coca-Cola / En tecknad Disneyfilm / En julsång på radio. Ledtråd: *Han delades ut till barn som handlade.* Förklaring: *Robert L. May skrev berättelsen åt varuhuskedjan Montgomery Ward, som delade ut miljontals häften. Sången kom först tio år senare, 1949.*
3. **Nallebjörnen heter teddy bear på engelska. Vem fick den namn efter?** USA:s president Theodore Roosevelt / Den brittiske kungen Edvard VII / Leksakstillverkaren Richard Steiff / Författaren Theodor Storm. Ledtråd: *Han vägrade skjuta en björn på jakt.* Förklaring: *1902 vägrade Roosevelt skjuta en fastbunden björn under en jakt. En leksakshandlare i Brooklyn döpte sin tygbjörn efter honom, samtidigt som Steiff i Tyskland gjorde sina första björnar.*
4. **Enligt en gammal sägen dödade gårdstomten gårdens bästa ko i ilska. Varför?** Han trodde att smöret saknades i hans gröt / Bonden arbetade på julnatten / Han fick kall gröt / Ingen hade tackat honom. Ledtråd: *Det handlar om gröten, men inte om temperaturen.* Förklaring: *Pigan hade lagt smörklicken i botten av skålen. När tomten ätit upp gröten hittade han smöret, ångrade sig och gick och hämtade en ko från grannen i stället.*
5. **Sankt Nikolaus, en av jultomtens förebilder, var biskop i Myra. I vilket nutida land ligger Myra?** Turkiet / Italien / Grekland / Nederländerna. Ledtråd: *Hans kvarlevor flyttades senare till Italien.* Förklaring: *Myra ligger vid dagens Demre i Turkiet. År 1087 fördes hans kvarlevor till Bari i Italien, därav den vanliga förväxlingen.*
6. **I filmklippet bygger nissen Patch en maskin för att effektivisera verkstaden. Vem spelar Patch?** Dudley Moore / Rowan Atkinson / Danny DeVito / John Cleese. Ledtråd: *Brittisk komiker, känd från filmen Arthur.* Förklaring: *Dudley Moore. Patchs leksaker från maskinen gick sönder på julafton. Knut har antecknat det.*

Resultatkommentar (befintlig struktur): *Tomten: Bra. Knut får behålla skruvmejseln. Med vissa villkor.*
Knapp: **Avsluta arbetspasset**

## Steg 6b – Någon smyger in (`snow`, story/conversation med `film`)
Kort filmscen mellan frågorna och grötscenen. Tomten: *Bra. Knut får behålla skruvmejseln. Med vissa villkor.* (quizets slutkommentar, flyttad hit från `extra`). Därefter spelas `To19FilmSnowV3` (12 s, 3:2, tyst, EN gång, fryser på sista bildrutan) av `FilmClip`; repliker och knapp ligger under filmen, en replik i taget. Musik `verkstad-piano` 40 %, ambience `vk-brasa-loop`. Stillbilder `To19SnowNosarV3` (0–7,8 s) och `To19SnowJamarV3` (därefter) vid reducerad rörelse eller om filmen inte kan spelas, med samma tidslinje.
Tidslinje (filmens currentTime): 0,0 s svaga steg (`kj-steg-kort`) · 1,2 s Tomten: *Men Snow … vad gör du här nu igen?* · 4,2 s Tomten: *Du ska ju vara i Mölndal.* · 7,90 s Snow jamar kort (`kr-mjau-kort`), text *Snow: Mjau.* · 8,45 s Tomten: *Hungrig?* · 9,23 s Snow längre jam (`kj-jam`), text *Snow: Mjaaau!* · 10,0 s Tomten: *Du har ju redan fått mat!* · 12,3 s (Snow vänder tillbaka från pallen) Tomten: *Jaså … du tänkte på vår gröt.* · 18,3 s (Snow hoppar ner) Tomten: *Jaha, då var det dags att gå hem igen. Då tar jag och äter lite gröt. Hejdå, Snow.* (fortsätter över sista bildrutan; filmen är To19FilmSnowHelV3, 22,4 s). Knappen Spela upp scenen igen ligger under textningen när scenen är slut Rösten snabbas aldrig upp; en längre replik får nästa att vänta.
Knapp: **Dags för gröt** (till `extra`). Röster: Tomten med Piper (nst +0, tillfälligt; ElevenLabs först efter godkända röstprov); Snow textas bara.

## Steg 7 – Ett paket extra (`extra`, story/conversation)
Bild: `To19Efterat` (verkstaden efter arbetspasset, lampor släckta, tomten med grötskål, brasa). Stage: `grain`, `snow` utanför, `warm`. Vid `[scen: paket]` rullar det ensamma paketet `To19PaketFrida` in på bandet (`enter: left`), kamera zoomar in på etiketten vid `[scen: etikett]`. Musik `verkstad-piano`. Ambience: brasa och vintervind lågt.
Cast: Tomten (right), Nisse (left), Knut (left).

Text:
- Verkstaden är tyst. Tomten har äntligen fått sin gröt. [ljud: brasa, bakgrund]
- En liten bjällra plingar. [ljud: liten-bjallra]
- Bandet börjar rulla igen. Ett ensamt paket kommer långsamt fram. [ljud: transportband] [scen: paket]
- Nisse: Vänta nu. Vi har ju redan räknat alla paket.
- Knut: Jag lovar att jag inte har rört någonting.
- Tomten läser på etiketten och ler. [scen: etikett]
- Tomten: Nej, det här paketet har jag faktiskt slagit in själv.
- På etiketten står det: Till {namn}. Önskar Tomten. (mottagarens namn; rösten läser "till dig")
- Tomten: Som tack för hjälpen i verkstaden. Utan dig hade vi nog fortfarande sorterat mina långkalsonger.

Knapp: **Öppna paketet**

## Steg 8 – God jul från verkstaden (`kortet`, reward, befintlig presentmodul)
Behåller luckans konfigurerade belöning: julkort, `value: ''`, `code: ''`, `redeemable: false`, ingen voucher (oförändrat). Paket: `To19PaketFrida` (`giftMediaId`), backdrop `To19Efterat`. Julkort (`greeting`): `To19Kortet` (nissarna dricker varm choklad, maskinerna står stilla, snön faller utanför). Stage: `grain`, `snow`, varma lampor; slutpoäng: Knut i bakgrunden (`FigKnutSkiftnyckel`, `idle: shake`) skruvar på något nytt, sedan dyker Nisse upp (`FigNisseSkiftnyckel`, `show`-cue efter ca 3 s) och tar diskret skiftnyckeln (Knut-figuren byts/göms via `hide`).
greeting.title: *God jul från verkstaden!* · closing: *Varma julhälsningar från Tomten, Nisse och Knut.* · footer: *5 dagar kvar till julafton!*
Musik `verkstad-piano`.
Kort text (med röst, före paketet): *Tomten: God jul, {namn}. Och tack.* (rösten läser "God jul till dig")
