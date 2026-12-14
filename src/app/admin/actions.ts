'use server';

import { revalidatePath, revalidateTag } from 'next/cache';
import { redirect } from 'next/navigation';
import { unlink } from 'node:fs/promises';
import { Prisma, type ApplicationStatus, type LeadStatus } from '@prisma/client';
import { prisma } from '@/lib/db';
import { checkPassword, endSession, hashPassword, requireUser, startSession } from '@/lib/auth';
import { rateLimit } from '@/lib/rate-limit';
import { clientIp } from '@/lib/request';
import { getResource, type ResField } from '@/lib/resources';
import { settingGroups } from '@/lib/settings-schema';
import { deleteUpload, privatePath } from '@/lib/storage';
import { slugify } from '@/lib/utils';
import { CONTENT_TAG } from '@/lib/data';
import { logActivity } from '@/lib/activity';
import { matchTotp, generateSecret } from '@/lib/totp';
import { defaultTheme, presets, fontPairs, type ThemeSettings } from '@/lib/theme';

export type ActionState = { ok?: boolean; error?: string; message?: string; needCode?: boolean };

function refreshSite() {
  revalidateTag(CONTENT_TAG);
  revalidatePath('/', 'layout');
}

/* ------------------------------------------------------------------ */
/* Auth                                                                */
/* ------------------------------------------------------------------ */

export async function login(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const email = String(formData.get('email') || '').trim().toLowerCase();
  const password = String(formData.get('password') || '');
  const ip = await clientIp();
  // Limits are per connection and per connection + account, so someone guessing from
  // elsewhere cannot lock a real user out. The generous account-wide cap only slows
  // a guessing attack spread across many connections.
  const windowMs = 15 * 60 * 1000;
  if (!(await rateLimit(`login:${ip}`, 20, windowMs)) || !(await rateLimit(`login:${ip}:${email}`, 8, windowMs)) || !(await rateLimit(`login-acct:${email}`, 100, windowMs))) {
    return { error: 'Too many sign-in attempts. Please wait 15 minutes and try again.' };
  }
  const user = email ? await prisma.user.findUnique({ where: { email } }) : null;
  // Always run a full bcrypt check so unknown emails take as long as real ones.
  // DUMMY_HASH must be a well-formed 60-character hash, or bcrypt returns instantly.
  const valid = await checkPassword(password, user?.passwordHash || DUMMY_HASH);
  if (!user || !valid) {
    await logActivity(null, 'Failed sign-in', 'User', '', email);
    return { error: 'Incorrect email or password.' };
  }
  if (user.totpEnabled && user.totpSecret) {
    const code = String(formData.get('code') || '').trim();
    if (!code) return { needCode: true };
    if (!(await rateLimit(`2fa:${user.id}`, 6, 15 * 60 * 1000))) return { needCode: true, error: 'Too many attempts. Please wait 15 minutes.' };
    const invalid = { needCode: true, error: 'That code is not valid. Enter the current 6-digit code from your authenticator app.' };
    const step = matchTotp(user.totpSecret, code, user.totpLastStep);
    if (step === null) return invalid;
    // Claim the code's time step atomically, so the same code cannot be used twice.
    const claimed = await prisma.user.updateMany({
      where: { id: user.id, OR: [{ totpLastStep: null }, { totpLastStep: { lt: step } }] },
      data: { totpLastStep: step },
    });
    if (claimed.count === 0) return invalid;
  }

  await prisma.user.update({ where: { id: user.id }, data: { lastLoginAt: new Date() } });
  await startSession(user);
  await logActivity({ sub: user.id, name: user.name }, 'Signed in', 'User', user.id);
  const next = String(formData.get('next') || '');
  redirect(next.startsWith('/admin') && !next.startsWith('//') ? next : '/admin');
}

// A real bcrypt hash of a random throwaway password, used when the email is unknown.
const DUMMY_HASH = '$2a$12$WSH.fc5Ap/ci2KCe.HZJjuabDpFGxsG0UMjiKY823sDmyPzWFChkC';

export async function logout() {
  await endSession();
  redirect('/admin/login');
}

/* ------------------------------------------------------------------ */
/* Generic content records                                             */
/* ------------------------------------------------------------------ */

