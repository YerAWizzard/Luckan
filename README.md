# Adventskalendern

Version **0.1.0** · Digital, personlig adventskalender för webb och PWA – i drift på https://luckan.onsdags.se (Contabo-VM bakom Cloudflare).

Administratörer skapar kalendrar för enskilda personer och grupper. Varje kalender är ett sammanhängande
motiv med fritt placerade luckor. Bakom luckorna finns hälsningar, YouTube-klipp, rebusar, presentkort,
bildgallerier, ljud, quiz, kuponger och länkar. Luckorna öppnas per person, i valfri ordning men tidigast på
sitt datum – allt kontrolleras på servern.

## Teknik

| Del | Val |
| --- | --- |
| Frontend | React 19, TypeScript, Vite, React Router |
| Backend | Node.js 24 (TypeScript), Express 5, Zod |
| Databas | SQLite via inbyggda `node:sqlite` (inga native-beroenden), migrationer i kod |
| Filer | Lokal disk i datakatalogen (`data/<miljö>/uploads`) – serveras endast via behörighetskontroll |
| Drift | Docker Compose (separata TEST/PROD), delad Caddy + Cloudflare (Full strict) för HTTPS |
| PWA | Manifest, ikoner, service worker som aldrig cachar API/innehåll |

## Installation (Windows-PC)

Kräver Node.js 22.13 eller senare (testat med 24). Inga globala paket behövs.

```bash
npm install
```

Skapa ett administratörskonto (lösenordet genereras och sparas i `data/local/LOCAL-CREDENTIALS.txt`, som aldrig checkas in):

```bash
npm run admin:create -- --username admin --name "Ditt namn" --write-file
```

Valfritt – skapa demodata (två mottagare, en grupp och en publicerad julkalender med bonusluckor):

```bash
npm run seed:demo
```

## Lokal start

```bash
npm run dev
```

- Webb: **http://localhost:5274** (Vite, proxar `/api` vidare). Använd alltid `localhost`, inte `127.0.0.1`: YouTube vägrar vissa inbäddningar från en ren IP-adress (fel 150).
- API: http://localhost:4274 (`/api/health`)

Portarna 5274/4274 är valda för att inte krocka med andra projekt. Data hamnar i `data/local/`.

**Testa luckor före december:** sätt `FAKE_NOW` i en lokal `.env` (se `.env.example`), t.ex.
`FAKE_NOW=2026-12-05T09:00:00+01:00`. Ignoreras alltid i PROD.

**Testa på mobil i samma nätverk:** i PowerShell `$env:VITE_HOST='0.0.0.0'; npm run dev` och öppna `http://<datorns-ip>:5274`
(Windows-brandväggen kan fråga om åtkomst).
PWA-installation kräver HTTPS (eller localhost) och den byggda versionen – se `docs/DEPLOYMENT.md`.

## Inloggning

Startsidan har två inloggningssätt:

1. **Personlig kod** – för mottagare. Skapas av administratören under *Användare → Ny kod* och visas bara en gång.
   En kod ger aldrig administratörsbehörighet, inte ens om kontot är administratör.
2. **Användarnamn och lösenord** – för administratörer (och mottagare som fått lösenord).

Efter inloggning: mottagare med en kalender kommer direkt till den, annars visas en kalenderväljare.
Administratörer väljer mellan **Administration** och **Kalender**.

## Grundläggande användning

1. *Administration → Användare*: skapa mottagare, skapa personliga koder.
2. *Grupper*: skapa grupp och välj medlemmar.
3. *Kalendrar → Ny kalender*: 25 luckor 1–25 december skapas automatiskt (datum kan ändras).
4. *Inställningar & bilder*: välj huvudbild (desktop och mobil), standardframsida och standardbild bakom luckor.
5. *Placera luckor*: dra luckorna på bilden, ändra storlek i hörnet, finjustera med siffror/piltangenter.
6. *Luckor & innehåll*: ändra namn/datum/ordning, lägg till bonusluckor, framsida/bild bakom och innehållsblock.
7. *Mottagare*: tilldela användare och/eller grupper.
8. *Förhandsgranska* och sedan **Publicera**.

## Kommandon

| Kommando | Beskrivning |
| --- | --- |
| `npm run dev` | Lokal utveckling (API + webb) |
| `npm test` | Automatiska tester (API, behörigheter, datumregler) |
| `npm run typecheck` | Typkontroll av server och webb |
| `npm run build` / `npm start` | Bygg och kör produktionsversion lokalt (port 4274) |
| `npm run admin:create` | Skapa administratör |
| `npm run seed:demo` | Demodata (ej PROD) |
| `npm run library:import` | Importera licenskontrollerad bild till gemensamt bibliotek |
| `npm run backup` | Säkerhetskopiera databas, uppladdningar och inställningar |
| `npm run icons` | Generera appikoner |

## Dokumentation

- [docs/REQUIREMENTS.md](docs/REQUIREMENTS.md) – kravspecifikation och status
- [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) – arkitektur, datamodell, API, säkerhet
- [docs/BACKLOG.md](docs/BACKLOG.md) – planerade funktioner
- [docs/DEVELOPMENT-RULES.md](docs/DEVELOPMENT-RULES.md) – projektregler
- [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md) – Produktionsmiljön på Contabo, DNS, uppdateringsrutin, backup
