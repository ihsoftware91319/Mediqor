'use client';

import { submitWith } from '@/lib/use-submit';
import { useActionState } from 'react';
import { CircleAlert, CircleCheck, Mail } from 'lucide-react';
import { requestPasswordReset } from '../reset-actions';

export default function ForgotForm() {
  const [state, action, pending] = useActionState(requestPasswordReset, {});
  if (state.ok) {
    return <div className="a-alert a-alert-ok" role="status"><CircleCheck />{state.message}</div>;
  }
  return (
    <form onSubmit={submitWith(action)} className="a-form">
      {state.error && <div className="a-alert a-alert-error" role="alert"><CircleAlert />{state.error}</div>}
      <div className="a-field">
        <label htmlFor="email">Email</label>
        <input id="email" name="email" type="email" autoComplete="username" required autoFocus />
      </div>
      <button className="a-btn a-btn-primary" style={{ padding: '11px 16px' }} disabled={pending}><Mail />{pending ? 'Sending…' : 'Email me a reset link'}</button>
    </form>
  );
}
