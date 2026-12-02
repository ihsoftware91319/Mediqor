'use client';

import { submitWith } from '@/lib/use-submit';
import { useActionState } from 'react';
import { Send, CheckCircle2 } from 'lucide-react';
import { submitApplication, type FormState } from '@/app/actions';

const initial: FormState = { ok: false, message: '' };

export default function ApplicationForm({ jobId }: { jobId?: string }) {
  const [state, action, pending] = useActionState(submitApplication, initial);
  const err = state.errors || {};

  if (state.ok) {
    return (
      <div className="success" role="status">
        <div className="icon-box"><CheckCircle2 size={32} /></div>
        <h2 style={{ fontSize: '1.5rem' }}>Application submitted</h2>
        <p className="muted">{state.message}</p>
      </div>
    );
  }

  const g = (k: string, full = false) => `input-group${err[k] ? ' error' : ''}${full ? ' full' : ''}`;

  return (
    <form onSubmit={submitWith(action)} noValidate>
      {state.message && <div className="alert alert-error" role="alert">{state.message}</div>}
      {jobId && <input type="hidden" name="jobId" value={jobId} />}
      <div className="hp" aria-hidden="true"><input name="website" tabIndex={-1} autoComplete="off" /></div>
      <div className="form-grid">
        <div className={g('name')}>
          <label htmlFor="a-name">Full name *</label>
          <input id="a-name" name="name" autoComplete="name" />
          {err.name && <span className="err">{err.name}</span>}
        </div>
        <div className={g('email')}>
          <label htmlFor="a-email">Email *</label>
          <input id="a-email" name="email" type="email" autoComplete="email" />
          {err.email && <span className="err">{err.email}</span>}
        </div>
        <div className={g('phone')}>
          <label htmlFor="a-phone">Phone *</label>
          <input id="a-phone" name="phone" type="tel" autoComplete="tel" />
          {err.phone && <span className="err">{err.phone}</span>}
        </div>
        <div className="input-group">
          <label htmlFor="a-linkedin">LinkedIn profile</label>
          <input id="a-linkedin" name="linkedin" type="url" placeholder="https://linkedin.com/in/…" />
        </div>
        <div className={g('resume', true)}>
          <label htmlFor="a-resume">Resume / CV * <span className="muted" style={{ fontWeight: 400 }}>(PDF or Word, max 5 MB)</span></label>
          <div className="file-input">
            <input id="a-resume" name="resume" type="file" accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document" />
          </div>
          {err.resume && <span className="err">{err.resume}</span>}
        </div>
        <div className="input-group full">
          <label htmlFor="a-cover">Cover letter</label>
          <textarea id="a-cover" name="coverLetter" placeholder="Tell us briefly about your experience and why you'd like to join." />
        </div>
      </div>
      <button type="submit" className="btn btn-primary btn-lg btn-block" style={{ marginTop: 22 }} disabled={pending}>
        {pending ? 'Uploading…' : 'Submit application'} <Send />
      </button>
    </form>
  );
}
