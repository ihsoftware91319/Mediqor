import 'server-only';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import bcrypt from 'bcryptjs';
import { prisma } from './db';
import { siteUrl } from './utils';
import { SESSION_COOKIE, SESSION_MAX_AGE, signSession, verifySession, type SessionPayload } from './session';

export async function hashPassword(pw: string) {
  return bcrypt.hash(pw, 12);
}

export async function checkPassword(pw: string, hash: string) {
  return bcrypt.compare(pw, hash);
}

export async function startSession(user: { id: string; email: string; name: string; role: 'ADMIN' | 'EDITOR'; tokenVersion: number }) {
  const token = await signSession({ sub: user.id, email: user.email, name: user.name, role: user.role, v: user.tokenVersion });
  const jar = await cookies();
  jar.set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production' && siteUrl().startsWith('https'),
    path: '/',
    maxAge: SESSION_MAX_AGE,
  });
}

export async function endSession() {
  (await cookies()).delete(SESSION_COOKIE);
}

export async function getSession(): Promise<SessionPayload | null> {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  const session = await verifySession(token);
  if (!session) return null;
  // Make sure the account still exists (e.g. it was deleted by another admin).
  const user = await prisma.user.findUnique({ where: { id: session.sub }, select: { id: true, role: true, name: true, email: true, tokenVersion: true } });
  // Sessions are invalidated when the password or 2FA settings change.
  if (!user || user.tokenVersion !== (session.v ?? 0)) return null;
  return { sub: user.id, role: user.role, name: user.name, email: user.email };
}

/** Use in admin pages and server actions. Redirects to login when not signed in. */
export async function requireUser(role?: 'ADMIN'): Promise<SessionPayload> {
  const session = await getSession();
  if (!session) redirect('/admin/login');
  if (role === 'ADMIN' && session.role !== 'ADMIN') redirect('/admin?error=forbidden');
  return session;
}
