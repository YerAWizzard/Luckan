# MANUS lucka 19 – Tomtens verkstad (2026-12-13, omskrivet 2026-12-14)

Gäller före planeringen i `lucka-19.md`. Byggklart: steg, moduler, repliker, ljud och knappar står nedan.

**Röd tråd (fem meningar):** Allt är klart i tomtens verkstad, och tomten lägger sig för en tupplur med en enda order: väck mig när ingenting har hänt, och rör inte den stora spaken. Nisse sju sträcker på sig, rakt in i spaken, och verkstaden exploderar i leksaker. Spelaren sorterar kaoset på bandet och slår in maskinens takt igen, så att den hinner packa allt medan nissarna tar filmrast och övar på vad de ska säga. Tomten vaknar, och alla försäkrar honom att ingenting har hänt. Han vet precis vad som hänt, tackar dig och ger dig sista rutan i filmen, julkortet.

**Form:** tema `cartoon`, 8 steg. Som en kortfilm från 1936: textskyltar, filmkorn (`grain`), mjuk iris. Nissarna är ordlösa: deras repliker är ljud (`[ljud: …]`, ingen röstfil) med ljudordet i texten, t.ex. *Fiiit!*. Tomten har ett fåtal svenska repliker (åtta korta).
**Spänningen hela vägen:** tomten sover i kammaren bredvid. Hans snarkning (`kr-snoras`) hörs i steg 1, 2 och 7, och quizet är nissarnas övning inför att han vaknar.
**Spelaren gör något:** steg 1 (val), 3, 4, 5, 6, 8. Inga två sidor i rad utan handling.
**Berättaren** (textskyltar): högst två korta rader per scen.
**Bilder:** stillbilder ur Fleischers *Christmas Comes But Once a Year* (1936; public domain i USA, osäkert i Sverige: märk "Endast privat bruk", lägg i mediabiblioteket eller `protected/`, aldrig i `web/public`). Källa: archive.org `christmas-comes-but-once-a-year-1936_202501`. Plus fria vintageillustrationer. Filmens uppfinnare (Grampy) är inte tomten och barnen är inte nissar: kalla dem aldrig det.
**Gemensam stiltext för bildgenerering:** "1930s rubber hose cartoon, hand-inked thick black outlines, pie-cut eyes, white gloves, muted warm palette (cream, brick red, teal, mustard), soft watercolor background, film grain, cheerful Christmas mood, original character, no text, no logos".

## Acceptanskriterier
- [ ] Allt ser ut som samma gamla film: skyltar, korn, färger, typsnitt
- [ ] Tomtens tupplur och spaken bär berättelsen från första till sista scen
- [ ] Bandet är roligt, utan tidspress, och går att klara med tangentbord
- [ ] Ljudmomentet går att klara med ljudet av
- [ ] Alla bilder kan bytas i admin utan att animationerna påverkas
- [ ] Julkortet är en egen final
- [ ] Inga egenritade figurer i kod

## Steg
### 1 `verkstad` story/conversation med `stage` – "Tomtens verkstad"
Musik svängig, fri 30-talslåt eller `holiday-weasel`. `stage`: nissar med `idle: bob`, tåg, klocka. Cast Tomten (right), Nisse sju (left). Knapp **Smyg förbi tomten**. Nej-knapp **Väck tomten**, `declineText`:
> Tomten: Mmm … gröt … [ljud: kr-snoras]
> Nisse sju: Fiii-iii! [ljud: kj-visselpipa]

Replikerna:
> En liten film om en stor natt. [visa: 3]
> Tomten: Allt är klart. Nu tar jag en tupplur. Väck mig när ingenting har hänt.
> Nisse sju: Fiiit! [ljud: kj-visselpipa]
> Tomten: Och nisse sju. Rör inte den stora spaken.
> Nisse sju: … [ljud: syrsor]
> Tomten: Bra. [ljud: dorr-knarr] [vänta: 1] [ljud: kr-snoras]

### 2 `ajda` story/conversation – "Ajdå"
Effekt `quake` på `skak`. Cast Nisse sju (left), Nisse tre (right). Knapp **Hjälp till vid bandet**
> Nisse sju sträcker på sig. Rakt in i den stora spaken. [ljud: glidflojt] [scen: spak]
> Nisse sju: Oj? [ljud: boing]
> Maskinen hostar, nyser och spottar ut allt på en gång. [ljud: kr-nysning] [scen: skak] [ljud: kaos]
> Nisse tre: Hiii-hiii! [ljud: fniss]
> Nisse tre: Fiiit! [ljud: kj-visselpipa] [ljud: boing]
> Nisse tre: Schhh! [ljud: kr-snoras]
> Nisse sju: Fit-fit? [ljud: kj-visselpipa] [scen: peka]

