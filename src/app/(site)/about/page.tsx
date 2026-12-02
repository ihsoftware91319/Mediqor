import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, Target, Eye, ShieldCheck, Linkedin, Gem } from 'lucide-react';
import PageHero from '@/components/site/PageHero';
import Prose from '@/components/site/Prose';
import CtaBand from '@/components/site/CtaBand';
import { getCertifications, getSettings, getStats, getTeam } from '@/lib/data';

export const metadata: Metadata = {
  title: 'About Us',
  description: 'Our story, mission, leadership team and commitment to HIPAA-compliant, transparent medical billing.',
  alternates: { canonical: '/about' },
};

const initials = (n: string) => n.split(' ').map((p) => p[0]).slice(0, 2).join('').toUpperCase();

export default async function AboutPage() {
  const [{ general: g, home: h, about: a }, stats, team, certs] = await Promise.all([getSettings(), getStats(), getTeam(), getCertifications()]);

  return (
    <>
      <PageHero crumbs={[{ label: 'About' }]} title={a.heroTitle} text={a.heroText} />

      <section className="section">
        <div className="container split">
          <div className="reveal">
            <span className="eyebrow">Our story</span>
            <h2>{a.storyTitle}</h2>
            <Prose md={a.story} />
          </div>
          <div className="reveal">
            {a.storyImage ? (
              <div style={{ position: 'relative', aspectRatio: '4 / 3', borderRadius: 'var(--radius-lg)', overflow: 'hidden', boxShadow: 'var(--shadow)' }}>
                <Image src={a.storyImage} alt="" fill sizes="(max-width: 1080px) 100vw, 560px" />
              </div>
            ) : (
              <div className="grid grid-2" style={{ gap: 16 }}>
                {a.foundedYear && (
                  <div className="value"><strong style={{ fontFamily: 'var(--font-display)', fontSize: '1.7rem', color: 'var(--navy-900)', display: 'block' }}>{a.foundedYear}</strong><p>Year founded</p></div>
                )}
                {stats.slice(0, a.foundedYear ? 3 : 4).map((s) => (
                  <div key={s.id} className="value"><strong style={{ fontFamily: 'var(--font-display)', fontSize: '1.7rem', color: 'var(--navy-900)', display: 'block' }}>{s.value}</strong><p>{s.label}</p></div>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      <section className="section section-dark">
        <div className="container">
          <div className="grid grid-2">
            <div className="mv reveal"><h3><Target />Our mission</h3><p>{a.mission}</p></div>
            <div className="mv reveal"><h3><Eye />Our vision</h3><p>{a.vision}</p></div>
          </div>
        </div>
      </section>

      {a.ceoMessage && (
        <section className="section">
          <div className="container ceo">
            <div className="ceo-photo reveal">
              {a.ceoPhoto ? <Image src={a.ceoPhoto} alt={a.ceoName} fill sizes="340px" /> : initials(a.ceoName || 'CEO')}
            </div>
            <div className="reveal">
              <span className="eyebrow">Message from the CEO</span>
              <Prose md={a.ceoMessage} />
              <div className="ceo-sign"><b>{a.ceoName}</b><span>{a.ceoTitle}</span></div>
            </div>
          </div>
        </section>
      )}

      {team.length > 0 && (
        <section className="section section-alt">
          <div className="container">
            <div className="section-head center reveal">
              <span className="eyebrow">Leadership</span>
              <h2>The people behind your revenue</h2>
              <p>Experienced leaders in revenue cycle operations, coding, compliance and client success.</p>
            </div>
            <div className={`grid ${team.length >= 4 ? 'grid-4' : 'grid-3'}`}>
              {team.map((m) => (
                <div key={m.id} className="team-card reveal">
                  <div className="team-photo">{m.photo ? <Image src={m.photo} alt={m.name} fill sizes="(max-width: 720px) 100vw, 280px" /> : initials(m.name)}</div>
                  <h3>{m.name}</h3>
                  <div className="pos">{m.position}</div>
                  {m.bio && <p>{m.bio}</p>}
                  {m.linkedin && (
                    <a href={m.linkedin} target="_blank" rel="noopener noreferrer" className="card-link" aria-label={`${m.name} on LinkedIn`}><Linkedin size={16} /> LinkedIn</a>
                  )}
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      <section className="section">
        <div className="container">
          <div className="section-head center reveal">
            <span className="eyebrow">Our values</span>
            <h2>What you can expect from us</h2>
          </div>
          <div className="grid grid-4">
            {a.values.map((v) => (
              <div key={v.title} className="card reveal">
                <div className="icon-box"><Gem /></div>
                <h3>{v.title}</h3>
                <p>{v.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {certs.length > 0 && (
        <section className="section section-dark">
          <div className="container">
            <div className="section-head reveal">
              <span className="eyebrow">Security & compliance</span>
              <h2>Your patients&apos; data is protected at every step</h2>
              <p>Protected health information is handled under strict administrative, technical and physical safeguards.</p>
            </div>
            <div className="badges">
              {certs.map((c) => (
                <div key={c.id} className="badge reveal">
                  <div className="icon-box"><ShieldCheck /></div>
                  <div><b>{c.name}</b><small>{c.description}</small></div>
                </div>
              ))}
            </div>
            <div style={{ marginTop: 40 }}>
              <Link href="/hipaa-notice" className="btn btn-ghost-light">Read our HIPAA commitment <ArrowRight /></Link>
            </div>
          </div>
        </section>
      )}

      <div style={{ paddingTop: 96 }}><CtaBand title={h.ctaTitle} text={h.ctaText} phone={g.phone} /></div>
    </>
  );
}
