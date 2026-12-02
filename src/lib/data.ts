import 'server-only';
import { unstable_cache } from 'next/cache';
import { prisma } from './db';
import { defaultSettings, type SettingsMap } from './settings-schema';

export const CONTENT_TAG = 'content';
const opts = { tags: [CONTENT_TAG], revalidate: 3600 };

// Only the raw rows are cached. Defaults are merged on every read, so new settings
// added in an update always exist even if an older cached copy is still around.
const getSettingRows = unstable_cache(
  async () => (await prisma.setting.findMany()).map((r) => ({ key: r.key, value: r.value })),
  ['settings-rows-v2'],
  opts,
);

export async function getSettings(): Promise<SettingsMap> {
  const rows = await getSettingRows();
  const out = structuredClone(defaultSettings) as SettingsMap;
  for (const row of rows) {
    const key = row.key as keyof SettingsMap;
    if (key in out && row.value && typeof row.value === 'object' && !Array.isArray(row.value)) {
      Object.assign(out[key], row.value as object);
    }
  }
  return out;
}

export const getServices = unstable_cache(
  () => prisma.service.findMany({ where: { published: true }, orderBy: [{ order: 'asc' }, { createdAt: 'asc' }] }),
  ['services'],
  opts,
);

export const getService = unstable_cache(
  (slug: string) => prisma.service.findFirst({ where: { slug, published: true } }),
  ['service'],
  opts,
);

export const getSpecialties = unstable_cache(
  () => prisma.specialty.findMany({ where: { published: true }, orderBy: [{ order: 'asc' }, { name: 'asc' }] }),
  ['specialties'],
  opts,
);

export const getStats = unstable_cache(() => prisma.stat.findMany({ orderBy: { order: 'asc' } }), ['stats'], opts);

export const getFaqs = unstable_cache(
  () => prisma.faq.findMany({ where: { published: true }, orderBy: [{ order: 'asc' }, { createdAt: 'asc' }] }),
  ['faqs'],
  opts,
);

export const getTestimonials = unstable_cache(
  () => prisma.testimonial.findMany({ where: { published: true }, orderBy: [{ order: 'asc' }, { createdAt: 'desc' }] }),
  ['testimonials'],
  opts,
);

export const getTeam = unstable_cache(
  () => prisma.teamMember.findMany({ where: { published: true }, orderBy: [{ order: 'asc' }, { createdAt: 'asc' }] }),
  ['team'],
  opts,
);

export const getCertifications = unstable_cache(
  () => prisma.certification.findMany({ where: { published: true }, orderBy: [{ order: 'asc' }, { createdAt: 'asc' }] }),
  ['certifications'],
  opts,
);

export const getPosts = unstable_cache(
  (take?: number) =>
    prisma.post.findMany({
      where: { published: true, OR: [{ publishedAt: null }, { publishedAt: { lte: new Date() } }] },
      orderBy: [{ publishedAt: 'desc' }, { createdAt: 'desc' }],
      take,
      select: { id: true, slug: true, title: true, excerpt: true, cover: true, author: true, tags: true, publishedAt: true, createdAt: true, content: true },
    }),
  ['posts'],
  // Short cache so scheduled posts appear within a few minutes of their publish time.
  { tags: [CONTENT_TAG], revalidate: 300 },
);

export const getPost = unstable_cache(
  (slug: string) => prisma.post.findFirst({ where: { slug, published: true, OR: [{ publishedAt: null }, { publishedAt: { lte: new Date() } }] } }),
  ['post'],
  { tags: [CONTENT_TAG], revalidate: 300 },
);

export const getJobs = unstable_cache(
  () => prisma.job.findMany({ where: { published: true }, orderBy: [{ order: 'asc' }, { createdAt: 'desc' }] }),
  ['jobs'],
  opts,
);

export const getJob = unstable_cache(
  (slug: string) => prisma.job.findFirst({ where: { slug, published: true } }),
  ['job'],
  opts,
);

export const getPage = unstable_cache((slug: string) => prisma.page.findUnique({ where: { slug } }), ['page'], opts);

export const getPages = unstable_cache(
  () => prisma.page.findMany({ select: { slug: true, title: true, updatedAt: true }, orderBy: { title: 'asc' } }),
  ['pages'],
  opts,
);

export const getCaseStudies = unstable_cache(
  () => prisma.caseStudy.findMany({ where: { published: true }, orderBy: [{ order: 'asc' }, { createdAt: 'desc' }] }),
  ['case-studies'],
  opts,
);

export const getCaseStudy = unstable_cache(
  (slug: string) => prisma.caseStudy.findFirst({ where: { slug, published: true } }),
  ['case-study'],
  opts,
);

export const getSpecialty = unstable_cache(
  (slug: string) => prisma.specialty.findFirst({ where: { slug, published: true } }),
  ['specialty'],
  opts,
);

/** Parses "value | label" lines into result metrics. */
export function parseMetrics(lines: string[]) {
  return lines.map((l) => {
    const [value, ...rest] = l.split('|');
    return { value: value.trim(), label: rest.join('|').trim() };
  }).filter((m) => m.value);
}
