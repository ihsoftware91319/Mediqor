'use client';

import { submitWith } from '@/lib/use-submit';
import { useActionState } from 'react';
import { CircleAlert, KeyRound } from 'lucide-react';
import { resetPassword } from '../reset-actions';

export default function ResetForm({ token, needCode }: { token: string; needCode: boolean }) {
  const [state, action, pending] = useActionState(resetPassword, {});
  const showCode = needCode || state.needCode;
  return (
    <form onSubmit={submitWith(action)} className="a-form">
      {state.error && <div className="a-alert a-alert-error" role="alert"><CircleAlert />{state.error}</div>}
      <input type="hidden" name="token" value={token} />
      <div className="a-field">
        <label htmlFor="password">New password</label>
        <input id="password" name="password" type="password" autoComplete="new-password" minLength={10} required autoFocus />
        <div className="help">At least 10 characters.</div>
      </div>
      <div className="a-field">
        <label htmlFor="confirm">Repeat new password</label>
        <input id="confirm" name="confirm" type="password" autoComplete="new-password" minLength={10} required />
      </div>
      {showCode && (
        <div className="a-field">
          <label htmlFor="code">Authentication code</label>
          <input id="code" name="code" type="text" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9 ]*" maxLength={7} placeholder="123456" required />
          <div className="help">This account uses two-factor sign-in, so enter the 6-digit code from your authenticator app too.</div>
        </div>
      )}
      <button className="a-btn a-btn-primary" style={{ padding: '11px 16px' }} disabled={pending}><KeyRound />{pending ? 'Saving…' : 'Set new password'}</button>
    </form>
  );
}
