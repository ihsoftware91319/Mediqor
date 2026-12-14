import type { Metadata } from 'next';
import { Trophy } from 'lucide-react';
import PageHero from '@/components/site/PageHero';
import CaseCard from '@/components/site/CaseCard';
import CtaBand from '@/components/site/CtaBand';
import { getCaseStudies, getSettings } from '@/lib/data';

export const metadata: Metadata = {
  title: 'Case Studies & Client Results',
  description: 'How practices reduced denials, cut days in A/R and increased collections with our medical billing team.',
  alternates: { canonical: '/case-studies' },
};

export default async function CaseStudiesPage() {
  const [cases, { general: g, home: h }] = await Promise.all([getCaseStudies(), getSettings()]);
  const hasCases = cases.length > 0;
  return (
    <>
      <PageHero
        crumbs={[{ label: 'Case studies' }]}
        title={hasCases ? 'Real results for real practices' : 'Client results'}
        text={
          hasCases
            ? 'How practices like yours reduced denials, recovered old A/R and grew collections after working with our team.'
            : 'We publish client results only with permission, and only once the numbers hold up. Ask us for references in your specialty and we will introduce you to a practice like yours.'
        }
      />
      <section className="section">
        <div className="container">
          {hasCases ? (
            <div className="grid grid-3">{cases.map((c) => <CaseCard key={c.id} c={c} />)}</div>
          ) : (
            <div className="empty"><div className="icon-box"><Trophy /></div><h3>No case studies published yet</h3><p className="muted">We would rather show you a real practice than a polished one. Ask us for references in your specialty.</p></div>
          )}
        </div>
      </section>
      <div className="section-alt" style={{ paddingTop: 96 }}><CtaBand title={h.ctaTitle} text={h.ctaText} phone={g.phone} /></div>
    </>
  );
}
