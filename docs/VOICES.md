# Karaktärsröster

Alla röster spelas upp från färdiga ljudfiler. Ingen talsyntes körs i webbläsaren eller i PROD.

## Hur det fungerar
- **Filer:** `web/public/julljud/rost/<nyckel>.mp3|wav` och `index.json`. Nyckeln är en kontrollsumma (FNV-1a) av replikens exakta text, så texten i koden måste vara identisk med den inspelade. Funktionen heter `voiceKey` i `web/src/calendar/voice.ts`, och samma beräkning finns i skripten.
- **Uppspelning:** `voiceUrl(text)` i `calendar/voice.ts` ger filen för en replik. Varje luckas ljudmotor spelar upp den och följer luckans ljudinställningar (`soundLevels.effects()`). Medan någon talar sänks musiken mjukt med `sound.duck`. Exempel:
  - `hogwartsAudio.say(text, onStart)`: repliker överlappar aldrig, och texten visas när ljudet börjar;
  - `albertAudio.speak`.
- **Två sätt att skapa filerna:**
  - **Piper** (offline): Sprak och Albert. `npm run voice:lines -- --file data/luckaN.json --generate`. Karaktären byggs i `scripts/robot-voice.py`.
  - **ElevenLabs** (egen röst): t.ex. Sorteringshatten. `npm run voice:character -- --character <id>` med `ELEVENLABS_API_KEY` i `.env` (bara lokalt). Röst-id, modell, inställningar och repliker står i `server/src/voice/characters.ts`. Befintliga filer läses aldrig in igen.

## Ny karaktär (ElevenLabs)
1. Skapa och spara rösten på elevenlabs.io (Voice Design i webbgränssnittet; API:t kräver betald plan).
2. Lägg till karaktären i `characters.ts` med `voiceId` (från `GET /v2/voices`), `model`, `settings` och `lines`.
3. Gör ett prov och få det godkänt: `npm run voice:character -- --character <id> --sample "Repliken"`. Provet hamnar i `data/local/rostprov/`.
4. Läs in alla repliker: `npm run voice:character -- --character <id>`.
5. Spela upp i komponenten med luckans ljudmotor och `voiceUrl`. Använd exakt samma texter som i `lines`.
6. Dokumentera rösten i `docs/SOUND-CREDITS.md`. ElevenLabs gratisversion kräver att ElevenLabs anges som källa och tillåter inte kommersiell användning.

## Sorteringshatten (lucka 5)
- **Röst:** "Sorting hat - svenska" (`qHsZ5ZYl4gJQdCsKnJe2`), `eleven_v3`, röstens sparade inställningar.
- **Repliker:** 16 i `characters.ts`, plus 8 klippta ur användarens egen inspelning (repliken före avslöjandet och namnet för varje elevhem).
- **Slumpning:** kommentarerna slumpas per tillfälle ur pooler i `SortingHat.tsx`, utan att samma replik sägs två gånger i rad.
- **Tempo:** ceremonin följer ljudfilernas längd.

## Doktorn och spelaren (lucka 6)
- **Röster:** Doktorn "Ze Doctor" (`FvPkGum6N8LkqdsYQpKx`), spelaren "Kvinnlig player" (`GxhG48btAIgw0y07fBFh`, befintlig svensk röst i kontot). Båda `eleven_v3`.
- **Repliker:** `server/src/voice/lucka6.ts`, genererad ur `data/lucka6-doctorwho.json` (alla samtalsdialoger, även nej-grenen). Varje rad har den visade texten (ger filnamnet) och texten med känslotaggar som skickas till ElevenLabs (`say` i `characters.ts`, t.ex. `[whispers] [mysterious]`). Ändras en replik i luckan måste listan uppdateras och repliken läsas in igen.
- **Inläsning:** `npm run voice:character -- --character doktorn` respektive `spelaren`. Befintliga filer hoppas över.
- **Uppspelning (generellt för `conversation`):** `Conversation.tsx` spelar replikens inspelning om en fil finns (`voiceUrl`, `sound.voice`), samtidigt som replikens ljudeffekt. Nästa replik kommer när rösten och effekten är klara, och knapparna när sista repliken lästs upp. Repliker utan inspelning (t.ex. Cybermannen, som har sin autentiska röst som effekt) följer lästakten. Klick till nästa replik tystnar rösten, och Spela upp igen stoppar allt.

