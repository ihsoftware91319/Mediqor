import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Mail, Phone } from 'lucide-react';
import { prisma } from '@/lib/db';
import { requireUser } from '@/lib/auth';
import { formatDateTime, telHref } from '@/lib/utils';
import { ActionForm, ConfirmButton } from '@/components/admin/forms';
import { deleteLead, updateLead } from '../../../actions';

export const metadata = { title: 'Lead' };

export default async function LeadPage({ params }: { params: Promise<{ id: string }> }) {
  const [lead, users, me] = await Promise.all([
    prisma.lead.findUnique({ where: { id: (await params).id } }),
    prisma.user.findMany({ select: { id: true, name: true }, orderBy: { name: 'asc' } }),
    requireUser(),
  ]);
  if (!lead) notFound();
  const rows: Array<[string, string]> = [
    ['Request type', lead.type],
    ['Email', lead.email],
    ['Phone', lead.phone],
    ['Practice', lead.company],
    ['Specialty', lead.specialty],
    ['Providers', lead.providers],
    ['Interested in', lead.service],
    ['Submitted from', lead.source],
    ['Received', formatDateTime(lead.createdAt)],
  ];
  return (
    <>
      <div className="a-head">
        <div>
          <div className="a-crumbs"><Link href="/admin/leads">Leads</Link><span>/</span><span>{lead.name}</span></div>
          <h1>{lead.name}</h1>
          <p>{lead.company || 'Website enquiry'} · <span className={`pill pill-${lead.status.toLowerCase()}`}>{lead.status.toLowerCase()}</span></p>
        </div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <a href={`mailto:${lead.email}`} className="a-btn"><Mail />Email</a>
          {lead.phone && <a href={telHref(lead.phone)} className="a-btn"><Phone />Call</a>}
          {me.role === 'ADMIN' && <ConfirmButton action={deleteLead.bind(null, lead.id)} confirmText="Delete this lead permanently?" />}
        </div>
      </div>
      <div className="a-grid a-grid-main">
        <div className="a-card">
          <div className="a-card-head"><h2>Details</h2></div>
          <div className="a-card-body">
            <dl className="dl">{rows.filter(([, v]) => v).map(([k, v]) => (<div key={k} style={{ display: 'contents' }}><dt>{k}</dt><dd>{v}</dd></div>))}</dl>
            {lead.message && (<><h3 style={{ fontSize: '0.95rem', margin: '22px 0 8px' }}>Message</h3><div className="msg-box">{lead.message}</div></>)}
          </div>
        </div>
        <ActionForm action={updateLead.bind(null, lead.id)} submitLabel="Update lead">
          <div className="a-field">
            <label htmlFor="status">Status</label>
            <select id="status" name="status" defaultValue={lead.status}>
              {['NEW', 'CONTACTED', 'QUALIFIED', 'WON', 'LOST'].map((s) => <option key={s} value={s}>{s.charAt(0) + s.slice(1).toLowerCase()}</option>)}
            </select>
          </div>
          <div className="a-field">
            <label htmlFor="assignedToId">Assigned to</label>
            <select id="assignedToId" name="assignedToId" defaultValue={lead.assignedToId || ''}>
              <option value="">Unassigned</option>
              {users.map((u) => <option key={u.id} value={u.id}>{u.name}</option>)}
            </select>
          </div>
          <div className="a-field">
            <label htmlFor="notes">Internal notes</label>
            <textarea id="notes" name="notes" defaultValue={lead.notes} rows={8} placeholder="Call notes, follow-up dates, quotes…" />
          </div>
        </ActionForm>
      </div>
    </>
  );
}
