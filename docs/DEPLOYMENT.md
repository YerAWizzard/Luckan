# Driftsättning – Adventskalendern

> Ingenting i detta dokument har körts på NAS:en. Driftsättning, Caddy-ändringar och DNS kräver godkännande.

## 1. Lokal utveckling (Windows)

```bash
npm install
npm run admin:create -- --username admin --name "Admin" --write-file
npm run dev
```

Webb: http://127.0.0.1:5274 · API: http://127.0.0.1:4274 · data: `data/local/`.

Produktionslikt lokalt (byggd frontend serveras av API:t, service worker aktiv):

```bash
npm run build
npm start
```

Öppna http://127.0.0.1:4274 – här kan PWA:n installeras i Chrome/Edge (localhost räknas som säker origin).

## 2. Docker

`Dockerfile` bygger en image (Node 24 Alpine) som innehåller server + byggd frontend. All data ligger i volymen `/data`.
Containern kör som användaren `node` och har en healthcheck mot `/api/health`.

## 3. TEST och PROD på NAS

Föreslagen katalogstruktur på NAS:en (anpassa till din volym):

```
/volume1/docker/adventskalendern/
  app/          ← projektets kod (git clone/kopia)
  test-data/    ← TEST: databas, uppladdningar, backups
  prod-data/    ← PROD: databas, uppladdningar, backups
```

1. Kopiera `deploy/test.env.example` → `deploy/test.env` och `deploy/prod.env.example` → `deploy/prod.env`.
   Sätt **olika** `CODE_PEPPER` och **olika** datasökvägar. Generera hemlighet:
   `node -e "console.log(require('crypto').randomBytes(32).toString('base64url'))"`
2. Skapa datakatalogerna och ge containeranvändaren (uid 1000) skrivrätt.
3. Starta TEST:
   ```bash
   docker compose -f deploy/docker-compose.test.yml --env-file deploy/test.env up -d --build
   docker exec -it adventskalendern-test node server/dist/scripts/createAdmin.js --username admin --name "Admin"
   ```
4. Verifiera TEST (`https://advent-test.<domän>` eller `http://<nas>:4275` med `COOKIE_SECURE=false`).
5. Starta PROD på samma sätt med `docker-compose.prod.yml` och `prod.env`. PROD lyssnar endast på `127.0.0.1:4276` (bakom Caddy).

**Uppdatering:** `git pull` → ta backup → `docker compose ... up -d --build`. Data i bind-mounten påverkas inte;
nya migrationer körs automatiskt vid start och är additiva.

## 4. HTTPS med Caddy

Se `deploy/Caddyfile.example`. Lägg till ett block per miljö i NAS:ens befintliga Caddyfile (efter godkännande):
`reverse_proxy 127.0.0.1:4276` för PROD och `127.0.0.1:4275` för TEST. Caddy hämtar certifikat automatiskt.
Appen litar på `X-Forwarded-*` från en proxy (`TRUST_PROXY=true`) och sätter `Secure`-cookies och HSTS.

## 5. Backup

Backupen innehåller databasen (konsekvent kopia via `VACUUM INTO`), alla uppladdade filer och `secrets.json`
(behövs för att personliga koder ska fungera efter återställning om `CODE_PEPPER` inte sätts via miljön).

```bash
# Lokalt
npm run backup
# PROD-container
docker exec adventskalendern-prod node scripts/backup.mjs
```

Resultat: `<DATA_DIR>/backups/backup-<tidsstämpel>/`. Kopiera backupen till en annan disk/plats (t.ex. Ugreen-backupfunktionen
eller extern disk) – en backup på samma volym skyddar inte mot diskfel. Spara även `deploy/prod.env` på ett säkert ställe.

## 6. Återställning

1. Stoppa containern: `docker compose -f deploy/docker-compose.prod.yml --env-file deploy/prod.env stop`
2. Flytta undan nuvarande `adventskalendern.sqlite`, `adventskalendern.sqlite-wal`, `adventskalendern.sqlite-shm` och `uploads/`
   (radera inget förrän återställningen är verifierad).
3. Kopiera `adventskalendern.sqlite`, `uploads/` och vid behov `secrets.json` från backupkatalogen till datakatalogen.
4. Starta containern och kontrollera `/api/health`, inloggning och en kalender.

Lokalt gäller samma steg med `data/local/` och `npm run dev` stoppat.
