import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import PageHero from '@/components/site/PageHero';
import Prose from '@/components/site/Prose';
import { getPage } from '@/lib/data';
import { formatDate } from '@/lib/utils';

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = await getPage((await params).slug);
  if (!p) return {};
  return { title: p.title, description: p.metaDescription || undefined, alternates: { canonical: `/${p.slug}` } };
}

export default async function CmsPage({ params }: Props) {
  const p = await getPage((await params).slug);
  if (!p) notFound();
  return (
    <>
      <PageHero crumbs={[{ label: p.title }]} title={p.title} text={`Last updated ${formatDate(p.updatedAt)}`} width="page" />
      <section className="section">
        <div className="container container--page"><div className="page-body"><Prose md={p.content} /></div></div>
      </section>
    </>
  );
}
