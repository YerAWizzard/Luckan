# Produktion av luckor (gäller från lucka 16)

Så här tas en lista med idéer till färdiga luckor i TEST, utan godkännande mellan luckorna. Design-, berättelse-, modul-, media- och QA-regler står i `CLAUDE.md` och upprepas inte här.
Status: [PRODUKTION-BACKLOG.md](PRODUKTION-BACKLOG.md). Kort per lucka: `docs/produktion/lucka-N.md` (mall: `docs/produktion/MALL.md`).

## Start
När användaren lämnar idéer för en eller flera luckor är det startsignalen. Huvudagenten (Opus):
1. Läser backloggen och statusraderna, aldrig alla luckkort på en gång.
2. Skapar ett kort per lucka ur mallen och fyller i tema, user story och acceptanskriterier.
3. Kontrollerar listan **Redan använt** i backloggen, så att två luckor i rad inte får samma upplägg.
4. Startar flödet nedan. Arbetet går i öppningsordning. Saknas idéer för en lucka hoppas den över och visas som `väntar på idé`; hitta inte på temat.

## Lärdomar av lucka 14 (användarens omdöme 2026-12-14, gäller alla kommande luckor)
Lucka 14 publicerades för att den var dagens lucka. Den är **inte** en kvalitetsreferens, utan ett exempel på vad vi inte ska upprepa.

| Vad som var fel | Regel framåt |
|---|---|
| Svag eller obefintlig röd tråd, osammanhängande berättelse | Skriv berättelsen i högst fem meningar först: vem vill vad, vad hindrar, hur löser spelaren det, hur slutar det. Användaren godkänner den **före** bild, ljud och kod. Varje scen ska följa av den förra; annars stryks den. |
| För mycket berättartext, för lite engagerande innehåll | Figurerna driver scenen med egna repliker och handlingar. Berättaren får högst en till två korta repliker per scen. Spelaren gör något minst varannan sida, och uppgiften för berättelsen framåt. Hellre färre steg. |
| Dåliga ljudeffekter | Få ljud, och bara sådana som användaren har hört och godkänt. Ett ljud som är tekniskt korrekt men låter fel används inte. Nivåmätning ersätter aldrig lyssning: ge användaren en kort provlista tidigt. |
| Oproportionerligt mycket tid och tokens på teknik och QA | Större delen av arbetet går till berättelse och dialog. En spelbar version visas tidigt. Därefter en riktad kontroll av det som ändrats, inga upprepade rundor, och inga nya verktyg eller moduler under pågående lucka. |

## Kvalitetskrav från lucka 16 och 17 (användaren 2026-12-16, obligatoriska för alla kommande luckor)
Huvudagenten går igenom listan och rättar själv **innan** en lucka lämnas till användaren. Användaren ska aldrig behöva rapportera samma typ av fel två gånger. Ett nej på någon punkt betyder att luckan inte är klar.

**Berättelse och röd tråd**
- Varje aktivitet har ett syfte i berättelsen. Inledningen säger varför vi gör den, och när vi lyckas händer något som för berättelsen framåt (ett fynd, en dörr som öppnas, en figur som förändras).
- Före och efter varje minispel finns en kort dialog eller berättarrad som knyter an till förra och nästa scen. Inga hopp mellan minispel. Varje steg slutar med något som leder till nästa: en replik, ett ljud eller en händelse, inte bara en knapp.
- Figurerna reagerar på det spelaren gör: rätt svar, fel försök, fynd och avslut (`failLines`, `okLine`, svar som dialog med `cast`).
- Det ska kännas levande, inte som en illustrerad ljudbok: figurer talar med varandra och handlar, berättaren binder bara ihop.
- Rubriker, knappar, hälsningar och dialog avslöjar aldrig presenten innan paketet öppnas. Granska julkortets text, paketets hälsning (`premium.intro`) och stegets rubrik.

**Ljud och röst**
- **Berättarröst där det finns berättartext:** `narratorVoice: true` på alla steg med berättartext (story, explore, find, puzzle, choice). Version 1 använder Piper `sv_SE-nst-medium` via `scripts/english-voice.py --narrator`.
- Röster även inne i minispel: inledning, ledtrådar, svar, fynd och slutrad. Rätt figur, porträtt och röst på varje replik, och samma röst genom hela luckan.
- Kontrollera med `python data/local/oversikt.py data/luckaNN-*.json` att inga repliker saknar röst. Kontrollera berättarraderna mot generatorns utskrift.
- Ljudeffekter ska passa källan i scenen. Läs effektens beskrivning i `sound.ts` och använd inte klövar som fotsteg eller ett armbandsur 1843. Ha balanserad volym, och musik som följer stämningen i varje scen.

