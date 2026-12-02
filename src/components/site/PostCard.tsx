import Link from 'next/link';
import Image from 'next/image';
import { ArrowRight, Newspaper } from 'lucide-react';
import { formatDate, readingTime } from '@/lib/utils';

type P = { slug: string; title: string; excerpt: string; cover: string | null; tags: string[]; publishedAt: Date | null; createdAt: Date; content: string };

export default function PostCard({ post }: { post: P }) {
  return (
    <Link href={`/blog/${post.slug}`} className="post-card reveal">
      <div className="post-cover">
        {post.cover ? <Image src={post.cover} alt="" fill sizes="(max-width: 720px) 100vw, 380px" /> : <span className="ph"><Newspaper /></span>}
      </div>
      <div className="post-body">
        <div className="post-meta">
          {post.tags[0] && <span className="post-tag">{post.tags[0]}</span>}
          <span>{formatDate(post.publishedAt || post.createdAt)}</span>
          <span>· {readingTime(post.content)} min read</span>
        </div>
        <h3>{post.title}</h3>
        <p>{post.excerpt}</p>
        <span className="card-link">Read article <ArrowRight /></span>
      </div>
    </Link>
  );
}
