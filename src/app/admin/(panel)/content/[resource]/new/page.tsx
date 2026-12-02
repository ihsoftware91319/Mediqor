import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getResource } from '@/lib/resources';
import RecordFields from '@/components/admin/RecordFields';
import { ActionForm } from '@/components/admin/forms';
import { saveRecord } from '../../../../actions';

type Props = { params: Promise<{ resource: string }> };

export async function generateMetadata({ params }: Props) {
  return { title: `New ${getResource((await params).resource)?.singular.toLowerCase() || 'item'}` };
}

export default async function NewRecord({ params }: Props) {
  const res = getResource((await params).resource);
  if (!res) notFound();
  return (
    <>
      <div className="a-head">
        <div>
          <div className="a-crumbs"><Link href={`/admin/content/${res.key}`}>{res.label}</Link><span>/</span><span>New</span></div>
          <h1>Add {res.singular.toLowerCase()}</h1>
        </div>
      </div>
      <div style={{ maxWidth: 900 }}>
        <ActionForm action={saveRecord.bind(null, res.key, null)} submitLabel={`Create ${res.singular.toLowerCase()}`} extra={<Link href={`/admin/content/${res.key}`} className="a-btn a-btn-ghost">Cancel</Link>}>
          <RecordFields res={res} record={null} />
        </ActionForm>
      </div>
    </>
  );
}
