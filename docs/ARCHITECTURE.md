# Arkitektur – Adventskalendern

## Översikt

```
Webbläsare / PWA ──HTTPS──> Cloudflare ──> Caddy (Contabo) ──> Node/Express (container) ──> SQLite + filer i /data
        │                                         │
        └── React SPA (Vite-byggd, serveras av Express i TEST/PROD; av Vite i LOCAL)
```

- **En process** serverar både API (`/api/*`) och den byggda frontenden. I LOCAL kör Vite (5274) och proxar `/api` till API:t (4274).
- **All affärslogik och alla behörighetskontroller ligger på servern.** Klienten får bara det användaren redan har rätt att se.

## Katalogstruktur

```
server/src/
  index.ts            Start, sessionsrensning
  app.ts              Express-app: säkerhetsheaders, CSRF, rutter, statiska filer
  config.ts           Miljö (LOCAL/TEST/PROD), sökvägar, hemligheter
  context.ts          Ctx (db, config, klocka) och AuthContext
  db/                 Öppning, transaktioner, migrationer
  auth/               Sessioner, inloggning (lösenord/kod), utloggning
  routes/             calendars (mottagare), admin*, media
  services/           access (behörigheter + öppningsregler), adventure (flerstegsluckor), calendars, blocks, media, layout, view
  lib/                crypto, datum, filtypskontroll, rate limit, HTTP-fel, säkerhetslogg
  scripts/            createAdmin, seedDemo, importLibraryImage
server/test/          API-tester (Vitest + Supertest, in-memory SQLite)
web/src/
  pages/              Inloggning, väljare, kalenderväljare, kalender
  calendar/           Kalendervy: scen, lucka, innehållsark, blockvisning
  admin/              Administration (kalendrar, editor-flikar, användare, grupper, bilder)
  styles/             base, calendar, admin
web/public/           manifest, service worker, ikoner
deploy/               Docker Compose TEST/PROD, Caddy-site för delad Caddy, drift- och backupskript, miljöexempel
scripts/              backup, ikongenerering
```

## Datamodell

| Tabell | Innehåll |
| --- | --- |
| `owners` | Kalenderägare (tenant). All data hänger på en ägare. |
| `users` | Användare per ägare: `role` admin/member, valfritt `username` (globalt unikt) + `password_hash`, `active`. |
| `personal_codes` | Personliga koder: `code_hash` (HMAC), `hint` (2 sista tecken), `revoked_at`, `last_used_at`. |
| `user_groups`, `group_members` | Grupper och medlemskap. |
| `media` | Bilder/ljud. `owner_id` NULL = installationens gemensamma bibliotek. Källa, upphov, licens, länk, attribuering, mått. |
| `calendars` | Namn, beskrivning, år, period, tidszon, status, huvudbild desktop/mobil, standardframsida, standardbild bakom, tema (JSON). |
| `calendar_assignments` | Tilldelning till användare **eller** grupp. |
| `doors` | Lucka: `seq` (visningsordning), `label`, `open_date`, `is_bonus`, framsida, bild bakom, stil (JSON). |
| `door_positions` | Relativa koordinater `x,y,w,h` (0–1) per lucka och layout (`desktop`/`mobile`). |
| `content_blocks` | Innehållsblock: `door_id`, `position`, `type`, `data` (JSON, validerad per typ). |
| `block_media` | Vilka media ett block refererar till (behörighet + "används av"). |
| `door_openings` | Öppningshistorik per användare och lucka (första/senaste tid, antal). |
| `redemptions` | Användningsstatus för presentkort/kuponger per användare (separat från öppning). |
| `adventure_progress` | Hur långt varje användare kommit i en flerstegslucka (JSON: klara steg, delrebusar, ledtrådar). |
| `sessions` | Sessioner: `token_hash` (SHA-256), metod (`password`/`code`), utgång. |
| `security_events` | Säkerhetslogg (inloggningar, misslyckanden, kod-/användarändringar) – aldrig hemligheter. |
| `schema_migrations` | Körda migrationer. |

