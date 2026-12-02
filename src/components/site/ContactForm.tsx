'use client';

import { submitWith } from '@/lib/use-submit';
import { useActionState } from 'react';
import { Send, ShieldCheck, CheckCircle2 } from 'lucide-react';
import { submitLead, type FormState } from '@/app/actions';

const initial: FormState = { ok: false, message: '' };

export default function ContactForm({
  type, services, specialties, source, defaultService,
}: { type: string; services: string[]; specialties: string[]; source: string; defaultService?: string }) {
  const [state, action, pending] = useActionState(submitLead, initial);
  const err = state.errors || {};

  if (state.ok) {
    return (
      <div className="success" role="status">
        <div className="icon-box"><CheckCircle2 size={32} /></div>
        <h2 style={{ fontSize: '1.6rem' }}>Request received</h2>
        <p className="muted">{state.message}</p>
      </div>
    );
  }

  const g = (k: string, full = false) => `input-group${err[k] ? ' error' : ''}${full ? ' full' : ''}`;

  return (
    <form onSubmit={submitWith(action)} noValidate>
      {state.message && <div className="alert alert-error" role="alert">{state.message}</div>}
      <input type="hidden" name="type" value={type} />
      <input type="hidden" name="source" value={source} />
      <div className="hp" aria-hidden="true">
        <label htmlFor="website">Website</label>
        <input id="website" name="website" tabIndex={-1} autoComplete="off" />
      </div>
      <div className="form-grid">
        <div className={g('name')}>
          <label htmlFor="name">Full name *</label>
          <input id="name" name="name" autoComplete="name" required aria-invalid={!!err.name} />
          {err.name && <span className="err">{err.name}</span>}
        </div>
        <div className={g('company')}>
          <label htmlFor="company">Practice / organization</label>
          <input id="company" name="company" autoComplete="organization" />
        </div>
        <div className={g('email')}>
          <label htmlFor="email">Work email *</label>
          <input id="email" name="email" type="email" autoComplete="email" required aria-invalid={!!err.email} />
          {err.email && <span className="err">{err.email}</span>}
        </div>
        <div className={g('phone')}>
          <label htmlFor="phone">Phone *</label>
          <input id="phone" name="phone" type="tel" autoComplete="tel" required aria-invalid={!!err.phone} />
          {err.phone && <span className="err">{err.phone}</span>}
        </div>
        <div className="input-group">
          <label htmlFor="specialty">Specialty</label>
          <select id="specialty" name="specialty" defaultValue="">
            <option value="">Select specialty</option>
            {specialties.map((s) => <option key={s}>{s}</option>)}
            <option>Other</option>
          </select>
        </div>
        <div className="input-group">
          <label htmlFor="providers">Number of providers</label>
          <select id="providers" name="providers" defaultValue="">
            <option value="">Select</option>
            <option>1</option><option>2–5</option><option>6–15</option><option>16–50</option><option>50+</option>
          </select>
        </div>
        <div className="input-group full">
          <label htmlFor="service">I&apos;m interested in</label>
          <select id="service" name="service" defaultValue={defaultService && services.includes(defaultService) ? defaultService : type === 'audit' ? 'Free revenue audit' : ''}>
            <option value="">Select a service</option>
            <option>Free revenue audit</option>
            <option>Full revenue cycle management</option>
            {services.map((s) => <option key={s}>{s}</option>)}
            <option>Not sure yet</option>
          </select>
        </div>
        <div className="input-group full">
          <label htmlFor="message">{type === 'meeting' ? 'Preferred date & time, and what you would like to discuss' : 'How can we help?'}</label>
          <textarea id="message" name="message" placeholder="Current challenges, EHR system, monthly claim volume..." />
        </div>
      </div>
      <button type="submit" className="btn btn-primary btn-lg btn-block" style={{ marginTop: 22 }} disabled={pending}>
        {pending ? 'Sending…' : type === 'meeting' ? 'Request Meeting' : type === 'audit' ? 'Request Free Audit' : 'Send Message'} <Send />
      </button>
      <p className="form-foot"><ShieldCheck />Please do not include patient information. Your details are kept confidential.</p>
    </form>
  );
}
