'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Menu, X, Phone, Mail, Clock, ShieldCheck, ArrowRight, ChevronDown } from 'lucide-react';
import { telHref } from '@/lib/utils';

type NavService = { slug: string; title: string; summary: string; icon: React.ReactNode };

export default function Header({
  logo, phone, email, hours, services, showTopbar = true, hasCases = false,
}: { logo: React.ReactNode; phone: string; email: string; hours: string; services: NavService[]; showTopbar?: boolean; hasCases?: boolean }) {
  const [open, setOpen] = useState(false);
  const [servicesOpen, setServicesOpen] = useState(false);
  const [megaClosed, setMegaClosed] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    setOpen(false);
    setServicesOpen(false);
    setMegaClosed(false);
  }, [pathname]);

  // Close the desktop dropdown right after a service is picked, so it does not
  // hang over the page that just loaded. Hover re-opens it once the pointer
  // leaves and comes back.
  const closeMega = () => {
    setMegaClosed(true);
    if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      setOpen(false);
      if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
      closeMega();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);
  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [open]);

  const is = (p: string) => (pathname === p || pathname.startsWith(p + '/') ? 'active' : undefined);

  return (
    <>
      {showTopbar && <div className="topbar">
        <div className="container">
          <div className="topbar-items">
            {phone && <a href={telHref(phone)}><Phone />{phone}</a>}
            {email && <a href={`mailto:${email}`} className="hide-sm"><Mail />{email}</a>}
            {hours && <span className="hide-sm"><Clock />{hours}</span>}
          </div>
          <span className="hipaa hide-sm"><ShieldCheck />HIPAA-compliant operations</span>
        </div>
      </div>}
      <header className={`header${scrolled ? ' scrolled' : ''}`}>
        <div className="container">
          {logo}
          <nav className="nav" aria-label="Main">
            <div
              className={`nav-item${megaClosed ? ' mega-closed' : ''}`}
              onMouseLeave={() => setMegaClosed(false)}
            >
              <button type="button" aria-haspopup="true">Services <ChevronDown /></button>
              <div className="mega" onClick={closeMega}>
                {services.slice(0, 10).map((s) => (
                  <Link key={s.slug} href={`/services/${s.slug}`}>
                    <span className="icon-box">{s.icon}</span>
                    <span><b>{s.title}</b><small>{s.summary}</small></span>
                  </Link>
                ))}
                <div className="mega-foot">
                  <span>Not sure what you need? We will review your revenue cycle for free.</span>
                  <Link href="/services">All services <ArrowRight size={16} /></Link>
                </div>
              </div>
            </div>
            <Link href="/specialties" className={is('/specialties')}>Specialties</Link>
            {hasCases && <Link href="/case-studies" className={is('/case-studies')}>Results</Link>}
            <Link href="/about" className={is('/about')}>About</Link>
            <Link href="/blog" className={is('/blog')}>Insights</Link>
            <Link href="/careers" className={is('/careers')}>Careers</Link>
            <Link href="/contact" className={is('/contact')}>Contact</Link>
          </nav>
          <div className="header-cta">
            {phone && <a href={telHref(phone)} className="btn btn-outline"><Phone />Call us</a>}
            <Link href="/contact?type=audit" className="btn btn-primary">Free Revenue Audit <ArrowRight /></Link>
            <button className="menu-toggle" aria-label={open ? 'Close menu' : 'Open menu'} aria-expanded={open} onClick={() => setOpen(!open)}>
              {open ? <X /> : <Menu />}
            </button>
          </div>
        </div>
        <div className={`mobile-nav${open ? ' open' : ''}`} aria-hidden={!open}>
          <div className="m-row">
            <Link href="/services" onClick={() => setOpen(false)}>Services</Link>
            <button
              type="button"
              className={`m-row-toggle${servicesOpen ? ' open' : ''}`}
              aria-expanded={servicesOpen}
              aria-controls="mobile-services"
              aria-label={servicesOpen ? 'Hide services list' : 'Show services list'}
              onClick={() => setServicesOpen((v) => !v)}
            >
              <ChevronDown />
            </button>
          </div>
          <div id="mobile-services" className={`sub${servicesOpen ? ' open' : ''}`}>
            {services.slice(0, 8).map((s) => (
              <Link key={s.slug} href={`/services/${s.slug}`} onClick={() => setOpen(false)}>{s.title}</Link>
            ))}
            <Link href="/services" onClick={() => setOpen(false)}>All services</Link>
          </div>
          <Link href="/specialties" onClick={() => setOpen(false)}>Specialties</Link>
          {hasCases && <Link href="/case-studies" onClick={() => setOpen(false)}>Case studies</Link>}
          <Link href="/about" onClick={() => setOpen(false)}>About us</Link>
          <Link href="/blog" onClick={() => setOpen(false)}>Insights</Link>
          <Link href="/careers" onClick={() => setOpen(false)}>Careers</Link>
          <Link href="/contact" onClick={() => setOpen(false)}>Contact</Link>
          <Link href="/contact?type=audit" className="btn btn-primary btn-block btn-lg" onClick={() => setOpen(false)}>Get a Free Revenue Audit</Link>
        </div>
      </header>
    </>
  );
}
