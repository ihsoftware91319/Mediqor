import QRCode from 'qrcode';
import { ShieldCheck, ShieldAlert, Smartphone } from 'lucide-react';
import { requireUser } from '@/lib/auth';
import { prisma } from '@/lib/db';
import { getSettings } from '@/lib/data';
import { otpauthUrl } from '@/lib/totp';
import { ActionForm } from '@/components/admin/forms';
import { changePassword, disableTwoFactor, enableTwoFactor, startTwoFactor } from '../../actions';

export const metadata = { title: 'My account' };

export default async function AccountPage() {
  const me = await requireUser();
  const [user, { general: g }] = await Promise.all([prisma.user.findUnique({ where: { id: me.sub } }), getSettings()]);
  const pending = user && !user.totpEnabled && user.totpSecret;
  const qr = pending ? await QRCode.toDataURL(otpauthUrl(user.totpSecret!, user.email, `${g.siteName} Admin`), { margin: 1, width: 220 }) : null;

  return (
    <>
      <div className="a-head"><div><h1>My account</h1><p>Signed in as {me.email}</p></div></div>
      <div className="a-grid a-grid-2" style={{ alignItems: 'start' }}>
        <div>
          <h2 style={{ fontSize: '1rem', marginBottom: 10 }}>Change password</h2>
          <ActionForm action={changePassword} submitLabel="Change password">
            <div className="a-field"><label htmlFor="cur">Current password</label><input id="cur" name="current" type="password" autoComplete="current-password" required /></div>
            <div className="a-field"><label htmlFor="new">New password</label><input id="new" name="next" type="password" autoComplete="new-password" minLength={10} required /><div className="help">At least 10 characters. You will stay signed in here; other devices are signed out.</div></div>
            <div className="a-field"><label htmlFor="conf">Confirm new password</label><input id="conf" name="confirm" type="password" autoComplete="new-password" required /></div>
          </ActionForm>
        </div>
        <div>
          <h2 style={{ fontSize: '1rem', marginBottom: 10 }}>Two-factor sign-in</h2>
          {user?.totpEnabled ? (
            <ActionForm action={disableTwoFactor} submitLabel="Turn off two-factor sign-in">
              <div className="a-alert a-alert-ok"><ShieldCheck />Two-factor sign-in is on. Your account is protected even if your password is stolen.</div>
              <div className="a-field"><label htmlFor="d-pass">Password</label><input id="d-pass" name="password" type="password" autoComplete="current-password" required /></div>
              <div className="a-field"><label htmlFor="d-code">Current 6-digit code</label><input id="d-code" name="code" type="text" inputMode="numeric" autoComplete="one-time-code" maxLength={7} required /></div>
            </ActionForm>
          ) : pending ? (
            <ActionForm action={enableTwoFactor} submitLabel="Verify & turn on">
              <ol style={{ margin: 0, paddingLeft: 18, display: 'grid', gap: 8 }}>
                <li>Install <b>Google Authenticator</b>, <b>Microsoft Authenticator</b> or <b>Authy</b> on your phone.</li>
                <li>Scan this QR code with the app.</li>
                <li>Enter the 6-digit code the app shows.</li>
              </ol>
              {qr && <img src={qr} alt="QR code for your authenticator app" width={180} height={180} style={{ border: '1px solid var(--a-line)', borderRadius: 10 }} />}
              <div className="help">Can&apos;t scan? Enter this key manually: <code style={{ userSelect: 'all', wordBreak: 'break-all' }}>{user!.totpSecret}</code></div>
              <div className="a-field"><label htmlFor="e-code">6-digit code</label><input id="e-code" name="code" type="text" inputMode="numeric" autoComplete="one-time-code" maxLength={7} required /></div>
            </ActionForm>
          ) : (
            <div className="a-card"><div className="a-card-body" style={{ display: 'grid', gap: 14 }}>
              <div className="a-alert a-alert-error" style={{ background: 'var(--a-warn-soft)', borderColor: '#fde68a', color: '#92400e' }}><ShieldAlert />Two-factor sign-in is off. We strongly recommend turning it on.</div>
              <p className="muted" style={{ margin: 0 }}>After setup, signing in needs your password <b>and</b> a code from your phone.</p>
              <form action={startTwoFactor}><button className="a-btn a-btn-primary"><Smartphone />Set up two-factor sign-in</button></form>
              <p className="help" style={{ margin: 0 }}>Lost your phone? An administrator on the server can reset it with the create-admin command (see README).</p>
            </div></div>
          )}
        </div>
      </div>
    </>
  );
}
