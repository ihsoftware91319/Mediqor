import '../globals.css';
import Header from '@/components/site/Header';
import Footer from '@/components/site/Footer';
import Logo from '@/components/site/Logo';
import Icon from '@/components/site/Icon';
import WhatsApp from '@/components/site/WhatsApp';
import { getCaseStudies, getServices, getSettings } from '@/lib/data';
import { siteUrl } from '@/lib/utils';
import { themeCss } from '@/lib/theme';
import CookieConsent from '@/components/site/CookieConsent';

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const [{ general: g, seo, theme }, services, cases] = await Promise.all([getSettings(), getServices(), getCaseStudies()]);
  const navServices = services.map((s) => ({ slug: s.slug, title: s.title, summary: s.summary, icon: <Icon name={s.icon} /> }));

  const org = {
    '@context': 'https://schema.org',
    '@type': 'ProfessionalService',
    name: `${g.siteName}${g.nameSuffix ? ` ${g.nameSuffix}` : ''}`,
    description: seo.description,
    url: siteUrl(),
    telephone: g.phone || undefined,
    email: g.email || undefined,
    address: g.address || undefined,
    logo: g.logo ? siteUrl(g.logo) : undefined,
    sameAs: [g.facebook, g.linkedin, g.instagram, g.twitter, g.youtube].filter(Boolean),
  };

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: themeCss(theme) }} />
      <a href="#main" className="skip-link">Skip to content</a>
      <Header logo={<Logo g={g} />} phone={g.phone} email={g.email} hours={g.hours} services={navServices} showTopbar={theme.showTopbar} hasCases={cases.length > 0} />
      <main id="main">{children}</main>
      <Footer g={g} services={services} hasCases={cases.length > 0} />
      <WhatsApp number={g.whatsapp} />
      <CookieConsent gaId={seo.gaId} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(org).replace(/</g, '\\u003c') }} />
    </>
  );
}
