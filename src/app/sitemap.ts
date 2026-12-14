import type { MetadataRoute } from 'next';
import { prisma } from '@/lib/db';
import { siteUrl } from '@/lib/utils';

export const dynamic = 'force-dynamic';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [services, posts, jobs, pages, cases, specialties] = await Promise.all([
    prisma.service.findMany({ where: { published: true }, select: { slug: true, updatedAt: true } }),
    prisma.post.findMany({ where: { published: true, OR: [{ publishedAt: null }, { publishedAt: { lte: new Date() } }] }, select: { slug: true, updatedAt: true } }),
    prisma.job.findMany({ where: { published: true }, select: { slug: true, updatedAt: true } }),
    prisma.page.findMany({ select: { slug: true, updatedAt: true } }),
    prisma.caseStudy.findMany({ where: { published: true }, select: { slug: true, updatedAt: true } }),
    prisma.specialty.findMany({ where: { published: true, slug: { not: null } }, select: { slug: true, updatedAt: true } }),
  ]);
  const now = new Date();
  const fixed = ['', '/services', '/specialties', '/case-studies', '/about', '/blog', '/careers', '/contact'].map((p) => ({
    url: siteUrl(p || '/'), lastModified: now, changeFrequency: 'weekly' as const, priority: p === '' ? 1 : 0.8,
  }));
  return [
    ...fixed,
    ...services.map((s) => ({ url: siteUrl(`/services/${s.slug}`), lastModified: s.updatedAt, priority: 0.9 })),
    ...posts.map((p) => ({ url: siteUrl(`/blog/${p.slug}`), lastModified: p.updatedAt, priority: 0.6 })),
    ...jobs.map((j) => ({ url: siteUrl(`/careers/${j.slug}`), lastModified: j.updatedAt, priority: 0.5 })),
    ...cases.map((c) => ({ url: siteUrl(`/case-studies/${c.slug}`), lastModified: c.updatedAt, priority: 0.7 })),
    ...specialties.map((s) => ({ url: siteUrl(`/specialties/${s.slug}`), lastModified: s.updatedAt, priority: 0.8 })),
    ...pages.map((p) => ({ url: siteUrl(`/${p.slug}`), lastModified: p.updatedAt, priority: 0.3 })),
  ];
}
