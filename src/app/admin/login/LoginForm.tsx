'use client';

import { submitWith } from '@/lib/use-submit';
import { useActionState } from 'react';
import { CircleAlert, LogIn } from 'lucide-react';
import { login } from '../actions';

export default function LoginForm({ next }: { next?: string }) {
  const [state, action, pending] = useActionState(login, {});
  return (
    <form onSubmit={submitWith(action)} className="a-form">
      {state.error && <div className="a-alert a-alert-error" role="alert"><CircleAlert />{state.error}</div>}
      <input type="hidden" name="next" value={next || ''} />
      <div className="a-field">
        <label htmlFor="email">Email</label>
        <input id="email" name="email" type="email" autoComplete="username" required autoFocus />
      </div>
      <div className="a-field">
        <label htmlFor="password">Password</label>
        <input id="password" name="password" type="password" autoComplete="current-password" required />
      </div>
      {state.needCode && (
        <div className="a-field">
          <label htmlFor="code">Authentication code</label>
          <input id="code" name="code" type="text" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9 ]*" maxLength={7} placeholder="123456" autoFocus required />
          <div className="help">Open your authenticator app and enter the 6-digit code for this account.</div>
        </div>
      )}
      <button className="a-btn a-btn-primary" style={{ padding: '11px 16px' }} disabled={pending}><LogIn />{pending ? 'Signing in…' : state.needCode ? 'Verify & sign in' : 'Sign in'}</button>
    </form>
  );
}