**Design och layout**
- Bild, kort, paneler och dialogrutor har samma bredd, ram, padding, hörn och linjering (tokens i `design-system.css`). Inga överlapp, avklippta element eller svaga kontraster, inte heller medan dialogen växer eller animationer spelas.
- Varje steg har en bakgrund ur luckans tema, även belöningssteg (`backdropMediaId`), aldrig kalenderns generiska julscen eller en enfärgad yta.
- Knappar följer designsystemet, har minst stegets inre marginal till ramen och visas först när dialogen är färdig.

**Avslutning**
- Avslutningen knyter ihop den röda tråden och är personlig. Julkortet har dialog och animation, och julklappen öppnas med effekt och ljud. Vouchern följer voucherstandarden i `CLAUDE.md`.

## Två faser (användarens beslut 2026-12-13, gäller alla kommande luckor)
1. **Version 1, Playable Draft:** en komplett, spelbar lucka i TEST med sammanhängande berättelse och dialoger, bilder, musik, animationer, ljudeffekter, spelmoment, belöning, fungerande admin, typecheck och avgränsad QA. Tillfälliga röster görs med Piper (lokalt, 0 credits). Att få alla luckor spelbara går före detaljputs på en enskild lucka. Status: `utkast klart`.
2. **Version 2, Final:** startar när användaren har godkänt berättelsen. Tillfälliga röster ersätts med ElevenLabs, animationer och ljuddesign förfinas, och riktad visual-qa, audio-qa och funktionskontroll körs. Status: `klar`.

Huvudagenten ansvarar för all teknisk testning. Användaren gör bara den kreativa slutgranskningen (upplevelse, berättelse, design) och ska aldrig få en lucka med otestad teknik. Det som inte går att verifiera, till exempel hur ett ljud låter, redovisas öppet. Inga gigantiska tester, upprepade regressioner eller nya ramverk.

## Flöde per lucka
**Återanvändning före nyutveckling (användaren 2026-12-16, permanent):** börja i `docs/MODULES.md`. Befintliga spel, komponenter, animationer och moduler väljs alltid först, och de konfigureras i stället för att byggas om. Variationen kommer från tema, bilder, musik, dialog och innehåll. En ny spelmodul är ett undantag som ska motiveras med ett betydande värde för berättelsen. Majoriteten av aktiviteterna i varje lucka återanvänder befintliga moduler. Vi lägger för mycket tid på nyutveckling per lucka.

Tabellen gäller båda faserna. I version 2 börjar arbetet vid `bygg`.
| Status | Vem | Klart när |
|---|---|---|
| `research` | `rutin` (Haiku), parallellt för kommande luckor | fakta, filmklipp, bilder, musik och ljudeffekter finns i kortet med länk, upphov, licens och "går att bädda in: ja/nej/ej kontrollerat" |
| `manus` | huvudagenten (Opus) | berättelse, scener, dialoger, moment, belöning och avslutning står i kortet, utan luckor att gissa; den röda tråden står i en mening, och varje ljud har en angiven källa i scenen |
| `grund` | en `implementator` i taget | gemensamma register och eventuell ny modul är införda (se Filägarskap) |
| `bygg` | `implementator` (Sonnet), högst två samtidigt | JSON, tema-CSS, media och röster klara, typecheck grön, importerad i TEST |
| `qa` | `visual-qa` och `audio-qa` parallellt | fynden är samlade i en lista: layout i start, mitt och färdigt läge, varje ljud motiverat, röd tråd, testverktyg i nya moduler, helhetsbedömning |
| `rättning` | samma `implementator` | högst tre rundor, omkontroll bara av det rättade |
| `utkast klart` | huvudagenten | version 1 är komplett och testad i TEST; väntar på att användaren godkänner berättelsen |
| `klar` | huvudagenten | acceptanskriterierna är avbockade, rester dokumenterade, statusraden uppdaterad |
| `blockerad` | huvudagenten | orsaken står i statusraden; fortsätt direkt med nästa lucka |

**Överlappning:** medan lucka N är i `bygg` eller `qa` skrivs manus för N+1, och research görs för N+2 och N+3. Högst fyra agenter samtidigt.

