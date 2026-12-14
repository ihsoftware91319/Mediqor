import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Linkedin, Facebook, Twitter, ArrowLeft } from 'lucide-react';
import PageHero from '@/components/site/PageHero';
import Prose from '@/components/site/Prose';
import PostCard from '@/components/site/PostCard';
import CtaBand from '@/components/site/CtaBand';
import { getPost, getPosts, getSettings } from '@/lib/data';
import { formatDate, isoDate, readingTime, siteUrl } from '@/lib/utils';

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = await getPost((await params).slug);
  if (!p) return {};
  return {
    title: p.metaTitle || p.title,
    description: p.metaDescription || p.excerpt,
    alternates: { canonical: `/blog/${p.slug}` },
    openGraph: { type: 'article', title: p.title, description: p.excerpt, publishedTime: isoDate(p.publishedAt || p.createdAt), images: p.cover ? [p.cover] : undefined },
  };
}

export default async function PostPage({ params }: Props) {
  const { slug } = await params;
  const [p, all, { general: g, home: h }] = await Promise.all([getPost(slug), getPosts(), getSettings()]);
  if (!p) notFound();
  const related = all.filter((x) => x.slug !== p.slug).slice(0, 3);
  const url = siteUrl(`/blog/${p.slug}`);
  const enc = encodeURIComponent;

  const ld = {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: p.title,
    description: p.excerpt,
    datePublished: isoDate(p.publishedAt || p.createdAt),
    dateModified: isoDate(p.updatedAt),
    author: { '@type': 'Organization', name: p.author },
    publisher: { '@type': 'Organization', name: g.siteName },
    image: p.cover ? (/^https?:\/\//.test(p.cover) ? p.cover : siteUrl(p.cover)) : undefined,
    mainEntityOfPage: url,
  };

  return (
    <>
      <PageHero crumbs={[{ label: 'Insights', href: '/blog' }, { label: p.title.length > 40 ? p.title.slice(0, 40) + '…' : p.title }]} title={p.title} width="article">
        <div className="post-meta" style={{ color: 'var(--on-dark-2)', marginBottom: 16 }}>
          {(p.tags ?? []).map((t) => <span key={t} className="post-tag">{t}</span>)}
          <span>{formatDate(p.publishedAt || p.createdAt)}</span>
          <span>· {readingTime(p.content ?? '')} min read</span>
          <span>· {p.author}</span>
        </div>
      </PageHero>
      <section className="section" style={{ paddingTop: p.cover ? 0 : undefined }}>
        <div className="container container--article">
          <div className="article-wrap">
            {p.cover && (
              <div className="article-cover"><Image src={p.cover} alt="" fill sizes="(max-width: 820px) 100vw, 760px" priority /></div>
            )}
            {p.excerpt && <p style={{ fontSize: '1.2rem', color: 'var(--ink)', lineHeight: 1.7, marginBottom: 32 }}>{p.excerpt}</p>}
            <Prose md={p.content} />
            <div className="share">
              <span>Share:</span>
              <a href={`https://www.linkedin.com/sharing/share-offsite/?url=${enc(url)}`} target="_blank" rel="noopener noreferrer" aria-label="Share on LinkedIn"><Linkedin /></a>
              <a href={`https://www.facebook.com/sharer/sharer.php?u=${enc(url)}`} target="_blank" rel="noopener noreferrer" aria-label="Share on Facebook"><Facebook /></a>
              <a href={`https://twitter.com/intent/tweet?url=${enc(url)}&text=${enc(p.title)}`} target="_blank" rel="noopener noreferrer" aria-label="Share on X"><Twitter /></a>
              <Link href="/blog" className="card-link" style={{ marginLeft: 'auto', marginTop: 0, width: 'auto', height: 'auto', border: 0 }}><ArrowLeft size={16} /> All articles</Link>
            </div>
          </div>
        </div>
      </section>
      {related.length > 0 && (
        <section className="section section-alt">
          <div className="container">
            <div className="section-head"><span className="eyebrow">Keep reading</span><h2>Related articles</h2></div>
            <div className={`grid grid-3${related.length === 2 ? ' fill-2' : ''}`}>{related.map((r) => <PostCard key={r.id} post={r} />)}</div>
          </div>
        </section>
      )}
      <div className={related.length > 0 ? 'section-alt' : ''}><CtaBand title={h.ctaTitle} text={h.ctaText} phone={g.phone} /></div>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld).replace(/</g, '\\u003c') }} />
    </>
  );
}
