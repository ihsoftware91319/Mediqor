/* Applies the content refresh (2026-12) to a database that was seeded before it.
 *
 * The site reads services, stats and case studies from the database, so changing
 * prisma/seed.ts only helps fresh installs. This script updates the rows that are
 * still showing the original demo text.
 *
 * Safe by default:
 *   - prints what it would change unless you pass --apply
 *   - only overwrites text that still matches the old demo copy
 *   - only fills case-study covers that are empty
 *   - fills empty service images, blog covers and the hero / about photos once;
 *     after that, an image you clear in the admin stays cleared
 *
 * Usage:
 *   npx tsx scripts/refresh-content.ts            # preview
 *   npx tsx scripts/refresh-content.ts --apply    # write
 */
import { Prisma, PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();
const APPLY = process.argv.includes('--apply');

const serviceSummaries: Array<{ slug: string; from: string; to: string }> = [
  { slug: 'medical-billing', from: 'Accurate charge entry, claim scrubbing and electronic submission within 48 hours of every encounter.', to: 'Every charge checked, scrubbed and filed within 48 hours, so fewer claims come back denied.' },
  { slug: 'revenue-cycle-management', from: 'One accountable team owning every step from patient intake to the final zero balance.', to: 'One team owns the whole cycle, from the first eligibility check to the last dollar posted.' },
  { slug: 'medical-coding', from: 'Certified coders (CPC, CCS) assign ICD-10-CM, CPT and HCPCS codes with full documentation support.', to: 'CPC and CCS coders who code to the documentation, so you get paid without audit risk.' },
  { slug: 'accounts-receivable-management', from: 'Persistent, prioritized follow-up on every open claim, including aged A/R that others gave up on.', to: 'We chase the claims other teams wrote off, oldest and largest first, until they are paid.' },
  { slug: 'denial-management', from: 'Root-cause analysis and determined appeals that turn denials into collected revenue.', to: 'We find out why claims are denied, fix the cause and appeal the ones worth fighting.' },
  { slug: 'credentialing-and-enrollment', from: 'Provider enrollment with Medicare, Medicaid and commercial payers, plus CAQH and re-validation tracking.', to: 'We enroll your providers with Medicare, Medicaid and commercial payers, and keep revalidations from sneaking up.' },
  { slug: 'eligibility-and-prior-authorization', from: 'Verify coverage and secure authorizations before the visit so claims are payable from day one.', to: 'Coverage and authorizations checked before the visit, so the claim is payable when it goes out.' },
  { slug: 'patient-billing-and-support', from: 'Clear statements, convenient payment options and a courteous helpline that protects patient relationships.', to: 'Statements patients can actually understand, and a helpline that stays polite, so you keep the relationship.' },
  { slug: 'medical-transcription', from: 'Fast, accurate and HIPAA-secure transcription of dictations into clinical documentation.', to: 'Accurate, HIPAA-secure transcription that gets notes into the chart while they are still fresh.' },
  { slug: 'practice-management', from: 'Front-office and administrative support that keeps your practice running smoothly.', to: 'Front-office and admin support for the busywork that keeps pulling your staff away from patients.' },
  { slug: 'compliance-and-audits', from: 'Coding and billing audits that keep you compliant with payer rules and federal regulations.', to: 'Coding and billing audits that catch problems before a payer does.' },
  { slug: 'reporting-and-analytics', from: 'Transparent dashboards and monthly reviews covering collections, payer mix, denials and productivity.', to: 'Straight reporting on collections, denials and payer mix, reviewed with you every month.' },
];

const statUpdates: Array<{ fromLabel: string; fromValue: string; value: string; label: string }> = [
  { fromLabel: 'First-pass clean claim rate', fromValue: '98.6%', value: '98%+', label: 'Clean claim rate target' },
  { fromLabel: 'Average days in A/R', fromValue: '21 days', value: '< 30 days', label: 'Days in A/R target' },
  { fromLabel: 'Typical collections uplift', fromValue: '30%', value: '100%', label: 'Denials worked and appealed' },
  { fromLabel: 'Claim submission turnaround', fromValue: '48 hrs', value: '48 hrs', label: 'Claim submission turnaround' },
];

const caseStudyRefresh = [
  {
    slug: 'sample-cardiology-group-cuts-denials',
    cover: '/images/case-studies/cardiology.webp',
    summary: 'Sample case study for layout only. Swap in a real client result before publishing.',
    challenge: 'A four-provider cardiology group was losing roughly one in five claims to denials. Eligibility was checked at the front desk but rarely repeated, prior authorizations for stress tests and echocardiograms lived in a spreadsheet, and denials were worked once, then written off.\n\nThe practice manager knew the money was there. The team simply did not have the hours to chase it.',
    solution: '- Moved eligibility and benefits checks to 72 hours before every scheduled visit\n- Built an authorization tracker for imaging and procedures, with expiry alerts\n- Added a pre-bill review for E/M levels, modifiers 25 and 59, and medical necessity\n- Worked every denial to a resolution instead of writing off the small ones\n- Reviewed denial reasons with the providers every month',
    results: 'Denials fell from 18% to 4% over six months. Days in A/R dropped from 47 to 24, and $412K of aged A/R was collected that the practice had already written off internally.',
  },
  {
    slug: 'sample-behavioral-health-ar-recovery',
    cover: '/images/case-studies/behavioral-health.webp',
    summary: 'Sample case study for layout only. Swap in a real client result before publishing.',
    challenge: 'Three locations, four clinicians each, and a billing process split between two part-time billers. Claims over 90 days old had stopped being worked, authorizations were tracked by memory, and nobody could say which payers were slowest to pay.\n\nMost of the old claims were still inside the appeal window. They just needed someone to work them.',
    solution: '- Pulled every claim over 60 days into one worklist, sorted by value and filing deadlines\n- Fixed the authorization and visit-limit tracking that caused most of the denials\n- Added time-based code review for therapy sessions\n- Appealed every claim still inside the payer window, one payer at a time',
    results: 'Within five months the practice collected $268K of A/R it had treated as uncollectible, and the share of A/R over 90 days fell by 41%.',
  },
  {
    slug: 'sample-orthopedic-credentialing',
    cover: '/images/case-studies/orthopedics.webp',
    summary: 'Sample case study for layout only. Swap in a real client result before publishing.',
    challenge: 'A growing orthopedic group hired four surgeons and two physician assistants in one quarter. Two of them were already seeing patients before their commercial panels were approved, which meant claims were going out under credentials that did not exist yet.',
    solution: '- Started CAQH profiles and payer applications the week each offer was signed\n- Tracked every application, follow-up call and missing document in one place\n- Escalated stalled applications to provider relations reps by name\n- Coordinated effective dates with the scheduling team',
    results: 'All six providers were enrolled and billing within 84 days, with no gap between their start date and their first clean claim.',
  },
];

async function main() {
  console.log(APPLY ? 'Applying content refresh...\n' : 'Dry run. Pass --apply to write these changes.\n');

  let changed = 0;

  for (const s of serviceSummaries) {
    const row = await prisma.service.findUnique({ where: { slug: s.slug }, select: { summary: true } });
    if (!row) continue;
    if (row.summary !== s.from) {
      console.log(`skip   service ${s.slug} (summary was edited by hand)`);
      continue;
    }
    if (APPLY) await prisma.service.update({ where: { slug: s.slug }, data: { summary: s.to } });
    console.log(`update service ${s.slug}`);
    changed++;
  }

  for (const s of statUpdates) {
    const row = await prisma.stat.findFirst({ where: { label: s.fromLabel } });
    if (!row) continue;
    if (row.value !== s.fromValue) {
      console.log(`skip   stat "${s.fromLabel}" (value was edited by hand)`);
      continue;
    }
    if (row.value === s.value && row.label === s.label) continue;
    if (APPLY) await prisma.stat.update({ where: { id: row.id }, data: { value: s.value, label: s.label } });
    console.log(`update stat "${s.fromLabel}" -> "${s.value} / ${s.label}"`);
    changed++;
  }

  for (const c of caseStudyRefresh) {
    const row = await prisma.caseStudy.findUnique({ where: { slug: c.slug } });
    if (!row) continue;
    const data: Record<string, string> = {};
    if (!row.cover) data.cover = c.cover;
    if (!row.challenge || row.challenge.startsWith('Describe')) data.challenge = c.challenge;
    if (!row.solution || row.solution.startsWith('Describe')) data.solution = c.solution;
    if (!row.results || row.results.startsWith('Describe')) data.results = c.results;
    if (row.summary.startsWith('SAMPLE CASE STUDY')) data.summary = c.summary;
    if (Object.keys(data).length === 0) {
      console.log(`skip   case study ${c.slug} (already edited)`);
      continue;
    }
    if (APPLY) await prisma.caseStudy.update({ where: { slug: c.slug }, data });
    console.log(`update case study ${c.slug} (${Object.keys(data).join(', ')})`);
    changed++;
  }

  changed += await fillImagesOnce();
  changed += await setMatchedBlogCoversOnce();

  console.log(`\n${changed} row(s) ${APPLY ? 'updated' : 'would be updated'}.`);
  if (!APPLY) console.log('Run again with --apply to write them.');
}

/* Starter photos (2026-12). Files live in public/images, so they ship with the code. */
const IMAGES_STEP = 'images-2026-12';
const serviceImageSlugs = [
  'medical-billing', 'revenue-cycle-management', 'medical-coding', 'accounts-receivable-management',
  'denial-management', 'credentialing-and-enrollment', 'eligibility-and-prior-authorization',
  'patient-billing-and-support', 'medical-transcription', 'practice-management',
  'compliance-and-audits', 'reporting-and-analytics',
];
const postCoverSlugs = ['top-reasons-medical-claims-get-denied', 'in-house-vs-outsourced-medical-billing', 'key-revenue-cycle-kpis'];
const settingImages: Array<{ section: string; field: string; url: string }> = [
  { section: 'home', field: 'heroImage', url: '/images/home/hero-team.webp' },
  { section: 'about', field: 'ceoPhoto', url: '/images/about/team-note.webp' },
];

async function fillImagesOnce(): Promise<number> {
  const marker = await prisma.setting.findUnique({ where: { key: 'contentRefresh' } });
  const done = (marker?.value as { steps?: string[] } | null)?.steps ?? [];
  if (done.includes(IMAGES_STEP)) {
    console.log('skip   starter images (already applied once)');
    return 0;
  }
  let changed = 0;
  for (const slug of serviceImageSlugs) {
    const row = await prisma.service.findUnique({ where: { slug } });
    if (!row || row.image) continue;
    if (APPLY) await prisma.service.update({ where: { slug }, data: { image: `/images/services/${slug}.webp` } });
    console.log(`update service ${slug} (image)`);
    changed++;
  }
  for (const slug of postCoverSlugs) {
    const row = await prisma.post.findUnique({ where: { slug } });
    if (!row || row.cover) continue;
    if (APPLY) await prisma.post.update({ where: { slug }, data: { cover: `/images/blog/${slug}-v2.webp` } });
    console.log(`update post ${slug} (cover)`);
    changed++;
  }
  // Settings fall back to defaults when a field is missing, so only a saved empty value needs filling.
  for (const s of settingImages) {
    const row = await prisma.setting.findUnique({ where: { key: s.section } });
    const value = row?.value as Record<string, unknown> | undefined;
    if (!value || value[s.field] !== '') continue;
    if (APPLY) await prisma.setting.update({ where: { key: s.section }, data: { value: { ...value, [s.field]: s.url } as Prisma.InputJsonObject } });
    console.log(`update setting ${s.section}.${s.field}`);
    changed++;
  }
  if (APPLY) {
    const value = { steps: [...done, IMAGES_STEP] };
    await prisma.setting.upsert({ where: { key: 'contentRefresh' }, create: { key: 'contentRefresh', value }, update: { value } });
  }
  return changed;
}

/* Dec 2026: the three starter articles get covers that match their content. This replaces
 * whatever cover they had (placeholder uploads included), but only once: a cover set in
 * the admin after this has run is kept. */
const MATCHED_COVERS_STEP = 'blog-covers-matched-2026-12';

async function setMatchedBlogCoversOnce(): Promise<number> {
  const marker = await prisma.setting.findUnique({ where: { key: 'contentRefresh' } });
  const done = (marker?.value as { steps?: string[] } | null)?.steps ?? [];
  if (done.includes(MATCHED_COVERS_STEP)) {
    console.log('skip   matched blog covers (already applied once)');
    return 0;
  }
  let changed = 0;
  for (const slug of postCoverSlugs) {
    const cover = `/images/blog/${slug}-v2.webp`;
    const row = await prisma.post.findUnique({ where: { slug } });
    if (!row || row.cover === cover) continue;
    if (APPLY) await prisma.post.update({ where: { slug }, data: { cover } });
    console.log(`update post ${slug} (matching cover, was ${row.cover || 'empty'})`);
    changed++;
  }
  if (APPLY) {
    const value = { steps: [...done, MATCHED_COVERS_STEP] };
    await prisma.setting.upsert({ where: { key: 'contentRefresh' }, create: { key: 'contentRefresh', value }, update: { value } });
  }
  return changed;
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
