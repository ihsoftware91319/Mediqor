import nodemailer from 'nodemailer';

const enabled = () => Boolean(process.env.SMTP_HOST && process.env.NOTIFY_EMAIL);
const smtpReady = () => Boolean(process.env.SMTP_HOST);

function transport() {
  return nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT || 587),
    secure: Number(process.env.SMTP_PORT) === 465,
    auth: process.env.SMTP_USER ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASSWORD } : undefined,
  });
}

function esc(s: string) {
  return s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);
}

/** Sends an internal notification email. Never throws; failures are logged only. */
export async function notify(subject: string, fields: Record<string, string | undefined | null>) {
  if (!enabled()) return;
  try {
    const rows = Object.entries(fields)
      .filter(([, v]) => v)
      .map(([k, v]) => `<tr><td style="padding:6px 12px;color:#64748b">${esc(k)}</td><td style="padding:6px 12px">${esc(String(v)).replace(/\n/g, '<br>')}</td></tr>`)
      .join('');
    await transport().sendMail({
      from: process.env.SMTP_FROM || process.env.SMTP_USER,
      to: process.env.NOTIFY_EMAIL,
      subject,
      html: `<h2 style="font-family:sans-serif">${esc(subject)}</h2><table style="font-family:sans-serif;font-size:14px">${rows}</table>`,
    });
  } catch (err) {
    console.error('[mail] notification failed:', (err as Error).message);
  }
}

/** Sends a plain, friendly auto-reply to someone who filled in a form. Never throws. */
export async function autoReply(to: string, subject: string, body: string, signature: { company: string; phone?: string; email?: string }) {
  if (!smtpReady() || !subject.trim() || !body.trim()) return;
  try {
    const sig = [signature.company, signature.phone, signature.email].filter(Boolean).join('\n');
    const text = `${body.trim()}\n\nKind regards,\n${sig}`;
    const html = `<div style="font-family:Arial,sans-serif;font-size:15px;line-height:1.6;color:#1f2937">${esc(text).replace(/\n/g, '<br>')}</div>`;
    await transport().sendMail({ from: process.env.SMTP_FROM || process.env.SMTP_USER, to, subject, text, html, replyTo: signature.email || undefined });
  } catch (err) {
    console.error('[mail] auto-reply failed:', (err as Error).message);
  }
}
