import type { Metadata } from 'next';
import { Newspaper } from 'lucide-react';
import PageHero from '@/components/site/PageHero';
import PostCard from '@/components/site/PostCard';
import { getPosts } from '@/lib/data';

export const metadata: Metadata = {
  title: 'Insights & Articles',
  description: 'Practical articles on medical billing, coding, denial prevention and revenue cycle performance.',
  alternates: { canonical: '/blog' },
};

export default async function BlogPage() {
  const posts = await getPosts();
  return (
    <>
      <PageHero crumbs={[{ label: 'Insights' }]} title="Insights for healthier practice revenue" text="Practical guidance on billing, coding, denials and revenue cycle performance from our specialists." />
      <section className="section">
        <div className="container">
          {posts.length === 0 ? (
            <div className="empty"><div className="icon-box"><Newspaper /></div><h3>Articles coming soon</h3><p className="muted">Check back shortly for new insights.</p></div>
          ) : (
            <div className="grid grid-3">{posts.map((p) => <PostCard key={p.id} post={p} />)}</div>
          )}
        </div>
      </section>
    </>
  );
}
