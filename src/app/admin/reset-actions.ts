'use server';

import { createHash, randomBytes } from 'node:crypto';
import { after } from 'next/server';
import { redirect } from 'next/navigation';
import { prisma } from '@/lib/db';
import { hashPassword } from '@/lib/auth';
import { rateLimit } from '@/lib/rate-limit';
import { clientIp } from '@/lib/request';
import { logActivity } from '@/lib/activity';
import { mailReady, sendPasswordReset } from '@/lib/mail';
import { getSettings } from '@/lib/data';
import { matchTotp } from '@/lib/totp';
import { siteUrl } from '@/lib/utils';
import type { ActionState } from './actions';

/** How long a reset link stays valid. */
const RESET_MINUTES = 30;

const hashToken = (token: string) => createHash('sha256').update(token).digest('hex');

/**
 * Step 1 of "Forgot password?": email a one-time link. The answer is the same
 * whether or not the email belongs to an account, so the form cannot be used
 * to find out who has access to the admin panel.
 */
export async function requestPasswordReset(_prev: ActionState, fd: FormData): Promise<ActionState> {
  const email = String(fd.get('email') || '').trim().toLowerCase();
  if (!/^\S+@\S+\.\S+$/.test(email)) return { error: 'Please enter the email address you sign in with.' };
  if (!mailReady()) {
    return { error: 'Password reset by email is not set up on this site yet. Ask an administrator to set a new password for you under Users.' };
  }
  const ip = await clientIp();
  const hour = 60 * 60 * 1000;
  if (!(await rateLimit(`reset:${ip}`, 5, hour)) || !(await rateLimit(`reset-acct:${email}`, 3, hour))) {
    return { error: 'Too many reset requests. Please wait an hour and try again.' };
  }

  const done: ActionState = {
    ok: true,
    message: `If ${email} belongs to an admin account, we have sent it a link to choose a new password. The link expires in ${RESET_MINUTES} minutes. Check your spam folder if it does not arrive.`,
  };

  const user = await prisma.user.findUnique({ where: { email }, select: { id: true, name: true, email: true } });
  if (!user) {
    await logActivity(null, 'Password reset requested (unknown email)', 'User', '', email);
    return done;
  }

  const token = randomBytes(32).toString('base64url');
  // Only the newest link works.
  await prisma.passwordResetToken.deleteMany({ where: { userId: user.id } });
  await prisma.passwordResetToken.create({
    data: { userId: user.id, tokenHash: hashToken(token), expiresAt: new Date(Date.now() + RESET_MINUTES * 60 * 1000) },
  });
  await logActivity({ sub: user.id, name: user.name }, 'Requested password reset', 'User', user.id);

  // The link is built from SITE_URL, never from the request's Host header, so a
  // forged request cannot make us email a link that points somewhere else.
  const link = siteUrl(`/admin/reset-password?token=${token}`);
  const { general: g } = await getSettings();
  // Send after responding, so known and unknown emails take the same time.
  after(() => sendPasswordReset(user.email, user.name, link, g.siteName, RESET_MINUTES));
  return done;
}

/** Looks up an unused, unexpired reset token. */
async function findToken(token: string) {
  if (!token || token.length > 100) return null;
  const row = await prisma.passwordResetToken.findUnique({ where: { tokenHash: hashToken(token) }, include: { user: true } });
  if (!row || row.usedAt || row.expiresAt < new Date()) return null;
  return row;
}

/** Used by the reset page to decide whether to show the form and the 2FA field. */
export async function checkResetToken(token: string): Promise<{ valid: boolean; needCode: boolean }> {
  const row = await findToken(token);
  return { valid: Boolean(row), needCode: Boolean(row?.user.totpEnabled && row.user.totpSecret) };
}

/** Step 2: set the new password from the emailed link. */
export async function resetPassword(_prev: ActionState, fd: FormData): Promise<ActionState> {
  const token = String(fd.get('token') || '');
  const next = String(fd.get('password') || '');
  const confirm = String(fd.get('confirm') || '');
  const ip = await clientIp();
  if (!(await rateLimit(`reset-submit:${ip}`, 10, 15 * 60 * 1000))) {
    return { error: 'Too many attempts. Please wait 15 minutes and try again.' };
  }

  const row = await findToken(token);
  if (!row) return { error: 'This reset link has expired or was already used. Please ask for a new one.' };
  const user = row.user;
  const needCode = Boolean(user.totpEnabled && user.totpSecret);

  if (next.length < 10) return { needCode, error: 'Your new password must be at least 10 characters.' };
  if (next !== confirm) return { needCode, error: 'The two passwords do not match.' };

  // A reset link proves access to the mailbox only. If the account uses
  // two-factor sign-in, the code is still required, so a hacked mailbox alone
  // is not enough to take over the account.
  let step: number | null = null;
  if (needCode) {
    if (!(await rateLimit(`2fa:${user.id}`, 6, 15 * 60 * 1000))) return { needCode, error: 'Too many attempts. Please wait 15 minutes.' };
    step = matchTotp(user.totpSecret!, String(fd.get('code') || ''), user.totpLastStep);
    if (step === null) return { needCode, error: 'That authentication code is not valid. Enter the current 6-digit code from your authenticator app.' };
  }

  // Use the link exactly once, even if the form is submitted twice at the same time.
  const claimed = await prisma.passwordResetToken.updateMany({ where: { id: row.id, usedAt: null }, data: { usedAt: new Date() } });
  if (claimed.count === 0) return { error: 'This reset link has expired or was already used. Please ask for a new one.' };

  await prisma.user.update({
    where: { id: user.id },
    data: {
      passwordHash: await hashPassword(next),
      // Signs out every existing session, including one an intruder may have.
      tokenVersion: { increment: 1 },
      ...(step !== null ? { totpLastStep: step } : {}),
    },
  });
  await prisma.passwordResetToken.deleteMany({ where: { userId: user.id, id: { not: row.id } } });
  await logActivity({ sub: user.id, name: user.name }, 'Reset password by email', 'User', user.id);
  redirect('/admin/login?reset=1');
}