**Var det byggs:** i `main`-katalogen (TEST, 5274), inte i worktrees. Arbetskopian har ocommittad gemensam kod (lucka 14, modulen `find`, QA-verktygen) som en ny worktree från `main` skulle sakna. När den är committad kan worktrees användas igen enligt `PARALLELL-UTVECKLING.md`.

## Filägarskap
- **Luckans egna filer** (en `implementator` per lucka): `data/luckaN-<tema>.json`, `data/luckaN/`, `web/src/styles/<tema>.css`, `server/src/voice/luckaN.ts` och luckans mediafiler.
- **Gemensamma filer** (bara den agent som har `grund`, aldrig två samtidigt): `server/src/services/adventure.ts`, `web/src/types.ts`, `web/src/main.tsx`, `quiz/themes.tsx`, `variants.ts`, `calendar/sound.ts`, `credits/Credits.tsx`, `server/src/voice/characters.ts`, `AdventureForm.tsx`, `live-stage.css`, `StageEffects.tsx`, `scripts/qa/files.mjs`.
- **Huvudagenten:** `PRODUKTION-BACKLOG.md`, luckkorten och dokumentationen i `docs/`.
- `grund` görs gärna för flera luckor på en gång, när deras manus är klara. Upptäcker en byggagent att en gemensam fil måste ändras skriver den det i rapporten i stället för att ändra.
- Nya fält får säkra standardvärden och ska kunna ändras i admin. Ny modul bara om ingen befintlig modul eller vyvariant räcker.

## Bilder, porträtt och ljud (användarens beslut 2026-12-14, alla kommande luckor)
Följ "Stående godkännande för material" i `CLAUDE.md`: privat, lösenordsskyddat och icke-kommersiellt projekt, så CC0 eller kommersiell licens krävs inte. Lagliga källor (officiella pressbilder, karaktärsporträtt, tillåtet filmmaterial), korrekt porträtt före irrelevant fri bild, källan på en rad, ingen upprepad licensresearch, inga stopp för nedladdningsfrågor. Ofritt material läggs i `protected/` eller mediabiblioteket, aldrig i `web/public`.

## Kvalitetsreferens: lucka 15, scenen före Slänggungan (användaren 2026-12-14)
Önskad nivå framöver: en kort dialogscen (4 repliker) med bild och levande figurer överst, ett tydligt skäl till att vi går vidare och en röst per figur. Varje spelmoment får en sådan övergång. Vouchers och julkort använder alltid de vanliga komponenterna (`Reward`, `GreetingCard`), julkortet som eget steg; bygg aldrig egna varianter. Korta ord uttalas fel av förinställda engelska röster: spela in en svensk bärfras och klipp ut ordet.

## Effektiv research (permanent, 2026-12-14)
Huvudagenten och alla subagenter: befintligt material först, högst två sökrundor och 3 minuter per resurs, timeout 30–60 s på externa kommandon, byt källa när en tjänst är långsam, sluta när något är tillräckligt bra och upprepa aldrig misslyckade sökningar. Saknas en mindre viktig resurs används en tydligt markerad platshållare och produktionen fortsätter. Mer tid bara som ett medvetet beslut för särskilt viktiga bilder. Fullständiga regler: `CLAUDE.md`, "Effektiv research".

## Dialoger och röster
- **Snow (användarens katt) är en hankatt (användaren 2026-12-16):** han, honom, hans; på engelska he, him, his. Kontrollera berättartexter, dialoger, undertexter och voicelines.
- **Opus skriver dialogerna.** De för berättelsen framåt och beskriver inte bara det som redan syns. Språk, humor och ton anpassas efter figuren. Alla scener behöver inte dialog.
- **Färdiga röstfiler behålls alltid.** Piper används bara till nya repliker som saknar ljudfil. Befintliga inspelningar raderas eller ersätts aldrig av tillfälliga röster.
- **Version 1:** Piper, samma tillfälliga röst per figur genom hela luckan. Skriv i kortet vilken röst varje figur har. Passar ingen röst figurens språk visas bara text.
- **Version 2:** ElevenLabs, utan särskilt godkännande när berättelsen är godkänd.
- **Dynamiskt:** replik, porträtt, ljudfil och timing ligger i luckans data och kan ändras i admin. Dialogmotorn följer ljudfilens verkliga längd, så att byte av röst inte kräver ny timing. Filnamnet är en hash av repliken, så en ändrad replik ger bara en ny fil.
- **Budget:** 500 credits per lucka är ett riktmärke, inte ett tak. Kontrollera faktisk kostnad och kvarvarande credits före varje generering (användaren angav 124 000 credits 2026-12-13). Generera en provreplik först, undvik omtagningar och långa dialoger. Skripten (`voice:character`, `voice:design`, `sfx`) kräver `--lucka N` och bokför i `data/credits.jsonl`. Läget: `npx tsx server/src/scripts/creditBudget.ts`.
- Ljudeffekter hämtas i första hand som äkta inspelningar, inte genererade. Miljöljud ska ha en synlig eller omnämnd källa och höras, annars tas de bort.