## Avslutningen i lucka 6
- Doktorns och spelarens repliker i de nya samtalen genereras med skriptet ur luckans JSON (taggar per replik); skriptet ignorerar nu även taggarna `[bild:]`, `[musik:]` och `[scen:]`.
- Tonpusslets fem repliker ligger i `LUCKA6_KONSOL_DOKTORN` (`lucka6.ts`) och läses in med Doktorns röst.
- Quizresultatets fem reaktioner (ett per antal rätt, stegets `bands`) ligger i `LUCKA6_RESULTAT_DOKTORN` (`lucka6.ts`) och läses in med Doktorns röst. Ändras en reaktion i admin behöver raden ändras här och rösten genereras på nytt.

## Ring en vän i lucka 6
- Samtalet före Ring en vän (`phoneIntro`): Doktorns två och spelarens en replik ligger i `LUCKA6_RINGVAN_DOKTORN` och `LUCKA6_RINGVAN_SPELAREN` i `server/src/voice/lucka6.ts` (samma röster som ovan).
- Sprak (Piper-robotrösten): `npm run voice:lines -- --file data/lucka6-doctorwho.json --generate`. Bokstaven i replikerna följer quizets visningsordning (`shuffle`), så replikerna läses in per lucka; de allmänna replikerna utan alternativ återanvänds.

## Cyberman och Cyberbotar (lucka 6)
- **Röst:** `ee2pDOfqzj2pBerZvUCH` (biblioteksröst, ersatte "Adam – Robotic" `MwQXU20wCONBtEfjFukj`; kräver betald plan vid generering), `eleven_v3`, `language_code: sv`. Karaktär `cyber` i `characters.ts`, återanvändbar för robotar och Cybermen.
- **Repliker:** fem i `LUCKA6_CYBER` (`lucka6.ts`): Cybermannen i nej-grenen ("Uppgradering pågår.", ersätter det engelska klippet) och Cyberbotarna, de trasiga med störningstaggar och upprepningar.
- **Filerna** ligger lokalt i `web/public/julljud/rost/` och fungerar utan abonnemang; bara nygenerering kräver betald plan.

## Dalek (lucka 6)
- **Röst:** "Ian – Strange and Distorted Alien" (`D2jw4N9m4xePLTQ3IHjU`, biblioteksröst), `eleven_v3`, `language_code: sv`. Vald av användaren bland tre röstprov. Karaktär `dalek` i `characters.ts`.
- **Repliker:** "UTROTA! UTROTA!" (sägs två gånger i "Något på kullen", samma fil), med taggarna `[shouting] [aggressive] [robotic]`. Filen är det godkända röstprovet.

## Mirrnyx (lucka 6)
- **Röst:** användarens egen röst för kattdrottningen (`XAXSpFHJiNGWDOwkfm68`), `eleven_v3`, `language_code: sv`. Karaktär `mirrnyx` i `characters.ts`.
- **Repliker:** 12 i `LUCKA6_MIRRNYX` (`lucka6.ts`), scenerna "vaknar" och "mirrnyx", med sparsamma taggar (`[purring]`, `[meows]`, `[regal]`, `[dry]` m.fl.).
- **Avslutningen:** 17 nya repliker i `LUCKA6_MIRRNYX` (återföreningen, porten, tornet, staden som vaknar och kattfolkets jul).
- **Obs:** `lucka6.ts` genereras delvis av ett skript för Doktorn och spelaren; listorna för Cyber och Mirrnyx ligger sist i filen och ska behållas vid omgenerering.

## Shrek, Åsnan och Pepparkaksgubben (lucka 11)
- **Röster (Voice Design, sparade i användarens ElevenLabs-konto 2026-12-06):** Shrek "Shrek (lucka 11) (brummig)" `DE5SA8LII7Avwl4ILqg3` (stor, djup, brummig, torr humor), Åsnan "Åsnan (lucka 11) (pratig)" `Le06c80fB0GCmrI4rhUg` (snabbpratande, överentusiastisk, fnissig), Pepparkaksgubben "Pepparkaksgubben (lucka 11) (pipig)" `dTd3X96T1WYq283Jz1ay` (liten, ljus, pipig och kaxig). Alla `eleven_v3`, `language_code: sv`. Beskrivningarna är karaktärstyper, inga imitationer av skådespelarna. Proven ligger i `data/local/rostprov/` i lucka 11-worktreen.
- **Spelaren:** karaktären `spelaren-11` med samma röst som lucka 6 (`GxhG48btAIgw0y07fBFh`).
- **Repliker:** `server/src/voice/lucka11.ts`, genererad ur `data/lucka11-shrek.json` (sedan 2026-12-08 `data/lucka9-shrek.json`, Shrek är nu lucka 9) med `data/lucka11/verifiering/repliker.mjs` (känslotaggar per replik). 68 repliker: Shrek 30, Åsnan 18, Pepparkaksgubben 9, spelaren 11. Kontroll: `node data/lucka11/verifiering/rostkontroll.mjs` (0 saknas).
- **Inläsning:** `npm run voice:character -- --character shrek|asnan|pepparkaksgubben|spelaren-11`.

