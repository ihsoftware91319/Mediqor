import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Briefcase, MapPin, Clock } from 'lucide-react';
import PageHero from '@/components/site/PageHero';
import Prose from '@/components/site/Prose';
import ApplicationForm from '@/components/site/ApplicationForm';
import { getJob, getSettings } from '@/lib/data';
import { isoDate, siteUrl } from '@/lib/utils';

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const j = await getJob((await params).slug);
  if (!j) return {};
  return { title: `${j.title} – Careers`, description: j.summary, alternates: { canonical: `/careers/${j.slug}` } };
}

export default async function JobPage({ params }: Props) {
  const { slug } = await params;
  const [j, { general: g }] = await Promise.all([getJob(slug), getSettings()]);
  if (!j) notFound();

  const ld = {
    '@context': 'https://schema.org',
    '@type': 'JobPosting',
    title: j.title,
    description: j.description || j.summary,
    datePosted: isoDate(j.createdAt),
    employmentType: j.type.toUpperCase().replace(/[^A-Z]/g, '_'),
    hiringOrganization: { '@type': 'Organization', name: g.siteName, sameAs: siteUrl() },
    jobLocation: { '@type': 'Place', address: g.address },
  };

  return (
    <>
      <PageHero crumbs={[{ label: 'Careers', href: '/careers' }, { label: j.title }]} title={j.title} width="detail" text={j.summary}>
        <div className="job-tags" style={{ marginBottom: 18 }}>
          <span><Briefcase />{j.department}</span><span><MapPin />{j.location}</span><span><Clock />{j.type}</span>
        </div>
      </PageHero>
      <section className="section">
        <div className="container container--detail detail-grid">
          <article><Prose md={j.description} /></article>
          <aside className="aside-card" style={{ background: '#fff' }}>
            <h3>Apply for this position</h3>
            <ApplicationForm jobId={j.id} />
          </aside>
        </div>
      </section>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld).replace(/</g, '\\u003c') }} />
    </>
  );
}