Scenhändelsen `peka`: Nisse sju vänder sig mot kameran och pekar på dig (`acts`).

### 3 `bandet` bins – "Rätt sak i rätt låda"
Lådor: `Leksaker`, `Musik`, `Tomtens egna saker`. Text: *Lägg varje sak i rätt låda innan tomten vaknar. Bandet väntar på dig. Det är ett mycket artigt band.*
| Sak | Låda | Svar |
|---|---|---|
| Nallebjörn | Leksaker | Nallen vinkar. Den har väntat hela året på det här. |
| Trumpet | Musik | Tuut! Nisse tre tappar hatten. |
| Långkalsonger | Tomtens egna saker | Röda. Rutiga. Vi säger inget. |
| Snurra | Leksaker | Den snurrar hela vägen ned och en bit till. |
| Trumma | Musik | Bom. Bom. Någon dansar. (ljud `ah-drum`) |
| Grötfat | Tomtens egna saker | Fortfarande varmt. Skeden är kvar. |
| Tågset | Leksaker | Tuff, tuff. Det parkerar sig självt. |
| Speldosa | Musik | Den spelar tre toner och rodnar. |
| Skäggkam | Tomtens egna saker | Ja, den behövs. Nej, fråga inte. |

wrongLines: *Boing! Den kom tillbaka.* · *Nisse tre skakar på hela hatten.* · *Nästan! Fast inte alls.* Ljud vid fel: `boing`.
found: *Tre lådor, nio saker och bara en tappad hatt. Men maskinen står still.* Knapp **Starta maskinen igen**

### 4 `takten` sequence, `toneStyle: ljud` – "Maskinen har tappat takten"
Pads: `Pling` (ugnsklocka), `Boing` (boing), `Bom` (ah-drum), `Tuut` (kj-visselpipa). `sequences`: [[0,1,2],[2,2,0,3],[0,1,2,1,3]]. `speaker` tomt: raderna visas som textskyltar utan röst.
intro: *Maskinen går bara i rätt takt. Nisse sju visar. Gör likadant.* rounds: *Den hostar lite mindre.* · *Nisse sju stampar takten. Med fel fot, men ändå.* wrong: *Pffft. Maskinen tar om det från början, utan att klaga.* done: *Pling, boing, bom! Maskinen packar. Det tar exakt en film.* Knapp **Paus! Film!**

### 5 `film` video – "Nissarnas filmpaus"
YouTube `1dfeokaw2xc` (Fleischer Cartoons!, 8:29), `fit`: utsnitt på 60–100 s där leksakerna byggs av husgeråd (`clipStart`/`clipEnd` sätts i bygget efter att klippet setts), `clipFade` 3. Text: *Medan maskinen packar har nissarna rast i exakt en film. Nisse sju har sett den fyrahundra gånger. Han antecknar.* Knapp **Tomten snarkar glesare …**

### 6 `fragor` quiz – "Om tomten frågar …" (`firs: false`, `shuffle: true`)
Inledning: *Nisse sju vill öva på vad ni ska säga när tomten vaknar. Sanningen, för säkerhets skull.*
1. *Nisse sju tänker bygga en ny spak, precis som i filmen. Vad byggde uppfinnaren leksakerna av?* **Husgeråd** / Snö / Gamla tidningar / Pepparkaka (ledtråd: *Titta i köket.*) – kommentar: *Tomten kommer att sakna sin kaffepanna.*
2. *Vad hände när nisse nummer sju sträckte på sig?* **Han drog i den stora spaken** / Han väckte renarna / Han åt upp gröten / Han släckte ljuset (*Det var något stort.*) – *Han sträcker sig numera bara på torsdagar.*
3. *Vad låg i lådan med tomtens egna saker?* **Rutiga långkalsonger** / En trumpet / Ett tågset / En nallebjörn (*Det är kallt i en släde.*) – *Vi sa ju att vi inte skulle säga något.*
4. *Från vilket årtionde är den tecknade stilen med gummiarmar och vita handskar?* **1930-talet** / 1960-talet / 1980-talet / 2000-talet (*Samma årtionde som filmen du nyss såg.*) – *Nissarna har inte bytt stil sedan dess.*

