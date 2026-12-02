import type { Metadata } from 'next';
import { Phone, Mail, MapPin, Clock } from 'lucide-react';
import PageHero from '@/components/site/PageHero';
import ContactForm from '@/components/site/ContactForm';
import { getServices, getSettings, getSpecialties } from '@/lib/data';
import { telHref } from '@/lib/utils';

export const metadata: Metadata = {
  title: 'Contact Us',
  description: 'Request a free revenue audit, book a meeting or ask a question. A billing specialist will reply within one business day.',
  alternates: { canonical: '/contact' },
};

const copy: Record<string, { title: string; text: string }> = {
  audit: { title: 'Request your free revenue audit', text: 'Tell us a little about your practice. We will review your claims, denials and A/R and share the results within 5 business days.' },
  meeting: { title: 'Book a meeting with our team', text: 'Pick a time that suits you and tell us what you would like to discuss. We will confirm by email.' },
  contact: { title: 'Talk to a billing specialist', text: 'Questions about our services or pricing? Send us a message and a specialist will reply within one business day.' },
};

type Props = { searchParams: Promise<{ type?: string; service?: string }> };

export default async function ContactPage({ searchParams }: Props) {
  const sp = await searchParams;
  const type = sp.type === 'audit' || sp.type === 'meeting' ? sp.type : 'contact';
  const [{ general: g }, services, specialties] = await Promise.all([getSettings(), getServices(), getSpecialties()]);
  const c = copy[type];

  return (
    <>
      <PageHero crumbs={[{ label: 'Contact' }]} title={c.title} text={c.text} />
      {type === 'meeting' && /^https:\/\/(calendly\.com|cal\.com|[a-z0-9-]+\.calendly\.com|app\.cal\.com)\//i.test(g.bookingUrl) && (
        <section className="section" style={{ paddingBottom: 0 }}>
          <div className="container">
            <div className="section-head center" style={{ marginBottom: 28 }}><span className="eyebrow">Pick a time</span><h2 style={{ fontSize: '1.8rem' }}>Book directly in our calendar</h2><p>Choose a time that suits you. You will get a calendar invite right away. Prefer to write to us? Use the form below.</p></div>
            <div className="booking-embed"><iframe src={g.bookingUrl} title="Book a meeting" loading="lazy" /></div>
          </div>
        </section>
      )}
      <section className="section">
        <div className="container contact-grid">
          <div className="contact-info">
            <h2 style={{ fontSize: '1.7rem' }}>Reach us directly</h2>
            <p className="muted">Prefer to speak to someone now? We are happy to help.</p>
            {g.phone && <div className="info-card"><div className="icon-box"><Phone /></div><div><small>Call us</small><a href={telHref(g.phone)}>{g.phone}</a></div></div>}
            {g.email && <div className="info-card"><div className="icon-box"><Mail /></div><div><small>Email</small><a href={`mailto:${g.email}`}>{g.email}</a></div></div>}
            {g.address && <div className="info-card"><div className="icon-box"><MapPin /></div><div><small>Office</small>{g.mapUrl ? <a href={g.mapUrl} target="_blank" rel="noopener noreferrer">{g.address}</a> : <b>{g.address}</b>}</div></div>}
            {g.hours && <div className="info-card"><div className="icon-box"><Clock /></div><div><small>Hours</small><b>{g.hours}</b></div></div>}
          </div>
          <div className="form-card">
            <ContactForm
              key={type}
              type={type}
              defaultService={sp.service}
              services={services.map((s) => s.title)}
              specialties={specialties.map((s) => s.name)}
              source={`/contact${type !== 'contact' ? `?type=${type}` : ''}`}
            />
          </div>
        </div>
      </section>
    </>
  );
}
