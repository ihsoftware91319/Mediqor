'use client';

import { useEffect, useState } from 'react';
import Script from 'next/script';
import Link from 'next/link';

const KEY = 'cookie-consent';

/** Loads Google Analytics only after the visitor accepts analytics cookies. */
export default function CookieConsent({ gaId }: { gaId: string }) {
  const valid = /^G-[A-Z0-9]+$/i.test(gaId);
  const [choice, setChoice] = useState<'accepted' | 'declined' | null | undefined>(undefined);

  useEffect(() => {
    try { setChoice((localStorage.getItem(KEY) as 'accepted' | 'declined' | null) ?? null); } catch { setChoice(null); }
  }, []);

  if (!valid) return null;

  const decide = (v: 'accepted' | 'declined') => {
    try { localStorage.setItem(KEY, v); } catch {}
    setChoice(v);
  };

  return (
    <>
      {choice === 'accepted' && (
        <>
          <Script src={`https://www.googletagmanager.com/gtag/js?id=${gaId}`} strategy="afterInteractive" />
          <Script id="ga" strategy="afterInteractive">
            {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${gaId}',{anonymize_ip:true});`}
          </Script>
        </>
      )}
      {choice === null && (
        <div className="cookie-bar" role="dialog" aria-live="polite" aria-label="Cookie preferences">
          <p>We use analytics cookies to understand how our website is used and to improve it. <Link href="/privacy-policy">Privacy policy</Link></p>
          <div>
            <button type="button" className="btn btn-outline" onClick={() => decide('declined')}>Decline</button>
            <button type="button" className="btn btn-primary" onClick={() => decide('accepted')}>Accept</button>
          </div>
        </div>
      )}
    </>
  );
}