## Vätten, Kleva, Dorabella och spelaren (lucka 7)
- **Repliker:** `server/src/voice/lucka7.ts`, genererad ur `data/lucka7-trolltider.json` med `node data/lucka7/verifiering/repliker.mjs`.
- **Röster:** Vätten = befintliga "Sorting hat - svenska" (`qHsZ5ZYl4gJQdCsKnJe2`, äldre, varm och sagolik mansröst; samma som Sorteringshatten i lucka 5), Kleva = biblioteksrösten "Jessica - Playful, Bright, Warm" (`cgSgspJ2msm6clMCkdW9`), Dorabella = biblioteksrösten "Lily - Velvety Actress" (`pFZP5JQG7iQjIQuC4Bku`), spelaren = "Kvinnlig player". Alla `eleven_v3` med svenska (`language: sv`). Inga nya anpassade röster (användarens beslut 2026-12-06); Voice Design-proven i `data/local/rostprov/` används inte. Alla 15 repliker, även julkortets replik från Kleva, är inlästa och kontrollerade med `npx tsx data/lucka7/verifiering/kontroll.ts`.

## Mr. Bean, Teddy och Irma (lucka 8)
- **Repliker:** `server/src/voice/lucka8.ts`, genererad ur `data/lucka8-bean.json` med `node data/lucka8/verifiering/repliker.mjs` (samtalen, Ring en vän-introt, Beans kommentarer i pusslet, resultatets fyra intervall och julkortets replik; känslotaggar per replik). Sedan 2026-12-07 är alla repliker korta och engelska med svenska undertexter (`[undertext: …]`, läses inte), och spelaren har inga repliker: Bean talar direkt till besökaren och till Teddy. 52 repliker: Bean 41 (varav 7 korta läten i julhälsningens popup, `reward.greeting.lines`), Irma 7, Teddy 4.
- **Röster (befintliga, inga nya specialröster):** `bean-en` (Callum, `language: en`), `teddy` (Bean med tillgjord, pipig nallröst: samma röst med falsettaggar) och `irma-en` (Alice, `language: en`). De tidigare svenska karaktärerna `bean`, `irma` och `spelaren-8` är borttagna; deras gamla filer ligger kvar i `rost/` men används inte.
- **Sprak:** frågornas egna Sprak-repliker (`sprak`) läses in med Piper: `npm run voice:lines -- --file data/lucka8-bean.json --generate`.
- **Inläsning:** `npm run voice:character -- --character bean-en|teddy|irma-en`. Kontroll: `node data/lucka8/verifiering/kontroll.mjs` (60 repliker inklusive Spraks 8, 0 saknas).

## Krampus och Sankt Nikolaus (lucka 12)
- **Röster:** kontot har nått gränsen på 10 egna röster (2026-12-07), så Voice Design-proven (`data/local/rostprov/krampus-lurvig.mp3`, `nikolaus-vardig.mp3` i lucka 12-worktreen) kunde inte sparas. I stället förinställda röster: Krampus = "Brian – Deep, Resonant and Comforting" (`nPczCjzI2devNBz1zQrb`), Nikolaus = "Bill – Wise, Mature, Balanced" (`pqHfZKP75CvOlQylNhV4`), båda `eleven_v3`, `language: sv`. Karaktären bärs av känslotaggarna. Vill användaren ha designade röster: frigör en plats i ElevenLabs, kör `npm run voice:design -- --character krampus --approve lurvig` (och `nikolaus --approve vardig`), sätt `voiceId`, ta bort lucka 12:s filer och läs in igen.
- **Repliker:** `server/src/voice/lucka12.ts`, genererad ur `data/lucka12-krampus.json` med `node data/lucka12/verifiering/repliker.mjs` (samtalen, klockspelet, Krampus ledtrådar i quizet, resultatets fyra reaktioner, julkortets citat och julhälsningens läten). 70 repliker: Krampus 43, Nikolaus 27. Ledtrådarna i quizet läses upp av quiztemat (`KrampusHint` i `quiz/themes.tsx`).
- **Inläsning:** `npm run voice:character -- --character krampus|nikolaus`. Kontroll: `npx tsx data/lucka12/verifiering/rostkontroll.ts` (0 saknas).
- **Berättelseregel:** spelaren har inga repliker; figurerna talar med varandra och direkt till besökaren.

