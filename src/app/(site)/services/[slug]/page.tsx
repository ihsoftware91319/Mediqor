import type { Metadata } from 'next';
import Link from 'next/link';
import Image from 'next/image';
import { notFound } from 'next/navigation';
import { ArrowRight, CheckCircle2, ChevronRight, Phone } from 'lucide-react';
import PageHero from '@/components/site/PageHero';
import Icon from '@/components/site/Icon';
import Prose from '@/components/site/Prose';
import Faq from '@/components/site/Faq';
import CtaBand from '@/components/site/CtaBand';
import { getFaqs, getService, getServices, getSettings } from '@/lib/data';
import { siteUrl, telHref } from '@/lib/utils';

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const s = await getService((await params).slug);
  if (!s) return {};
  return {
    title: s.metaTitle || s.title,
    description: s.metaDescription || s.summary,
    alternates: { canonical: `/services/${s.slug}` },
    openGraph: s.image ? { images: [s.image] } : undefined,
  };
}

export default async function ServicePage({ params }: Props) {
  const { slug } = await params;
  const [s, all, { general: g, home: h }, faqs] = await Promise.all([getService(slug), getServices(), getSettings(), getFaqs()]);
  if (!s) notFound();

  const ld = {
    '@context': 'https://schema.org',
    '@type': 'Service',
    name: s.title,
    description: s.summary,
    provider: { '@type': 'Organization', name: g.siteName, url: siteUrl() },
    url: siteUrl(`/services/${s.slug}`),
  };

  return (
    <>
      <PageHero crumbs={[{ label: 'Services', href: '/services' }, { label: s.title }]} title={s.title} width="detail" text={s.summary}>
        <div className="hero-icon"><Icon name={s.icon} /></div>
      </PageHero>
      <section className="section">
        <div className="container container--detail detail-grid">
          <article>
            {s.image && (
              <div style={{ position: 'relative', aspectRatio: '16 / 9', borderRadius: 'var(--radius-lg)', overflow: 'hidden', marginBottom: 40 }}>
                <Image src={s.image} alt="" fill sizes="(max-width: 1080px) 100vw, 760px" priority />
              </div>
            )}
            <Prose md={s.body} />
            {s.features.length > 0 && (
              <>
                <h2 style={{ fontSize: '1.6rem', marginTop: 48 }}>What&apos;s included</h2>
                <ul className="feature-grid">
                  {s.features.map((f) => <li key={f}><CheckCircle2 />{f}</li>)}
                </ul>
              </>
            )}
            <Link href={`/contact?type=audit&service=${encodeURIComponent(s.title)}`} className="btn btn-primary btn-lg">
              Talk to a {s.title.toLowerCase()} specialist <ArrowRight />
            </Link>
          </article>
          <aside className="aside-card">
            <h3>All services</h3>
            <nav className="aside-list">
              {all.map((x) => (
                <Link key={x.id} href={`/services/${x.slug}`} className={x.slug === s.slug ? 'current' : undefined}>
                  {x.title}<ChevronRight />
                </Link>
              ))}
            </nav>
            <div className="aside-cta">
              <h4>Free revenue audit</h4>
              <p>See exactly where your practice is losing revenue. Results in 5 business days.</p>
              <Link href="/contact?type=audit" className="btn btn-primary btn-block">Request audit</Link>
              {g.phone && <a href={telHref(g.phone)} className="btn btn-ghost-light btn-block" style={{ marginTop: 10 }}><Phone />{g.phone}</a>}
            </div>
          </aside>
        </div>
      </section>
      {faqs.length > 0 && (
        <section className="section section-alt">
          <div className="container">
            <div className="section-head center"><span className="eyebrow">FAQ</span><h2>Common questions</h2></div>
            <Faq items={faqs.slice(0, 5)} />
          </div>
        </section>
      )}
      <div className={faqs.length > 0 ? 'section-alt' : ''}><CtaBand title={h.ctaTitle} text={h.ctaText} phone={g.phone} /></div>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld).replace(/</g, '\\u003c') }} />
    </>
  );
}
