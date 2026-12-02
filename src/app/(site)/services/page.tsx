import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import PageHero from '@/components/site/PageHero';
import Icon from '@/components/site/Icon';
import CtaBand from '@/components/site/CtaBand';
import { getServices, getSettings } from '@/lib/data';

export const metadata: Metadata = {
  title: 'Medical Billing Services',
  description: 'Medical billing, coding, A/R recovery, denial management, credentialing, eligibility verification, transcription and practice management services.',
  alternates: { canonical: '/services' },
};

export default async function ServicesPage() {
  const [{ general: g, home: h }, services] = await Promise.all([getSettings(), getServices()]);
  return (
    <>
      <PageHero
        crumbs={[{ label: 'Services' }]}
        title="Medical billing services that cover your entire revenue cycle"
        text="Choose complete end-to-end revenue cycle management or only the services your practice needs. Either way, you get certified specialists and complete transparency."
      />
      <section className="section">
        <div className="container">
          <div className="grid grid-3">
            {services.map((s) => (
              <Link key={s.id} href={`/services/${s.slug}`} className="card reveal">
                <div className="icon-box"><Icon name={s.icon} /></div>
                <h3>{s.title}</h3>
                <p>{s.summary}</p>
                {s.features.length > 0 && (
                  <ul style={{ marginTop: 16, display: 'grid', gap: 6, fontSize: '0.9rem', color: 'var(--body)' }}>
                    {s.features.slice(0, 3).map((f) => <li key={f}>✓ {f}</li>)}
                  </ul>
                )}
                <span className="card-link">Explore service <ArrowRight /></span>
              </Link>
            ))}
          </div>
        </div>
      </section>
      <div className="section-alt" style={{ paddingTop: 96 }}><CtaBand title={h.ctaTitle} text={h.ctaText} phone={g.phone} /></div>
    </>
  );
}
