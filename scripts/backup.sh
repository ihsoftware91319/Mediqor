#!/bin/sh
# Creates a timestamped backup of the database and uploaded files in ./backups,
# keeps 14 days locally, and (optionally) copies backups off the server with rclone.
#
# Schedule daily with cron:
#   0 3 * * * cd /opt/medbill && ./scripts/backup.sh >> backups/backup.log 2>&1
#
# Off-server copies: install rclone (https://rclone.org/install/), run `rclone config`
# to connect Google Drive, Backblaze B2, Amazon S3, Dropbox, etc., then set
# BACKUP_REMOTE in .env, e.g. BACKUP_REMOTE=gdrive:medbill-backups
set -eu
cd "$(dirname "$0")/.."
mkdir -p backups
STAMP=$(date +%Y-%m-%d_%H%M)
set -a; . ./.env; set +a

docker compose exec -T db pg_dump -U "${POSTGRES_USER:-medbill}" -d "${POSTGRES_DB:-medbill}" --clean --if-exists | gzip > "backups/db_$STAMP.sql.gz"
docker compose exec -T app tar -czf - -C /data . > "backups/files_$STAMP.tar.gz"

# Sanity check: an empty or tiny database dump means something went wrong.
SIZE=$(wc -c < "backups/db_$STAMP.sql.gz")
if [ "$SIZE" -lt 1000 ]; then echo "ERROR: database backup looks empty ($SIZE bytes)"; exit 1; fi

find backups -name '*.gz' -mtime +14 -delete

if [ -n "${BACKUP_REMOTE:-}" ]; then
  if command -v rclone >/dev/null 2>&1; then
    rclone copy backups "$BACKUP_REMOTE" --include "*_$STAMP.*" && echo "Copied to $BACKUP_REMOTE"
    # Keep 60 days off-server
    rclone delete "$BACKUP_REMOTE" --min-age 60d || true
  else
    echo "WARNING: BACKUP_REMOTE is set but rclone is not installed. Backup kept on this server only."
  fi
fi
echo "Backup complete: $STAMP"
