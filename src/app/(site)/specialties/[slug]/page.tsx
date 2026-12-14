import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowRight, CheckCircle2, ChevronRight, Phone } from 'lucide-react';
import PageHero from '@/components/site/PageHero';
import Prose from '@/components/site/Prose';
import Faq from '@/components/site/Faq';
import CtaBand from '@/components/site/CtaBand';
import Icon from '@/components/site/Icon';
import { getFaqs, getServices, getSettings, getSpecialties, getSpecialty } from '@/lib/data';
import { siteUrl, telHref } from '@/lib/utils';

type Props = { params: Promise<{ slug: string }> };

const focus: Record<string, string[]> = {
  'Primary & Preventive Care': ['Accurate E/M level selection and documentation support', 'Preventive, annual wellness and chronic care management (CCM) billing', 'High-volume eligibility checks before every visit', 'Clean patient statements and friendly balance follow-up'],
  'Surgical & Procedural': ['Global period tracking and correct use of modifiers 24, 25, 57, 58, 59 and 79', 'Prior authorization management for procedures', 'Operative note review for accurate CPT selection', 'Facility and professional fee coordination'],
  'Specialty Medicine': ['Complex diagnostic and procedure coding', 'Drug, infusion and injection billing with correct units', 'Payer-specific medical necessity and coverage policies', 'Underpayment detection against contracted rates'],
  'Therapy & Behavioral Health': ['Time-based code accuracy and session documentation checks', 'Plan-of-care, visit limit and authorization tracking', 'Telehealth place-of-service and modifier rules', 'Sensitive, respectful patient billing communication'],
  Diagnostics: ['Professional (-26) and technical (TC) component billing', 'Medical necessity and ABN workflows', 'High-volume charge entry and payment posting', 'Ordering-provider and referral data validation'],
};

function defaults(name: string, group: string) {
  const lower = name.toLowerCase();
  return {
    intro: `${name} practices face payer rules, coding requirements and denial patterns that general billing teams often miss. Our specialty-trained coders and billers handle your ${lower} claims end to end, so you are paid accurately and on time.`,
    points: focus[group] || focus['Specialty Medicine'],
    body: `## Why ${lower} billing needs specialists\n\nEvery specialty has its own codes, modifiers and payer policies. Small errors such as a missing modifier, an outdated code or an authorization that expired lead to denials and lost revenue. Our team works with ${lower} claims every day and knows where problems usually start.\n\n## How we help ${lower} practices\n\n1. **Before the visit:** eligibility, benefits and authorization checks\n2. **After the visit:** certified coding, charge review and clean claim submission within 48 hours\n3. **After submission:** payment posting, denial management and persistent A/R follow-up\n4. **Every month:** clear reporting on collections, denials and days in A/R\n\n## What you can expect\n\nA dedicated account manager, transparent reporting and a team that treats your revenue as carefully as you treat your patients.`,
  };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const s = await getSpecialty((await params).slug);
  if (!s) return {};
  return {
    title: s.metaTitle || `${s.name} Billing Services`,
    description: s.metaDescription || `Specialty-trained ${s.name.toLowerCase()} medical billing and coding. Fewer denials, faster payments and full transparency.`,
    alternates: { canonical: `/specialties/${s.slug}` },
  };
}

export default async function SpecialtyPage({ params }: Props) {
  const { slug } = await params;
  const [s, all, services, faqs, { general: g, home: h }] = await Promise.all([getSpecialty(slug), getSpecialties(), getServices(), getFaqs(), getSettings()]);
  if (!s) notFound();
  const d = defaults(s.name, s.group);
  const related = all.filter((x) => x.group === s.group && x.id !== s.id && x.slug).slice(0, 8);
  const ld = { '@context': 'https://schema.org', '@type': 'Service', name: `${s.name} Medical Billing`, serviceType: 'Medical billing', provider: { '@type': 'Organization', name: g.siteName, url: siteUrl() }, url: siteUrl(`/specialties/${s.slug}`) };

  return (
    <>
      <PageHero crumbs={[{ label: 'Specialties', href: '/specialties' }, { label: s.name }]} title={`${s.name} medical billing services`} width="detail" text={s.intro || d.intro} />
      <section className="section">
        <div className="container container--detail detail-grid">
          <article>
            <h2 style={{ fontSize: '1.6rem' }}>What we handle for {s.name.toLowerCase()} practices</h2>
            <ul className="feature-grid">{d.points.map((p) => <li key={p}><CheckCircle2 />{p}</li>)}</ul>
            <Prose md={s.body || d.body} />
            <h2 style={{ fontSize: '1.6rem', marginTop: 48 }}>Services for {s.name.toLowerCase()}</h2>
            <div className="grid grid-2" style={{ margin: '20px 0 40px' }}>
              {services.slice(0, 6).map((x) => (
                <Link key={x.id} href={`/services/${x.slug}`} className="card" style={{ padding: 20 }}>
                  <div className="icon-box" style={{ width: 40, height: 40, marginBottom: 12 }}><Icon name={x.icon} /></div>
                  <h3 style={{ fontSize: '1.02rem' }}>{x.title}</h3>
                </Link>
              ))}
            </div>
            <Link href={`/contact?type=audit`} className="btn btn-primary btn-lg">Get a free {s.name.toLowerCase()} billing audit <ArrowRight /></Link>
          </article>
          <aside className="aside-card">
            {related.length > 0 && (<><h3>Related specialties</h3>
              <nav className="aside-list">{related.map((x) => <Link key={x.id} href={`/specialties/${x.slug}`}>{x.name}<ChevronRight /></Link>)}</nav></>)}
            <div className="aside-cta">
              <h4>Talk to a {s.name.toLowerCase()} billing specialist</h4>
              <p>Free revenue audit, results in 5 business days.</p>
              <Link href="/contact?type=audit" className="btn btn-primary btn-block">Request audit</Link>
              {g.phone && <a href={telHref(g.phone)} className="btn btn-ghost-light btn-block" style={{ marginTop: 10 }}><Phone />{g.phone}</a>}
            </div>
          </aside>
        </div>
      </section>
      {faqs.length > 0 && (
        <section className="section section-alt"><div className="container">
          <div className="section-head center"><span className="eyebrow">FAQ</span><h2>Common questions</h2></div>
          <Faq items={faqs.slice(0, 5)} />
        </div></section>
      )}
      <div className={faqs.length ? 'section-alt' : ''}><CtaBand title={h.ctaTitle} text={h.ctaText} phone={g.phone} /></div>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld).replace(/</g, '\\u003c') }} />
    </>
  );
}
