import Link from 'next/link';
import Image from 'next/image';
import { ArrowRight } from 'lucide-react';
import { parseMetrics } from '@/lib/data';

type C = { slug: string; title: string; client: string; specialty: string; summary: string; metrics: string[]; cover: string | null };

export default function CaseCard({ c }: { c: C }) {
  const m = parseMetrics(c.metrics).slice(0, 2);
  return (
    <Link href={`/case-studies/${c.slug}`} className="case-card">
      {c.cover && <div className="case-cover"><Image src={c.cover} alt="" fill sizes="(max-width: 720px) 100vw, 400px" /></div>}
      <div className="case-body">
        <div className="post-meta">{c.specialty && <span className="post-tag">{c.specialty}</span>}<span>{c.client}</span></div>
        <h3>{c.title}</h3>
        {m.length > 0 && (
          <div className="case-metrics">
            {m.map((x) => <div key={x.label}><strong>{x.value}</strong><span>{x.label}</span></div>)}
          </div>
        )}
        <p>{c.summary}</p>
        <span className="card-link">Read case study <ArrowRight /></span>
      </div>
    </Link>
  );
}