Bildlagren hålls isär: **A** `calendars.bg_*_media_id`, **B** `doors.front_media_id` / `calendars.default_front_media_id`,
**C** `doors.back_media_id` / `calendars.default_back_media_id`. Innehållsbilder ligger i blockdata och `block_media`.

## API

Alla ändrande anrop kräver headern `X-Requested-With: adventskalendern` (CSRF-skydd).

**Autentisering** – `/api/auth`
`POST /login` · `POST /code` · `POST /logout` · `GET /me`

**Mottagare** – `/api/calendars` (inloggad; endast publicerade och tilldelade kalendrar hos egen ägare)
| Metod | Sökväg | Beskrivning |
| --- | --- | --- |
| GET | `/` | Mina kalendrar med antal öppnade luckor |
| GET | `/:id` | Kalendervy: bakgrunder, luckor (position, framsida, status, låsorsak). **Inget innehåll.** |
| POST | `/:id/doors/:doorId/open` | Kontrollerar datum, registrerar öppning, returnerar innehåll |
| GET | `/:id/doors/:doorId` | Innehåll för redan öppnad lucka |
| POST | `/:id/blocks/:blockId/rebus/check`, `/rebus/reveal` | Rebus (facit lämnar aldrig servern i förväg) |
| POST | `/:id/blocks/:blockId/quiz/check` | Rättar quiz |
| POST | `/api/admin/calendars/:id/progress` | Ändra flera rutor samtidigt (admin): `unlock`, `lock`, `open`, `unopen` för `userIds` × `doorIds`. Framtida luckor låses upp vid `open` och markeras ej öppnade vid `lock` |
| POST | `/:id/blocks/:blockId/adventure` | Nästa steg, svar eller ledtråd i en flerstegslucka. Bara upplåsta steg returneras |
| PUT | `/:id/blocks/:blockId/redeemed` | Markera presentkort/kupong som använd |
| GET | `/:id/history` | Egen öppningshistorik |

**Media** – `GET /api/media/:id/file` (behörighetskontrollerad leverans, `Cache-Control: private, no-cache`)

**Administration** – `/api/admin/*` (kräver adminroll **och** lösenordsinloggning)
- `calendars`: lista, skapa, hämta, uppdatera, status, duplicera, radera (utkast/arkiverad + bekräftelse),
  luckor (skapa/uppdatera/ta bort/ordning/sortera efter datum), positioner, block, tilldelningar,
  förhandsgranskning (`/preview`, `/preview/doors/:doorId`, `?asUser=`), öppningsstatus (`/progress`)
- `users`: lista, skapa, uppdatera, sätt lösenord, koder (lista/skapa/återkalla)
- `groups`: lista, skapa, byt namn, ta bort, medlemmar
- `media`: lista, ladda upp, uppdatera metadata, användning, radera (409 om den används)

## Öppningsregler (`services/access.ts → computeDoorStates`)

Luckor sorteras på `seq`. För varje lucka och användare:
1. Öppnad tidigare → `opened` (kan alltid öppnas igen).
2. `open_date` > dagens datum i kalenderns tidszon → `locked` (orsak `date`).
3. Annars `openable`.

Samma funktion används vid visning och vid öppning, så klienten kan aldrig kringgå reglerna.

## Frågesport i flerstegsluckor (återanvändbar)

Quizet byggs en gång och används av alla luckor; ett tema byter bara utseende och röster.

- **Server** (`server/src/services/quiz.ts`, `adventure.ts`): stegen `quiz`, `score` och `gift`, facit, poäng, livlinor (50/50, Ring en vän, Fråga programledaren), nytt försök och luckans egna kommentarer (`comments`). Facit och livlinor lämnar aldrig servern i förväg.
- **Komponent** (`web/src/calendar/adventure/quiz/Quiz.tsx`): frågestege, livlinor, låst svar med spänning, facit, julpynt (`ChristmasDecor`) och dansande granar (`DancingFirs`).
- **Kommentarer** (`quiz/comments.ts`): globala standardkommentarer för spänning, rätt och fel. `pickComment` blandar luckans, temats och de globala och visar aldrig samma två gånger i rad. En kommentar på själva frågan går före.
- **Teman** (`quiz/theme.ts`, `quiz/themes.tsx`): namn och ikoner på livlinor, ledtrådens figur, telefonvännen, ljud, pynt och temats kommentarer. Ett nytt tema läggs i `QUIZ_THEMES`; teman utan eget quiz får standardtemat.
- **Ljud och röster** (`albert/albertAudio.ts`): inspelade effekter (telefon, trumvirvel, cymbal) och inspelade repliker ur `/julljud/rost` (`npm run voice:lines`), med talsyntes som reserv.
- **Resultat, julklapp och voucher** (`albert/Show.tsx`, `Reward` i `Adventure.tsx`) visas för alla teman.
- **Stil**: `web/src/styles/quiz.css` (gemensam), temats egen fil för scen och figurer.

