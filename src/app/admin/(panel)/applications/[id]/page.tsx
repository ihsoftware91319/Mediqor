import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Mail, Phone, FileDown } from 'lucide-react';
import { prisma } from '@/lib/db';
import { requireUser } from '@/lib/auth';
import { formatDateTime, telHref } from '@/lib/utils';
import { ActionForm, ConfirmButton } from '@/components/admin/forms';
import { deleteApplication, updateApplication } from '../../../actions';

export const metadata = { title: 'Application' };

export default async function ApplicationPage({ params }: { params: Promise<{ id: string }> }) {
  const [a, me] = await Promise.all([prisma.application.findUnique({ where: { id: (await params).id }, omit: { resumeData: true } }), requireUser()]);
  if (!a) notFound();
  return (
    <>
      <div className="a-head">
        <div>
          <div className="a-crumbs"><Link href="/admin/applications">Applications</Link><span>/</span><span>{a.name}</span></div>
          <h1>{a.name}</h1>
          <p>{a.jobTitle} · <span className={`pill pill-${a.status.toLowerCase()}`}>{a.status.toLowerCase()}</span></p>
        </div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          {(a.resumeFile || a.resumeName) && <a href={`/api/admin/resume/${a.id}`} target="_blank" rel="noopener" className="a-btn a-btn-primary"><FileDown />Open resume</a>}
          <a href={`mailto:${a.email}`} className="a-btn"><Mail />Email</a>
          <a href={telHref(a.phone)} className="a-btn"><Phone />Call</a>
          {me.role === 'ADMIN' && <ConfirmButton action={deleteApplication.bind(null, a.id)} confirmText="Delete this application and the resume file?" />}
        </div>
      </div>
      <div className="a-grid a-grid-main">
        <div className="a-card">
          <div className="a-card-head"><h2>Applicant</h2></div>
          <div className="a-card-body">
            <dl className="dl">
              <dt>Position</dt><dd>{a.jobTitle}</dd>
              <dt>Email</dt><dd>{a.email}</dd>
              <dt>Phone</dt><dd>{a.phone}</dd>
              {a.linkedin && (<><dt>LinkedIn</dt><dd>{/^https?:\/\//i.test(a.linkedin) ? <a href={a.linkedin} target="_blank" rel="noopener noreferrer" style={{ color: 'var(--a-accent)' }}>{a.linkedin}</a> : a.linkedin}</dd></>)}
              <dt>Resume</dt><dd>{a.resumeName || '—'}</dd>
              <dt>Received</dt><dd>{formatDateTime(a.createdAt)}</dd>
            </dl>
            {a.coverLetter && (<><h3 style={{ fontSize: '0.95rem', margin: '22px 0 8px' }}>Cover letter</h3><div className="msg-box">{a.coverLetter}</div></>)}
          </div>
        </div>
        <ActionForm action={updateApplication.bind(null, a.id)} submitLabel="Update">
          <div className="a-field">
            <label htmlFor="status">Status</label>
            <select id="status" name="status" defaultValue={a.status}>
              {['NEW', 'REVIEWING', 'INTERVIEW', 'HIRED', 'REJECTED'].map((s) => <option key={s} value={s}>{s.charAt(0) + s.slice(1).toLowerCase()}</option>)}
            </select>
          </div>
          <div className="a-field">
            <label htmlFor="notes">Internal notes</label>
            <textarea id="notes" name="notes" defaultValue={a.notes} rows={8} placeholder="Interview notes, feedback…" />
          </div>
        </ActionForm>
      </div>
    </>
  );
}
