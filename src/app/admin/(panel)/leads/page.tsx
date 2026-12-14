import Link from 'next/link';
import { Download, Inbox, Search } from 'lucide-react';
import type { LeadStatus, Prisma } from '@prisma/client';
import { prisma } from '@/lib/db';
import { formatDateTime } from '@/lib/utils';
import { StatusSelect } from '@/components/admin/forms';
import { setLeadStatus } from '../../actions';
import { requireUser } from '@/lib/auth';

export const metadata = { title: 'Leads' };

const statuses: LeadStatus[] = ['NEW', 'CONTACTED', 'QUALIFIED', 'WON', 'LOST'];
const PAGE = 25;

type SP = Promise<{ status?: string; q?: string; page?: string; deleted?: string; mine?: string }>;

export default async function LeadsPage({ searchParams }: { searchParams: SP }) {
  const [sp, me] = await Promise.all([searchParams, requireUser()]);
  const mine = sp.mine === '1';
  const status = statuses.includes(sp.status as LeadStatus) ? (sp.status as LeadStatus) : undefined;
  const q = (sp.q || '').trim();
  const page = Math.max(1, Number(sp.page) || 1);
  const where: Prisma.LeadWhereInput = {
    ...(status ? { status } : {}),
    ...(mine ? { assignedToId: me.sub } : {}),
    ...(q ? { OR: ['name', 'email', 'company', 'phone', 'message'].map((f) => ({ [f]: { contains: q, mode: 'insensitive' } })) } : {}),
  };
  const [rows, total, grouped] = await Promise.all([
    prisma.lead.findMany({ where, orderBy: { createdAt: 'desc' }, take: PAGE, skip: (page - 1) * PAGE, include: { assignedTo: { select: { name: true } } } }),
    prisma.lead.count({ where }),
    prisma.lead.groupBy({ by: ['status'], _count: true }),
  ]);
  const counts = Object.fromEntries(grouped.map((g) => [g.status, g._count]));
  const all = grouped.reduce((n, g) => n + g._count, 0);
  const pages = Math.max(1, Math.ceil(total / PAGE));
  const qs = (p: Record<string, string | undefined>) => {
    const u = new URLSearchParams();
    const merged = { status, q: q || undefined, mine: mine ? '1' : undefined, ...p };
    for (const [k, v] of Object.entries(merged)) if (v) u.set(k, v);
    const s = u.toString();
    return s ? `?${s}` : '';
  };

  return (
    <>
      <div className="a-head">
        <div><h1>Leads & enquiries</h1><p>Every contact form, audit request and meeting request from the website.</p></div>
        {me.role === 'ADMIN' && <a href="/api/admin/export?type=leads" className="a-btn"><Download />Export CSV</a>}
      </div>
      {sp.deleted && <div className="a-alert a-alert-ok" style={{ marginBottom: 16 }}>Lead deleted.</div>}
      <div className="a-card">
        <div className="a-filters">
          <Link href={`/admin/leads${qs({ status: undefined, page: undefined })}`} className={`a-tab${!status ? ' active' : ''}`}>All<small>{all}</small></Link>
          {statuses.map((s) => (
            <Link key={s} href={`/admin/leads${qs({ status: s, page: undefined })}`} className={`a-tab${status === s ? ' active' : ''}`}>
              {s.charAt(0) + s.slice(1).toLowerCase()}<small>{counts[s] || 0}</small>
            </Link>
          ))}
          <Link href={`/admin/leads${qs({ mine: mine ? undefined : '1', page: undefined })}`} className={`a-tab${mine ? ' active' : ''}`}>Assigned to me</Link>
          <form className="a-search">
            {status && <input type="hidden" name="status" value={status} />}
            <input name="q" defaultValue={q} placeholder="Search name, email, company…" aria-label="Search leads" />
            <button className="a-btn a-btn-sm" aria-label="Search"><Search /></button>
          </form>
        </div>
        {rows.length === 0 ? (
          <div className="a-empty"><Inbox /><h3>No leads found</h3><p>{q || status ? 'Try a different filter.' : 'New enquiries will appear here.'}</p></div>
        ) : (
          <div className="a-table-wrap">
            <table className="a-table">
              <thead><tr><th>Contact</th><th>Type</th><th>Interested in</th><th>Owner</th><th>Received</th><th>Status</th><th /></tr></thead>
              <tbody>
                {rows.map((l) => (
                  <tr key={l.id}>
                    <td className="title-cell">
                      <Link href={`/admin/leads/${l.id}`}>{l.name}</Link>
                      <div className="muted" style={{ fontWeight: 400, fontSize: '0.8rem' }}>{[l.company, l.email, l.phone].filter(Boolean).join(' · ')}</div>
                    </td>
                    <td><span className="pill pill-type">{l.type}</span></td>
                    <td>{l.service || <span className="muted">—</span>}</td>
                    <td>{l.assignedTo?.name || <span className="muted">Unassigned</span>}</td>
                    <td className="muted tabular" style={{ whiteSpace: 'nowrap' }}>{formatDateTime(l.createdAt)}</td>
                    <td><StatusSelect action={setLeadStatus.bind(null, l.id) as (v: string) => Promise<void>} value={l.status} options={statuses} /></td>
                    <td className="actions"><Link href={`/admin/leads/${l.id}`} className="a-btn a-btn-sm">Open</Link></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        {pages > 1 && (
          <div className="a-filters" style={{ borderTop: '1px solid var(--a-line)', borderBottom: 0, justifyContent: 'space-between' }}>
            <span className="muted">Page {page} of {pages} · {total} leads</span>
            <div style={{ display: 'flex', gap: 6 }}>
              {page > 1 && <Link className="a-btn a-btn-sm" href={`/admin/leads${qs({ page: String(page - 1) })}`}>Previous</Link>}
              {page < pages && <Link className="a-btn a-btn-sm" href={`/admin/leads${qs({ page: String(page + 1) })}`}>Next</Link>}
            </div>
          </div>
        )}
      </div>
    </>
  );
}
