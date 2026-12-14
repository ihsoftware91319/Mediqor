import 'server-only';
import { prisma } from './db';

type Bucket = { count: number; reset: number };
const buckets = new Map<string, Bucket>();

/** Per-process fallback, used only if the database cannot be reached. */
function memoryLimit(key: string, limit: number, windowMs: number): boolean {
  const now = Date.now();
  const b = buckets.get(key);
  if (!b || b.reset < now) {
    buckets.set(key, { count: 1, reset: now + windowMs });
    if (buckets.size > 10_000) {
      for (const [k, v] of buckets) if (v.reset < now) buckets.delete(k);
    }
    return true;
  }
  b.count += 1;
  return b.count <= limit;
}

/**
 * Fixed-window rate limiter backed by the database, so the limit is shared by
 * every server instance. On Vercel each function instance has its own memory,
 * so an in-memory counter could be bypassed simply by hitting a cold instance.
 * Returns true when the request is allowed.
 */
export async function rateLimit(key: string, limit: number, windowMs: number): Promise<boolean> {
  try {
    // One atomic statement: start a new window if the old one ended, otherwise count up.
    const rows = await prisma.$queryRaw<{ count: number }[]>`
      INSERT INTO "RateLimit" ("key", "count", "reset")
      VALUES (${key}, 1, NOW() + (${windowMs} * INTERVAL '1 millisecond'))
      ON CONFLICT ("key") DO UPDATE SET
        "count" = CASE WHEN "RateLimit"."reset" < NOW() THEN 1 ELSE "RateLimit"."count" + 1 END,
        "reset" = CASE WHEN "RateLimit"."reset" < NOW() THEN EXCLUDED."reset" ELSE "RateLimit"."reset" END
      RETURNING "count"`;
    // Now and then, clear out windows that ended more than a day ago.
    if (Math.random() < 0.01) {
      await prisma.rateLimit.deleteMany({ where: { reset: { lt: new Date(Date.now() - 24 * 60 * 60 * 1000) } } }).catch(() => {});
    }
    return Number(rows[0]?.count ?? 1) <= limit;
  } catch (e) {
    console.error('[rate-limit] database unavailable, using memory:', (e as Error).message);
    return memoryLimit(key, limit, windowMs);
  }
}
