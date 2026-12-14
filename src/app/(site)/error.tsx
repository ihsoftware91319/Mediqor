'use client';

import Link from 'next/link';
import { useEffect } from 'react';

export default function SiteError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <section className="section">
      <div className="container" style={{ maxWidth: 620, textAlign: 'center' }}>
        <span className="eyebrow">Something went wrong</span>
        <h1 style={{ margin: '14px 0 16px', fontSize: 'clamp(1.8rem, 5vw, 2.4rem)' }}>We could not load this page</h1>
        <p className="muted" style={{ marginBottom: 28, lineHeight: 1.7 }}>
          A temporary problem stopped this page from rendering. Please try again in a moment, or get in touch and we
          will help right away.
        </p>
        <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
          <button type="button" className="btn btn-primary" onClick={() => reset()}>Try again</button>
          <Link href="/" className="btn btn-outline">Back to home</Link>
          <Link href="/contact" className="btn btn-outline">Contact us</Link>
        </div>
        {error.digest && <p className="muted" style={{ marginTop: 24, fontSize: '0.8rem' }}>Reference: {error.digest}</p>}
      </div>
    </section>
  );
}
