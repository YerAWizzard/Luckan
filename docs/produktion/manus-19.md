# MANUS lucka 19 – Tomtens verkstad (2026-12-13)

Gäller före planeringen i `lucka-19.md`.

**Form:** tema `cartoon`, 8 steg. Som en kortfilm från 1936: textskyltar, filmkorn (`grain`), mjuk iris. Nissarna är ordlösa (visslingar, skratt), tomten har två repliker.
**Bilder:** stillbilder ur Fleischers *Christmas Comes But Once a Year* (1936; public domain i USA, osäkert i Sverige: märk "Endast privat bruk", lägg i mediabiblioteket eller `protected/`, aldrig i `web/public`). Källa: archive.org `christmas-comes-but-once-a-year-1936_202501`. Plus fria vintageillustrationer. Filmens uppfinnare (Grampy) är inte tomten och barnen är inte nissar: kalla dem aldrig det.
**Gemensam stiltext för bildgenerering:** "1930s rubber hose cartoon, hand-inked thick black outlines, pie-cut eyes, white gloves, muted warm palette (cream, brick red, teal, mustard), soft watercolor background, film grain, cheerful Christmas mood, original character, no text, no logos".

## Acceptanskriterier
- [ ] Allt ser ut som samma gamla film: skyltar, korn, färger, typsnitt
- [ ] Bandet är roligt, utan tidspress, och går att klara med tangentbord
- [ ] Ljudmomentet går att klara med ljudet av
- [ ] Alla bilder kan bytas i admin utan att animationerna påverkas
- [ ] Julkortet är en egen final
- [ ] Inga egenritade figurer i kod

## Steg
### 1 `verkstad` story/conversation med `stage` – "Tomtens verkstad"
Musik svängig, fri 30-talslåt eller `holiday-weasel`. Knapp **Kavla upp ärmarna**
> En liten film om en stor natt. [visa: 3]
> Det är nästan julafton, och i tomtens verkstad går allt som på räls. [ljud: klocka-tick] [visa: 5]
> Tuff! säger tåget. Pling! säger klockan. Snark, säger nisse nummer sju. [ljud: ugnsklocka] [visa: 5]
> Nu återstår bara en sak: ingenting alls får gå fel. [visa: 4]

### 2 `ajda` story/conversation – "Ajdå"
Effekt `quake`. Knapp **Hjälp till vid bandet**
> Nisse nummer sju vaknar och sträcker på sig. Rakt in i den stora spaken. [ljud: glidflojt] [scen: spak] [visa: 4]
> Maskinen hostar. Maskinen nyser. [ljud: kr-nysning] [scen: skak] [visa: 3]
> Nu kommer allt på en gång. Dockor, bollar, trumpeter och något som ser ut som tomtens frukost. [ljud: kaos] [visa: 5]
> Nissarna försöker stoppa bandet. Bandet stoppar nissarna. [ljud: boing] [visa: 4]
> Nisse nummer sju visslar oskyldigt och pekar på dig. [ljud: kj-visselpipa]

### 3 `bandet` bins – "Rätt sak i rätt låda"
Lådor: `Leksaker`, `Musik`, `Tomtens egna saker`. Text: *Lägg varje sak i rätt låda. Bandet väntar på dig. Det är ett mycket artigt band.*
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
found: *Tre lådor, nio saker och bara en tappad hatt.* Knapp **Starta maskinen igen**

### 4 `takten` sequence, `toneStyle: ljud` – "Maskinen har tappat takten"
Pads: `Pling` (ugnsklocka), `Boing` (boing), `Bom` (ah-drum), `Tuut` (kj-visselpipa). `sequences`: [[0,1,2],[2,2,0,3],[0,1,2,1,3]].
intro: *Maskinen går bara om den får rätt takt. Titta, lyssna och gör likadant.* rounds: *Den hostar lite mindre.* · *Nisse sju stampar takten. Med fel fot, men ändå.* wrong: *Pffft. Maskinen tar om det från början, utan att klaga.* done: *Pling, boing, bom! Hela verkstaden gungar.* Knapp **Paus! Film!**

### 5 `film` video – "Nissarnas filmpaus"
YouTube `1dfeokaw2xc` (Fleischer Cartoons!, 8:29): välj ett utsnitt på 60–100 s där leksakerna byggs av husgeråd (kontrollera tidkoden), `clipFade` 3. Text: *Nissarna har rast i exakt en film. Den är från 1936, och nisse sju har sett den fyrahundra gånger.* Knapp **Frågesport i pausen**

### 6 `fragor` quiz – "Nissarnas pausfråga" (`firs: false`, `shuffle: true`)
1. *Vad bygger uppfinnaren i filmen leksakerna av?* **Husgeråd** / Snö / Gamla tidningar / Pepparkaka (ledtråd: *Titta i köket.*) – kommentar: *Nisse sju provade samma sak. Tomten saknar fortfarande sin kaffepanna.*
2. *Vad hände när nisse nummer sju sträckte på sig?* **Han drog i den stora spaken** / Han väckte renarna / Han åt upp gröten / Han släckte ljuset (*Det var något stort.*) – *Han sträcker sig numera bara på torsdagar.*
3. *Vad låg i lådan med tomtens egna saker?* **Rutiga långkalsonger** / En trumpet / Ett tågset / En nallebjörn (*Det är kallt i en släde.*) – *Vi sa ju att vi inte skulle säga något.*
4. *Från vilket årtionde är den tecknade stilen med gummiarmar och vita handskar?* **1930-talet** / 1960-talet / 1980-talet / 2000-talet (*Samma årtionde som filmen du nyss såg.*) – *Nissarna har inte bytt stil sedan dess.*

Poängsteg bara om motorn kräver det. Fråga 1 kontrolleras mot utsnittet.

### 7 `klart` story/conversation – "Allt är klart"
Cast Tomten (right, appear; porträtt ur fri vintagebild). Varm musik. Knapp **Dra i snöret**
> Bandet rullar. Maskinen spinner. Nisse nummer sju får inte stå i närheten av spaken. [visa: 5]
> Dörren öppnas, och in kommer snö, kyla och ett mycket stort skägg. [ljud: dorr-knarr] [scen: tomten]
> Tomten: Jaha. Här har visst ingenting alls hänt.
> Alla nissar skakar på huvudet. Nisse sju skakar mest. [ljud: pynt-klirr] [visa: 4]
> Tomten: Bra. Då säger vi det. Men tack, du där. Den här är till dig.

### 8 `kortet` reward – "Slut. Nästan."
Text: *Filmen är slut, men nissarna har smugit in en ruta till.* greeting: `button` **Visa sista rutan**, titel *God jul från verkstaden!*, stage med `grain`, snö, ljus som tänds i tur och ordning, `burst`, figurer som studsar in om friställda bilder finns. closing: *Med vänlig hälsning från nisse ett till sex. Och sju, som lovar att aldrig mer sträcka på sig.* footer *5 dagar kvar till julafton!* `redeemable: false`.
**Sekundär gåva:** behövs inte, julkortet räcker.

## Röster (väntar på OK, 0 credits)
Tomtens två repliker (ca 130 tecken). Förbered `server/src/voice/lucka19.ts`.

## Saknade bilder
| Bild | Steg | Bildbeskrivning för generering | Format | Placeholder | Status |
|---|---|---|---|---|---|
