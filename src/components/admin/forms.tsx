'use client';

import { submitWith } from '@/lib/use-submit';
import { useActionState, useTransition } from 'react';
import { CircleAlert, CircleCheck, Save, Trash2 } from 'lucide-react';
import type { ActionState } from '@/app/admin/actions';

type Action = (prev: ActionState, fd: FormData) => Promise<ActionState>;

/** Form wrapper with error/success messages and a sticky save bar. */
export function ActionForm({
  action, children, submitLabel = 'Save changes', extra, card = true,
}: { action: Action; children: React.ReactNode; submitLabel?: string; extra?: React.ReactNode; card?: boolean }) {
  const [state, formAction, pending] = useActionState(action, {});
  const body = (
    <>
      <div className={card ? 'a-card-body a-form' : 'a-form'}>
        {state.error && <div className="a-alert a-alert-error" role="alert"><CircleAlert />{state.error}</div>}
        {state.ok && state.message && <div className="a-alert a-alert-ok" role="status"><CircleCheck />{state.message}</div>}
        {children}
      </div>
      <div className={card ? 'a-form-actions' : ''} style={card ? undefined : { marginTop: 16 }}>
        <button type="submit" className="a-btn a-btn-primary" disabled={pending}><Save />{pending ? 'Saving…' : submitLabel}</button>
        {extra}
      </div>
    </>
  );
  return <form onSubmit={submitWith(formAction)} className={card ? 'a-card' : undefined}>{body}</form>;
}

/** Button that asks for confirmation before running a server action. */
export function ConfirmButton({
  action, label = 'Delete', confirmText = 'Are you sure? This cannot be undone.', small = false,
}: { action: () => Promise<void>; label?: string; confirmText?: string; small?: boolean }) {
  const [pending, start] = useTransition();
  return (
    <button
      type="button"
      className={`a-btn a-btn-danger${small ? ' a-btn-sm' : ''}`}
      disabled={pending}
      onClick={() => { if (window.confirm(confirmText)) start(() => action()); }}
    >
      <Trash2 />{pending ? 'Deleting…' : label}
    </button>
  );
}

/** Small toggle used in list tables (e.g. publish / unpublish). */
export function ToggleButton({ action, on, labels }: { action: () => Promise<void>; on: boolean; labels: [string, string] }) {
  const [pending, start] = useTransition();
  return (
    <button type="button" className={`pill ${on ? 'pill-on' : 'pill-off'}`} style={{ border: 0, cursor: 'pointer' }} disabled={pending} onClick={() => start(() => action())} title="Click to change">
      {on ? labels[0] : labels[1]}
    </button>
  );
}

/** Select that immediately saves a status. */
export function StatusSelect({ action, value, options }: { action: (v: string) => Promise<void>; value: string; options: string[] }) {
  const [pending, start] = useTransition();
  return (
    <select className="a-input" style={{ width: 'auto', padding: '5px 8px', fontSize: '0.8rem' }} defaultValue={value} disabled={pending} onChange={(e) => { const v = e.target.value; start(() => action(v)); }} aria-label="Status">
      {options.map((o) => <option key={o} value={o}>{o.charAt(0) + o.slice(1).toLowerCase()}</option>)}
    </select>
  );
}