## Lucia och tomtenissen Nisse (lucka 13)
- **Röster:** förinställda röster (gränsen för egna röster är nådd): Lucia = "Sarah – Mature, Reassuring, Confident" (`EXAVITQu4vr4xnSDxMaL`), Nisse = "Laura – Enthusiast, Quirky Attitude" (`FGY2WhTYpPnrIDTdsKH5`), båda `eleven_v3`, `language: sv`.
- **Repliker:** `server/src/voice/lucka13.ts`, genererad ur `data/lucka13-lucia.json` med `node data/lucka13/verifiering/repliker.mjs` (samtalen, pusslets repliker, Lucias ledtrådar i quizet, resultatets fyra reaktioner, julkortets citat och julhälsningens läten). 49 repliker: Lucia 28, Nisse 21. Julhälsningens läten är unika för Nisse ("God jul från Nisse!", "Hihihihi!"), eftersom "God jul!" och "Hihihi!" redan hade filer med andra röster.
- **Inläsning:** `npm run voice:character -- --character lucia|nisse`. Kontroll: `npx tsx data/lucka13/verifiering/rostkontroll.ts` (0 saknas).
- **Berättelseregel:** spelaren har inga repliker; Lucia och Nisse talar med varandra och direkt till besökaren. Lite dialog enligt beställningen.

## Lucka 14: Sprak (Piper, 0 credits)
- **Ring Sprak** (två gånger) har fyra kattiga samtal (`phoneStyle: katt`, `KATT_SCRIPTS` i `server/src/services/quiz.ts`) och en egen kommentar per fråga (`sprak`). Samma Piper-robotröst som i övriga luckor, 131 nya filer.
- **Inläsning:** `npm run voice:lines -- --file data/lucka14-uppsala.json --generate`. Ändras en fråga, ett alternativ eller ordningen läses bara de nya replikerna in.

## Lucka 14: berättaren (inläst 2026-12-13)
- **Röst:** "Ola Paulakoski – Deep, Soft and Engaging" (`7UMEOkIJdI4hjmR2SWNq`, biblioteksröst, svensk berättarröst för sagor; sparad i kontot som "Berättaren (lucka 14) Ola P."), `eleven_v3`, `language_code: sv`, inställningar stability 0,5, similarity 0,75, style 0, speaker boost, speed 1.
- **Repliker:** 48, 3 448 tecken, ordagrant ur `data/lucka14/berattartext.md` (filnamnen är den synliga textens kontrollsumma). Berättaren läser också figurernas repliker (Måns, Bill, Bull, Maja och Pelle citeras i berättarrösten); inga egna röster för figurerna. Kontroll: `npx tsx data/lucka14/verifiering/rostkontroll.ts` (0 saknas).
- **Kostnad:** 1 858 credits totalt för lucka 14 (354 första omgången, 1 504 för de 39 nya replikerna inklusive nio omtagningar av för långsamma eller tysta filer), bokfört i `data/credits.jsonl`. Inläst med ett engångsskript utanför projektet (samma anrop som `voice:character`).
- **Nivå (mätt):** de 39 nya filerna är justerade till ca -16 LUFS (några hamnar på -17,1 till -17,5 för att toppen hålls under -1 dB), topp högst -1 dB, justerade i efterhand (webbläsaravkodning, mjuk begränsning, VLC-kodning). De nio första filerna är orörda. Ordagrann transkribering saknas (ingen STT-behörighet): lyssna igenom.


## Lucka 18: Doctor Who (ElevenLabs, 2026-12-16)
- Doktorn (tionde): egen röstdesign "Doktorn 10 design (lucka 18)", vald av användaren (ersatte biblioteksrösten Kieran, som bröt på engelska). Omspelning: `python data/lucka18/doktorn_rost.py`. Ingen imitation av skådespelaren.
- Spelaren: "Kvinnlig player" (samma som lucka 6). Bumla: Harriet. Knyt: George. Piff: Filip (ung svensk mansröst; Jessica lät för lik spelaren). Trögl: Brian. Berättaren: Ola P. Alla eleven_v3, language_code sv.
- Inspelning: `python -I data/lucka18/eleven.py` (bara saknade filer). Piper-originalen ligger i data/rost-original/. Kostnad 3 652 credits.
