# Överlämning lucka 16 – Jul hos familjen Weasley (2026-12-15)

Läs den här filen först. Upprepa inte research, implementation eller tidigare QA.

## Miljö

- Worktree: `C:\Codex\Luckan\Adventskalendern-lucka16-31`, branch `feat/lucka-16-31` (utgår från b7fe94d).
- TEST: http://localhost:5275, API 4285. `FAKE_NOW` 16 december 2026, egen cookie, data i `data/lucka16`.
- `.env` finns i worktreen (skriv aldrig ut den). Inloggning: `data/lucka16/LOCAL-CREDENTIALS.txt` (visa inte innehållet).
- **Starta igen** (i worktreens rot, startar både webb och API):

```powershell
cd C:\Codex\Luckan\Adventskalendern-lucka16-31; npm run dev
```

- Rör aldrig `C:\Codex\Luckan\Adventskalendern` (TEST 5274/4274, global QA-session). Ingen merge, push eller PROD.

## Bygga om och importera luckan

```powershell
python data/lucka16-work/bygg.py
```

```powershell
npm run door:import -- --file data/lucka16-weasley.json --year 2026 --door 16 --replace
```

Säkerhetskopiera först: `VACUUM INTO 'data/lucka16/backup-fore-import/<namn>.sqlite'`.
`data/` är gitignorerad: `bygg.py`, luckans JSON, databasen, uploads och `rost-original` finns bara på disk
(kopia i `C:\Codex\Luckan\arkiv\lucka16-2026-12-15\`).

## Användarens stående instruktioner (senaste gäller)

1. Huvudagenten implementerar själv de kreativa ändringarna. Delegera bara avgränsade parallella uppgifter utan filkonflikter (bildresearch, röstgenerering). Inte allt i en subagents kö.
2. Inga sleep-kommandon eller vänteloopar.
3. **All QA är pausad** medan användaren gör sin kreativa granskning. Ingen ny omfattande QA. QA körs aldrig medan implementation pågår.
4. Implementation före rapportering och agentadministration. "Jag vill se ändringarna i TEST."
5. ElevenLabs i **hela** lucka 16 (även minispel, klickdialoger, övergångar, avslutningar). Brittiska röster för Weasleys. Spelaren har samma röst som i tidigare luckor (karaktären `spelaren`, "Kvinnlig player"), inte Alice. Spara originalfiler före omgenerering.
6. Inga egenritade illustrationer. Ingen ytterligare bildresearch om inte användaren ber om det.
7. Behåll Burrow-bilden (harrypotter.com) och översättningsinställningen (per konto, av som standard).
8. Spelaren får vara delaktig i berättelsen (undantaget för Weasley-besöket).

## Genomförda ändringar

Tidigare i sessionen (grunden): isolerad miljö, maroon/guld-tema, riktig Burrow-bild + kvällsversion, filmbilder/porträtt,
ny berättelse med Molly som röd tråd, ElevenLabs-röster för Weasleys, berättarröst (`narratorVoice`), översättningsinställning
per konto (migrering 160), HP-musik `hp-xmas`, Snow = Mirrnyx profilbild (`FOYi7oEDC6nG7oA3`), riktiga mjau-ljud,
julkortspopupens marginaler och diverse layoutfixar. En QA-runda (fyra områden) kördes **före** ändringarna nedan.

Senaste arbetsrundan (19 steg, importerad till 5275):

| Steg | Ändring |
|---|---|
| 2 Inte en duva | Användarens exakta dialog, knappen "Ge ugglan två kakor" |
| 3 Brevet | Molly läser alla stycken synkront, "My dear," i stället för `{namn}`, knappen "Lyssna på brevet igen" (`replayLabel`) |
| 4 En märklig kapsylöppnare | Berättare + Arthur läser, alternativen visas efteråt (`Choice.tsx`), bild `Wz16BgKapsyl2` |
| 5 Tre, två, ett | Portkey: nedräkning 15:00, virvel, Burrow tonas fram (`stage/PortkeyEffects.tsx`, `styles/burrow-portkey.css`), ingen talande kapsylöppnare |
| 7 Tomtarna i häcken | Dialog startar efter minispelet (`afterDialog`/`afterCast`, `Toss.tsx`), knappen "In i värmen" |
| Ny: Ingen jul utan jultröja | Exakt dialog, köket `Wz16BgKok2`, knappen "Uppför trapporna" |
| Någonstans däruppe | Alla texter läses upp (`Explore.tsx`), Spegeln har bild `Wz16PSpegel`, upprepad intro borttagen |
| Fem våningar tvätt | Figur `Wz16Huset3D` = användarens friställda bild; efter pusslet: smäll, Molly, Fred, George, berättare; knappen "Vad händer i köket?" |
| Tema | `burrow.css`: textur, guldhörn, ljussken, dialogbubblor |

## Implementerat men INTE verifierat

Inget i den senaste arbetsrundan är sett eller hört i webbläsaren. Typecheck var ren efter sista ändringen.
`testtools` gav 11/11 i agenternas körningar, men kördes inte om efter de sista ändringarna av data och tema.

- Portkey-animationen (hörn kan blottas vid rotation; mobil 390/320 otestad; ljudmix).
- Brevets, lappens, utforskarens, minispelens och våningspusslets uppläsning (ordning, timing, ducking).
- Explore: klick på ny plats tystar föregående.
- Burrow-temats nya textur/hörn/ljus (läsbarhet, inget visuellt kontrollerat).
- Spegel-, kapsylöppnar- och husbilderna i sina steg.

## Röster

Se `data/lucka16-work/ljudkontroll.md` (skrivs av röstagenten) och avsnittet "Röststatus" nedan.

## Kvarvarande fel och öppna punkter

- Autofyll/Slutför visar "Ingen lösning att fylla i" för kapsylöppnarvalet: `testSolution` i `adventure.ts` saknar fall för `choice`.
- Kapsylöppnarbilden är modern rostfri, inte "gammaldags" (alternativ: "Granny's bottle opener", Wikimedia, svartvit).
- Balkongugglans bild är en fönsterbild (`Wz16BgFonster`); trädgården och trappan saknar vinterbilder.
- Hedwig's Theme / Wondrous World saknas lokalt (användaren kör `npm run music:hp` med egna filer).
- Tomatsallad-bilden (https://tomatsallad.nu/molndal-100-stadsvandringar/, "gör vinter/kväll"): oklart vilken bild och var den ska användas. Sajten nekar kommandoradshämtning (403), kringgå inte.
- Delad `Letter.tsx` startar `hw-utveckling` två gånger (fryst delad komponent). "Tryck för ljud" saknas, några effekter klipper (`hw-sigill-bryts`, `smallkaramell`).
- ElevenLabs-åtgång är långt över riktmärket 500 credits (ca 1 416 före sista körningen).

## Senaste instruktion från användaren

Byte av konto pga tokengräns: slutför röstgenereringen, spara allt, committa lokalt, skriv denna fil. Inga fler QA-agenter
eller tester, ingen merge, push eller PROD. Därefter fortsätter användarens kreativa granskning på 5275.

## Röststatus (slutförd 2026-12-15)

- Alla 109 uppläsbara rader har exakt en mp3 i `rost/index.json`. Inget återstår att generera. **Inget är avlyssnat.**
- Senaste körningen: 58 nya filer, ca 1 878 credits. Lucka 16 totalt ca 3 620 (riktmärke 500).
- Nya röster (valda utan prov): Någon = Daniel, Dörrhandtaget = Lily, Vålnaden = Harriet, Spegeln = Lady Penelope. Original: `data/rost-original/*-20261215-2339.wav`.
- Spelaren: samma voiceId som `spelaren` (`GxhG48btAIgw0y07fBFh`). Skillnad: `weasley-gast`/`-sv` skickar `language_code`, `spelaren` skickar ingen.
- Fält som komponenterna inte kan läsa upp (ingen röstfil): kapsylen question/reply (`Choice.tsx`); tomtarna text (`Toss.tsx`); huset final.question/options (`Explore.tsx`); vaningarna text/clues/hints (`greveholm/Puzzle.tsx`); bus text/wrong/clues/reply/found (`Guess.tsx`); skjulet text/found (`Memory.tsx`); koket text/intro/hint/reply/found (`Find.tsx`); film text (`Adventure.tsx`); paketet text (`albert/Show.tsx`); kortet text/closing/gift.text/voucherText (`Adventure.tsx`).
- Detaljer: `data/lucka16-work/ljudkontroll.md`.

## Säkerhetskopia

`C:\Codex\Luckan\arkiv\lucka16-2026-12-15\`: databas (VACUUM INTO), `uploads`, `lucka16-work`, `rost-original`, `lucka16-weasley.json`, `credits.jsonl`, `protected`. Hemligheter och `.env` ingår inte (ligger kvar i worktreen).
