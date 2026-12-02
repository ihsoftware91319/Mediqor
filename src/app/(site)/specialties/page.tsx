import type { Metadata } from 'next';
import Link from 'next/link';
import { Stethoscope, Activity, HeartPulse, Brain, Microscope, Layers } from 'lucide-react';
import PageHero from '@/components/site/PageHero';
import CtaBand from '@/components/site/CtaBand';
import { getSettings, getSpecialties } from '@/lib/data';

export const metadata: Metadata = {
  title: 'Specialties We Serve',
  description: 'Specialty-specific medical billing and coding for primary care, surgical, specialty medicine, behavioral health, therapy and diagnostic practices.',
  alternates: { canonical: '/specialties' },
};

const groupIcons: Record<string, typeof Stethoscope> = {
  'Primary & Preventive Care': Stethoscope,
  'Surgical & Procedural': Activity,
  'Specialty Medicine': HeartPulse,
  'Therapy & Behavioral Health': Brain,
  Diagnostics: Microscope,
};

const groupNotes: Record<string, string> = {
  'Primary & Preventive Care': 'High-volume E/M coding, preventive visit rules and chronic care management (CCM) billing.',
  'Surgical & Procedural': 'Global period tracking, modifier accuracy and authorization management for procedures.',
  'Specialty Medicine': 'Complex diagnostic coding, infusion and drug billing, and payer-specific medical policies.',
  'Therapy & Behavioral Health': 'Time-based codes, plan-of-care requirements, visit limits and therapy cap monitoring.',
  Diagnostics: 'Professional and technical component billing, medical necessity checks and high-volume posting.',
};

export default async function SpecialtiesPage() {
  const [{ general: g, home: h }, specialties] = await Promise.all([getSettings(), getSpecialties()]);
  const groups = new Map<string, { name: string; slug: string | null }[]>();
  for (const s of specialties) groups.set(s.group, [...(groups.get(s.group) || []), { name: s.name, slug: s.slug }]);

  return (
    <>
      <PageHero
        crumbs={[{ label: 'Specialties' }]}
        title="Specialists in your specialty"
        text="Generic billing misses the details that matter. Our teams are organized by specialty, so the people handling your claims already know your codes, modifiers and payer policies."
      />
      <section className="section">
        <div className="container">
          <div className="grid grid-3">
            {[...groups.entries()].map(([group, items]) => {
              const I = groupIcons[group] || Layers;
              return (
                <div key={group} className="card reveal">
                  <div className="icon-box"><I /></div>
                  <h3>{group}</h3>
                  {groupNotes[group] && <p style={{ marginBottom: 18 }}>{groupNotes[group]}</p>}
                  <div className="chips" style={{ justifyContent: 'flex-start', gap: 8 }}>
                    {items.map((s) => s.slug
                      ? <Link className="chip" key={s.name} href={`/specialties/${s.slug}`} style={{ padding: '6px 12px', fontSize: '0.85rem' }}>{s.name}</Link>
                      : <span className="chip" key={s.name} style={{ padding: '6px 12px', fontSize: '0.85rem' }}>{s.name}</span>)}
                  </div>
                </div>
              );
            })}
            <div className="card reveal" style={{ background: 'var(--navy-900)', borderColor: 'var(--navy-900)' }}>
              <h3 style={{ color: '#fff' }}>Don&apos;t see your specialty?</h3>
              <p style={{ color: 'var(--on-dark-2)', marginBottom: 20 }}>We support more than 40 specialties and sub-specialties. Tell us about your practice and we will match you with the right team.</p>
              <Link href="/contact" className="btn btn-primary">Talk to a specialist</Link>
            </div>
          </div>
        </div>
      </section>
      <div className="section-alt" style={{ paddingTop: 96 }}><CtaBand title={h.ctaTitle} text={h.ctaText} phone={g.phone} /></div>
    </>
  );
}
