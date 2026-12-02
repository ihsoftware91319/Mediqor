import Link from 'next/link';
import { History } from 'lucide-react';
import { prisma } from '@/lib/db';
import { requireUser } from '@/lib/auth';
import { formatDateTime } from '@/lib/utils';

export const metadata = { title: 'Activity log' };
const PAGE = 50;

export default async function ActivityPage({ searchParams }: { searchParams: Promise<{ page?: string }> }) {
  await requireUser('ADMIN');
  const page = Math.max(1, Number((await searchParams).page) || 1);
  const [rows, total] = await Promise.all([
    prisma.activityLog.findMany({ orderBy: { createdAt: 'desc' }, take: PAGE, skip: (page - 1) * PAGE }),
    prisma.activityLog.count(),
  ]);
  const pages = Math.max(1, Math.ceil(total / PAGE));
  return (
    <>
      <div className="a-head"><div><h1>Activity log</h1><p>Who changed what, and when. Includes sign-ins and failed sign-in attempts.</p></div></div>
      <div className="a-card">
        {rows.length === 0 ? (
          <div className="a-empty"><History /><h3>No activity yet</h3></div>
        ) : (
          <div className="a-table-wrap">
            <table className="a-table">
              <thead><tr><th>When</th><th>Who</th><th>Action</th><th>Item</th><th>IP address</th></tr></thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.id}>
                    <td className="muted tabular" style={{ whiteSpace: 'nowrap' }}>{formatDateTime(r.createdAt)}</td>
                    <td className="title-cell">{r.userName}</td>
                    <td><span className={`pill ${r.action.startsWith('Failed') ? 'pill-lost' : r.action.startsWith('Deleted') || r.action.startsWith('Removed') ? 'pill-qualified' : 'pill-on'}`}>{r.action}</span></td>
                    <td>{[r.entity, r.details].filter(Boolean).join(': ') || <span className="muted">—</span>}</td>
                    <td className="muted tabular">{r.ip || '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        {pages > 1 && (
          <div className="a-filters" style={{ borderTop: '1px solid var(--a-line)', borderBottom: 0, justifyContent: 'space-between' }}>
            <span className="muted">Page {page} of {pages}</span>
            <div style={{ display: 'flex', gap: 6 }}>
              {page > 1 && <Link className="a-btn a-btn-sm" href={`/admin/activity?page=${page - 1}`}>Newer</Link>}
              {page < pages && <Link className="a-btn a-btn-sm" href={`/admin/activity?page=${page + 1}`}>Older</Link>}
            </div>
          </div>
        )}
      </div>
    </>
  );
}
