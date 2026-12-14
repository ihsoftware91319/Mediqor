// Configuration for the generic admin editors. Each resource maps to one
// Prisma model and lists the fields shown in its list and edit form.
import { iconNames } from './icons';

export type ResField = {
  name: string;
  label: string;
  type: 'text' | 'textarea' | 'markdown' | 'number' | 'boolean' | 'image' | 'tags' | 'select' | 'icon' | 'slug' | 'datetime' | 'url';
  required?: boolean;
  help?: string;
  options?: string[];
  /** For slug fields: which field the slug is generated from. */
  from?: string;
  wide?: boolean;
};

export type Resource = {
  key: string;
  model: 'service' | 'specialty' | 'stat' | 'faq' | 'testimonial' | 'teamMember' | 'certification' | 'post' | 'job' | 'page' | 'caseStudy';
  idField: 'id' | 'slug';
  label: string;
  singular: string;
  description: string;
  titleField: string;
  columns: Array<{ name: string; label: string; kind?: 'bool' | 'date' | 'image' }>;
  orderBy: Record<string, 'asc' | 'desc'>[];
  fields: ResField[];
  /** Public URL for a record, if it has its own page. */
  publicPath?: (r: Record<string, unknown>) => string | null;
  search?: string[];
};

const seo: ResField[] = [
  { name: 'metaTitle', label: 'SEO title (optional)', type: 'text', help: 'Shown in Google results. Defaults to the title.' },
  { name: 'metaDescription', label: 'SEO description (optional)', type: 'textarea', help: 'About 150–160 characters.' },
];

