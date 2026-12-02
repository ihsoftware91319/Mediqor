#!/bin/sh
set -e

echo "[start] Applying database migrations…"
node /prisma-cli/node_modules/prisma/build/index.js migrate deploy --schema=prisma/schema.prisma

echo "[start] Seeding starter content (only on first run)…"
node prisma/seed.js

echo "[start] Starting website on port ${PORT:-3000}"
exec "$@"
