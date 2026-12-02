import { PrismaClient } from '@prisma/client';

const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

// Neon's pooled connections (used on Vercel) run PgBouncer, which needs pgbouncer=true for Prisma.
function databaseUrl(): string | undefined {
  const url = process.env.DATABASE_URL;
  if (!url) return url;
  try {
    const u = new URL(url);
    if (u.hostname.includes('-pooler.') && !u.searchParams.has('pgbouncer')) {
      u.searchParams.set('pgbouncer', 'true');
      if (!u.searchParams.has('connect_timeout')) u.searchParams.set('connect_timeout', '15');
      return u.toString();
    }
  } catch {}
  return url;
}

export const prisma = globalForPrisma.prisma ?? new PrismaClient({ log: ['error'], datasourceUrl: databaseUrl() });

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma;