## QA-omfattning (användarens beslut 2026-12-13, ändrat 2026-12-17)
- **Gäller före allt annat i detta avsnitt (2026-12-17):** före användarens manuella godkännande bara typecheck, import och en snabbkontroll i 1700 × 1440 av ändrade sidor (60–90 s, kvitto `visual SNABB`). Efter godkännandet, inför publicering: riktad mobilkontroll, ljud-QA och automatisk regression, högst 3 min per agent, parallellt. Se CLAUDE.md, "QA före och efter användarens godkännande".
- Riktmärken: första visual-qa 5 minuter, första audio-qa 5 minuter, riktad omkontroll 1–2 minuter. Det är riktmärken: det som inte hunnit kontrolleras redovisas som ej granskat och godkänns aldrig på tid.
- Kontrollera bara det som faktiskt ändrats. En full granskning per lucka och fas, sedan bara riktade omkontroller av betydande fel.
- Mindre visuella anmärkningar dokumenteras i luckkortet och startar ingen ny runda.
- Pausade luckor blockerar inte avslut av den aktiva luckan. Påminner stop-hooken om dem räcker en rad i rapporten.
- Subjektiv ljudkvalitet och uttal som inte går att verifiera rapporteras en gång och ger inga upprepade tester.
- Första visual-qa per lucka och fas innehåller även `--replay` (växande dialog), `--play 1,3,6` (animationsstart, steg 1 fresh) och `--act` (utmaningar via testverktygen); första audio-qa innehåller `--flow` (ljudstart). `qa:status` påminner när de saknas. Se CLAUDE.md, "Särskilda kontroller".
- Huvudagenten fortsätter med annat godkänt arbete medan QA pågår, till exempel manus till nästa startade lucka eller dokumentation.

## Agentuppdrag
Varje uppdrag anger bara: luckkortets sökväg, vilka filer som får ändras, vad som är klart och tidsgräns. Rapport högst 12 rader: gjort, filer, resultat, problem. Modellen kontrolleras i `data/local/qa/models.jsonl` efter första körningen av varje agenttyp.

Byggagenten kontrollerar själv före QA: typecheck, import till TEST (med databaskopia första gången per dag), varje utmaning går att lösa med testverktygen och varje mediafil svarar 200.

## Egna beslut och stopp
Huvudagenten bestämmer själv om berättelse, moment, media, ordning och rättningar. Följande görs aldrig utan användarens OK: commit, push, PROD, ElevenLabs-röster före godkänd berättelse, belöningar som innebär en verklig kostnad eller ett löfte (föreslå dem i kortet, använd ett julkort tills vidare) och ändringar i godkända luckor.

## Om sessionen tar slut
Statusraden och kortet uppdateras vid varje statusbyte, inte i slutet. Nästa session läser `PRODUKTION-BACKLOG.md`, öppnar kortet för den lucka som inte är `klar` och fortsätter från raden **Nästa steg**.

## Presentupplevelsen: godkända referenser (användaren 2026-12-16, permanent)
- Paketöppningar utgår från lucka 3, 5 och 6 (tematisk panel över bakgrunden, rubrik, stort klickbart paket, tydlig uppmaning).
- Vouchers utgår från lucka 5 och 15 (befintlig gemensam voucherkomponent, bilden överst, en ram, kompakt nederdel).
- Julkort utgår från Mr Bean (lucka 8) och Krampus (lucka 12).
- Tematiska speciallösningar, som Hogwartsbrevet i lucka 11, är tillåtna när berättelsen motiverar det.
- Återanvänd befintliga komponenter och anpassa temat. Uppfinn inte en ny presentation för varje lucka.
- Visual QA jämför resultatet visuellt med respektive referens.
