import Link from 'next/link';
import Image from 'next/image';
import { ArrowRight, CheckCircle2, Check, Star, UserCheck, FileCheck2, Headphones, Lock, ShieldCheck } from 'lucide-react';
import Icon from '@/components/site/Icon';
import Faq from '@/components/site/Faq';
import Calculator from '@/components/site/Calculator';
import CtaBand from '@/components/site/CtaBand';
import Hero from '@/components/site/Hero';
import PostCard from '@/components/site/PostCard';
import { getCaseStudies, getCertifications, getFaqs, getPosts, getServices, getSettings, getSpecialties, getStats, getTestimonials } from '@/lib/data';
import CaseCard from '@/components/site/CaseCard';

const whyIcons = [UserCheck, FileCheck2, Headphones, Lock];

export default async function HomePage() {
  const [{ general: g, home: h, theme }, services, stats, specialties, faqs, testimonials, certs, posts, cases] = await Promise.all([
    getSettings(), getServices(), getStats(), getSpecialties(), getFaqs(), getTestimonials(), getCertifications(), getPosts(3), getCaseStudies(),
  ]);
  const featuredCases = cases.filter((c) => c.featured).slice(0, 3);
  const featured = services.filter((s) => s.featured).slice(0, 8);
  const brand = g.siteName;

  const faqLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((f) => ({ '@type': 'Question', name: f.question, acceptedAnswer: { '@type': 'Answer', text: f.answer } })),
  };

  return (
    <>
      <Hero h={h} theme={theme} />

      {stats.length > 0 && (
        <section className="stats-band">
          <div className="container">
            <div className="stats">
              {stats.map((s) => (
                <div className="stat" key={s.id}><strong>{s.value}</strong><span>{s.label}</span></div>
              ))}
            </div>
            {h.systems.length > 0 && (
              <div className="systems">
                <p>{h.systemsTitle}</p>
                <ul>{h.systems.map((s) => <li key={s}>{s}</li>)}</ul>
              </div>
            )}
          </div>
        </section>
      )}

      <section className="section" id="services">
        <div className="container">
          <div className="section-head center reveal">
            <span className="eyebrow">What we do</span>
            <h2>{h.servicesTitle}</h2>
            <p>{h.servicesText}</p>
          </div>
          <div className="grid grid-4">
            {featured.map((s) => (
              <Link key={s.id} href={`/services/${s.slug}`} className="card reveal">
                <div className="icon-box"><Icon name={s.icon} /></div>
                <h3>{s.title}</h3>
                <p>{s.summary}</p>
                <span className="card-link">Learn more <ArrowRight /></span>
              </Link>
            ))}
          </div>
          {services.length > featured.length && (
            <div className="center mt-40">
              <Link href="/services" className="btn btn-outline">View all {services.length} services <ArrowRight /></Link>
            </div>
          )}
        </div>
      </section>

      <section className="section section-dark" id="process">
        <div className="container">
          <div className="section-head reveal">
            <span className="eyebrow">How it works</span>
            <h2>{h.processTitle}</h2>
            <p>{h.processText}</p>
          </div>
          <div className="steps">
            {h.steps.map((s, i) => (
              <div key={s.title} className="step reveal">
                <div className="step-num">{String(i + 1).padStart(2, '0')}</div>
                <h3>{s.title}</h3>
                <p>{s.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container split">
          <div className="reveal">
            <span className="eyebrow">Why practices choose us</span>
            <h2>{h.whyTitle}</h2>
            <p style={{ fontSize: '1.08rem' }}>{h.whyText}</p>
            <ul className="checklist">
              {h.whyPoints.map((p, i) => {
                const I = whyIcons[i % whyIcons.length];
                return (
                  <li key={p.title}><span className="ck"><I /></span><div><b>{p.title}</b><span>{p.text}</span></div></li>
                );
              })}
            </ul>
            <Link href="/about" className="btn btn-dark">About our company <ArrowRight /></Link>
          </div>
          {h.compareRows.length > 0 && (
            <div className="compare reveal" role="table" aria-label={`${brand} compared with in-house billing`}>
              <div className="compare-row head" role="row">
                <div role="columnheader">Capability</div>
                <div className="us" role="columnheader">{brand}</div>
                <div role="columnheader">In-house</div>
              </div>
              {h.compareRows.map((label) => (
                <div className="compare-row" role="row" key={label}>
                  <div role="cell">{label}</div>
                  <div className="us" role="cell"><Check color="var(--teal-600)" size={20} aria-label="Included" /></div>
                  <div className="them" role="cell"><span style={{ fontSize: '0.85rem' }}>Varies</span></div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {specialties.length > 0 && (
        <section className="section section-alt">
          <div className="container">
            <div className="section-head center reveal">
              <span className="eyebrow">Specialties</span>
              <h2>{h.specialtiesTitle}</h2>
              <p>{h.specialtiesText}</p>
            </div>
            <div className="chips reveal">
              {specialties.slice(0, 24).map((s) => s.slug ? <Link className="chip" key={s.id} href={`/specialties/${s.slug}`}>{s.name}</Link> : <span className="chip" key={s.id}>{s.name}</span>)}
            </div>
            <div className="center mt-40">
              <Link href="/specialties" className="btn btn-outline">View all specialties <ArrowRight /></Link>
            </div>
          </div>
        </section>
      )}

      {featuredCases.length > 0 && (
        <section className="section">
          <div className="container">
            <div className="section-head" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', gap: 24, maxWidth: 'none', flexWrap: 'wrap' }}>
              <div style={{ maxWidth: 640 }}>
                <span className="eyebrow">Case studies</span>
                <h2 style={{ marginBottom: 0 }}>Results our clients can measure</h2>
              </div>
              <Link href="/case-studies" className="btn btn-outline">All case studies <ArrowRight /></Link>
            </div>
            <div className={`grid ${featuredCases.length >= 3 ? 'grid-3' : 'grid-2'}`}>{featuredCases.map((c) => <CaseCard key={c.id} c={c} />)}</div>
          </div>
        </section>
      )}

      {testimonials.length > 0 && (
        <section className="section">
          <div className="container">
            <div className="section-head center reveal">
              <span className="eyebrow">Client stories</span>
              <h2>Trusted by practices that care about every claim</h2>
            </div>
            <div className={`grid ${testimonials.length >= 3 ? 'grid-3' : 'grid-2'}`}>
              {testimonials.slice(0, 6).map((t) => (
                <figure key={t.id} className="quote-card reveal" style={{ margin: 0 }}>
                  <div className="stars" aria-label={`${t.rating} out of 5 stars`}>
                    {Array.from({ length: Math.max(0, Math.min(5, t.rating)) }).map((_, i) => <Star key={i} />)}
                  </div>
                  <blockquote>&ldquo;{t.quote}&rdquo;</blockquote>
                  <figcaption className="person">
                    <span className="avatar">
                      {t.photo ? <Image src={t.photo} alt="" fill sizes="46px" /> : t.name.charAt(0)}
                    </span>
                    <span><b>{t.name}</b><small>{[t.role, t.company].filter(Boolean).join(', ')}</small></span>
                  </figcaption>
                </figure>
              ))}
            </div>
          </div>
        </section>
      )}

      <section className={`section${testimonials.length > 0 ? ' section-alt' : ''}`}>
        <div className="container"><div className="reveal"><Calculator /></div></div>
      </section>

      {certs.length > 0 && (
        <section className="section" style={{ paddingTop: 0 }}>
          <div className="container">
            <div className="section-head center reveal" style={{ marginBottom: 32 }}>
              <span className="eyebrow">Security & compliance</span>
              <h2 style={{ fontSize: 'clamp(1.5rem, 2.6vw, 2rem)' }}>Your data is protected at every step</h2>
            </div>
            <div className="cert-grid">
              {certs.map((c) => (
                <div key={c.id} className="cert reveal">
                  {c.image ? (
                    <span className="cert-img"><Image src={c.image} alt={c.name} fill sizes="56px" /></span>
                  ) : (
                    <span className="icon-box"><ShieldCheck /></span>
                  )}
                  <span><b>{c.name}</b><small>{c.description}</small></span>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {posts.length > 0 && (
        <section className="section section-alt">
          <div className="container">
            <div className="section-head reveal" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', gap: 24, maxWidth: 'none', flexWrap: 'wrap' }}>
              <div style={{ maxWidth: 640 }}>
                <span className="eyebrow">Insights</span>
                <h2 style={{ marginBottom: 0 }}>Billing insights for practice leaders</h2>
              </div>
              <Link href="/blog" className="btn btn-outline">All articles <ArrowRight /></Link>
            </div>
            <div className="grid grid-3">
              {posts.map((p) => <PostCard key={p.id} post={p} />)}
            </div>
          </div>
        </section>
      )}

      {faqs.length > 0 && (
        <section className={`section${posts.length > 0 ? '' : ' section-alt'}`} id="faq">
          <div className="container">
            <div className="section-head center reveal">
              <span className="eyebrow">FAQ</span>
              <h2>Questions practices ask us</h2>
              <p>Straight answers about pricing, onboarding, security and control.</p>
            </div>
            <Faq items={faqs} />
          </div>
        </section>
      )}

      <CtaBand title={h.ctaTitle} text={h.ctaText} phone={g.phone} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqLd).replace(/</g, '\\u003c') }} />
    </>
  );
}
