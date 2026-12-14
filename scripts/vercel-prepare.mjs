// Runs during every Vercel build (see "vercel-build" in package.json):
// applies database migrations and seeds starter content + the first admin.
// Uses the direct (non-pooled) connection because migrations cannot run through PgBouncer.
import { execSync } from 'node:child_process';

const direct =
  process.env.DATABASE_URL_UNPOOLED ||
  process.env.POSTGRES_URL_NON_POOLING ||
  process.env.DIRECT_URL ||
  process.env.DATABASE_URL;

if (!direct) {
  console.error('\n[vercel] DATABASE_URL is not set. Connect a Postgres database (Vercel → Storage → Neon) and redeploy.\n');
  process.exit(1);
}
if (!process.env.AUTH_SECRET || process.env.AUTH_SECRET.length < 24) {
  console.error('\n[vercel] AUTH_SECRET is missing or too short. Add a long random value in Project → Settings → Environment Variables.\n');
  process.exit(1);
}

const env = { ...process.env, DATABASE_URL: direct };
const run = (cmd) => execSync(cmd, { stdio: 'inherit', env });

console.log('[vercel] Applying database migrations…');
run('npx prisma migrate deploy');
console.log('[vercel] Seeding starter content (first deploy only)…');
run('npx tsx prisma/seed.ts');

// Bring an older database up to date with the current starter copy. This is a
// no-op once applied, and it only rewrites rows that still match the original
// demo text, so hand-edited content is never touched. Never fails the build.
try {
  run('npx tsx scripts/refresh-content.ts --apply');
} catch {
  console.warn('[vercel] WARNING: content refresh failed; the site will still deploy.');
}

if (!process.env.BLOB_READ_WRITE_TOKEN) {
  console.warn('[vercel] WARNING: BLOB_READ_WRITE_TOKEN is not set. Image uploads will fail until you connect a Blob store (Vercel → Storage → Blob).');
}
