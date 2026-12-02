'use server';

import { z } from 'zod';
import { prisma } from '@/lib/db';
import { rateLimit } from '@/lib/rate-limit';
import { clientIp } from '@/lib/request';
import { notify, autoReply } from '@/lib/mail';
import { getSettings } from '@/lib/data';
import { saveResume } from '@/lib/storage';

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
  if (!rateLimit(`lead:${ip}`, 5, 10 * 60 * 1000)) {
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
  void notify(`${label}: ${d.name}${d.company ? ` (${d.company})` : ''}`, {
    Name: d.name, Email: d.email, Phone: d.phone, Practice: d.company, Specialty: d.specialty,
    Providers: d.providers, Service: d.service, Message: d.message, Page: d.source,
  });

  const { notifications: n, general: g } = await getSettings();
  void autoReply(d.email, n.autoReplySubject, n.autoReplyBody.replace(/\{name\}/g, d.name.split(' ')[0]), { company: g.siteName + (g.nameSuffix ? ` ${g.nameSuffix}` : ''), phone: g.phone, email: g.email });

  return { ok: true, message: `Thank you, ${d.name.split(' ')[0]}! Your request has been received. A specialist will contact you within one business day.` };
}

const applicationSchema = z.object({
  jobId: str(60),
  name: z.string().trim().min(2, 'Please enter your full name.').max(120),
  email: z.string().trim().email('Please enter a valid email address.').max(200),
  phone: z.string().trim().min(7, 'Please enter a valid phone number.').max(40),
  linkedin: str(300),
  coverLetter: str(6000),
});

export async function submitApplication(_prev: FormState, formData: FormData): Promise<FormState> {
  if (formData.get('website')) return { ok: true, message: 'Thank you for applying!' };

  const ip = await clientIp();
  if (!rateLimit(`apply:${ip}`, 4, 30 * 60 * 1000)) {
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

  await prisma.application.create({
    data: {
      jobId: job?.id ?? null,
      jobTitle: job?.title ?? 'General application',
      name: d.name, email: d.email, phone: d.phone, linkedin: d.linkedin || null, coverLetter: d.coverLetter,
      resumeFile: saved.stored, resumeName: saved.original, resumeData: saved.data ? new Uint8Array(saved.data) : null, resumeMime: saved.mime,
    },
  });

  void notify(`New job application: ${d.name} – ${job?.title ?? 'General application'}`, {
    Name: d.name, Email: d.email, Phone: d.phone, LinkedIn: d.linkedin, Position: job?.title ?? 'General application',
  });

  const { notifications: n, general: g } = await getSettings();
  void autoReply(d.email, n.applicationReplySubject, n.applicationReplyBody.replace(/\{name\}/g, d.name.split(' ')[0]).replace(/\{position\}/g, job?.title ?? 'open'), { company: g.siteName + (g.nameSuffix ? ` ${g.nameSuffix}` : ''), phone: g.phone, email: g.email });

  return { ok: true, message: `Thank you, ${d.name.split(' ')[0]}! Your application has been received. Our HR team will contact you if your profile matches.` };
}
