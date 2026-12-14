import 'server-only';
import { unstable_cache } from 'next/cache';
import { prisma } from './db';
import { defaultSettings, type SettingsMap } from './settings-schema';

export const CONTENT_TAG = 'content';
const opts = { tags: [CONTENT_TAG], revalidate: 3600 };

/* The Next data cache is shared across deployments, so rows cached by an older
 * build can keep being served for up to the revalidate window even after the
 * database has changed (a migration, a seed, or the content-refresh script that
 * runs during the build). Scoping every cache key to the running deployment
 * means each release starts from fresh rows. Editing content in the admin panel
 * still takes effect immediately, because those actions call revalidateTag. */
const BUILD_ID =
  process.env.VERCEL_GIT_COMMIT_SHA?.slice(0, 12) ||
  process.env.VERCEL_DEPLOYMENT_ID ||
  'local';
const key = (name: string) => [name, BUILD_ID];

// Only the raw rows are cached. Defaults are merged on every read, so new settings
// added in an update always exist even if an older cached copy is still around.
const getSettingRows = unstable_cache(
  async () => (await prisma.setting.findMany()).map((r) => ({ key: r.key, value: r.value })),
  key('settings-rows'),
  opts,
);

export async function getSettings(): Promise<SettingsMap> {
  const rows = await getSettingRows();
  const out = structuredClone(defaultSettings) as SettingsMap;
  for (const row of rows) {
    const section = row.key as keyof SettingsMap;
    if (section in out && row.value && typeof row.value === 'object' && !Array.isArray(row.value)) {
      Object.assign(out[section], row.value as object);
    }
  }
  return out;
}

export const getServices = unstable_cache(
  () => prisma.service.findMany({ where: { published: true }, orderBy: [{ order: 'asc' }, { createdAt: 'asc' }] }),
  key('services'),
  opts,
);

export const getService = unstable_cache(
  (slug: string) => prisma.service.findFirst({ where: { slug, published: true } }),
  key('service'),
  opts,
);

export const getSpecialties = unstable_cache(
  () => prisma.specialty.findMany({ where: { published: true }, orderBy: [{ order: 'asc' }, { name: 'asc' }] }),
  key('specialties'),
  opts,
);

export const getStats = unstable_cache(() => prisma.stat.findMany({ orderBy: { order: 'asc' } }), key('stats'), opts);

export const getFaqs = unstable_cache(
  () => prisma.faq.findMany({ where: { published: true }, orderBy: [{ order: 'asc' }, { createdAt: 'asc' }] }),
  key('faqs'),
  opts,
);

export const getTestimonials = unstable_cache(
  () => prisma.testimonial.findMany({ where: { published: true }, orderBy: [{ order: 'asc' }, { createdAt: 'desc' }] }),
  key('testimonials'),
  opts,
);

export const getTeam = unstable_cache(
  () => prisma.teamMember.findMany({ where: { published: true }, orderBy: [{ order: 'asc' }, { createdAt: 'asc' }] }),
  key('team'),
  opts,
);

export const getCertifications = unstable_cache(
  () => prisma.certification.findMany({ where: { published: true }, orderBy: [{ order: 'asc' }, { createdAt: 'asc' }] }),
  key('certifications'),
  opts,
);

/* Scheduled posts: the cache holds every published post, including ones whose
 * publish date is still ahead, and the date check runs on each request. That
 * way a scheduled post appears the moment its time comes, instead of whenever
 * the cached list happens to refresh. Cached dates come back as strings. */
const isLive = (p: { publishedAt: Date | string | null }) => !p.publishedAt || new Date(p.publishedAt).getTime() <= Date.now();

const getPublishedPosts = unstable_cache(
  () =>
    prisma.post.findMany({
      where: { published: true },
      orderBy: [{ publishedAt: 'desc' }, { createdAt: 'desc' }],
      select: { id: true, slug: true, title: true, excerpt: true, cover: true, author: true, tags: true, publishedAt: true, createdAt: true, content: true },
    }),
  key('posts-all'),
  opts,
);

export async function getPosts(take?: number) {
  const live = (await getPublishedPosts()).filter(isLive);
  return take === undefined ? live : live.slice(0, take);
}

const getPublishedPost = unstable_cache(
  (slug: string) => prisma.post.findFirst({ where: { slug, published: true } }),
  key('post-any'),
  opts,
);

export async function getPost(slug: string) {
  const p = await getPublishedPost(slug);
  return p && isLive(p) ? p : null;
}

export const getJobs = unstable_cache(
  () => prisma.job.findMany({ where: { published: true }, orderBy: [{ order: 'asc' }, { createdAt: 'desc' }] }),
  key('jobs'),
  opts,
);

export const getJob = unstable_cache(
  (slug: string) => prisma.job.findFirst({ where: { slug, published: true } }),
  key('job'),
  opts,
);

export const getPage = unstable_cache((slug: string) => prisma.page.findUnique({ where: { slug } }), key('page'), opts);

export const getPages = unstable_cache(
  () => prisma.page.findMany({ select: { slug: true, title: true, updatedAt: true }, orderBy: { title: 'asc' } }),
  key('pages'),
  opts,
);

export const getCaseStudies = unstable_cache(
  () => prisma.caseStudy.findMany({ where: { published: true }, orderBy: [{ order: 'asc' }, { createdAt: 'desc' }] }),
  key('case-studies'),
  opts,
);

export const getCaseStudy = unstable_cache(
  (slug: string) => prisma.caseStudy.findFirst({ where: { slug, published: true } }),
  key('case-study'),
  opts,
);

export const getSpecialty = unstable_cache(
  (slug: string) => prisma.specialty.findFirst({ where: { slug, published: true } }),
  key('specialty'),
  opts,
);

/** Parses "value | label" lines into result metrics. */
export function parseMetrics(lines: string[]) {
  return lines.map((l) => {
    const [value, ...rest] = l.split('|');
    return { value: value.trim(), label: rest.join('|').trim() };
  }).filter((m) => m.value);
}
