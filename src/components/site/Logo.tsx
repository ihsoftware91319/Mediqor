import Link from 'next/link';
import Image from 'next/image';
import type { GeneralSettings } from '@/lib/settings-schema';

export default function Logo({ g, light = false }: { g: GeneralSettings; light?: boolean }) {
  const img = light ? g.logoLight || g.logo : g.logo;
  return (
    <Link href="/" className={`logo${light ? ' light' : ''}`} aria-label={`${g.siteName} home`}>
      {img ? (
        <Image src={img} alt={g.siteName} width={180} height={40} priority />
      ) : (
        <>
          <span className="logo-mark">
            <svg viewBox="0 0 24 24" fill="none" stroke="var(--teal-400)" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M3 12.5h4l2.2-5.5 3.6 11 2.2-5.5H21" />
            </svg>
          </span>
          <span>
            {g.siteName}
            {g.nameSuffix && <small> {g.nameSuffix}</small>}
          </span>
        </>
      )}
    </Link>
  );
}
