#!/bin/sh
# Restore a backup:  ./scripts/restore.sh backups/db_YYYY-MM-DD_HHMM.sql.gz [backups/files_YYYY-MM-DD_HHMM.tar.gz]
set -e
cd "$(dirname "$0")/.."
[ -f "$1" ] || { echo "Usage: $0 <db_backup.sql.gz> [files_backup.tar.gz]"; exit 1; }
. ./.env
gunzip -c "$1" | docker compose exec -T db psql -U "${POSTGRES_USER:-medbill}" -d "${POSTGRES_DB:-medbill}"
if [ -n "$2" ]; then docker compose exec -T app tar -xzf - -C /data < "$2"; fi
# Recreate the app container so no cached pages from before the restore remain.
docker compose up -d --force-recreate app
echo "Restore complete."