function readField(f: ResField, fd: FormData, data: Record<string, unknown>) {
  const raw = fd.get(f.name);
  const s = typeof raw === 'string' ? raw.trim() : '';
  switch (f.type) {
    case 'number':
      return s === '' ? 0 : Math.round(Number(s)) || 0;
    case 'boolean':
      return raw === 'on' || raw === 'true';
    case 'tags':
      return s.split(/\r?\n|,/).map((t) => t.trim()).filter(Boolean);
    case 'image':
    case 'url':
      return s || null;
    case 'slug':
      return slugify(s || String(data[f.from || 'title'] || ''));
    case 'datetime': {
      // The form sends an exact ISO moment worked out in the editor's browser.
      const d = s ? new Date(s) : null;
      return d && !Number.isNaN(d.getTime()) ? d : null;
    }
    default:
      return s;
  }
}

// Fields that are optional strings in the schema and accept null.
const nullable = new Set(['metaTitle', 'metaDescription', 'linkedin', 'image', 'photo', 'cover']);

export async function saveRecord(resourceKey: string, originalId: string | null, _prev: ActionState, fd: FormData): Promise<ActionState> {
  const me = await requireUser();
  const res = getResource(resourceKey);
  if (!res) return { error: 'Unknown content type.' };

  const data: Record<string, unknown> = {};
  // Non-slug fields first so slugs can be generated from titles.
  for (const f of res.fields.filter((x) => x.type !== 'slug')) data[f.name] = readField(f, fd, data);
  for (const f of res.fields.filter((x) => x.type === 'slug')) data[f.name] = readField(f, fd, data);

  for (const f of res.fields) {
    const v = data[f.name];
    if (f.required && (v === '' || v === null || v === undefined)) return { error: `“${f.label}” is required.` };
    if (f.type === 'slug' && !v) return { error: 'Please enter a title so a URL slug can be created.' };
    if (f.type === 'url' && v && !/^https?:\/\//i.test(String(v))) return { error: `“${f.label}” must start with https://` };
    if (typeof v === 'string' && v === '' && nullable.has(f.name)) data[f.name] = null;
  }
  if (res.model === 'testimonial') data.rating = Math.min(5, Math.max(1, Number(data.rating) || 5));
  if (res.model === 'post' && data.published && !data.publishedAt) data.publishedAt = new Date();

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const delegate = (prisma as any)[res.model];
  try {
    if (originalId) {
      await delegate.update({ where: { [res.idField]: originalId }, data });
    } else {
      await delegate.create({ data });
    }
  } catch (e) {
    if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === 'P2002') {
      return { error: 'Another item already uses this URL slug. Please choose a different one.' };
    }
    console.error('[admin] save failed', e);
    return { error: 'Could not save. Please check the fields and try again.' };
  }

  refreshSite();
  await logActivity(me, originalId ? 'Updated' : 'Created', res.singular, originalId || '', String(data[res.titleField] ?? ''));
  redirect(`/admin/content/${res.key}?saved=1`);
}

export async function deleteRecord(resourceKey: string, id: string) {
  const me = await requireUser();
  const res = getResource(resourceKey);
  if (!res) return;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  await (prisma as any)[res.model].delete({ where: { [res.idField]: id } }).catch(() => {});
  refreshSite();
  await logActivity(me, 'Deleted', res.singular, id);
  redirect(`/admin/content/${res.key}?deleted=1`);
}

export async function togglePublished(resourceKey: string, id: string, published: boolean) {
  const me = await requireUser();
  const res = getResource(resourceKey);
  if (!res || !res.fields.some((f) => f.name === 'published')) return;
  const data: Record<string, unknown> = { published };
  if (res.model === 'post' && published) {
    const p = await prisma.post.findUnique({ where: { id }, select: { publishedAt: true } });
    if (!p?.publishedAt) data.publishedAt = new Date();
  }
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  await (prisma as any)[res.model].update({ where: { [res.idField]: id }, data });
  refreshSite();
  await logActivity(me, published ? 'Published' : 'Unpublished', res.singular, id);
  revalidatePath(`/admin/content/${res.key}`);
}

/* ------------------------------------------------------------------ */
/* Site settings                                                       */
/* ------------------------------------------------------------------ */

