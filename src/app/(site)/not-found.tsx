import Link from 'next/link';
import { ArrowRight } from 'lucide-react';

export default function NotFound() {
  return (
    <section className="page-hero" style={{ padding: '120px 0' }}>
      <div className="container">
        <span className="eyebrow">Error 404</span>
        <h1>We couldn&apos;t find that page</h1>
        <p>The page you are looking for does not exist or has moved.</p>
        <div className="hero-actions" style={{ marginTop: 32 }}>
          <Link href="/" className="btn btn-primary btn-lg">Back to home <ArrowRight /></Link>
          <Link href="/contact" className="btn btn-ghost-light btn-lg">Contact us</Link>
        </div>
      </div>
    </section>
  );
}
