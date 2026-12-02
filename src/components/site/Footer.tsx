import Link from 'next/link';
import { Phone, Mail, MapPin, Clock, ShieldCheck, Lock, FileCheck2, Facebook, Linkedin, Instagram, Twitter, Youtube } from 'lucide-react';
import Logo from './Logo';
import type { GeneralSettings } from '@/lib/settings-schema';
import { telHref } from '@/lib/utils';

export default function Footer({ g, services, hasCases = false }: { g: GeneralSettings; services: { slug: string; title: string }[]; hasCases?: boolean }) {
  const year = new Date().getFullYear();
  const socials = [
    { href: g.facebook, Icon: Facebook, label: 'Facebook' },
    { href: g.linkedin, Icon: Linkedin, label: 'LinkedIn' },
    { href: g.instagram, Icon: Instagram, label: 'Instagram' },
    { href: g.twitter, Icon: Twitter, label: 'X (Twitter)' },
    { href: g.youtube, Icon: Youtube, label: 'YouTube' },
  ].filter((s) => s.href);

  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-grid">
          <div className="footer-about">
            <Logo g={g} light />
            <p>{g.footerText}</p>
            <div className="compliance-pills">
              <span><ShieldCheck />HIPAA</span>
              <span><Lock />Encrypted</span>
              <span><FileCheck2 />BAA signed</span>
            </div>
            {socials.length > 0 && (
              <div className="socials">
                {socials.map(({ href, Icon, label }) => (
                  <a key={label} href={href} target="_blank" rel="noopener noreferrer" aria-label={label}><Icon /></a>
                ))}
              </div>
            )}
          </div>
          <div>
            <h4>Services</h4>
            <ul>
              {services.slice(0, 7).map((s) => (
                <li key={s.slug}><Link href={`/services/${s.slug}`}>{s.title}</Link></li>
              ))}
            </ul>
          </div>
          <div>
            <h4>Company</h4>
            <ul>
              <li><Link href="/about">About us</Link></li>
              <li><Link href="/specialties">Specialties</Link></li>
              {hasCases && <li><Link href="/case-studies">Case studies</Link></li>}
              <li><Link href="/blog">Insights</Link></li>
              <li><Link href="/careers">Careers</Link></li>
              <li><Link href="/contact">Contact</Link></li>
              <li><Link href="/contact?type=meeting">Book a meeting</Link></li>
            </ul>
          </div>
          <div>
            <h4>Get in touch</h4>
            <ul className="footer-contact">
              {g.phone && <li><Phone /><a href={telHref(g.phone)}>{g.phone}</a></li>}
              {g.email && <li><Mail /><a href={`mailto:${g.email}`}>{g.email}</a></li>}
              {g.address && <li><MapPin />{g.mapUrl ? <a href={g.mapUrl} target="_blank" rel="noopener noreferrer">{g.address}</a> : <span>{g.address}</span>}</li>}
              {g.hours && <li><Clock /><span>{g.hours}</span></li>}
            </ul>
          </div>
        </div>
        <div className="footer-bottom">
          <span>© {year} {g.siteName}{g.nameSuffix ? ` ${g.nameSuffix}` : ''}. All rights reserved.</span>
          <div>
            <Link href="/privacy-policy">Privacy policy</Link>
            <Link href="/hipaa-notice">HIPAA</Link>
            <Link href="/terms-of-service">Terms</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
