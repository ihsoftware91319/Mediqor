import type { Metadata, Viewport } from 'next';
import '@fontsource-variable/inter';
import '@fontsource/plus-jakarta-sans/600.css';
import '@fontsource/plus-jakarta-sans/700.css';
import '@fontsource/plus-jakarta-sans/800.css';
import '@fontsource-variable/source-serif-4';
import '@fontsource-variable/manrope';
import '@fontsource-variable/dm-sans';
import '@fontsource-variable/nunito-sans';
import '@fontsource/ibm-plex-sans/400.css';
import '@fontsource/ibm-plex-sans/500.css';
import '@fontsource/ibm-plex-sans/600.css';
import '@fontsource/ibm-plex-sans/700.css';
import { getSettings } from '@/lib/data';
import { siteUrl } from '@/lib/utils';

// Content comes from the database, so pages render on request (with cached data).
export const dynamic = 'force-dynamic';

export const viewport: Viewport = { themeColor: '#0b2545', width: 'device-width', initialScale: 1 };

export async function generateMetadata(): Promise<Metadata> {
  const { general: g, seo } = await getSettings();
  const brand = `${g.siteName}${g.nameSuffix ? ` ${g.nameSuffix}` : ''}`;
  return {
    metadataBase: new URL(siteUrl()),
    title: { default: `${brand} | ${seo.title}`, template: `%s | ${brand}` },
    description: seo.description,
    keywords: seo.keywords,
    applicationName: brand,
    alternates: { canonical: '/' },
    openGraph: { type: 'website', siteName: brand, title: `${brand} | ${seo.title}`, description: seo.description, images: seo.ogImage ? [seo.ogImage] : undefined },
    twitter: { card: 'summary_large_image', title: `${brand} | ${seo.title}`, description: seo.description, images: seo.ogImage ? [seo.ogImage] : undefined },
    verification: seo.googleVerification ? { google: seo.googleVerification } : undefined,
    icons: { icon: '/favicon.svg' },
  };
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        {children}
      </body>
    </html>
  );
}
