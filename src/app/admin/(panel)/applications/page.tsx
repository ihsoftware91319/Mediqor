import Link from 'next/link';
import { Download, FileUser, Search } from 'lucide-react';
import type { ApplicationStatus, Prisma } from '@prisma/client';
import { requireUser } from '@/lib/auth';
import { prisma } from '@/lib/db';
import { formatDateTime } from '@/lib/utils';

export const metadata = { title: 'Applications' };

const statuses: ApplicationStatus[] = ['NEW', 'REVIEWING', 'INTERVIEW', 'HIRED', 'REJECTED'];

export default async function ApplicationsPage({ searchParams }: { searchParams: Promise<{ status?: string; q?: string; deleted?: string }> }) {
  const [sp, me] = await Promise.all([searchParams, requireUser()]);
  const status = statuses.includes(sp.status as ApplicationStatus) ? (sp.status as ApplicationStatus) : undefined;
  const q = (sp.q || '').trim();
  const where: Prisma.ApplicationWhereInput = {
    ...(status ? { status } : {}),
    ...(q ? { OR: ['name', 'email', 'jobTitle', 'phone'].map((f) => ({ [f]: { contains: q, mode: 'insensitive' } })) } : {}),
  };
  const [rows, grouped] = await Promise.all([
    prisma.application.findMany({ where, orderBy: { createdAt: 'desc' }, take: 200, omit: { resumeData: true } }),
    prisma.application.groupBy({ by: ['status'], _count: true }),
  ]);
  const counts = Object.fromEntries(grouped.map((g) => [g.status, g._count]));
  const all = grouped.reduce((n, g) => n + g._count, 0);

  return (
    <>
      <div className="a-head">
        <div><h1>Job applications</h1><p>Applications submitted through the Careers page. Resumes are stored privately.</p></div>
        {me.role === 'ADMIN' && <a href="/api/admin/export?type=applications" className="a-btn"><Download />Export CSV</a>}
      </div>
      {sp.deleted && <div className="a-alert a-alert-ok" style={{ marginBottom: 16 }}>Application deleted.</div>}
      <div className="a-card">
        <div className="a-filters">
          <Link href="/admin/applications" className={`a-tab${!status ? ' active' : ''}`}>All<small>{all}</small></Link>
          {statuses.map((s) => (
            <Link key={s} href={`/admin/applications?status=${s}`} className={`a-tab${status === s ? ' active' : ''}`}>{s.charAt(0) + s.slice(1).toLowerCase()}<small>{counts[s] || 0}</small></Link>
          ))}
          <form className="a-search">
            {status && <input type="hidden" name="status" value={status} />}
            <input name="q" defaultValue={q} placeholder="Search name, email, position…" aria-label="Search applications" />
            <button className="a-btn a-btn-sm" aria-label="Search"><Search /></button>
          </form>
        </div>
        {rows.length === 0 ? (
          <div className="a-empty"><FileUser /><h3>No applications</h3><p>Applications from the Careers page will appear here.</p></div>
        ) : (
          <div className="a-table-wrap">
            <table className="a-table">
              <thead><tr><th>Applicant</th><th>Position</th><th>Received</th><th>Status</th><th /></tr></thead>
              <tbody>
                {rows.map((a) => (
                  <tr key={a.id}>
                    <td className="title-cell"><Link href={`/admin/applications/${a.id}`}>{a.name}</Link><div className="muted" style={{ fontWeight: 400, fontSize: '0.8rem' }}>{a.email} · {a.phone}</div></td>
                    <td>{a.jobTitle}</td>
                    <td className="muted tabular" style={{ whiteSpace: 'nowrap' }}>{formatDateTime(a.createdAt)}</td>
                    <td><span className={`pill pill-${a.status.toLowerCase()}`}>{a.status.toLowerCase()}</span></td>
                    <td className="actions">
                      {(a.resumeFile || a.resumeName) && <a href={`/api/admin/resume/${a.id}`} target="_blank" rel="noopener" className="a-btn a-btn-sm">Resume</a>}
                      <Link href={`/admin/applications/${a.id}`} className="a-btn a-btn-sm">Open</Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </>
  );
}
