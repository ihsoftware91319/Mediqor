import type { Metadata } from 'next';
import Image from 'next/image';
import { notFound } from 'next/navigation';
import { Quote } from 'lucide-react';
import PageHero from '@/components/site/PageHero';
import Prose from '@/components/site/Prose';
import CaseCard from '@/components/site/CaseCard';
import CtaBand from '@/components/site/CtaBand';
import { getCaseStudies, getCaseStudy, getSettings, parseMetrics } from '@/lib/data';

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const c = await getCaseStudy((await params).slug);
  if (!c) return {};
  return { title: c.metaTitle || c.title, description: c.metaDescription || c.summary, alternates: { canonical: `/case-studies/${c.slug}` }, openGraph: c.cover ? { images: [c.cover] } : undefined };
}

export default async function CasePage({ params }: Props) {
  const { slug } = await params;
  const [c, all, { general: g, home: h }] = await Promise.all([getCaseStudy(slug), getCaseStudies(), getSettings()]);
  if (!c) notFound();
  const metrics = parseMetrics(c.metrics);
  const more = all.filter((x) => x.slug !== c.slug).slice(0, 3);
  return (
    <>
      <PageHero crumbs={[{ label: 'Case studies', href: '/case-studies' }, { label: c.specialty || 'Case study' }]} title={c.title} text={c.summary} width="article">
        <div className="post-meta" style={{ marginBottom: 16, color: 'var(--on-dark-2)' }}>{c.specialty && <span className="post-tag">{c.specialty}</span>}<span>{c.client}</span></div>
      </PageHero>
      {metrics.length > 0 && (
        <section className="stats-band"><div className="container container--article">
          <div className="stats" style={{ gridTemplateColumns: `repeat(${Math.min(metrics.length, 4)}, minmax(0, 1fr))` }}>
            {metrics.slice(0, 4).map((m) => <div className="stat" key={m.label}><strong>{m.value}</strong><span>{m.label}</span></div>)}
          </div>
        </div></section>
      )}
      <section className="section">
        <div className="container container--article"><div className="article-wrap case-story">
          {c.cover && <div className="article-cover" style={{ marginTop: 0 }}><Image src={c.cover} alt="" fill sizes="760px" priority /></div>}
          {c.challenge && <><span className="eyebrow">The challenge</span><Prose md={c.challenge} /></>}
          {c.solution && <><span className="eyebrow">What we did</span><Prose md={c.solution} /></>}
          {c.results && <><span className="eyebrow">The results</span><Prose md={c.results} /></>}
          {c.quote && (
            <figure className="case-quote"><Quote aria-hidden="true" /><blockquote>{c.quote}</blockquote>{c.quoteAuthor && <figcaption>{c.quoteAuthor}{c.client ? `, ${c.client}` : ''}</figcaption>}</figure>
          )}
        </div></div>
      </section>
      {more.length > 0 && (
        <section className="section section-alt"><div className="container">
          <div className="section-head"><span className="eyebrow">More results</span><h2>Other case studies</h2></div>
          <div className={`grid grid-3${more.length === 2 ? ' fill-2' : ''}`}>{more.map((x) => <CaseCard key={x.id} c={x} />)}</div>
        </div></section>
      )}
      <div className={more.length ? 'section-alt' : ''}><CtaBand title={h.ctaTitle} text={h.ctaText} phone={g.phone} /></div>
    </>
  );
}
