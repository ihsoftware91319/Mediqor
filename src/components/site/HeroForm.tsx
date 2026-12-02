'use client';

import { useActionState } from 'react';
import { ArrowRight, CheckCircle2, Lock } from 'lucide-react';
import { submitLead, type FormState } from '@/app/actions';
import { submitWith } from '@/lib/use-submit';

const initial: FormState = { ok: false, message: '' };

export default function HeroForm({ title, text }: { title: string; text: string }) {
  const [state, action, pending] = useActionState(submitLead, initial);
  const err = state.errors || {};
  return (
    <div className="hero-form">
      {state.ok ? (
        <div className="success" role="status" style={{ padding: '24px 4px' }}>
          <div className="icon-box"><CheckCircle2 size={30} /></div>
          <h3>Request received</h3>
          <p className="muted" style={{ margin: 0 }}>{state.message}</p>
        </div>
      ) : (
        <>
          <h3>{title}</h3>
          <p className="muted">{text}</p>
          <form onSubmit={submitWith(action)} noValidate>
            {state.message && <div className="alert alert-error" role="alert">{state.message}</div>}
            <input type="hidden" name="type" value="audit" />
            <input type="hidden" name="service" value="Free revenue audit" />
            <input type="hidden" name="source" value="/ (hero form)" />
            <div className="hp" aria-hidden="true"><input name="website" tabIndex={-1} autoComplete="off" /></div>
            <div className="hf-grid">
              <div className={`input-group${err.name ? ' error' : ''}`}><label htmlFor="hf-name">Full name</label><input id="hf-name" name="name" autoComplete="name" />{err.name && <span className="err">{err.name}</span>}</div>
              <div className="input-group"><label htmlFor="hf-company">Practice name</label><input id="hf-company" name="company" autoComplete="organization" /></div>
              <div className={`input-group${err.email ? ' error' : ''}`}><label htmlFor="hf-email">Work email</label><input id="hf-email" name="email" type="email" autoComplete="email" />{err.email && <span className="err">{err.email}</span>}</div>
              <div className={`input-group${err.phone ? ' error' : ''}`}><label htmlFor="hf-phone">Phone</label><input id="hf-phone" name="phone" type="tel" autoComplete="tel" />{err.phone && <span className="err">{err.phone}</span>}</div>
            </div>
            <button type="submit" className="btn btn-primary btn-lg btn-block" disabled={pending} style={{ marginTop: 16 }}>
              {pending ? 'Sending…' : 'Get my free audit'} <ArrowRight />
            </button>
            <p className="form-foot"><Lock />HIPAA-conscious. No patient data needed.</p>
          </form>
        </>
      )}
    </div>
  );
}