export async function saveSettings(groupKey: string, _prev: ActionState, fd: FormData): Promise<ActionState> {
  const me = await requireUser('ADMIN');
  const group = settingGroups.find((g) => g.key === groupKey);
  if (!group) return { error: 'Unknown settings group.' };

  const value: Record<string, unknown> = {};
  for (const f of group.fields) {
    const raw = String(fd.get(f.name) ?? '').trim();
    if (f.type === 'list' || f.type === 'pairs') {
      try {
        const parsed = JSON.parse(raw || '[]');
        value[f.name] = Array.isArray(parsed) ? parsed : [];
      } catch {
        return { error: `Could not read “${f.label}”.` };
      }
    } else {
      if (f.type === 'url' && raw && !/^https?:\/\//i.test(raw)) return { error: `“${f.label}” must start with https://` };
      if (f.type === 'email' && raw && !/^\S+@\S+\.\S+$/.test(raw)) return { error: `“${f.label}” is not a valid email.` };
      value[f.name] = raw;
    }
  }

  await prisma.setting.upsert({
    where: { key: group.key },
    update: { value: value as Prisma.InputJsonValue },
    create: { key: group.key, value: value as Prisma.InputJsonValue },
  });
  refreshSite();
  await logActivity(me, 'Updated settings', group.title);
  return { ok: true, message: 'Settings saved. The website has been updated.' };
}

export async function saveTheme(_prev: ActionState, fd: FormData): Promise<ActionState> {
  const me = await requireUser('ADMIN');
  let input: Partial<ThemeSettings>;
  try { input = JSON.parse(String(fd.get('theme') || '{}')); } catch { return { error: 'Could not read the theme.' }; }
  const hex = (v: unknown, d: string) => (typeof v === 'string' && /^#[0-9a-f]{6}$/i.test(v) ? v : d);
  const pick = <T extends string>(v: unknown, allowed: readonly T[], d: T): T => (allowed.includes(v as T) ? (v as T) : d);
  const theme: ThemeSettings = {
    preset: input.preset === 'custom' || (input.preset && input.preset in presets) ? input.preset : defaultTheme.preset,
    customDark: hex(input.customDark, defaultTheme.customDark),
    customAccent: hex(input.customAccent, defaultTheme.customAccent),
    fonts: input.fonts && input.fonts in fontPairs ? input.fonts : defaultTheme.fonts,
    radius: pick(input.radius, ['sharp', 'rounded', 'soft'] as const, defaultTheme.radius),
    buttons: pick(input.buttons, ['square', 'rounded', 'pill'] as const, defaultTheme.buttons),
    heroLayout: pick(input.heroLayout, ['dashboard', 'form', 'image'] as const, defaultTheme.heroLayout),
    heroTone: pick(input.heroTone, ['dark', 'light'] as const, defaultTheme.heroTone),
    surfaces: pick(input.surfaces, ['contrast', 'light'] as const, defaultTheme.surfaces),
    showTopbar: input.showTopbar !== false,
  };
  await prisma.setting.upsert({ where: { key: 'theme' }, update: { value: theme }, create: { key: 'theme', value: theme } });
  refreshSite();
  await logActivity(me, 'Changed appearance', 'Theme', '', `${theme.preset}, ${theme.fonts}, hero: ${theme.heroLayout}`);
  return { ok: true, message: 'Appearance saved. Your website now uses the new look.' };
}

/* ------------------------------------------------------------------ */
/* Leads                                                               */
/* ------------------------------------------------------------------ */

const leadStatuses: LeadStatus[] = ['NEW', 'CONTACTED', 'QUALIFIED', 'WON', 'LOST'];

export async function updateLead(id: string, _prev: ActionState, fd: FormData): Promise<ActionState> {
  const me = await requireUser();
  const status = String(fd.get('status')) as LeadStatus;
  if (!leadStatuses.includes(status)) return { error: 'Invalid status.' };
  const assignee = String(fd.get('assignedToId') || '');
  const assignedToId = assignee && (await prisma.user.findUnique({ where: { id: assignee }, select: { id: true } })) ? assignee : null;
  await prisma.lead.update({ where: { id }, data: { status, assignedToId, notes: String(fd.get('notes') || '').slice(0, 10000) } });
  await logActivity(me, 'Updated lead', 'Lead', id, `Status: ${status.toLowerCase()}`);
  revalidatePath('/admin', 'layout');
  return { ok: true, message: 'Lead updated.' };
}

export async function setLeadStatus(id: string, status: LeadStatus) {
  const me = await requireUser();
  if (!leadStatuses.includes(status)) return;
  await prisma.lead.update({ where: { id }, data: { status } });
  await logActivity(me, 'Changed lead status', 'Lead', id, status.toLowerCase());
  revalidatePath('/admin', 'layout');
}

export async function deleteLead(id: string) {
  const me = await requireUser('ADMIN');
  await prisma.lead.delete({ where: { id } }).catch(() => {});
  await logActivity(me, 'Deleted lead', 'Lead', id);
  revalidatePath('/admin', 'layout');
  redirect('/admin/leads?deleted=1');
}

/* ------------------------------------------------------------------ */
/* Job applications                                                    */
/* ------------------------------------------------------------------ */

const appStatuses: ApplicationStatus[] = ['NEW', 'REVIEWING', 'INTERVIEW', 'HIRED', 'REJECTED'];

export async function updateApplication(id: string, _prev: ActionState, fd: FormData): Promise<ActionState> {
  const me = await requireUser();
  const status = String(fd.get('status')) as ApplicationStatus;
  if (!appStatuses.includes(status)) return { error: 'Invalid status.' };
  await prisma.application.update({ where: { id }, data: { status, notes: String(fd.get('notes') || '').slice(0, 10000) } });
  await logActivity(me, 'Updated application', 'Application', id, status.toLowerCase());
  revalidatePath('/admin', 'layout');
  return { ok: true, message: 'Application updated.' };
}

export async function deleteApplication(id: string) {
  const me = await requireUser('ADMIN');
  await logActivity(me, 'Deleted application', 'Application', id);
  const app = await prisma.application.findUnique({ where: { id } });
  if (app?.resumeFile) {
    const p = privatePath(app.resumeFile);
    if (p) await unlink(p).catch(() => {});
  }
  await prisma.application.delete({ where: { id } }).catch(() => {});
  revalidatePath('/admin', 'layout');
  redirect('/admin/applications?deleted=1');
}

/* ------------------------------------------------------------------ */
/* Media                                                               */
/* ------------------------------------------------------------------ */

export async function deleteMedia(id: string) {
  const me = await requireUser();
  await logActivity(me, 'Deleted image', 'Media', id);
  const m = await prisma.media.findUnique({ where: { id } });
  if (m) {
    await deleteUpload(m.url);
    await prisma.media.delete({ where: { id } });
  }
  revalidatePath('/admin/media');
}

/* ------------------------------------------------------------------ */
/* Users                                                               */
/* ------------------------------------------------------------------ */

export async function createUser(_prev: ActionState, fd: FormData): Promise<ActionState> {
  const me = await requireUser('ADMIN');
  const name = String(fd.get('name') || '').trim();
  const email = String(fd.get('email') || '').trim().toLowerCase();
  const password = String(fd.get('password') || '');
  const role = fd.get('role') === 'EDITOR' ? 'EDITOR' : 'ADMIN';
  if (!name) return { error: 'Please enter a name.' };
  if (!/^\S+@\S+\.\S+$/.test(email)) return { error: 'Please enter a valid email.' };
  if (password.length < 10) return { error: 'Password must be at least 10 characters.' };
  try {
    await prisma.user.create({ data: { name, email, role, passwordHash: await hashPassword(password) } });
  } catch {
    return { error: 'A user with this email already exists.' };
  }
  revalidatePath('/admin/users');
  await logActivity(me, 'Added user', 'User', '', `${name} (${role.toLowerCase()})`);
  return { ok: true, message: `${name} can now sign in.` };
}

export async function deleteUser(id: string) {
  const me = await requireUser('ADMIN');
  if (me.sub === id) return;
  const admins = await prisma.user.count({ where: { role: 'ADMIN' } });
  const target = await prisma.user.findUnique({ where: { id } });
  if (target?.role === 'ADMIN' && admins <= 1) return;
  await prisma.user.delete({ where: { id } }).catch(() => {});
  await logActivity(me, 'Removed user', 'User', id, target?.name || '');
  revalidatePath('/admin/users');
}

/** Lets an administrator set a new password for someone who is locked out. */
export async function adminSetPassword(_prev: ActionState, fd: FormData): Promise<ActionState> {
  const me = await requireUser('ADMIN');
  const id = String(fd.get('userId') || '');
  const password = String(fd.get('password') || '');
  const resetTwoFactor = fd.get('resetTwoFactor') === 'on';
  if (id === me.sub) return { error: 'Change your own password under My account.' };
  if (password.length < 10) return { error: 'Password must be at least 10 characters.' };
  const target = await prisma.user.findUnique({ where: { id }, select: { id: true, name: true } });
  if (!target) return { error: 'Choose a user.' };
  await prisma.user.update({
    where: { id },
    data: {
      passwordHash: await hashPassword(password),
      tokenVersion: { increment: 1 },
      ...(resetTwoFactor ? { totpEnabled: false, totpSecret: null, totpLastStep: null } : {}),
    },
  });
  await prisma.passwordResetToken.deleteMany({ where: { userId: id } });
  await logActivity(me, 'Set password for user', 'User', id, target.name + (resetTwoFactor ? ' (two-factor turned off)' : ''));
  revalidatePath('/admin/users');
  return { ok: true, message: `New password set for ${target.name}. They have been signed out everywhere; share the password with them privately.` };
}

export async function changePassword(_prev: ActionState, fd: FormData): Promise<ActionState> {
  const me = await requireUser();
  const current = String(fd.get('current') || '');
  const next = String(fd.get('next') || '');
  const confirm = String(fd.get('confirm') || '');
  const user = await prisma.user.findUnique({ where: { id: me.sub } });
  if (!user || !(await checkPassword(current, user.passwordHash))) return { error: 'Your current password is incorrect.' };
  if (next.length < 10) return { error: 'New password must be at least 10 characters.' };
  if (next !== confirm) return { error: 'New passwords do not match.' };
  const updated = await prisma.user.update({ where: { id: me.sub }, data: { passwordHash: await hashPassword(next), tokenVersion: { increment: 1 } } });
  await prisma.passwordResetToken.deleteMany({ where: { userId: me.sub } });
  await startSession(updated);
  await logActivity(me, 'Changed password', 'User', me.sub);
  return { ok: true, message: 'Password changed. You have been signed out on all other devices.' };
}

/* ------------------------------------------------------------------ */
/* Two-factor authentication                                           */
/* ------------------------------------------------------------------ */

export async function startTwoFactor() {
  const me = await requireUser();
  const user = await prisma.user.findUnique({ where: { id: me.sub } });
  if (!user || user.totpEnabled) return;
  await prisma.user.update({ where: { id: me.sub }, data: { totpSecret: generateSecret() } });
  revalidatePath('/admin/account');
}

export async function enableTwoFactor(_prev: ActionState, fd: FormData): Promise<ActionState> {
  const me = await requireUser();
  const user = await prisma.user.findUnique({ where: { id: me.sub } });
  if (!user?.totpSecret) return { error: 'Start the setup first.' };
  const step = matchTotp(user.totpSecret, String(fd.get('code') || ''));
  if (step === null) return { error: 'That code is not valid. Check the time on your phone and try the newest code.' };
  const updated = await prisma.user.update({ where: { id: me.sub }, data: { totpEnabled: true, totpLastStep: step, tokenVersion: { increment: 1 } } });
  await startSession(updated);
  await logActivity(me, 'Turned on two-factor sign-in', 'User', me.sub);
  revalidatePath('/admin/account');
  return { ok: true, message: 'Two-factor sign-in is on. You will be asked for a code each time you sign in.' };
}

export async function disableTwoFactor(_prev: ActionState, fd: FormData): Promise<ActionState> {
  const me = await requireUser();
  const user = await prisma.user.findUnique({ where: { id: me.sub } });
  if (!user) return { error: 'Account not found.' };
  if (!(await checkPassword(String(fd.get('password') || ''), user.passwordHash))) return { error: 'Your password is incorrect.' };
  if (user.totpEnabled && user.totpSecret && matchTotp(user.totpSecret, String(fd.get('code') || ''), user.totpLastStep) === null) return { error: 'That code is not valid.' };
  const updated = await prisma.user.update({ where: { id: me.sub }, data: { totpEnabled: false, totpSecret: null, totpLastStep: null, tokenVersion: { increment: 1 } } });
  await startSession(updated);
  await logActivity(me, 'Turned off two-factor sign-in', 'User', me.sub);
  revalidatePath('/admin/account');
  return { ok: true, message: 'Two-factor sign-in is off.' };
}
