# Driftsättning – Onsdagsluckan (Adventskalendern)

> Ändringar i befintliga tjänster på Contabo (Onsdagsluffen, Onsdagsquizzen, den delade Caddy), DNS och
> destruktiva databasåtgärder kräver alltid godkännande.

## 1. Översikt – PROD

| | |
|---|---|
| Adress | https://luckan.onsdags.se |
| Server | Contabo-VM `161.97.89.87` (Ubuntu 24.04), SSH-alias `onsdagsluffen`, användare `deploy` |
| DNS/proxy | Cloudflare Free – A-post `luckan` proxad, SSL-läge **Full (strict)** |
| Reverse proxy | Delad Caddy i Onsdagsluffens compose (`onsdagsluffen-caddy-1`, port 80/443). Importerar `/opt/caddy-sites/*.caddy` |
| Certifikat | Let's Encrypt, hämtas och förnyas automatiskt av Caddy (HTTP-01 via Cloudflare) |
| Container | `onsdagsluckan-prod`, image `onsdagsluckan:<version>`, `restart: unless-stopped`, kör som uid/gid 1001 |
| Nätverk | `onsdagsluckan_edge` (externt, delas bara av appen och Caddy). **Inga portar publiceras på värden** |
| Kod | `/home/deploy/onsdagsluckan/app` (export av git-commit, inte en git-klon) |
| Data | `/home/deploy/onsdagsluckan/prod-data` (SQLite, `uploads/`, `secrets.json`) – chmod 700 |
| Backup | `/home/deploy/onsdagsluckan/backups` – varje natt 03:30 via `deploy`-användarens crontab, 14 behålls |
| Hemligheter | `deploy/prod.env` (chmod 600) och `prod-data/secrets.json` (chmod 600). Checkas aldrig in |

```
Webbläsare ──HTTPS──> Cloudflare ──HTTPS (Full strict)──> Caddy :443 ──onsdagsluckan_edge──> onsdagsluckan-prod:4274
```

