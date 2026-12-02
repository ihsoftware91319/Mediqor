import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Plus, Pencil, ExternalLink, FolderOpen, Search } from 'lucide-react';
import { prisma } from '@/lib/db';
import { getResource } from '@/lib/resources';
import { formatDate } from '@/lib/utils';
import { ToggleButton } from '@/components/admin/forms';
import { togglePublished } from '../../../actions';

type Props = { params: Promise<{ resource: string }>; searchParams: Promise<{ saved?: string; deleted?: string; q?: string }> };

export async function generateMetadata({ params }: Props) {
  return { title: getResource((await params).resource)?.label || 'Content' };
}

export default async function ResourceList({ params, searchParams }: Props) {
  const res = getResource((await params).resource);
  if (!res) notFound();
  const sp = await searchParams;
  const q = (sp.q || '').trim();
  const where = q && res.search ? { OR: res.search.map((f) => ({ [f]: { contains: q, mode: 'insensitive' } })) } : {};
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const rows: Record<string, any>[] = await (prisma as any)[res.model].findMany({ where, orderBy: res.orderBy });
  const hasPublished = res.fields.some((f) => f.name === 'published');

  return (
    <>
      <div className="a-head">
        <div><h1>{res.label}</h1><p>{res.description}</p></div>
        <Link href={`/admin/content/${res.key}/new`} className="a-btn a-btn-primary"><Plus />Add {res.singular.toLowerCase()}</Link>
      </div>
      {sp.saved && <div className="a-alert a-alert-ok" style={{ marginBottom: 16 }}>Saved. The website has been updated.</div>}
      {sp.deleted && <div className="a-alert a-alert-ok" style={{ marginBottom: 16 }}>Deleted.</div>}
      <div className="a-card">
        {res.search && (
          <div className="a-filters">
            <span className="muted">{rows.length} {rows.length === 1 ? 'item' : 'items'}</span>
            <form className="a-search">
              <input name="q" defaultValue={q} placeholder={`Search ${res.label.toLowerCase()}…`} aria-label="Search" />
              <button className="a-btn a-btn-sm" aria-label="Search"><Search /></button>
            </form>
          </div>
        )}
        {rows.length === 0 ? (
          <div className="a-empty"><FolderOpen /><h3>Nothing here yet</h3><p>Add your first {res.singular.toLowerCase()}.</p></div>
        ) : (
          <div className="a-table-wrap">
            <table className="a-table">
              <thead><tr>{res.columns.map((c) => <th key={c.name}>{c.label}</th>)}<th /></tr></thead>
              <tbody>
                {rows.map((r) => {
                  const id = String(r[res.idField]);
                  const href = `/admin/content/${res.key}/${encodeURIComponent(id)}`;
                  const pub = res.publicPath?.(r);
                  return (
                    <tr key={id}>
                      {res.columns.map((c, i) => {
                        const val = r[c.name];
                        if (c.kind === 'image') return <td key={c.name} style={{ width: 56 }}>{val ? <img src={val} alt="" className="a-thumb" /> : <span className="a-thumb" />}</td>;
                        if (c.kind === 'bool' && c.name === 'published' && hasPublished) {
                          return <td key={c.name}><ToggleButton action={togglePublished.bind(null, res.key, id, !val)} on={Boolean(val)} labels={['Published', 'Draft']} /></td>;
                        }
                        if (c.kind === 'bool') return <td key={c.name}><span className={`pill ${val ? 'pill-on' : 'pill-off'}`}>{val ? 'Yes' : 'No'}</span></td>;
                        if (c.kind === 'date') return <td key={c.name} className="muted tabular">{val ? formatDate(val) : '—'}</td>;
                        const text = Array.isArray(val) ? val.join(', ') : String(val ?? '');
                        return i === 0 || c.name === res.titleField ? (
                          <td key={c.name} className="title-cell"><Link href={href}>{text.length > 90 ? text.slice(0, 90) + '…' : text}</Link></td>
                        ) : (
                          <td key={c.name} className="tabular">{text.length > 60 ? text.slice(0, 60) + '…' : text}</td>
                        );
                      })}
                      <td className="actions">
                        {pub && <a href={pub} target="_blank" rel="noopener" className="a-btn a-btn-sm a-btn-ghost" title="View on website" aria-label="View on website"><ExternalLink /></a>}
                        <Link href={href} className="a-btn a-btn-sm"><Pencil />Edit</Link>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </>
  );
}
