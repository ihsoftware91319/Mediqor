import Link from 'next/link';
import { Inbox, FileUser, Newspaper, Layers, ArrowRight, TrendingUp, Plus, Settings, CircleAlert } from 'lucide-react';
import { prisma } from '@/lib/db';
import { requireUser } from '@/lib/auth';
import { formatDateTime } from '@/lib/utils';

export const metadata = { title: 'Dashboard' };

export default async function Dashboard({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const [user, sp] = await Promise.all([requireUser(), searchParams]);
  const isAdmin = user.role === 'ADMIN';
  const since = new Date(Date.now() - 30 * 86400000);
  const [newLeads, leads30, totalLeads, newApps, posts, services, recentLeads, recentApps] = await Promise.all([
    prisma.lead.count({ where: { status: 'NEW' } }),
    prisma.lead.count({ where: { createdAt: { gte: since } } }),
    prisma.lead.count(),
    prisma.application.count({ where: { status: 'NEW' } }),
    prisma.post.count({ where: { published: true } }),
    prisma.service.count({ where: { published: true } }),
    prisma.lead.findMany({ orderBy: { createdAt: 'desc' }, take: 6 }),
    prisma.application.findMany({ orderBy: { createdAt: 'desc' }, take: 5, omit: { resumeData: true } }),
  ]);

  return (
    <>
      <div className="a-head">
        <div>
          <h1>Welcome, {user.name.split(' ')[0]}</h1>
          <p>Here is what is happening on your website.</p>
        </div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <Link href="/admin/content/posts/new" className="a-btn"><Plus />New article</Link>
          {isAdmin && <Link href="/admin/settings" className="a-btn"><Settings />Site settings</Link>}
        </div>
      </div>
      {sp.error === 'forbidden' && (
        <div className="a-alert a-alert-error" role="alert" style={{ marginBottom: 18 }}><CircleAlert />That page is only for administrators. Ask an administrator if you need access.</div>
      )}

      <div className="a-grid a-grid-4" style={{ marginBottom: 18 }}>
        <Link href="/admin/leads?status=NEW" className="a-card a-kpi warn"><span className="a-kpi-icon"><Inbox /></span><div><strong>{newLeads}</strong><span>New leads to respond to</span></div></Link>
        <Link href="/admin/leads" className="a-card a-kpi"><span className="a-kpi-icon"><TrendingUp /></span><div><strong>{leads30}</strong><span>Leads in last 30 days ({totalLeads} total)</span></div></Link>
        <Link href="/admin/applications?status=NEW" className="a-card a-kpi info"><span className="a-kpi-icon"><FileUser /></span><div><strong>{newApps}</strong><span>New job applications</span></div></Link>
        <Link href="/admin/content/posts" className="a-card a-kpi"><span className="a-kpi-icon"><Newspaper /></span><div><strong>{posts}</strong><span>Published articles · {services} services</span></div></Link>
      </div>

      <div className="a-grid a-grid-main">
        <div className="a-card">
          <div className="a-card-head"><h2>Latest leads</h2><Link href="/admin/leads" className="a-btn a-btn-sm">View all <ArrowRight /></Link></div>
          {recentLeads.length === 0 ? (
            <div className="a-empty"><Inbox /><h3>No leads yet</h3><p>Enquiries from the contact and audit forms will appear here.</p></div>
          ) : (
            <div className="a-table-wrap">
              <table className="a-table">
                <thead><tr><th>Name</th><th>Type</th><th>Received</th><th>Status</th></tr></thead>
                <tbody>
                  {recentLeads.map((l) => (
                    <tr key={l.id}>
                      <td className="title-cell"><Link href={`/admin/leads/${l.id}`}>{l.name}</Link><div className="muted" style={{ fontWeight: 400, fontSize: '0.8rem' }}>{l.company || l.email}</div></td>
                      <td><span className="pill pill-type">{l.type}</span></td>
                      <td className="muted tabular">{formatDateTime(l.createdAt)}</td>
                      <td><span className={`pill pill-${l.status.toLowerCase()}`}>{l.status.toLowerCase()}</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
        <div className="a-grid">
          <div className="a-card">
            <div className="a-card-head"><h2>Recent applications</h2><Link href="/admin/applications" className="a-btn a-btn-sm">All</Link></div>
            <div className="a-card-body" style={{ display: 'grid', gap: 12 }}>
              {recentApps.length === 0 && <p className="muted" style={{ margin: 0 }}>No applications yet.</p>}
              {recentApps.map((a) => (
                <Link key={a.id} href={`/admin/applications/${a.id}`} style={{ display: 'flex', justifyContent: 'space-between', gap: 10 }}>
                  <span><b style={{ color: 'var(--a-ink)' }}>{a.name}</b><br /><small className="muted">{a.jobTitle}</small></span>
                  <span className={`pill pill-${a.status.toLowerCase()}`}>{a.status.toLowerCase()}</span>
                </Link>
              ))}
            </div>
          </div>
          <div className="a-card">
            <div className="a-card-head"><h2>Quick links</h2></div>
            <div className="a-card-body" style={{ display: 'grid', gap: 8 }}>
              <Link href="/admin/content/services" className="a-btn" style={{ justifyContent: 'flex-start' }}><Layers />Edit services</Link>
              {isAdmin && <Link href="/admin/settings?tab=home" className="a-btn" style={{ justifyContent: 'flex-start' }}><Settings />Edit home page text</Link>}
              {isAdmin && <Link href="/admin/settings?tab=general" className="a-btn" style={{ justifyContent: 'flex-start' }}><Settings />Phone, email & address</Link>}
              <Link href="/admin/content/posts" className="a-btn" style={{ justifyContent: 'flex-start' }}><Newspaper />Blog posts</Link>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
