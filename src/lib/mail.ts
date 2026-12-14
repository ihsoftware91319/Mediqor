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

/** True when an SMTP server is configured, so emails can be sent at all. */
export const mailReady = smtpReady;

/** Sends a password-reset link to an admin user. Returns false if sending failed. */
export async function sendPasswordReset(to: string, name: string, link: string, siteName: string, minutes: number): Promise<boolean> {
  if (!smtpReady()) return false;
  const text =
    `Hi ${name},\n\nSomeone (hopefully you) asked to reset the password for your ${siteName} admin account.\n\n` +
    `Open this link to choose a new password. It works once and expires in ${minutes} minutes:\n${link}\n\n` +
    `If you did not ask for this, you can ignore this email. Your password will not change.`;
  const html =
    `<div style="font-family:Arial,sans-serif;font-size:15px;line-height:1.6;color:#1f2937">` +
    `<p>Hi ${esc(name)},</p><p>Someone (hopefully you) asked to reset the password for your ${esc(siteName)} admin account.</p>` +
    `<p><a href="${esc(link)}" style="display:inline-block;background:#0f766e;color:#fff;padding:10px 18px;border-radius:8px;text-decoration:none">Choose a new password</a></p>` +
    `<p style="color:#64748b;font-size:13px">The link works once and expires in ${minutes} minutes. If you did not ask for this, ignore this email and your password will not change.</p></div>`;
  try {
    await transport().sendMail({ from: process.env.SMTP_FROM || process.env.SMTP_USER, to, subject: `Reset your ${siteName} admin password`, text, html });
    return true;
  } catch (err) {
    console.error('[mail] password reset failed:', (err as Error).message);
    return false;
  }
}
