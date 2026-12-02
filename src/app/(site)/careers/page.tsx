import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, MapPin, Clock, Briefcase, GraduationCap, TrendingUp, HeartHandshake, Users } from 'lucide-react';
import PageHero from '@/components/site/PageHero';
import ApplicationForm from '@/components/site/ApplicationForm';
import { getJobs } from '@/lib/data';

export const metadata: Metadata = {
  title: 'Careers',
  description: 'Build your career in US healthcare revenue cycle management. Explore open positions in medical billing, coding and A/R.',
  alternates: { canonical: '/careers' },
};

const perks = [
  { Icon: GraduationCap, title: 'Training & certification', text: 'Structured training and support toward AAPC and AHIMA certifications.' },
  { Icon: TrendingUp, title: 'Clear growth path', text: 'Transparent performance reviews and promotion from within.' },
  { Icon: HeartHandshake, title: 'Supportive culture', text: 'A respectful, professional workplace where people help each other succeed.' },
  { Icon: Users, title: 'Real impact', text: 'Your work directly helps healthcare providers keep their doors open.' },
];

export default async function CareersPage() {
  const jobs = await getJobs();
  return (
    <>
      <PageHero crumbs={[{ label: 'Careers' }]} title="Build your career in healthcare revenue cycle" text="Join a team of billing, coding and A/R professionals who help US healthcare providers get paid for the care they deliver." />
      <section className="section">
        <div className="container">
          <div className="grid grid-4">
            {perks.map(({ Icon, title, text }) => (
              <div key={title} className="perk reveal">
                <span className="icon-box"><Icon /></span>
                <div><h3 style={{ fontSize: '1.05rem', marginBottom: 6 }}>{title}</h3><p>{text}</p></div>
              </div>
            ))}
          </div>
        </div>
      </section>
      <section className="section section-alt" id="openings">
        <div className="container">
          <div className="section-head"><span className="eyebrow">Open positions</span><h2>Current openings</h2></div>
          {jobs.length === 0 ? (
            <div className="empty">
              <div className="icon-box"><Briefcase /></div>
              <h3>No open positions right now</h3>
              <p className="muted">We are always happy to meet talented people. Send a general application below.</p>
            </div>
          ) : (
            <div className="job-list">
              {jobs.map((j) => (
                <Link key={j.id} href={`/careers/${j.slug}`} className="job-row reveal">
                  <div>
                    <h3>{j.title}</h3>
                    {j.summary && <p>{j.summary}</p>}
                    <div className="job-tags">
                      <span><Briefcase />{j.department}</span>
                      <span><MapPin />{j.location}</span>
                      <span><Clock />{j.type}</span>
                    </div>
                  </div>
                  <span className="btn btn-outline">View & apply <ArrowRight /></span>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>
      <section className="section" id="apply">
        <div className="container" style={{ maxWidth: 820 }}>
          <div className="section-head center"><span className="eyebrow">General application</span><h2>Don&apos;t see the right role?</h2><p>Send us your resume and we will contact you when a matching position opens.</p></div>
          <div className="form-card"><ApplicationForm /></div>
        </div>
      </section>
    </>
  );
}
