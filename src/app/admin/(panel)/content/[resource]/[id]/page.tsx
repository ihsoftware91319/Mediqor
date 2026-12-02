import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ExternalLink } from 'lucide-react';
import { prisma } from '@/lib/db';
import { getResource } from '@/lib/resources';
import { formatDateTime } from '@/lib/utils';
import RecordFields from '@/components/admin/RecordFields';
import { ActionForm, ConfirmButton } from '@/components/admin/forms';
import { deleteRecord, saveRecord } from '../../../../actions';

type Props = { params: Promise<{ resource: string; id: string }> };

export async function generateMetadata({ params }: Props) {
  return { title: `Edit ${getResource((await params).resource)?.singular.toLowerCase() || 'item'}` };
}

export default async function EditRecord({ params }: Props) {
  const p = await params;
  const res = getResource(p.resource);
  if (!res) notFound();
  const id = decodeURIComponent(p.id);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const record = await (prisma as any)[res.model].findUnique({ where: { [res.idField]: id } });
  if (!record) notFound();
  const pub = res.publicPath?.(record);

  return (
    <>
      <div className="a-head">
        <div>
          <div className="a-crumbs"><Link href={`/admin/content/${res.key}`}>{res.label}</Link><span>/</span><span>Edit</span></div>
          <h1>{String(record[res.titleField] || res.singular)}</h1>
          {record.updatedAt && <p>Last updated {formatDateTime(record.updatedAt)}</p>}
        </div>
        {pub && <a href={pub} target="_blank" rel="noopener" className="a-btn"><ExternalLink />View on website</a>}
      </div>
      <div style={{ maxWidth: 900 }}>
        <ActionForm
          action={saveRecord.bind(null, res.key, id)}
          extra={
            <>
              <Link href={`/admin/content/${res.key}`} className="a-btn a-btn-ghost">Cancel</Link>
              <span style={{ marginLeft: 'auto' }}><ConfirmButton action={deleteRecord.bind(null, res.key, id)} confirmText={`Delete this ${res.singular.toLowerCase()}? This cannot be undone.`} /></span>
            </>
          }
        >
          <RecordFields res={res} record={record} />
        </ActionForm>
      </div>
    </>
  );
}
