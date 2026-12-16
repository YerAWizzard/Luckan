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
| Kod | `/home/deploy/onsdagsluckan/app`: git-klon av GitHub-repot med en egen deploy key (endast läsning), utcheckad på release-commiten (avsnitt 3). Till och med 0.10.1: export med `git archive` |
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

> **Läge 2026-12-17:** engångsinstallationen är gjord. `app/` är en git-klon (alias `github-onsdagsluckan`, deploy key
> "onsdagsluckan-prod (read-only)" i GitHub), utcheckad på release-commiten. Första releasen med flödet: 0.10.2 (2026-12-17).
> 28 filer från äldre releaser ligger obspårade i `app/` (`git status`); de rörs inte av utcheckningen.

Releaser hämtas med git på servern och byggs med Docker-cachen. En vanlig release (CSS, komponenter, kod) för över
några tiotal kB och bygger om bara webb och server. Röster och ljud (`web/public/julljud`, ~520 MB) och beroendena
återanvänds från cachen tills de faktiskt ändras.

Från din dator, i projektroten, med allt committat:

```bash
# 1. Höj versionen (package.json och package-lock.json) och skriv CHANGELOG, commit, push till origin/main
npm version 0.10.2 --no-git-tag-version
git commit -am "…" && git push origin main
# 1b. Skyddat material (musik och filmens vapen, gitignorerat, finns inte i git) till PROD:s skyddade lagring, bara när det ändrats
tar -cf - -C protected --exclude=LASMIG.md . | ssh onsdagsluffen 'mkdir -p ~/onsdagsluckan/prod-data/protected && tar -xf - -C ~/onsdagsluckan/prod-data/protected'
# 2. Release: git fetch (bara nya objekt), versionskontroll, prod.env-kopia, utcheckning, backup, bygge, start, healthcheck
ssh onsdagsluffen '~/onsdagsluckan/app/deploy/release-prod.sh 0.10.2'
# 3. Luckans innehåll (data/ är gitignorerad) importeras som förut, efter releasen:
scp data/luckaNN-x.json onsdagsluffen:/tmp/luckaNN.json
ssh onsdagsluffen 'docker cp /tmp/luckaNN.json onsdagsluckan-prod:/tmp/l.json && docker exec onsdagsluckan-prod node server/dist/scripts/importDoor.js --file /tmp/l.json --year 2026 --door NN --replace; docker exec onsdagsluckan-prod rm /tmp/l.json; rm /tmp/luckaNN.json'
```

`deploy/release-prod.sh <version> [commit]` (standard: `origin/main`):

- avbryter om spårade filer i `app/` är ändrade på servern, om `package.json` på commiten har en annan version än
  den angivna eller om `APP_VERSION` redan är den versionen (föregående image ska finnas kvar);
- sparar `deploy/prod.env` som `~/onsdagsluckan/prod.env.fore-<version>` och skriver version, commit och föregående
  commit i `~/onsdagsluckan/releaser.log`;
- checkar ut commiten, sätter `APP_VERSION` och kör `deploy/deploy-prod.sh` (backup, bygge, start, healthcheck);
- behåller aktuell och föregående `onsdagsluckan`-image och tar bort äldre. Andra images och byggcachen rörs inte.

Filer som inte finns i git (`deploy/prod.env`, gitignorerat skyddat material i `protected/`) rörs inte av
utcheckningen. `.git` ingår inte i byggkontexten (`.dockerignore`). Migrationer körs automatiskt vid start och är additiva.

**Rollback:** `releaser.log` visar föregående version och commit. Kör på servern:

```bash
cd ~/onsdagsluckan/app
cp ../prod.env.fore-<version> deploy/prod.env          # APP_VERSION = föregående version
git checkout --detach <föregående commit>
docker compose -f deploy/docker-compose.prod.yml --env-file deploy/prod.env up -d   # utan --build: föregående image
```

Om en migration har ändrat databasen återställer du även den senaste backupen (avsnitt 6).

**Status och loggar:**

```bash
ssh onsdagsluffen 'docker ps --filter name=onsdagsluckan; docker logs --tail 50 onsdagsluckan-prod; tail -3 ~/onsdagsluckan/releaser.log'
```

### Docker-cache (Dockerfile)

Lagren är ordnade efter hur ofta de ändras:

1. **Beroenden:** steget `pkg` nollställer versionen i `package.json` och `package-lock.json`, så `npm ci` (bygg och
   `--omit=dev`) körs bara om när beroendena ändras, inte vid versionsbyte. npm:s nedladdningar ligger dessutom i en
   BuildKit-cache (`--mount=type=cache`).
2. **julljud:** hålls utanför webbygget (`COPY --exclude=web/public/julljud`) och kopieras i ett eget lager till
   `web/dist/julljud`. Adresserna `/julljud/...`, Content-Type och Cache-Control är oförändrade (verifierat för alla
   3 037 filer 2026-12-16). Lagret byggs om bara när ljuden ändras.
3. **Koden:** källkoden kopieras sist, och webb- och serverbygget körs. Bara de lagren (~23 MB) är nya per release.

Uppmätt lokalt (Docker Desktop) 2026-12-16, två releaser i rad där bara CSS ändrades:

| | Före (git archive, gamla Dockerfile) | Efter (git fetch, ny Dockerfile) |
|---|---|---|
| Överföring | 545 MB | 42–49 kB |
| Bygge | 37 s (`npm ci` 15 s, kopiering av ljud 8 s, webbygge 10 s) | 5–6 s (9 steg ur cachen, webbygge 2,5 s) |
| Nya imagelager per release | 541 MB | 23 MB |

Servern är långsammare än den lokala datorn (0.10.1 tog flera minuter med det gamla flödet), men det mesta av
skillnaden kommer från samma steg. Byggcachen växer med tiden. Rensa den bara efter godkännande och då riktat,
t.ex. `docker builder prune --filter until=168h`, aldrig en global `prune`.

### Engångsinstallation av git på servern

```bash
ssh onsdagsluffen 'sh -s' < deploy/setup-git-prod.sh   # skapar ~/.ssh/onsdagsluckan_deploy och aliaset github-onsdagsluckan, skriver ut den publika nyckeln
# Lägg in nyckeln i GitHub: YerAWizzard/Luckan → Settings → Deploy keys → Add deploy key, "Allow write access" AV
ssh onsdagsluffen 'sh -s' < deploy/setup-git-prod.sh   # gör app/ till en git-klon; filerna rörs inte, git status visar skillnader
```

Den befintliga nyckeln `~/.ssh/github_deploy` och värden `github.com` i `~/.ssh/config` hör till andra tjänster och
rörs inte. Första hämtningen laddar ner hela historiken en gång (~490 MB), sedan bara skillnaderna.

**Före omläggningen** (till och med 0.10.1) skickades koden med
`git -c core.autocrlf=false archive --format=tar HEAD | ssh onsdagsluffen 'tar -xf - -C ~/onsdagsluckan/app'`,
`APP_VERSION` höjdes för hand och `deploy/deploy-prod.sh` kördes direkt.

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
