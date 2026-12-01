#!/bin/sh
# Daglig backup av Onsdagsluckan PROD (databas via VACUUM INTO, uppladdningar, secrets.json).
# Körs av deploy-användarens crontab:  30 3 * * * /home/deploy/onsdagsluckan/app/deploy/backup-prod.sh
# Backuperna hamnar i PROD_BACKUP_PATH (/home/deploy/onsdagsluckan/backups) och de senaste KEEP behålls.
set -eu
BACKUP_PATH="${BACKUP_PATH:-/home/deploy/onsdagsluckan/backups}"
KEEP="${KEEP:-14}"
LOG="$BACKUP_PATH/backup.log"

umask 077
echo "$(date -Is) start" >> "$LOG"
docker exec onsdagsluckan-prod node scripts/backup.mjs >> "$LOG" 2>&1
# Behåll de KEEP senaste backup-katalogerna.
ls -1d "$BACKUP_PATH"/backup-* 2>/dev/null | sort | head -n -"$KEEP" | while read -r old; do rm -rf -- "$old"; done
echo "$(date -Is) klar" >> "$LOG"
