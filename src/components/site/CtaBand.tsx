import Link from 'next/link';
import { ArrowRight, Phone } from 'lucide-react';
import { telHref } from '@/lib/utils';

export default function CtaBand({ title, text, phone }: { title: string; text: string; phone?: string }) {
  return (
    <section className="cta-band">
      <div className="container">
        <div className="cta-box reveal">
          <div>
            <h2>{title}</h2>
            <p>{text}</p>
          </div>
          <div className="cta-actions">
            <Link href="/contact?type=audit" className="btn btn-primary btn-lg">Request Free Audit <ArrowRight /></Link>
            {phone && <a href={telHref(phone)} className="btn btn-ghost-light btn-lg"><Phone /> {phone}</a>}
          </div>
        </div>
      </div>
    </section>
  );
}