## Pusseldelar i flerstegsluckor (återanvändbara)

- **Symboler** (`symbol: { icon, name }` på rebus, puzzle och logic): ger en symbol till kistans symbollås i stället för, eller utöver, en siffra. Skickas först när utmaningen är löst och visas i `SymbolBar`. Ikoner ritas i `web/src/calendar/adventure/symbols/Symbols.tsx` (angel, crown, tiara, star, bell, snowflake, tree, key, candle, heart); annan text, t.ex. en emoji, visas som den är.
- **Bildrebus** (`glyphs` på rebus): rad med bilder och anvisningar ("−S", "+"), `RebusGlyphs.tsx`. Bara utseende; facit i `answers`.
- **Logikrutnät** (`kind: 'logic'`): 2–4 kategorier med lika många saker, `solution` med en rad per sak i första kategorin. Klienten (`logic/LogicGrid.tsx`) visar ett rutnät per kategoripar med ✓/✗ och automatisk uteslutning, sparar markeringarna i `localStorage` och skickar `{ type: 'logic', rows }`. Facit lämnar servern först när pusslet är löst.
- **Symbollås** (`lock: { labels, options, answer }` på chest): ett hjul per etikett, samma symboler på varje. `answer` stannar på servern; svaret skickas som symbolerna i ordning, åtskilda med `|`. Utan `lock` gäller sifferlåset (tre siffror). `Chest` har utseendena `wood` och `royal`.
- **Temat royal** (`royal/RoyalScene.tsx`, `styles/royal.css`): scener med riktiga bilder i `web/public/kunglig`. Gemensam stil för pusseldelarna i `styles/puzzles.css`.
- **Bildrebus med egna bilder**: `pic` som börjar med `/` visas som bild ur `web/public` (t.ex. `/kunglig/rebus-ara.svg`), `alt` beskriver den för skärmläsare.
- **Bildram** (`banner` på alla steg, namn på en animation i `/julmotiv`): `Banner` i `Scene.tsx` visar scenens bild med animationen över, i bestämd höjd överst i steget. Ersätter figuren ovanför rutan.
- **Observationsfråga på film** (`question`, `options`, `correct` på video): måste besvaras rätt för att gå vidare; `correct` skickas först när frågan är besvarad.
- **Sorteringshatt** (`kind: 'sorting'`, `prompts`, `results`): frågor utan rätt svar, en i taget; resultatet med flest svar vinner (vid lika det senast valda). Svaren sparas i webbläsaren, `next` klarar steget. `hogwarts/SortingHat.tsx`.
- **Trolldryck** (`kind: 'potion'`, `recipe`, `ingredients`, `answer`): ingredienser i rätt ordning. Klienten får bara antalet (`size`) och skickar `{ type: 'arrange', order }`; varje försök sparas på servern i `progress.tries` med antal rätt placerade. Kittelns innehåll sparas i webbläsaren. `hogwarts/Potion.tsx`.
- **Trollformler** (`kind: 'spells'`, `rounds` med `situation`, `options`, `correct`, `effect`): en situation i taget, `{ type: 'part', index, answer }`. `correct` skickas bara för lösta situationer; steget är klart när alla är lösta. Effekterna `light`, `levitate`, `unlock`, `summon`, `disarm` och `sparkle` ritas i CSS. `hogwarts/Spells.tsx`.
- **Magisk karta** (`kind: 'map'`, `unlock`, `places`, `trails`, `clues`, `answer`, `found`): valfritt lösenord (`part` med index −1) väcker kartan; platser, fotspår och ledtrådar skickas först då. Gömstället väljs med `{ type: 'choose', place }`; `found` och facit skickas först när det är hittat. Koordinater x 0–100, y 0–140. `hogwarts/MagicMap.tsx`.
- **Rutans utseende** (`look` på alla steg: `box`, `letter`, `parchment`): pergament. I temat hogwarts föregås `letter` av **Uggleposten** (`OwlPostGate`/`OwlPost` i `hogwarts/Letter.tsx`), en fristående introduktion som visas en gång (sparas i webbläsaren) och tar mottagarens namn från inloggningen, och brevet får brevhuvud (`LetterHead`).
- **Hogwarts ljud** (`hogwarts/hogwartsAudio.ts`): effekter som följer ljudknappen och filmerna, högst två samtidigt. Musik per steg via `music` (`wizard`, `bells`, `valley`, `weasel` m.fl.), som tonas in.
- **Temat hogwarts** (`hogwarts/HogwartsScene.tsx`, `styles/hogwarts.css`): scener med riktiga bilder i `web/public/hogwarts`, flytande ljus, ånga och gnistor. Trolldryck, trollformler och karta kan spelas igen när de är klarade.
- **Upphov** (`credits/Credits.tsx`): i-knapp i popupens hörn med bild, musik, animation och film för steget. Nya scener och musik får sina uppgifter där.
- **Sparade framsteg och återbesök** (`progress/Saved.tsx`): `useSaved` sparar klientläget (rebussvar, rutnät, låsets hjul) i `localStorage` per kalender, block och steg. En klarad utmaning (rebus, puzzle, logic, chest, film med fråga) visar Fortsätt, Visa lösningen och Spela igen. Spela igen visar steget olöst (`asUnsolved`); servern prövar svar på klarade steg utan att ändra framstegen (`judge` i `services/adventure.ts`).
- **Layout**: flerstegsluckor anpassas efter bredd och höjd (`dvh`) i `styles/adventure.css` (avsnittet Kompakt layout). Popupens ytterdimensioner styrs fortfarande av `door-opening.css`.