Utifrån är bara 22, 80 och 443 öppna (verifierat 2026-12-01). Appens port 4274 nås bara inifrån Docker-nätverket.
Caddy skickar `CF-Connecting-IP` vidare som `X-Forwarded-For`, men bara för anrop från Cloudflares IP-intervall.
Andra anrop får anslutningens IP. Inloggningsspärren ser därför besökarens riktiga IP utan att rubriken kan förfalskas.
Uppdatera intervallen i `deploy/caddy/onsdagsluckan.caddy` om Cloudflare ändrar dem (https://www.cloudflare.com/ips/).

**Viktigt – delat nätverk:** Compose-tjänsten heter `onsdagsluckan` och får aldrig heta `app`. Tjänstnamnet blir ett
DNS-alias på `onsdagsluckan_edge`, och Caddy når Onsdagsluffen via namnet `app`. 2026-12-01 skickades Luffens trafik
till Luckan i ungefär en minut av just den anledningen (502), tills Caddy kopplades bort och tjänsten döptes om.
Nya alias på det delade nätverket får inte krocka med `app`, `caddy` eller Quizzens tjänstnamn.

PROD startades 2026-12-01 med innehållet från den lokala miljön (kalender, luckor, block, bilder, användare,
personliga koder och `secrets.json`). Testöppningar, äventyrsframsteg och sessioner från lokala tester rensades bort.

## 2. Cloudflare

DNS-post (skapas manuellt i Cloudflare):

| Type | Name | Content | Proxy status | TTL |
|---|---|---|---|---|
| A | `luckan` | `161.97.89.87` | Proxied (orange moln) | Auto |

Inställningar för zonen `onsdags.se`:

- **SSL/TLS → Overview:** Full (strict).
- **SSL/TLS → Edge Certificates:** Always Use HTTPS = On, Minimum TLS = 1.2, Automatic HTTPS Rewrites = On.
  Aktivera **inte** HSTS i Cloudflare innan allt är verifierat (Caddy skickar redan HSTS för `luckan`).
- **Caching:** standard. Cacha inte HTML/API med Page/Cache Rules – appen hanterar egen cache och service worker.
- Uppladdningsgränsen i Cloudflare Free (100 MB) räcker för appens 25 MB.

## 3. Uppdatera PROD (rutin)

Från din dator, i projektroten, med allt committat:

```bash
# 1. Skicka exakt den committade versionen till servern (deploy/prod.env och data rörs inte)
git -c core.autocrlf=false archive --format=tar HEAD | ssh onsdagsluffen 'tar -xf - -C ~/onsdagsluckan/app'
# 1b. Skyddat material (musik och filmens vapen, gitignorerat, följer inte med git archive) till PROD:s skyddade lagring, bara när den ändrats
tar -cf - -C protected --exclude=LASMIG.md . | ssh onsdagsluffen 'mkdir -p ~/onsdagsluckan/prod-data/protected && tar -xf - -C ~/onsdagsluckan/prod-data/protected'
# 2. Backup + bygg + starta om + vänta på healthcheck
ssh onsdagsluffen '~/onsdagsluckan/app/deploy/deploy-prod.sh'
```

Höj `APP_VERSION` i `deploy/prod.env` vid ny version om den gamla imagen ska finnas kvar för rollback, och samma version i `package.json` och `package-lock.json` (visas i `/api/health`). Behåll aktuell och föregående image och ta bort äldre `onsdagsluckan`-images efter en lyckad release (efterstädningsregeln i `CLAUDE.md`). Aktuell: 0.3.0, föregående: 0.2.0.
Migrationer körs automatiskt vid start och är additiva. Filer som tagits bort i git ligger kvar i `app/` men påverkar
inte bygget, eftersom bygget bara använder det som Dockerfile kopierar.

**Rollback:** sätt tillbaka föregående `APP_VERSION` i `prod.env` och kör
`docker compose -f deploy/docker-compose.prod.yml --env-file deploy/prod.env up -d` (utan `--build`).
Om en migration har ändrat databasen återställer du även den senaste backupen (avsnitt 6).

**Status och loggar:**

```bash
ssh onsdagsluffen 'docker ps --filter name=onsdagsluckan; docker logs --tail 50 onsdagsluckan-prod'
```

## 4. Första installationen (genomförd 2026-12-01)

1. `mkdir -p ~/onsdagsluckan/{app,prod-data,backups}` och `chmod 700` på datakatalogerna.
2. Exportera koden till `app/` (se avsnitt 3), kopiera `deploy/prod.env.example` → `deploy/prod.env`, `chmod 600`.
3. Lägg in data i `prod-data/`: konsekvent kopia via `npm run backup` lokalt (databas, `uploads/`, `secrets.json`).
   Saknas data skapar appen en tom databas och en ny `secrets.json`. Skapa då admin med
   `docker exec -it onsdagsluckan-prod node server/dist/scripts/createAdmin.js --username admin --name "Admin"`.
4. `docker network create onsdagsluckan_edge` och `./deploy/deploy-prod.sh`.
5. Caddy (kräver godkännande, påverkar den delade proxyn). `/opt/caddy-sites` ägs av root och `deploy` saknar sudo, så
   filen installeras via en kortlivad container. Säkerhetskopia av tidigare konfiguration finns i
   `~/onsdagsluckan/config-backup-20261201-182812/`.
   ```bash
   F=/home/deploy/onsdagsluckan/app/deploy/caddy/onsdagsluckan.caddy
   docker run --rm --network none -v $F:/etc/caddy/Caddyfile:ro caddy:2 caddy validate --config /etc/caddy/Caddyfile
   docker run --rm --network none -v /opt/caddy-sites:/sites -v $F:/src.caddy:ro --entrypoint sh caddy:2 \n     -c 'cp /src.caddy /sites/onsdagsluckan.caddy && chown root:root /sites/onsdagsluckan.caddy && chmod 644 /sites/onsdagsluckan.caddy'
   docker network connect onsdagsluckan_edge onsdagsluffen-caddy-1   # bara första gången
   docker exec onsdagsluffen-caddy-1 caddy validate --config /etc/caddy/Caddyfile
   docker exec -w /etc/caddy onsdagsluffen-caddy-1 caddy reload --config /etc/caddy/Caddyfile --address 127.0.0.1:2019
   ```
   Samma kommandon (utom `network connect`) används när Caddy-filen ändras. `--address` behövs eftersom `localhost`
   i containern pekar på `::1`, medan admin-API:t lyssnar på `127.0.0.1`. Kontrollera efteråt att
   https://onsdagsluffen.se, https://api.onsdagsquizzen.se/health och https://luckan.onsdags.se/api/health svarar 200.
   Nätverket finns permanent i Onsdagsluffens `docker-compose.prod.yml` (commit `0f28f9c`), så det följer med när
   Caddy-containern återskapas. Nätverket måste därför finnas innan Luffens stack startas.
6. Skapa DNS-posten i Cloudflare (avsnitt 2) och verifiera https://luckan.onsdags.se.
7. Crontab för `deploy`: `30 3 * * * /home/deploy/onsdagsluckan/app/deploy/backup-prod.sh`.

### Låsa upp luckor i förväg

Görs i admin under kalenderns flik **Öppningsstatus**: markera rutor, rader (mottagare) eller kolumner (luckor) och
välj 🔓 Lås upp, 🔒 Lås, Markera som öppnad eller Markera som ej öppnad. Upplåsningar lagras i tabellen `door_unlocks`.
Robins tidigare flagga `early_access` blev 2026-12-01 upplåsning av alla hens luckor (migration 4).

## 5. TEST

TEST är användarens lokala dator (`npm run dev`, http://localhost:5274, se avsnitt 7). Servermiljön TEST
(`onsdagsluckan-test`, `test-data/`, `docker-compose.test.yml`) användes aldrig och togs bort 2026-12-07; datakatalogen är
arkiverad lokalt. Bygg eller starta ingen TEST-miljö på servern.

## 6. Backup och återställning

`deploy/backup-prod.sh` kör `scripts/backup.mjs` i containern: databasen kopieras konsekvent med `VACUUM INTO`, och
`uploads/` och `secrets.json` följer med. Resultat: `~/onsdagsluckan/backups/backup-<tidsstämpel>/`, logg i
`backups/backup.log`. Manuell backup: `ssh onsdagsluffen '~/onsdagsluckan/app/deploy/backup-prod.sh'`.

Backuperna ligger på samma server och skyddar därför inte mot att VM:en går förlorad. Hämta dem regelbundet till en
annan plats, t.ex.:

```bash
scp -r onsdagsluffen:onsdagsluckan/backups/ ./onsdagsluckan-backups/
```

Spara även `deploy/prod.env` och `secrets.json` på ett säkert ställe. Utan `secrets.json` slutar de personliga koderna att fungera.

**Återställning:**

1. `docker compose -f deploy/docker-compose.prod.yml --env-file deploy/prod.env stop`
2. Flytta undan `adventskalendern.sqlite*` och `uploads/` i `prod-data/` (radera inget förrän återställningen är verifierad).
3. Kopiera `adventskalendern.sqlite`, `uploads/` och vid behov `secrets.json` från backupkatalogen till `prod-data/`.
4. `docker compose ... start` och kontrollera `/api/health`, inloggning och en kalender.

## 7. Lokal utveckling (Windows)

```bash
npm install
npm run admin:create -- --username admin --name "Admin" --write-file
npm run dev
```

Webb: http://localhost:5274 · API: http://localhost:4274 · data: `data/local/`.
Produktionslikt lokalt: `npm run build && npm start` och öppna http://localhost:4274 (PWA kan installeras på localhost).
