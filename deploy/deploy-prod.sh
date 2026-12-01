#!/bin/sh
# Uppdaterar Onsdagsluckan PROD på Contabo. Körs på servern från /home/deploy/onsdagsluckan/app.
# 1) backup  2) bygg ny image  3) starta om containern  4) vänta på healthcheck.
set -eu
cd "$(dirname "$0")/.."
COMPOSE="docker compose -f deploy/docker-compose.prod.yml --env-file deploy/prod.env"

if docker ps --format '{{.Names}}' | grep -qx onsdagsluckan-prod; then
  ./deploy/backup-prod.sh
fi
$COMPOSE build
$COMPOSE up -d
for i in $(seq 1 30); do
  status=$(docker inspect -f '{{.State.Health.Status}}' onsdagsluckan-prod 2>/dev/null || echo starting)
  [ "$status" = healthy ] && { echo "PROD är igång (healthy)"; exit 0; }
  sleep 2
done
echo "PROD blev inte healthy – kontrollera: docker logs onsdagsluckan-prod" >&2
exit 1