## Lagring

- `DATA_DIR` (LOCAL: `data/local`, container: `/data`) innehåller `adventskalendern.sqlite` (+ WAL), `uploads/<ägare|library>/<slumpat-id>.<ext>`
  och `secrets.json` (pepper för personliga koder om `CODE_PEPPER` inte sätts).
- Filnamn är slumpade och filer levereras bara via `/api/media/:id/file` efter behörighetskontroll – det finns inga publika filadresser.

## Säkerhet

- **Lösenord**: scrypt (N=16384, r=8, p=1, 16 byte salt). Svarstid jämnas ut för okända användare.
- **Personliga koder**: 10 tecken (~50 bitar), lagras som HMAC-SHA256 med serverhemlighet; visas i klartext endast när de skapas.
- **Sessioner**: 256-bitars slumptoken i httpOnly-cookie (`SameSite=Lax`, `Secure` i TEST/PROD), lagras hashad. Kodsessioner kan aldrig ge admin.
  Sessioner avslutas när användaren inaktiveras, lösenord byts eller kod återkallas.
- **Rate limiting**: 5 misslyckade lösenordsförsök per användarnamn / 20 per IP / 10 kodförsök per IP inom 15 min.
- **Ägarseparering**: varje admin-fråga filtrerar på `owner_id` från sessionen; främmande ID ger 404.
- **Uppladdning**: filtyp avgörs av innehållet (magiska bytes); SVG/HTML nekas; 15 MB bild / 25 MB ljud.
- **Headers**: Helmet med strikt CSP (endast egna skript, YouTube-nocookie som frame), `nosniff`, HSTS i TEST/PROD.
- **Cache**: API svarar `no-store`; service workern rör aldrig `/api/*`.
- **Logg**: `security_events` lagrar händelse, användare, IP – aldrig lösenord eller koder.
