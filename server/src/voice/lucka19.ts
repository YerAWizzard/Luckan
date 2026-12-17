/**
 * Lucka 19 (Tomtens verkstad, version 2): alla talade repliker exakt som i data/lucka19-verkstad.json (visad text utan namn och taggar)
 * och det som skickas till ElevenLabs. Nyckeln är texten utan namn; raderna "Namn: text" i bins och sequence får samma fil (alias, se
 * data/lucka19/ljud/alias.mjs). Regi för Nisse och Knut: naturlig samtalsvolym, inga versaler, inga utropstecken, inga exalterade taggar.
 * Knut (eleven_multilingual_v2) tar inga taggar; Tomten, Nisse och berättaren (eleven_v3) tar [warm], [tired], [sighs].
 */
export const LUCKA19_TOMTEN: [string, string][] = [
  ["Jaha, Nisse. Hur ligger vi till?", "[warm] Jaha, Nisse. Hur ligger vi till?"],
  ["Redan? Då kanske jag till och med hinner äta gröten medan den är varm.", "[warm] Redan? Då kanske jag till och med hinner äta gröten medan den är varm."],
  ["Det hoppas jag verkligen.", "[warm] Det hoppas jag verkligen."],
  ["Knut, kom och sätt dig. Jag vill visa dig något.", "[warm] Knut, kom och sätt dig. Jag vill visa dig något."],
  ["Det här är Patch. Han ville också få verkstaden att gå fortare. Titta själv.", "[warm] Det här är Patch. Han ville också få verkstaden att gå fortare. Titta själv."],
  ["Hans leksaker gick sönder på julafton.", "[warm] Hans leksaker gick sönder på julafton."],
  ["Innan Knut får röra en skruvmejsel igen ska han kunna sin julhistoria. Hjälp honom gärna, han behöver det.", "[warm] Innan Knut får röra en skruvmejsel igen ska han kunna sin julhistoria. Hjälp honom gärna, han behöver det."],
  ["Bra. Knut får behålla skruvmejseln. Med vissa villkor.", "[warm] Bra. Knut får behålla skruvmejseln. Med vissa villkor."],
  ["Men Snow … vad gör du här nu igen?", "[warm] Men Snow … vad gör du här nu igen?"],
  ["Du ska ju vara i Mölndal.", "[warm] Du ska ju vara i Mölndal."],
  ["Hungrig?", "[warm] Hungrig?"],
  ["Du har ju redan fått mat!", "[warm] Du har ju redan fått mat."],
  ["Jaså … du tänkte på vår gröt.", "[warm] Jaså … du tänkte på vår gröt."],
  ["Jaha, då var det dags att gå hem igen. Då tar jag och äter lite gröt. Hejdå, Snow.", "[warm] Jaha, då var det dags att gå hem igen. Då tar jag och äter lite gröt. Hejdå, Snow."],
  ["Nej, det här paketet har jag faktiskt slagit in själv.", "[warm] Nej, det här paketet har jag faktiskt slagit in själv."],
  ["Som tack för hjälpen i verkstaden. Utan dig hade vi nog fortfarande sorterat mina långkalsonger.", "[warm] Som tack för hjälpen i verkstaden. Utan dig hade vi nog fortfarande sorterat mina långkalsonger."],
  // Mottagarens namn ({namn}): nyckeln är råtexten, rösten läser "till dig". De gamla Frida-filerna ligger kvar orörda på disk.
  ["God jul, {namn}. Och tack.", "[warm] God jul till dig. Och tack."],
  ["Knut, vi tar det en gång till. Den här gången hjälps vi åt.", "[warm] Knut, vi tar det en gång till. Den här gången hjälps vi åt."],
  ["Det räcker. Bra jobbat.", "[warm] Det räcker. Bra jobbat."],
  ["Det där kunde inte ens Nisse ha gjort bättre.", "[warm] Det där kunde inte ens Nisse ha gjort bättre."],
];
export const LUCKA19_NISSE: [string, string][] = [
  ["Alla önskelistor är genomgångna, renarna är utfodrade och kvällens sista julklappar är snart färdiga.", "Alla önskelistor är genomgångna, renarna är utfodrade och kvällens sista julklappar är snart färdiga."],
  ["Knut … vad har du gjort?", "[sighs] Knut … vad har du gjort?"],
  ["Varför ligger tomtens långkalsonger på transportbandet?", "[tired] Varför ligger tomtens långkalsonger på transportbandet?"],
  ["Kvällens leverans går om en timme. Allt måste sorteras. Kan du hjälpa oss?", "Kvällens leverans går om en timme. Allt måste sorteras. Kan du hjälpa oss?"],
  ["Leksaker i den första lådan, musikinstrument i den andra och tomtens egna saker i den tredje. Tryck på rätt låda.", "Leksaker i den första lådan, musikinstrument i den andra och tomtens egna saker i den tredje. Tryck på rätt låda."],
  ["Nej, den hör inte hemma där.", "[tired] Nej, den hör inte hemma där."],
  ["Titta en gång till.", "[tired] Titta en gång till."],
  ["Nio saker, tre lådor, noll kalsonger på bandet. Men … varför är det så tyst?", "Nio saker, tre lådor, noll kalsonger på bandet. Men … varför är det så tyst?"],
  ["Kugghjulen rör sig. Fortsätt.", "Kugghjulen rör sig. Fortsätt."],
  ["Du står på nödstoppet.", "[tired] Du står på nödstoppet."],
  ["Vänta nu. Vi har ju redan räknat alla paket.", "[tired] Vänta nu. Vi har ju redan räknat alla paket."],
];
export const LUCKA19_KNUT: [string, string][] = [
  ["Och det kommer att gå ännu fortare när ni får se min senaste uppfinning!", "Och det kommer att gå ännu fortare när ni får se min senaste uppfinning."],
  ["Damer och herrar … och Nisse. Den automatiska paketeringsmaskinen, modell nitton!", "Damer och herrar … och Nisse. Den automatiska paketeringsmaskinen, modell nitton."],
  ["Den är fortfarande under utveckling.", "Den är fortfarande under utveckling."],
  ["Det hade jag också gissat. Fel, alltså.", "Det hade jag också gissat. Fel, alltså."],
  ["Ingen fara! Maskinen stannar bara när den blir förvirrad. Jag visar startsekvensen, du gör likadant.", "Ingen fara. Maskinen stannar bara när den blir förvirrad. Jag visar startsekvensen, du gör likadant."],
  ["Nu kommer den svåra. Den har jag själv glömt två gånger.", "Nu kommer den svåra. Den har jag själv glömt två gånger."],
  ["Hoppsan. Vi tar det från början, i lugn och ro.", "Hoppsan. Vi tar det från början, i lugn och ro."],
  ["Precis som jag hade planerat!", "Precis som jag hade planerat."],
  ["Han verkar ju väldigt duktig.", "Han verkar ju väldigt duktig."],
  ["… Jag ska nog läsa på lite.", "… Jag ska nog läsa på lite."],
  ["Jag lovar att jag inte har rört någonting.", "Jag lovar att jag inte har rört någonting."],
];
export const LUCKA19_BERATTARE: [string, string][] = [
  ["Den nittonde december. Fem dagar kvar till julafton.", "[warm] Den nittonde december. Fem dagar kvar till julafton."],
  ["I tomtens verkstad går maskinerna för fullt.", "[warm] I tomtens verkstad går maskinerna för fullt."],
  ["Knut drar i spaken.", "[warm] Knut drar i spaken."],
  ["Maskinen spinner igång. Det går alldeles utmärkt.", "[warm] Maskinen spinner igång. Det går alldeles utmärkt."],
  ["Sedan lite fortare. Och ännu lite fortare.", "[warm] Sedan lite fortare. Och ännu lite fortare."],
  ["Bandet går baklänges. Allt flyger åt alla håll.", "[warm] Bandet går baklänges. Allt flyger åt alla håll."],
  ["Maskinen hostar till och stannar.", "[warm] Maskinen hostar till och stannar."],
  ["Nallen landar mjukt. Den har väntat hela året på det här.", "[warm] Nallen landar mjukt. Den har väntat hela året på det här."],
  ["Den ger ifrån sig ett litet tut när den landar. Ren ton, till och med.", "[warm] Den ger ifrån sig ett litet tut när den landar. Ren ton, till och med."],
  ["Röda, ylle och nystoppade i knäna. Vi säger inget mer.", "[warm] Röda, ylle och nystoppade i knäna. Vi säger inget mer."],
  ["Tuff, tuff. Det parkerar sig självt i hörnet.", "[warm] Tuff, tuff. Det parkerar sig självt i hörnet."],
  ["Bom. Lådan studsar i takt.", "[warm] Bom. Lådan studsar i takt."],
  ["Varma än. Tomten har haft dem på sig i hela kväll.", "[warm] Varma än. Tomten har haft dem på sig i hela kväll."],
  ["Den snurrar hela vägen ned och ett varv till.", "[warm] Den snurrar hela vägen ned och ett varv till."],
  ["Det drar ett sista, lite sorgset andetag.", "[warm] Det drar ett sista, lite sorgset andetag."],
  ["Den riktiga. Reservluvan ligger redan på hans huvud.", "[warm] Den riktiga. Reservluvan ligger redan på hans huvud."],
  ["Knut kliver försiktigt av knappen.", "[warm] Knut kliver försiktigt av knappen."],
  ["Verkstaden är tyst. Tomten har äntligen fått sin gröt.", "[warm] Verkstaden är tyst. Tomten har äntligen fått sin gröt."],
  ["En liten bjällra plingar.", "[warm] En liten bjällra plingar."],
  ["Bandet börjar rulla igen. Ett ensamt paket kommer långsamt fram.", "[warm] Bandet börjar rulla igen. Ett ensamt paket kommer långsamt fram."],
  ["Tomten läser på etiketten och ler.", "[warm] Tomten läser på etiketten och ler."],
  ["På etiketten står det: Till {namn}. Önskar Tomten.", "[warm] På etiketten står det: Till dig. Önskar Tomten."],
];
