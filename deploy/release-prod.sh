#!/bin/sh
# Release av Onsdagsluckan PROD från git (docs/DEPLOYMENT.md, avsnitt 3). Körs på servern:
#   ssh onsdagsluffen '~/onsdagsluckan/app/deploy/release-prod.sh 0.10.2'
#   ssh onsdagsluffen '~/onsdagsluckan/app/deploy/release-prod.sh 0.10.2 <commit>'   # annan commit än origin/main
#
# 1. hämtar bara nya git-objekt från GitHub (deploy key, endast läsning) och kontrollerar att versionen i
#    package.json på commiten är den angivna; 2. sparar prod.env och föregående commit för rollback;
# 3. checkar ut commiten och sätter APP_VERSION; 4. deploy-prod.sh: backup, bygge (Docker-cache), start, healthcheck;
# 5. behåller aktuell och föregående onsdagsluckan-image och tar bort äldre (inga andra images, ingen cache-rensning).
#
# Filer som inte finns i git (deploy/prod.env, gitignorerat skyddat material i protected/) rörs inte av utcheckningen.
set -eu
VERSION="${1:?Ange version, t.ex. 0.10.2}"
APP="$(cd "$(dirname "$0")/.." && pwd)"
BASE="$(dirname "$APP")"
ENV_FILE="$APP/deploy/prod.env"
DEPLOY="${DEPLOY_SCRIPT:-$APP/deploy/deploy-prod.sh}"
cd "$APP"

[ -d .git ] || { echo "app/ är inte en git-klon: kör deploy/setup-git-prod.sh först (docs/DEPLOYMENT.md)" >&2; exit 1; }
if ! git diff --quiet HEAD --; then
  echo "Spårade filer i app/ är ändrade på servern; releasen avbryts:" >&2
  git status --short --untracked-files=no >&2
  exit 1
fi

git fetch --quiet --tags origin main
REF="${2:-origin/main}"
SHA="$(git rev-parse --verify "$REF^{commit}")"
PKG_VERSION="$(git show "$SHA:package.json" | sed -n 's/^  "version": "\(.*\)",$/\1/p' | head -1)"
[ "$PKG_VERSION" = "$VERSION" ] || { echo "package.json på $SHA har version $PKG_VERSION, inte $VERSION" >&2; exit 1; }

OLD_SHA="$(git rev-parse HEAD)"
OLD_VERSION="$(sed -n 's/^APP_VERSION=//p' "$ENV_FILE")"
[ "$OLD_VERSION" != "$VERSION" ] || { echo "APP_VERSION är redan $VERSION; höj versionen så att föregående image finns kvar för rollback" >&2; exit 1; }

cp -p "$ENV_FILE" "$BASE/prod.env.fore-$VERSION"
echo "$(date -Is) $VERSION $SHA (föregående $OLD_VERSION $OLD_SHA)" >> "$BASE/releaser.log"

git checkout --quiet --detach "$SHA"
sed -i "s/^APP_VERSION=.*/APP_VERSION=$VERSION/" "$ENV_FILE"
echo "Release $VERSION ($SHA), föregående $OLD_VERSION ($OLD_SHA)"

start=$(date +%s)
if ! "$DEPLOY"; then
  echo "Deploy misslyckades. Rollback: cp $BASE/prod.env.fore-$VERSION $ENV_FILE && git -C $APP checkout --detach $OLD_SHA &&" >&2
  echo "  docker compose -f deploy/docker-compose.prod.yml --env-file deploy/prod.env up -d   (utan --build)" >&2
  exit 1
fi
echo "Klart på $(( $(date +%s) - start )) s."

# Efterstädning: behåll aktuell och föregående version, bara repot onsdagsluckan.
docker images onsdagsluckan --format '{{.Tag}}' | grep -vx -e "$VERSION" -e "$OLD_VERSION" | while read -r tag; do
  docker rmi "onsdagsluckan:$tag" >/dev/null && echo "Borttagen: onsdagsluckan:$tag"
done
