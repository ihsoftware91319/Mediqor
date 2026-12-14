'use server';

import { unlink } from 'node:fs/promises';
import { after } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/db';
import { rateLimit } from '@/lib/rate-limit';
import { clientIp } from '@/lib/request';
import { notify, autoReply } from '@/lib/mail';
import { getSettings } from '@/lib/data';
import { privatePath, saveResume } from '@/lib/storage';

export type FormState = { ok: boolean; message: string; errors?: Record<string, string> };

const str = (max: number) => z.string().trim().max(max).optional().default('');

const leadSchema = z.object({
  type: z.enum(['contact', 'audit', 'meeting']).catch('contact'),
  name: z.string().trim().min(2, 'Please enter your name.').max(120),
  email: z.string().trim().email('Please enter a valid email address.').max(200),
  phone: z.string().trim().min(7, 'Please enter a valid phone number.').max(40),
  company: str(160),
  specialty: str(120),
  providers: str(40),
  service: str(160),
  message: str(4000),
  source: str(300),
});

/**
 * The visitor's first name, reduced to letters, apostrophes and hyphens. It is
 * put into an email sent to whatever address was typed in the form, so it must
 * not be able to carry links or other text from a stranger.
 */
function firstName(name: string): string {
  const first = name.trim().split(/\s+/)[0] || '';
  return first.replace(/[^\p{L}\p{M}'’-]/gu, '').slice(0, 40) || 'there';
}

/**
 * Auto-replies go to an address the visitor typed, so anyone could use the forms
 * to send our email to someone else. Limit each address to one reply a day, and
 * cap the total, so the site cannot be used to flood a mailbox.
 */
async function mayAutoReply(email: string): Promise<boolean> {
  return (await rateLimit(`autoreply:${email.toLowerCase()}`, 1, 24 * 60 * 60 * 1000)) && (await rateLimit('autoreply:all', 100, 60 * 60 * 1000));
}

function fieldErrors(err: z.ZodError) {
  const out: Record<string, string> = {};
  for (const issue of err.issues) {
    const k = String(issue.path[0]);
    if (!out[k]) out[k] = issue.message;
  }
  return out;
}

export async function submitLead(_prev: FormState, formData: FormData): Promise<FormState> {
  // Honeypot: real people never fill this hidden field.
  if (formData.get('website')) return { ok: true, message: 'Thank you! We will be in touch shortly.' };

  const ip = await clientIp();
  if (!await rateLimit(`lead:${ip}`, 5, 10 * 60 * 1000)) {
    return { ok: false, message: 'Too many requests. Please wait a few minutes or call us directly.' };
  }

  const parsed = leadSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { ok: false, message: 'Please check the highlighted fields.', errors: fieldErrors(parsed.error) };

  const d = parsed.data;
  try {
    await prisma.lead.create({ data: { ...d, ip } });
  } catch (e) {
    console.error('[lead] save failed', e);
    return { ok: false, message: 'Something went wrong on our side. Please try again or call us directly.' };
  }

  const label = d.type === 'audit' ? 'Free audit request' : d.type === 'meeting' ? 'Meeting request' : 'New enquiry';
  const { notifications: n, general: g } = await getSettings();
  const first = firstName(d.name);
  const replyAllowed = await mayAutoReply(d.email);
  // Emails are sent after the response, so the visitor is not kept waiting. `after`
  // keeps serverless functions (Vercel) alive until they finish, unlike a bare promise.
  after(async () => {
    await notify(`${label}: ${d.name}${d.company ? ` (${d.company})` : ''}`, {
      Name: d.name, Email: d.email, Phone: d.phone, Practice: d.company, Specialty: d.specialty,
      Providers: d.providers, Service: d.service, Message: d.message, Page: d.source,
    });
    if (replyAllowed) {
      await autoReply(d.email, n.autoReplySubject, n.autoReplyBody.replace(/\{name\}/g, first), { company: g.siteName + (g.nameSuffix ? ` ${g.nameSuffix}` : ''), phone: g.phone, email: g.email });
    }
  });

  return { ok: true, message: `Thank you, ${first}! Your request has been received. A specialist will contact you within one business day.` };
}

const applicationSchema = z.object({
  jobId: str(60),
  name: z.string().trim().min(2, 'Please enter your full name.').max(120),
  email: z.string().trim().email('Please enter a valid email address.').max(200),
  phone: z.string().trim().min(7, 'Please enter a valid phone number.').max(40),
  linkedin: str(300)
    // Accept "linkedin.com/in/name" as well as a full link, but only ever store http(s) links.
    .transform((v) => (v && !/^[a-z][a-z0-9+.-]*:/i.test(v) ? `https://${v.replace(/^\/+/, '')}` : v))
    .refine((v) => {
      if (!v) return true;
      try {
        const u = new URL(v);
        return (u.protocol === 'https:' || u.protocol === 'http:') && u.hostname.includes('.');
      } catch {
        return false;
      }
    }, 'Please enter a valid link, e.g. https://www.linkedin.com/in/your-name'),
  coverLetter: str(6000),
});

export async function submitApplication(_prev: FormState, formData: FormData): Promise<FormState> {
  if (formData.get('website')) return { ok: true, message: 'Thank you for applying!' };

  const ip = await clientIp();
  if (!await rateLimit(`apply:${ip}`, 4, 30 * 60 * 1000)) {
    return { ok: false, message: 'Too many applications from your connection. Please try again later.' };
  }

  const raw = Object.fromEntries([...formData.entries()].filter(([, v]) => typeof v === 'string'));
  const parsed = applicationSchema.safeParse(raw);
  if (!parsed.success) return { ok: false, message: 'Please check the highlighted fields.', errors: fieldErrors(parsed.error) };

  const resume = formData.get('resume');
  if (!(resume instanceof File) || resume.size === 0) {
    return { ok: false, message: 'Please attach your resume.', errors: { resume: 'Please attach your resume (PDF or Word).' } };
  }

  const d = parsed.data;
  const job = d.jobId ? await prisma.job.findUnique({ where: { id: d.jobId } }) : null;

  let saved: Awaited<ReturnType<typeof saveResume>>;
  try {
    saved = await saveResume(resume);
  } catch (e) {
    return { ok: false, message: (e as Error).message, errors: { resume: (e as Error).message } };
  }

  try {
    await prisma.application.create({
      data: {
        jobId: job?.id ?? null,
        jobTitle: job?.title ?? 'General application',
        name: d.name, email: d.email, phone: d.phone, linkedin: d.linkedin || null, coverLetter: d.coverLetter,
        resumeFile: saved.stored, resumeName: saved.original, resumeData: saved.data ? new Uint8Array(saved.data) : null, resumeMime: saved.mime,
      },
    });
  } catch (e) {
    console.error('[application] save failed', e);
    // Don't leave a resume on disk that no application points to.
    const orphan = saved.stored ? privatePath(saved.stored) : null;
    if (orphan) await unlink(orphan).catch(() => {});
    return { ok: false, message: 'Something went wrong on our side. Please try again in a few minutes.' };
  }

  const { notifications: n, general: g } = await getSettings();
  const first = firstName(d.name);
  const position = job?.title ?? 'General application';
  const replyAllowed = await mayAutoReply(d.email);
  after(async () => {
    await notify(`New job application: ${d.name} – ${position}`, {
      Name: d.name, Email: d.email, Phone: d.phone, LinkedIn: d.linkedin, Position: position,
    });
    if (replyAllowed) {
      await autoReply(d.email, n.applicationReplySubject, n.applicationReplyBody.replace(/\{name\}/g, first).replace(/\{position\}/g, job?.title ?? 'open'), { company: g.siteName + (g.nameSuffix ? ` ${g.nameSuffix}` : ''), phone: g.phone, email: g.email });
    }
  });

  return { ok: true, message: `Thank you, ${first}! Your application has been received. Our HR team will contact you if your profile matches.` };
}