Poängsteg bara om motorn kräver det. Fråga 1 kontrolleras mot utsnittet. Knapp efter quizet **Snarkningen tystnar**

### 7 `klart` story/conversation – "Allt är klart"
Cast Tomten (right, appear; porträtt ur fri vintagebild), Nisse sju (left). Varm musik. Knapp **Dra i snöret**
> Bandet rullar. En kaffepanna sitter där spaken satt. [ljud: klocka-tick]
> Tomten: Jaha. [ljud: dorr-knarr] [scen: tomten]
> Tomten: Här har visst ingenting alls hänt.
> Alla nissar skakar på huvudet. Nisse sju skakar mest. [ljud: pynt-klirr]
> Tomten: Bra. Men varför är min kaffepanna en spak?
> Nisse sju: Fiiit … [ljud: glidflojt]
> Tomten: Tack, du där. Den här är till dig.

### 8 `kortet` reward – "Slut. Nästan."
Text: *Filmen är slut, men nissarna har smugit in en ruta till.* greeting: `button` **Visa sista rutan**, titel *God jul från verkstaden!*, stage med `grain`, snö, ljus som tänds i tur och ordning, `burst`, figurer som studsar in om friställda bilder finns. closing: *Med vänlig hälsning från nisse ett till sex. Och sju, som lovar att aldrig mer sträcka på sig.* footer *5 dagar kvar till julafton!* `redeemable: false`.
**Sekundär gåva:** behövs inte, julkortet räcker.

## Ljud (alla finns i `EFFECTS`)
`kj-visselpipa`, `kr-snoras`, `kr-nysning`, `syrsor`, `dorr-knarr`, `glidflojt`, `boing`, `kaos`, `fniss`, `ugnsklocka`, `ah-drum`, `klocka-tick`, `pynt-klirr`. Kontrollera att `kj-visselpipa` och `ah-drum` finns; annars rapporteras de.

## Röster (Piper i version 1)
Bara Tomten: åtta korta repliker i steg 1 (även nej-grenen) och steg 7. Nissarna har ingen röst, bara ljud. `server/src/voice/lucka19.ts`.

## Saknade bilder
| Bild | Steg | Bildbeskrivning för generering | Format | Placeholder | Status |
|---|---|---|---|---|---|

## Komplettering 2026-12-16 (natt, efter lärdomarna från lucka 16)
- Julkortet (`kortet`) har nu en avslutande dialog med en egen vändning: Tomten tackar besökaren, och Nisse sju, som bara har visslat hela luckan, säger sina första ord ("G… god jul!"). Den animerade sista rutan och hälsningen är kvar.
- Röster: Tomten = Piper nst utan tonhöjdsändring (stil `albert`, uppmätt mot befintliga filer: 77,7 Hz mot 77,9 Hz), Nisse sju = nst +4. Verktyg: `data/local/voice-sv-story.py`.
- Kontrollerat: alla repliker har röst, mobil 390 av steg 1–3 och julkortet (även medan dialogen spelas). Ej granskat: ljud, desktop/320.
- Ej ändrat: aktiviteterna 3–6 följer varandra utan dialog emellan, men aktivitetstexterna bär övergångarna (bandet stannar → takten → maskinen packar under en film → nissarna övar inför tomten). Det passar stumfilmsformen.

## Kvalitetspass 16 dec
- `narratorVoice: true` på alla steg utom julkortet; berättarraderna inlästa med Piper nst (17 nya).
- Nytt steg 6 `snark` ("Fem minuter till", conversation, To19Verkstad, holiday-weasel): efter filmen mumlar tomten i sömnen, nisse sju får panik och tar fram griffeltavlan. Bryter kedjan bins → sequence → film → quiz och motiverar quizet. Röster: Tomten nst (2), Nisse sju nst +4 (1).
- Steg 4 (takten) hade tom text: ny inledning om att maskinen hackar utan takt.
- Steg 1: "Bakom dörren: Krrr … pyyy." blev berättarrad med snarkljud (`kr-snoras`), så att berättaren inte läser upp ett figurnamn.
- Julkortet har `backdropMediaId` To19Verkstad. Ingen present (som tidigare).