export const resources: Resource[] = [
  {
    key: 'services',
    model: 'service',
    idField: 'id',
    label: 'Services',
    singular: 'Service',
    description: 'Services shown on the home page, services page, menu and their own detail pages.',
    titleField: 'title',
    columns: [{ name: 'image', label: '', kind: 'image' }, { name: 'title', label: 'Title' }, { name: 'order', label: 'Order' }, { name: 'featured', label: 'On home', kind: 'bool' }, { name: 'published', label: 'Published', kind: 'bool' }],
    orderBy: [{ order: 'asc' }, { createdAt: 'asc' }],
    search: ['title', 'summary'],
    publicPath: (r) => (r.published ? `/services/${r.slug}` : null),
    fields: [
      { name: 'title', label: 'Title', type: 'text', required: true },
      { name: 'slug', label: 'URL slug', type: 'slug', from: 'title', help: 'Used in the page address, e.g. /services/medical-billing' },
      { name: 'icon', label: 'Icon', type: 'icon' },
      { name: 'summary', label: 'Short summary', type: 'textarea', required: true, help: 'One or two sentences shown on cards.' },
      { name: 'body', label: 'Page content', type: 'markdown', wide: true },
      { name: 'features', label: 'Key features (one per line)', type: 'tags' },
      { name: 'image', label: 'Header image (optional)', type: 'image', help: 'Shown at the top of the service page. Use a wide photo, about 1200×675 px.' },
      { name: 'order', label: 'Display order', type: 'number', help: 'Lower numbers appear first.' },
      { name: 'featured', label: 'Show on home page', type: 'boolean' },
      { name: 'published', label: 'Published', type: 'boolean' },
      ...seo,
    ],
  },
  {
    key: 'case-studies',
    model: 'caseStudy',
    idField: 'id',
    label: 'Case studies',
    singular: 'Case study',
    description: 'Client success stories with measurable results. Only publish real results you have permission to share; you can keep the client anonymous.',
    titleField: 'title',
    columns: [{ name: 'cover', label: '', kind: 'image' }, { name: 'title', label: 'Title' }, { name: 'specialty', label: 'Specialty' }, { name: 'featured', label: 'On home', kind: 'bool' }, { name: 'published', label: 'Published', kind: 'bool' }],
    orderBy: [{ order: 'asc' }, { createdAt: 'desc' }],
    search: ['title', 'client', 'specialty'],
    publicPath: (r) => (r.published ? `/case-studies/${r.slug}` : null),
    fields: [
      { name: 'title', label: 'Title', type: 'text', required: true, help: 'Lead with the result, e.g. "How a cardiology group cut denials from 18% to 4%".' },
      { name: 'slug', label: 'URL slug', type: 'slug', from: 'title' },
      { name: 'client', label: 'Client (can be anonymous)', type: 'text', help: 'e.g. "4-provider cardiology group, Texas"' },
      { name: 'specialty', label: 'Specialty', type: 'text' },
      { name: 'summary', label: 'Short summary', type: 'textarea', required: true },
      { name: 'metrics', label: 'Key results (one per line: value | label)', type: 'tags', help: 'e.g. "−78% | Denial rate" or "$412K | Recovered A/R". Shown as big numbers.' },
      { name: 'challenge', label: 'The challenge', type: 'markdown', wide: true },
      { name: 'solution', label: 'What we did', type: 'markdown', wide: true },
      { name: 'results', label: 'The results', type: 'markdown', wide: true },
      { name: 'quote', label: 'Client quote (optional)', type: 'textarea' },
      { name: 'quoteAuthor', label: 'Quote author', type: 'text', help: 'e.g. "Practice Manager"' },
      { name: 'cover', label: 'Cover image (optional)', type: 'image' },
      { name: 'order', label: 'Display order', type: 'number' },
      { name: 'featured', label: 'Show on home page', type: 'boolean' },
      { name: 'published', label: 'Published', type: 'boolean' },
      ...seo,
    ],
  },
  {
    key: 'posts',
    model: 'post',
    idField: 'id',
    label: 'Blog posts',
    singular: 'Blog post',
    description: 'Articles shown under Insights. Unpublished posts are drafts and are not visible on the site.',
    titleField: 'title',
    columns: [{ name: 'cover', label: '', kind: 'image' }, { name: 'title', label: 'Title' }, { name: 'publishedAt', label: 'Publish date', kind: 'date' }, { name: 'published', label: 'Published', kind: 'bool' }],
    orderBy: [{ createdAt: 'desc' }],
    search: ['title', 'excerpt'],
    publicPath: (r) => (r.published ? `/blog/${r.slug}` : null),
    fields: [
      { name: 'title', label: 'Title', type: 'text', required: true },
      { name: 'slug', label: 'URL slug', type: 'slug', from: 'title' },
      { name: 'excerpt', label: 'Excerpt', type: 'textarea', help: 'Short summary shown on cards and in Google.' },
      { name: 'content', label: 'Article', type: 'markdown', wide: true },
      { name: 'cover', label: 'Cover image', type: 'image', help: '1600×900 px recommended.' },
      { name: 'author', label: 'Author', type: 'text' },
      { name: 'tags', label: 'Tags (one per line)', type: 'tags' },
      { name: 'publishedAt', label: 'Publish date', type: 'datetime', help: 'Leave empty to use the time you publish. Pick a future date and time to schedule the post; it goes live at that moment in your time zone.' },
      { name: 'published', label: 'Published', type: 'boolean' },
      ...seo,
    ],
  },
  {
    key: 'jobs',
    model: 'job',
    idField: 'id',
    label: 'Job openings',
    singular: 'Job opening',
    description: 'Positions shown on the Careers page. Applications appear under Applications.',
    titleField: 'title',
    columns: [{ name: 'title', label: 'Title' }, { name: 'department', label: 'Department' }, { name: 'location', label: 'Location' }, { name: 'published', label: 'Published', kind: 'bool' }],
    orderBy: [{ order: 'asc' }, { createdAt: 'desc' }],
    search: ['title', 'department'],
    publicPath: (r) => (r.published ? `/careers/${r.slug}` : null),
    fields: [
      { name: 'title', label: 'Job title', type: 'text', required: true },
      { name: 'slug', label: 'URL slug', type: 'slug', from: 'title' },
      { name: 'department', label: 'Department', type: 'text' },
      { name: 'location', label: 'Location', type: 'text' },
      { name: 'type', label: 'Employment type', type: 'select', options: ['Full-time', 'Part-time', 'Contract', 'Internship', 'Remote'] },
      { name: 'summary', label: 'Short summary', type: 'textarea' },
      { name: 'description', label: 'Description, responsibilities & requirements', type: 'markdown', wide: true },
      { name: 'order', label: 'Display order', type: 'number' },
      { name: 'published', label: 'Published (accepting applications)', type: 'boolean' },
    ],
  },
  {
    key: 'team',
    model: 'teamMember',
    idField: 'id',
    label: 'Team',
    singular: 'Team member',
    description: 'Leadership team shown on the About page.',
    titleField: 'name',
    columns: [{ name: 'photo', label: '', kind: 'image' }, { name: 'name', label: 'Name' }, { name: 'position', label: 'Position' }, { name: 'order', label: 'Order' }, { name: 'published', label: 'Published', kind: 'bool' }],
    orderBy: [{ order: 'asc' }, { createdAt: 'asc' }],
    fields: [
      { name: 'name', label: 'Name', type: 'text', required: true },
      { name: 'position', label: 'Position', type: 'text', required: true },
      { name: 'photo', label: 'Photo', type: 'image', help: 'Square photo, at least 600×600 px.' },
      { name: 'bio', label: 'Short bio', type: 'textarea' },
      { name: 'linkedin', label: 'LinkedIn URL', type: 'url' },
      { name: 'order', label: 'Display order', type: 'number' },
      { name: 'published', label: 'Published', type: 'boolean' },
    ],
  },
  {
    key: 'testimonials',
    model: 'testimonial',
    idField: 'id',
    label: 'Testimonials',
    singular: 'Testimonial',
    description: 'Client reviews shown on the home page. Only publish genuine testimonials you have permission to use.',
    titleField: 'name',
    columns: [{ name: 'name', label: 'Name' }, { name: 'company', label: 'Company' }, { name: 'rating', label: 'Rating' }, { name: 'published', label: 'Published', kind: 'bool' }],
    orderBy: [{ order: 'asc' }, { createdAt: 'desc' }],
    fields: [
      { name: 'name', label: 'Client name', type: 'text', required: true },
      { name: 'role', label: 'Role', type: 'text' },
      { name: 'company', label: 'Practice / company', type: 'text' },
      { name: 'quote', label: 'Testimonial', type: 'textarea', required: true },
      { name: 'rating', label: 'Rating (1–5)', type: 'number' },
      { name: 'photo', label: 'Photo (optional)', type: 'image' },
      { name: 'order', label: 'Display order', type: 'number' },
      { name: 'published', label: 'Published', type: 'boolean' },
    ],
  },
  {
    key: 'faqs',
    model: 'faq',
    idField: 'id',
    label: 'FAQs',
    singular: 'FAQ',
    description: 'Questions and answers shown on the home page and service pages.',
    titleField: 'question',
    columns: [{ name: 'question', label: 'Question' }, { name: 'order', label: 'Order' }, { name: 'published', label: 'Published', kind: 'bool' }],
    orderBy: [{ order: 'asc' }, { createdAt: 'asc' }],
    search: ['question', 'answer'],
    fields: [
      { name: 'question', label: 'Question', type: 'text', required: true },
      { name: 'answer', label: 'Answer', type: 'textarea', required: true },
      { name: 'order', label: 'Display order', type: 'number' },
      { name: 'published', label: 'Published', type: 'boolean' },
    ],
  },
  {
    key: 'stats',
    model: 'stat',
    idField: 'id',
    label: 'Key numbers',
    singular: 'Key number',
    description: 'The performance numbers shown under the home page hero and on the About page. Use verified figures only.',
    titleField: 'label',
    columns: [{ name: 'value', label: 'Value' }, { name: 'label', label: 'Label' }, { name: 'order', label: 'Order' }],
    orderBy: [{ order: 'asc' }],
    fields: [
      { name: 'value', label: 'Value', type: 'text', required: true, help: 'e.g. 98.6% or 21 days' },
      { name: 'label', label: 'Label', type: 'text', required: true },
      { name: 'order', label: 'Display order', type: 'number' },
    ],
  },
  {
    key: 'specialties',
    model: 'specialty',
    idField: 'id',
    label: 'Specialties',
    singular: 'Specialty',
    description: 'Medical specialties you serve, grouped on the Specialties page.',
    titleField: 'name',
    columns: [{ name: 'name', label: 'Name' }, { name: 'group', label: 'Group' }, { name: 'order', label: 'Order' }, { name: 'published', label: 'Published', kind: 'bool' }],
    orderBy: [{ order: 'asc' }, { name: 'asc' }],
    search: ['name', 'group'],
    publicPath: (r) => (r.published && r.slug ? `/specialties/${r.slug}` : null),
    fields: [
      { name: 'name', label: 'Specialty', type: 'text', required: true },
      { name: 'slug', label: 'URL slug', type: 'slug', from: 'name', help: 'Each specialty gets its own page, e.g. /specialties/cardiology' },
      { name: 'group', label: 'Group', type: 'select', options: ['Primary & Preventive Care', 'Surgical & Procedural', 'Specialty Medicine', 'Therapy & Behavioral Health', 'Diagnostics', 'Other'] },
      { name: 'intro', label: 'Intro paragraph (optional)', type: 'textarea', help: 'Leave empty to use a professional default written for this specialty.' },
      { name: 'body', label: 'Page content (optional)', type: 'markdown', wide: true, help: 'Leave empty to use the default content. Add specialty-specific details here for better Google ranking.' },
      { name: 'order', label: 'Display order', type: 'number' },
      { name: 'published', label: 'Published', type: 'boolean' },
      ...seo,
    ],
  },
  {
    key: 'certifications',
    model: 'certification',
    idField: 'id',
    label: 'Certifications',
    singular: 'Certification',
    description: 'Compliance badges and certifications (e.g. HIPAA, ISO). Only list ones you actually hold.',
    titleField: 'name',
    columns: [{ name: 'image', label: '', kind: 'image' }, { name: 'name', label: 'Name' }, { name: 'order', label: 'Order' }, { name: 'published', label: 'Published', kind: 'bool' }],
    orderBy: [{ order: 'asc' }],
    fields: [
      { name: 'name', label: 'Name', type: 'text', required: true },
      { name: 'description', label: 'Short description', type: 'textarea' },
      { name: 'image', label: 'Badge / logo (optional)', type: 'image' },
      { name: 'order', label: 'Display order', type: 'number' },
      { name: 'published', label: 'Published', type: 'boolean' },
    ],
  },
  {
    key: 'pages',
    model: 'page',
    idField: 'slug',
    label: 'Legal pages',
    singular: 'Page',
    description: 'Simple text pages such as Privacy Policy and Terms. Each is available at /<slug>.',
    titleField: 'title',
    columns: [{ name: 'title', label: 'Title' }, { name: 'slug', label: 'Address' }, { name: 'updatedAt', label: 'Updated', kind: 'date' }],
    orderBy: [{ title: 'asc' }],
    publicPath: (r) => `/${r.slug}`,
    fields: [
      { name: 'title', label: 'Title', type: 'text', required: true },
      { name: 'slug', label: 'URL slug', type: 'slug', from: 'title' },
      { name: 'content', label: 'Content', type: 'markdown', wide: true },
      { name: 'metaDescription', label: 'SEO description', type: 'textarea' },
    ],
  },
];

export function getResource(key: string): Resource | undefined {
  return resources.find((r) => r.key === key);
}

export { iconNames };
