'use client';

import { useEffect } from 'react';

/**
 * Last-resort boundary: catches failures in the root layout itself (for example
 * a database outage) so visitors see a branded message instead of the raw
 * "Application error" screen.
 */
export default function GlobalError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <html lang="en">
      <body style={{ margin: 0, background: '#f7f9fc', color: '#0f172a', fontFamily: 'system-ui, -apple-system, "Segoe UI", Roboto, sans-serif' }}>
        <main style={{ minHeight: '100vh', display: 'grid', placeItems: 'center', padding: '32px 20px' }}>
          <div style={{ maxWidth: 520, textAlign: 'center' }}>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: 10, fontWeight: 800, fontSize: '1.15rem', color: '#0b2545', marginBottom: 24 }}>
              <span style={{ width: 34, height: 34, borderRadius: 10, background: '#0b2545', display: 'inline-grid', placeItems: 'center', color: '#2dd4bf', fontWeight: 800 }}>M</span>
              Mediqor Billing
            </div>
            <h1 style={{ fontSize: '1.7rem', lineHeight: 1.25, margin: '0 0 14px' }}>Something went wrong</h1>
            <p style={{ color: '#475569', lineHeight: 1.7, margin: '0 0 26px' }}>
              We hit a temporary problem loading the site. Please try again in a moment.
            </p>
            <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
              <button
                type="button"
                onClick={() => reset()}
                style={{ padding: '12px 22px', borderRadius: 10, border: 0, background: '#14b8a6', color: '#061a33', fontWeight: 700, fontSize: '1rem', cursor: 'pointer' }}
              >
                Try again
              </button>
              <a
                href="/"
                style={{ padding: '12px 22px', borderRadius: 10, border: '1px solid #e2e8f0', background: '#fff', color: '#0f172a', fontWeight: 600, fontSize: '1rem', textDecoration: 'none' }}
              >
                Back to home
              </a>
            </div>
          </div>
        </main>
      </body>
    </html>
  );
}
