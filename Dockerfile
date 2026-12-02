# syntax=docker/dockerfile:1

# ---------- 1. Install dependencies ----------
FROM node:22-bookworm-slim AS deps
RUN apt-get update && apt-get install -y --no-install-recommends openssl ca-certificates && rm -rf /var/lib/apt/lists/*
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund

# ---------- 2. Build ----------
FROM node:22-bookworm-slim AS builder
RUN apt-get update && apt-get install -y --no-install-recommends openssl ca-certificates && rm -rf /var/lib/apt/lists/*
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .
ENV NEXT_TELEMETRY_DISABLED=1
RUN npx prisma generate \
 && npx next build \
 && npx esbuild prisma/seed.ts --bundle --platform=node --target=node22 --external:@prisma/client --external:bcryptjs --outfile=prisma/seed.js \
 && npx esbuild scripts/create-admin.ts --bundle --platform=node --target=node22 --external:@prisma/client --external:bcryptjs --outfile=scripts/create-admin.js \
 && mkdir -p /prisma-cli && cd /prisma-cli && npm init -y >/dev/null && npm install --no-audit --no-fund prisma@6.19.3

# ---------- 3. Production image ----------
FROM node:22-bookworm-slim AS runner
RUN apt-get update && apt-get install -y --no-install-recommends openssl ca-certificates tini wget && rm -rf /var/lib/apt/lists/*
WORKDIR /app
ENV NODE_ENV=production \
    NEXT_TELEMETRY_DISABLED=1 \
    PORT=3000 \
    HOSTNAME=0.0.0.0 \
    UPLOAD_DIR=/data/uploads \
    PRIVATE_DIR=/data/private

RUN groupadd -r -g 1001 app && useradd -r -u 1001 -g app -d /app app \
 && mkdir -p /data/uploads /data/private && chown -R app:app /data

COPY --from=builder --chown=app:app /app/.next/standalone ./
COPY --from=builder --chown=app:app /app/.next/static ./.next/static
COPY --from=builder --chown=app:app /app/public ./public
# Prisma CLI (with all its dependencies) for running migrations on start
COPY --from=builder --chown=app:app /prisma-cli /prisma-cli
# Generated Prisma client used by the app and seed script
COPY --from=builder --chown=app:app /app/node_modules/.prisma ./node_modules/.prisma
COPY --from=builder --chown=app:app /app/node_modules/@prisma/client ./node_modules/@prisma/client
COPY --from=builder --chown=app:app /app/node_modules/bcryptjs ./node_modules/bcryptjs
COPY --from=builder --chown=app:app /app/prisma ./prisma
COPY --from=builder --chown=app:app /app/scripts/create-admin.js ./scripts/create-admin.js
COPY --chown=app:app docker-entrypoint.sh ./docker-entrypoint.sh
RUN chmod +x ./docker-entrypoint.sh

USER app
EXPOSE 3000
VOLUME ["/data"]
HEALTHCHECK --interval=30s --timeout=5s --start-period=40s --retries=3 \
  CMD wget -qO- http://127.0.0.1:3000/api/health >/dev/null || exit 1
ENTRYPOINT ["/usr/bin/tini", "--", "./docker-entrypoint.sh"]
CMD ["node", "server.js"]
