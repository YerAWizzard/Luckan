# Lucka 20 – The Nightmare Before Christmas

**Status:** grund klar (pausad) | **Öppnar:** 2026-12-20 | **Agent:** – | **Nästa steg:** manus klart; råfoton på Jack, Sally och Zero finns, bygg JSON. Se HANDOVER.md.

> Produktionsstart given 2026-12-13. Inga ElevenLabs-röster genereras ännu.

## User story
Som besökare vill jag följa Jack Skellington från Halloween Town till Christmas Town och hjälpa till när hans jul går snett, så att jag får uppleva filmens värld och en riktigt stämningsfull final.

## Koncept
Jack Skellington försöker förstå julen. Han hittar dörren till Christmas Town, blir förtrollad och återvänder för att ordna ett eget julfirande i Halloween Town. Sally inser att det håller på att gå fel, och till slut förstår Jack att han kanske ska låta tomten sköta julen. Luckan utgår från filmens visuella uttryck, karaktärer, miljöer och stop-motion-estetik.

**Omfattning:** cirka 9–12 steg som riktmärke. En sammanhängande berättelse, atmosfär och variation går före längd.

## Möjliga scener
1. **Halloween Town:** Jack försöker förstå julen.
2. **Dörren till Christmas Town:** genomarbetad, animerad övergång mellan världarna.
3. **Christmas Town:** färg, värme och snö. Kort filmklipp, gärna "What's This?".
4. **Tillbaka i Halloween Town:** Jack organiserar ett eget julfirande.
5. **Jacks julklappsverkstad:** presenter som är lite för läskiga (adventure).
6. **Sallys oro:** hon inser att förberedelserna håller på att gå fel.
7. **Den mystiska julmusiken** (musikpussel).
8. **Quiz** om filmen och dess karaktärer.
9. **Insikten:** Jack låter tomten sköta julen.
10. **Final:** animerat julkort på spiralkullen.

Zero återkommer gärna genom berättelsen med roliga animationer. Gärna ytterligare ett kort filmklipp om det passar.

## Möjliga interaktiva moment
- **Adventure:** utforska Jacks julklappsverkstad och identifiera vilka presenter som är för läskiga för julen.
- **Musikpussel:** känna igen julmelodier som spelas i en mörk och mystisk stil.
- **Quiz:** ett mindre quiz om filmen och karaktärerna.
- Opus får utveckla berättelsen och föreslå bättre moment där det passar.

## Visuell riktning
- Filmens estetik så nära som möjligt: stop-motion-känsla, sneda hus, spiralformade kullar och uttrycksfulla karaktärer.
- Halloween Town: mörkt och gotiskt. Christmas Town: färgglatt, varmt och juligt. Tydlig kontrast mellan världarna.
- Levande bakgrunder, snöfall, månsken och Zero som flyger omkring.
- Befintligt bildmaterial prioriteras. Inga figurer ritas i kod (regel i `CLAUDE.md`).
- Saknade illustrationer dokumenteras i tabellen nedan, så att användaren kan tillhandahålla dem senare.

## Musik- och ljudriktning
- Filmens musikaliska uttryck: Danny Elfmans lekfulla, gotiska orkesterstil.
- Passande musik från filmen där tillgänglighet och rättigheter tillåter det.
- Autentiska, tematiska och humoristiska ljudeffekter.
- Svensk berättartext, engelska karaktärsdialoger.
- Voicelines planeras i manus, till exempel Jack och Sally. **Inga ElevenLabs-röster genereras innan användaren godkänt manuset.**

## Ton
Mystisk, gotisk och lekfull, som övergår i värme. Humoristiskt läskig snarare än skrämmande.

## Reward-idé
- **Huvudreward:** ett genomarbetat, animerat julkort med Jack, Sally och Zero på den ikoniska spiralkullen, med månsken, snöfall, vacker musik och ett personligt julbudskap. Ska ha mycket personlighet och kännas som en riktig final.
- **Möjlig sekundär gåva, inte beslutad:** en 3D-printad Zero med lysande pumpanos. Användaren sköter själv eventuell research efter 3D-modeller; **sök inte efter sådana**.
- Innebär verklig kostnad eller löfte: nej, så länge den sekundära gåvan inte är beslutad. Visa den inte i luckan innan dess.

## Antaganden
- Placeholders används för saknade bilder och bilderna kan bytas i admin, på samma sätt som beslutat för lucka 19.
- Engelska repliker textas på svenska vid behov.
- Musikpusslets melodier är fria julmelodier, så att de kan tolkas om i mörk stil.

## Öppna frågor
- Ska den 3D-printade Zero ingå? Blockerar inte produktionsstarten.
- Vem ska det personliga julbudskapet komma från, och finns det en text? Annars skrivs ett förslag i manus.

## Saknade bilder (fylls i under research och manus)
| Bild | Används i steg | Bildbeskrivning för generering | Format och storlek | Placeholder | Status |
|---|---|---|---|---|---|

## Researchbehov (ej påbörjat)
- Officiella klipp som går att bädda in, först "What's This?".
- Bilder av Jack, Sally, Zero, Halloween Town, Christmas Town och spiralkullen, med källa och rättigheter.
- Filmmusik: tillgänglighet, rättigheter och om en egen köpt kopia behövs.
- Julmelodier i mörk, mystisk stil, eller hur sådana kan tas fram.
- Ljudeffekter och typsnitt med Å, Ä och Ö.
- Fakta till quizet.

## Att tänka på vid produktion
- Skyddat material läggs i `protected/`, aldrig publikt, enligt `CLAUDE.md`.
- Lucka 19 har också en stark animationsstil, quiz, ljudmoment och julkort som final. Momenten här behöver kännas tydligt annorlunda.
- Adventure-momentet kan troligen bygga på befintliga `find` eller `choice`; avgörs i manus.
- Rörelser ska respektera inställningen för minskad rörelse.
- Acceptanskriterier, manus, röster och QA fylls i enligt `MALL.md` när produktionen startar.
