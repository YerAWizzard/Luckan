# Lucka 19 – Tomtens verkstad

**Status:** grund klar (pausad) | **Öppnar:** 2026-12-19 | **Agent:** – | **Nästa steg:** manus klart; 8 bakgrunder klara, saker, porträtt och klippets tidkod saknas. Se HANDOVER.md.

> Produktionsstart given 2026-12-13. Inga ElevenLabs-röster genereras ännu.

## User story
Som besökare vill jag kliva in i en levande tecknad julfilm och hjälpa nissarna i tomtens verkstad, så att allt blir klart inför julnatten och jag får skratta och mysa på vägen.

## Koncept
Det är julafton i tomtens verkstad och allt är nästan klart inför julnatten, men något litet går fel i produktionen. Nissarna försöker lösa det men behöver hjälp. Allt ser ut, rör sig och låter som en tecknad kortfilm från 1930-talet. Berättelsen är kort, mysig och charmig, inte dramatisk.

**Omfattning:** luckan behöver inte vara lång. Kvalitet, stil och variation går före längd. Önskad struktur:
- 1–3 storysidor
- 1 adventure
- 1 ljudmoment
- 1 quiz
- 1–2 korta klipp
- därefter det animerade julkortet

## Beslut från användaren (2026-12-13)
- **Bildkälla:** i första hand befintliga illustrationer, animationer och resurser i gammaldags Disney-, rubber hose- eller Cuphead-estetik.
- **Saknas material:** skriv tydliga bildbeskrivningar som användaren kan generera kompletterande bilder från.
- **Placeholders** används under implementationen. Saknade bilder dokumenteras i tabellen nedan och blockerar varken luckan eller den gemensamma produktionsstarten.
- **Utbytbart i admin:** alla bilder och karaktärer ska enkelt kunna bytas utan att animationer eller funktionalitet påverkas.
- **Inga egna karaktärer ritas i kod.** CSS- och SVG-animationer av befintligt bildmaterial är tillåtna.
- **Nissarna** använder gärna charmiga, ordlösa reaktioner: visslingar, skratt och andra klassiska cartoon-ljud.
- **Tomten** kan ha ett fåtal svenska repliker.
- **Inga ElevenLabs-röster genereras innan användaren godkänt manuset.**

## Möjliga scener
1. **Verkstaden på julafton:** maskiner, leksaker och nissar i full gång.
2. **Något går fel:** paket hamnar fel, en maskin beter sig märkligt, eller leksaker studsar iväg och blandas ihop. Nissarnas egna försök gör det lite roligare.
3. **Hjälpen:** vi får ordning på produktionen (adventure).
4. **Maskinerna i takt:** verkstaden hittar rytmen igen (ljudmoment).
5. **Paus med nissarna:** quiz och klipp.
6. **Allt klart inför julnatten.**
7. **Final:** det animerade julkortet.

## Möjliga interaktiva moment
- **Adventure (ett väljs i manus):** följa ett paket genom verkstaden, få rätt saker till rätt plats, eller hjälpa en nisse att få ordning på produktionen.
- **Ljudmoment:** kopplat till verkstadens maskiner, leksaker eller julrytmer.
- **Quiz:** lättsamt och tematiskt, gärna kopplat till berättelsen eller verkstaden.

## Visuell riktning
- Gammal Disney, vintage 1930-talsanimation och rubber hose, med samma lekfulla energi som Cuphead men tydlig julkänsla.
- Handmålat och charmigt, lekfullt och varmt, gammaldags tecknad film.
- Rörliga maskiner, leksaker, nissar och levande miljöer, med mycket personlighet i animationerna.
- Animationer, illustrationer och modeller följer samma vintage-cartoon-estetik genom hela luckan.
- Ska kännas mer som en levande tecknad kortfilm än ett vanligt quizupplägg.
- Inspiration, inte kopia: egna figurer och miljöer, ingen specifik film efterliknas.

## Musik- och ljudriktning
- Gammal tecknad film med tydlig julkänsla: swing, liten orkester, toy piano, bjällror, lekfulla blås och stråkar.
- Charmiga, rytmiska ljudeffekter som passar animationerna.
- Nissarna låter utan ord: visslingar, skratt och klassiska cartoon-ljud.
- Tomten: ett fåtal svenska repliker, text tills manuset är godkänt.

## Filmklipp
- 1–2 korta klipp i liknande gammaldags julig animationsstil.
- Helst inte samma klassiska klipp som alltid visas på julafton, men gärna med liknande känsla.
- Rättigheter och begränsningar dokumenteras i researchfasen.

## Ton
Mysig, julig, lekfull, charmig och lite busig. Inte för lång, inte för mörk eller stressig.

## Reward-idé
- **Huvudreward:** ett extra genomarbetat, animerat julkort med mycket personlighet och "pizazz". Det ska kännas som en liten final i sig.
- **Optional secondary reward:** inte bestämd. I manus föreslås om luckan behöver en extra fysisk eller praktisk gåva, eller om julkortet räcker.
- Innebär verklig kostnad eller löfte: nej, så länge ingen sekundär gåva läggs till. En sådan kräver användarens OK.

## Antaganden
- Ljudmomentet har inget stressande tidskrav och går att klara utan ljud, till exempel med synliga signaler.
- Berättartexten är på svenska.

## Öppna frågor
- Ska det finnas en sekundär gåva? Förslag lämnas i manus; blockerar inte starten.

## Saknade bilder (fylls i under research och manus)
| Bild | Används i steg | Bildbeskrivning för generering | Format och storlek | Placeholder | Status |
|---|---|---|---|---|---|

## Researchbehov (ej påbörjat)
- 1–2 klipp enligt ovan, med rättigheter och om de går att bädda in.
- Kännetecken för rubber hose och 1930-talsanimation: linjer, rörelser, färg, filmkorn och textskyltar.
- Typsnitt med Å, Ä och Ö i samma stil.
- Musik och ljudeffekter med licens.
- Befintliga illustrationer, figurer och animationer i rätt stil, med källa och licens. Det som saknas förs in i tabellen Saknade bilder.

## Att tänka på vid produktion
- Stilen bär hela luckan. Alla bildbeskrivningar bör dela samma stiltext (linjer, färger, ljus, filmkorn), så att genererade bilder hör ihop med varandra och med befintligt material.
- Utbytbara bilder kräver fasta bildytor: animationen ligger på ytan, inte på bildens innehåll. Figurer behöver transparent bakgrund och bestämda proportioner, och rörliga delar egna bildfiler.
- Placeholders ska vara neutrala och tydligt märkta, inte egenritade figurer.
- Lucka 6 har redan ett tonpussel (`sequence`). Återanvänd modulen bara om momentet får ett eget uttryck.
- Undvik hyllpusslet från lucka 8 och 13.
- Rörelser ska respektera inställningen för minskad rörelse.
- Acceptanskriterier, manus, röster och QA fylls i enligt `MALL.md` när produktionen startar.
