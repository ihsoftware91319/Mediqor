/* Seeds the database with starter content and the first admin account.
 * Safe to run many times: content is only inserted into an empty database,
 * and the admin is only created when no user exists yet. */
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

const slugify = (t: string) => t.toLowerCase().replace(/&/g, ' and ').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 80);

const caseStudies = [
  {
    slug: 'sample-cardiology-group-cuts-denials',
    title: 'Sample: A cardiology group cuts denials from 18% to 4%',
    client: '4-provider cardiology group',
    specialty: 'Cardiology',
    cover: '/images/case-studies/cardiology.webp',
    summary: 'Sample case study for layout only. Swap in a real client result before publishing.',
    metrics: ['78% | Drop in denials', '$412K | A/R collected', '24 days | Days in A/R', '98% | Clean claim rate'],
    challenge: 'A four-provider cardiology group was losing roughly one in five claims to denials. Eligibility was checked at the front desk but rarely repeated, prior authorizations for stress tests and echocardiograms lived in a spreadsheet, and denials were worked once, then written off.\n\nThe practice manager knew the money was there. The team simply did not have the hours to chase it.',
    solution: '- Moved eligibility and benefits checks to 72 hours before every scheduled visit\n- Built an authorization tracker for imaging and procedures, with expiry alerts\n- Added a pre-bill review for E/M levels, modifiers 25 and 59, and medical necessity\n- Worked every denial to a resolution instead of writing off the small ones\n- Reviewed denial reasons with the providers every month',
    results: 'Denials fell from 18% to 4% over six months. Days in A/R dropped from 47 to 24, and $412K of aged A/R was collected that the practice had already written off internally.',
    quote: '',
    quoteAuthor: '',
  },
  {
    slug: 'sample-behavioral-health-ar-recovery',
    title: 'Sample: Recovering aged A/R for a behavioral health practice',
    client: 'Multi-location behavioral health practice',
    specialty: 'Behavioral Health',
    cover: '/images/case-studies/behavioral-health.webp',
    summary: 'Sample case study for layout only. Swap in a real client result before publishing.',
    metrics: ['$268K | Aged A/R collected', '41% | Drop in A/R over 90 days'],
    challenge: 'Three locations, four clinicians each, and a billing process split between two part-time billers. Claims over 90 days old had stopped being worked, authorizations were tracked by memory, and nobody could say which payers were slowest to pay.\n\nMost of the old claims were still inside the appeal window. They just needed someone to work them.',
    solution: '- Pulled every claim over 60 days into one worklist, sorted by value and filing deadlines\n- Fixed the authorization and visit-limit tracking that caused most of the denials\n- Added time-based code review for therapy sessions\n- Appealed every claim still inside the payer window, one payer at a time',
    results: 'Within five months the practice collected $268K of A/R it had treated as uncollectible, and the share of A/R over 90 days fell by 41%.',
    quote: '',
    quoteAuthor: '',
  },
  {
    slug: 'sample-orthopedic-credentialing',
    title: 'Sample: Credentialing six providers in under 90 days',
    client: 'Orthopedic surgery group',
    specialty: 'Orthopedics',
    cover: '/images/case-studies/orthopedics.webp',
    summary: 'Sample case study for layout only. Swap in a real client result before publishing.',
    metrics: ['6 | Providers enrolled', '84 days | Average approval time', '3 | Payers per provider'],
    challenge: 'A growing orthopedic group hired four surgeons and two physician assistants in one quarter. Two of them were already seeing patients before their commercial panels were approved, which meant claims were going out under credentials that did not exist yet.',
    solution: '- Started CAQH profiles and payer applications the week each offer was signed\n- Tracked every application, follow-up call and missing document in one place\n- Escalated stalled applications to provider relations reps by name\n- Coordinated effective dates with the scheduling team',
    results: 'All six providers were enrolled and billing within 84 days, with no gap between their start date and their first clean claim.',
    quote: '',
    quoteAuthor: '',
  },
];

const services = [
  {
    slug: 'medical-billing',
    title: 'Medical Billing',
    icon: 'FileText',
    summary: 'Every charge checked, scrubbed and filed within 48 hours, so fewer claims come back denied.',
    features: ['Charge entry & audit', 'Multi-layer claim scrubbing', 'Electronic claim submission (EDI)', 'Secondary & tertiary billing', 'Payment posting & ERA reconciliation', 'Patient statement generation'],
    body: `Every encounter is captured, audited and submitted cleanly the first time. Our multi-layer scrubbing checks payer-specific rules, NCCI edits, modifiers and demographic data before a claim ever leaves your system.

## What's included

- **Charge entry and charge audit** against documentation and fee schedules
- **Claim scrubbing** for payer edits, medical necessity and missing data
- **Electronic submission** to Medicare, Medicaid and commercial payers within 48 hours
- **Payment posting** from ERAs and EOBs, with variance and underpayment flags
- **Secondary and tertiary claims** filed automatically after primary adjudication

## Why it matters

A claim that is right the first time is paid in days, not months. Practices that move to our billing team typically see clean-claim rates above 95% within the first 90 days.`,
  },
  {
    slug: 'revenue-cycle-management',
    title: 'Revenue Cycle Management',
    icon: 'RefreshCcw',
    summary: 'One team owns the whole cycle, from the first eligibility check to the last dollar posted.',
    features: ['Front-end to back-end ownership', 'Payment posting & reconciliation', 'Underpayment detection', 'Fee schedule analysis', 'Monthly performance reviews', 'Dedicated account manager'],
    body: `Revenue cycle management (RCM) brings every financial step of a patient visit under one accountable team: scheduling and eligibility, coding, claims, payment posting, follow-up and patient balances.

## End-to-end ownership

1. **Patient access**: eligibility, benefits and authorizations before the visit
2. **Mid-cycle**: coding, charge capture and documentation review
3. **Back end**: claim submission, posting, denial management and A/R follow-up
4. **Patient financial experience**: clear statements, payment plans and support

## Measured by results

We agree on targets for clean-claim rate, days in A/R, denial rate and net collection rate, then review them with you every month.`,
  },
  {
    slug: 'medical-coding',
    title: 'Medical Coding',
    icon: 'Code2',
    summary: 'CPC and CCS coders who code to the documentation, so you get paid without audit risk.',
    features: ['AAPC / AHIMA certified coders', 'ICD-10-CM, CPT & HCPCS', 'E/M level validation', 'Modifier & NCCI edits', 'Pre-bill coding audits', 'Provider documentation feedback'],
    body: `Accurate coding protects you from both under-coding losses and over-coding audit risk. Our certified coders review documentation and assign codes that reflect the care delivered.

## Coding services

- Professional fee coding for all major specialties
- E/M level validation against current AMA guidelines
- Modifier accuracy and NCCI edit compliance
- Pre-bill and retrospective coding audits
- Documentation improvement feedback for providers

## Quality assurance

Every coder is audited regularly against a 95%+ accuracy standard, and we share audit findings with your providers so documentation improves over time.`,
  },
  {
    slug: 'accounts-receivable-management',
    title: 'A/R Management & Recovery',
    icon: 'Wallet',
    summary: 'We chase the claims other teams wrote off, oldest and largest first, until they are paid.',
    features: ['Daily A/R follow-up', 'Aged A/R clean-up (90+ days)', 'Payer calls & portal checks', 'Underpayment recovery', 'Timely filing protection', 'A/R aging reports'],
    body: `Unpaid claims lose value every day they sit. Our A/R team works open claims by value and age, calling payers, checking portals and escalating until each one is resolved.

## How we work A/R

- Claims prioritized by dollar value and timely-filing risk
- Payer follow-up by phone and portal, documented in your system
- Underpayments identified against contracted rates and appealed
- Old A/R (90+ days) cleaned up as a dedicated project during onboarding

Most practices see their days in A/R drop significantly within the first quarter.`,
  },
  {
    slug: 'denial-management',
    title: 'Denial Management',
    icon: 'ShieldAlert',
    summary: 'We find out why claims are denied, fix the cause and appeal the ones worth fighting.',
    features: ['Denial trend analysis', 'Corrected claims & appeals', 'Payer escalation', 'Root-cause fixes upstream', 'Denial prevention reporting', 'Medical necessity appeals'],
    body: `We do not just resubmit. We find out *why* claims are denied, fix the process that caused it, and pursue every recoverable dollar through corrected claims, appeals and payer escalation.

## Our approach

1. **Categorize** every denial by reason, payer, provider and location
2. **Recover** through corrected claims, reconsiderations and formal appeals
3. **Prevent** by fixing root causes in registration, coding or authorization workflows
4. **Report** denial trends monthly so you can see the rate falling`,
  },
  {
    slug: 'credentialing-and-enrollment',
    title: 'Credentialing & Enrollment',
    icon: 'BadgeCheck',
    summary: 'We enroll your providers with Medicare, Medicaid and commercial payers, and keep revalidations from sneaking up.',
    features: ['Payer enrollment & contracting', 'CAQH profile management', 'Medicare PECOS & PTAN', 'Re-credentialing reminders', 'Hospital privileges support', 'Contract & fee schedule review'],
    body: `New provider joining? Opening a new location? Expanding to a new payer? We manage applications, follow-ups and re-validations so providers can start seeing patients and getting paid sooner.

## Credentialing services

- Initial credentialing and payer enrollment
- CAQH ProView setup, attestation and maintenance
- Medicare (PECOS) and Medicaid enrollment and revalidation
- Expiration tracking for licenses, DEA and malpractice coverage
- Status updates until every application is approved`,
  },
  {
    slug: 'eligibility-and-prior-authorization',
    title: 'Eligibility & Prior Authorization',
    icon: 'ClipboardCheck',
    summary: 'Coverage and authorizations checked before the visit, so the claim is payable when it goes out.',
    features: ['Real-time eligibility checks', 'Benefits & copay breakdown', 'Prior authorization requests', 'Referral tracking', 'Patient cost estimates', 'Authorization expiry alerts'],
    body: `Coverage problems are the most common cause of front-end denials. We verify benefits and secure authorizations in advance, and give your front desk clear patient-responsibility estimates.

## Included

- Eligibility and benefits verification 48–72 hours before scheduled visits
- Prior authorization submission and follow-up
- Referral tracking for HMO and managed-care plans
- Clear copay, deductible and coinsurance notes for your front desk`,
  },
  {
    slug: 'patient-billing-and-support',
    title: 'Patient Billing & Support',
    icon: 'Users',
    summary: 'Statements patients can actually understand, and a helpline that stays polite, so you keep the relationship.',
    features: ['Branded patient statements', 'Online & text-to-pay', 'Payment plans', 'Dedicated patient helpline', 'Appointment confirmations', 'Balance reminder calls'],
    body: `Patients are now one of the largest payers for most practices. We make paying easy and the experience respectful.

## Patient services

- Easy-to-read statements with online payment links
- Friendly patient helpline for billing questions
- Payment plans and balance reminder calls
- Appointment confirmation and reminder calls
- Insurance update requests before the next visit`,
  },
  {
    slug: 'medical-transcription',
    title: 'Medical Transcription',
    icon: 'Mic',
    summary: 'Accurate, HIPAA-secure transcription that gets notes into the chart while they are still fresh.',
    features: ['24–48 hour turnaround', 'Specialty-trained transcriptionists', 'Direct EHR upload', 'Multi-level quality review', 'Secure file transfer', 'Custom templates'],
    body: `Our trained medical transcriptionists turn recorded dictations into accurate clinical documents: progress notes, H&Ps, consultations, operative and discharge reports.

## Why practices choose us

- Turnaround in 24–48 hours, with STAT options
- Specialty-specific terminology and templates
- Multi-level quality review for 98%+ accuracy
- Secure transfer and HIPAA-compliant handling of every file`,
  },
  {
    slug: 'practice-management',
    title: 'Practice Management',
    icon: 'Building2',
    summary: 'Front-office and admin support for the busywork that keeps pulling your staff away from patients.',
    features: ['Patient scheduling support', 'Insurance verification calls', 'Fee schedule management', 'Payer contract analysis', 'Workflow optimization', 'Virtual front-desk staff'],
    body: `Beyond billing, we help practices run efficiently with trained virtual staff and expert operational guidance.

## Practice support

- Virtual front-desk and scheduling support
- Fee schedule and payer contract analysis
- Workflow reviews to remove bottlenecks
- Staff training on registration and charge capture`,
  },
  {
    slug: 'compliance-and-audits',
    title: 'Compliance & Audits',
    icon: 'ShieldCheck',
    summary: 'Coding and billing audits that catch problems before a payer does.',
    features: ['Coding compliance audits', 'HIPAA safeguards review', 'OIG & payer policy updates', 'Audit response support', 'Provider education', 'Compliance reporting'],
    body: `Billing regulations change constantly. We help you stay compliant and audit-ready.

## Compliance services

- Periodic coding and documentation audits
- Review of HIPAA administrative and technical safeguards
- Updates on CMS, OIG and payer policy changes
- Support with payer audits and record requests`,
  },
  {
    slug: 'reporting-and-analytics',
    title: 'Reporting & Analytics',
    icon: 'BarChart3',
    summary: 'Straight reporting on collections, denials and payer mix, reviewed with you every month.',
    features: ['Live KPI dashboard', 'Payer & provider reports', 'A/R aging analysis', 'Denial trend reports', 'Fee schedule benchmarking', 'Monthly strategy call'],
    body: `You should always know how your practice is performing. We provide clear dashboards and a monthly review with your account manager.

## Reports you receive

- Collections, charges and net collection rate
- Days in A/R and aging by payer
- Denial rate and top denial reasons
- Provider productivity and payer mix`,
  },
];

const specialties: Array<[string, string]> = [
  ['Internal Medicine', 'Primary & Preventive Care'], ['Family Practice', 'Primary & Preventive Care'], ['Pediatrics', 'Primary & Preventive Care'],
  ['Urgent Care', 'Primary & Preventive Care'], ['Telehealth', 'Primary & Preventive Care'],
  ['Orthopedics', 'Surgical & Procedural'], ['Ambulatory Surgery', 'Surgical & Procedural'], ['Gastroenterology', 'Surgical & Procedural'],
  ['Pain Management', 'Surgical & Procedural'], ['Podiatry', 'Surgical & Procedural'], ['General Surgery', 'Surgical & Procedural'],
  ['Cardiology', 'Specialty Medicine'], ['Oncology', 'Specialty Medicine'], ['Nephrology', 'Specialty Medicine'], ['Neurology', 'Specialty Medicine'],
  ['Pulmonology', 'Specialty Medicine'], ['Dermatology', 'Specialty Medicine'], ['Endocrinology', 'Specialty Medicine'], ['Rheumatology', 'Specialty Medicine'],
  ['Behavioral Health', 'Therapy & Behavioral Health'], ['Physical Therapy', 'Therapy & Behavioral Health'], ['Chiropractic', 'Therapy & Behavioral Health'],
  ['OB/GYN', 'Therapy & Behavioral Health'], ['Substance Abuse', 'Therapy & Behavioral Health'],
  ['Radiology', 'Diagnostics'], ['Laboratory', 'Diagnostics'], ['Sleep Medicine', 'Diagnostics'],
];

const stats = [
  ['98%+', 'Clean claim rate target'],
  ['< 30 days', 'Days in A/R target'],
  ['100%', 'Denials worked and appealed'],
  ['48 hrs', 'Claim submission turnaround'],
];

const faqs = [
  ['How much does your medical billing service cost?', 'Most practices pay a percentage of monthly collections, typically between 2.9% and 7% depending on specialty, volume and scope. Because we are paid only on what we collect, our incentives are aligned with yours. Flat-fee options are available for high-volume groups.'],
  ['Will I have to change my EHR or practice management software?', 'No. Our team works inside your existing system. We have experience with all major EHR and PM platforms and can also recommend one if you do not have a system yet.'],
  ['How long does it take to get started?', 'Onboarding usually takes two to three weeks. We handle payer setup, EDI enrollment and workflow mapping, and we work your existing A/R during the transition so nothing is lost.'],
  ['Is my patient data secure?', 'Yes. We sign a Business Associate Agreement (BAA) with every client, use encrypted connections, multi-factor authentication and role-based access, and train our entire team on HIPAA privacy and security rules every year.'],
  ['Do I keep control and visibility over my revenue?', 'Always. Payments go directly to your bank account. You get access to live reporting plus a detailed monthly report and review call with your account manager.'],
  ['Is there a long-term contract?', 'No. Our agreements run month to month with a 30-day notice period. We keep clients by performing, not by locking them in.'],
  ['Can you clean up our old, unpaid claims?', 'Yes. Aged A/R recovery is part of every onboarding. We prioritize old claims by value and timely-filing risk and work them until they are paid or properly resolved.'],
  ['Which specialties do you support?', 'We support more than 40 specialties, including primary care, cardiology, orthopedics, behavioral health, physical therapy, radiology, laboratory and surgical practices.'],
];

const certifications = [
  ['HIPAA Compliant', 'Administrative, physical and technical safeguards for all PHI.'],
  ['Certified Coders', 'AAPC and AHIMA credentialed coding professionals.'],
  ['BAA With Every Client', 'Contractual protection for your patients\' data.'],
  ['Encrypted & Audited', 'Encrypted access, MFA and full audit trails.'],
];

const posts = [
  {
    slug: 'top-reasons-medical-claims-get-denied',
    title: '7 Common Reasons Medical Claims Get Denied (and How to Prevent Them)',
    excerpt: 'Most denials are preventable. Here are the seven causes we see most often and the simple process changes that stop them.',
    tags: ['Denials', 'Revenue Cycle'],
    content: `Claim denials cost practices time and money. Industry studies show that a large share of denied claims are never reworked, which means that revenue is simply lost. The good news is that most denials are preventable.

## 1. Eligibility and coverage issues
Verify insurance eligibility and benefits before every visit, not just the first one. Coverage changes more often than most front desks expect.

## 2. Missing or invalid prior authorization
Track which payers and procedures require authorization, and record authorization numbers and expiry dates where your billers can see them.

## 3. Incomplete or incorrect patient information
A misspelled name, wrong date of birth or outdated member ID is enough for a rejection. Scan insurance cards at every visit.

## 4. Coding errors
Mismatched diagnosis and procedure codes, missing modifiers and outdated codes all lead to denials. Regular coding audits catch patterns early.

## 5. Duplicate claims
Resubmitting instead of following up on a pending claim often triggers duplicate denials. Check claim status first.

## 6. Timely filing limits
Each payer has a filing deadline. Submit claims within 48 hours and monitor rejections daily so nothing ages past the limit.

## 7. Medical necessity
Make sure documentation supports the services billed and that diagnosis codes meet payer coverage policies.

---

**Want to know your practice's denial rate and top denial reasons?** Request a free revenue audit and we will show you exactly where revenue is leaking.`,
  },
  {
    slug: 'in-house-vs-outsourced-medical-billing',
    title: 'In-House vs. Outsourced Medical Billing: An Honest Comparison',
    excerpt: 'Salaries, software, training and turnover all add up. We compare the real cost and performance of both models.',
    tags: ['Practice Management'],
    content: `Every growing practice eventually asks whether to keep billing in-house or outsource it. Both models can work. The right choice depends on your size, specialty and how much management time you want to spend on billing.

## The true cost of in-house billing
Beyond salaries, in-house billing includes benefits, software and clearinghouse fees, training, coding updates, management time, and the cost of coverage during vacations and turnover.

## What outsourcing changes
- A full team of specialists instead of one or two billers
- Costs that scale with collections instead of fixed payroll
- Built-in coverage, quality control and compliance updates
- Reporting and accountability against agreed targets

## When in-house makes sense
Very large organizations with dedicated revenue cycle leadership may prefer to keep billing internal, often supported by outsourced A/R or coding teams.

## Questions to ask any billing company
1. How do you measure and report performance?
2. Who will be my point of contact?
3. How do you handle old A/R during the transition?
4. What security and HIPAA controls are in place?
5. Is there a long-term contract?`,
  },
  {
    slug: 'key-revenue-cycle-kpis',
    title: '5 Revenue Cycle KPIs Every Practice Owner Should Track',
    excerpt: 'You cannot improve what you do not measure. These five numbers tell you how healthy your revenue cycle really is.',
    tags: ['Analytics', 'Revenue Cycle'],
    content: `Your revenue cycle produces a lot of data, but five numbers tell most of the story.

## 1. Clean claim rate
The share of claims accepted on first submission. Aim for 95% or higher.

## 2. Denial rate
The share of claims denied by payers. A healthy target is below 5%.

## 3. Days in A/R
The average number of days it takes to collect payment. Under 35 days is good; under 30 is excellent.

## 4. Net collection rate
How much of the collectible amount you actually collect. Best-performing practices reach 96% or more.

## 5. A/R over 90 days
The percentage of receivables older than 90 days. Keep it below 15%.

Review these monthly, by payer and by provider, and you will spot problems long before they reach your bank account.`,
  },
];

const jobs = [
  {
    slug: 'medical-billing-specialist',
    title: 'Medical Billing Specialist',
    department: 'Revenue Cycle',
    location: 'On-site',
    type: 'Full-time',
    summary: 'Submit and follow up on claims for US healthcare providers across multiple specialties.',
    description: `## Responsibilities
- Charge entry, claim submission and rejection management
- Payment posting from ERAs and EOBs
- Follow-up with payers by phone and portals

## Requirements
- 1+ year of US medical billing experience
- Knowledge of CPT, ICD-10 and HCPCS basics
- Good spoken and written English`,
  },
  {
    slug: 'ar-follow-up-executive',
    title: 'A/R Follow-up Executive',
    department: 'Revenue Cycle',
    location: 'On-site (Night shift)',
    type: 'Full-time',
    summary: 'Work aged receivables and resolve denied claims through calls, appeals and payer portals.',
    description: `## Responsibilities
- Follow up on unpaid and denied claims
- Prepare appeals and corrected claims
- Document every action in the practice management system

## Requirements
- Experience with insurance calling and denial management
- Strong communication skills
- Willingness to work US hours`,
  },
  {
    slug: 'certified-medical-coder',
    title: 'Certified Medical Coder (CPC)',
    department: 'Coding',
    location: 'Hybrid',
    type: 'Full-time',
    summary: 'Assign accurate ICD-10, CPT and HCPCS codes for professional services across specialties.',
    description: `## Responsibilities
- Code professional services from clinical documentation
- Validate E/M levels and modifiers
- Support coding audits and provider education

## Requirements
- CPC, CCS or equivalent certification
- 2+ years of multi-specialty coding experience`,
  },
];

const pages = [
  {
    slug: 'privacy-policy',
    title: 'Privacy Policy',
    content: `_Last updated: ${new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}_

This policy explains how we collect, use and protect information submitted through this website.

## Information we collect
When you contact us, request an audit or apply for a job, we collect the details you provide, such as your name, organization, email address, phone number and any message or resume you upload.

## How we use it
We use this information only to respond to your enquiry, provide our services, evaluate job applications and improve our website. We do not sell personal information.

## Protected health information
Please do not submit patient information through this website. Protected health information (PHI) handled on behalf of our clients is governed by a Business Associate Agreement and the HIPAA Privacy and Security Rules.

## Cookies and analytics
We may use essential cookies and privacy-respecting analytics to understand how the website is used.

## Contact
For any privacy question, please contact us using the details on our contact page.

> Template text. Please have your legal counsel review and update this policy before publishing.`,
  },
  {
    slug: 'terms-of-service',
    title: 'Terms of Service',
    content: `By using this website you agree to these terms.

## Use of this website
The content on this website is for general information only and does not constitute legal, financial or medical advice.

## Intellectual property
All content, logos and materials on this website are owned by the company unless stated otherwise.

## Limitation of liability
We are not liable for any loss arising from the use of this website or reliance on its content.

## Changes
We may update these terms from time to time. Continued use of the website means you accept the updated terms.

> Template text. Please have your legal counsel review and update these terms before publishing.`,
  },
  {
    slug: 'hipaa-notice',
    title: 'HIPAA Commitment',
    content: `We act as a Business Associate to the healthcare providers we serve and take our obligations under HIPAA seriously.

## Our safeguards
- A signed Business Associate Agreement with every client
- Encrypted connections, multi-factor authentication and role-based access
- Annual HIPAA privacy and security training for every team member
- Audit logs and periodic internal compliance reviews
- Clean-desk and secure-facility policies

## Reporting a concern
If you believe information has been handled improperly, please contact us immediately using the details on our contact page.`,
  },
];

async function main() {
  // ---- First admin ----
  const users = await prisma.user.count();
  if (users === 0) {
    const email = (process.env.ADMIN_EMAIL || '').trim().toLowerCase();
    const password = process.env.ADMIN_PASSWORD || '';
    if (!email || password.length < 8) {
      console.warn('[seed] No admin created. Set ADMIN_EMAIL and ADMIN_PASSWORD (8+ characters), or run: npm run create-admin');
    } else {
      await prisma.user.create({ data: { email, name: 'Administrator', role: 'ADMIN', passwordHash: await bcrypt.hash(password, 12) } });
      console.log(`[seed] Admin account created: ${email}`);
    }
  }

  // ---- Upgrades that are safe to run on every start ----
  const noSlug = await prisma.specialty.findMany({ where: { slug: null } });
  for (const sp of noSlug) {
    let slug = slugify(sp.name);
    if (await prisma.specialty.findFirst({ where: { slug } })) slug = `${slug}-${sp.id.slice(-4)}`;
    await prisma.specialty.update({ where: { id: sp.id }, data: { slug } });
  }
  if ((await prisma.caseStudy.count()) === 0) {
    // Sample case studies are created as drafts so nothing fake is ever shown publicly.
    await prisma.caseStudy.createMany({ data: caseStudies.map((c, i) => ({ ...c, order: i, published: false })) });
  }

  // ---- Starter content (only on an empty database) ----
  if ((await prisma.service.count()) > 0) {
    console.log('[seed] Content already exists, skipping starter content.');
    return;
  }

  await prisma.service.createMany({ data: services.map((s, i) => ({ ...s, image: `/images/services/${s.slug}.webp`, order: i, featured: i < 8 })) });
  await prisma.specialty.createMany({ data: specialties.map(([name, group], i) => ({ name, group, slug: slugify(name), order: i })) });
  await prisma.stat.createMany({ data: stats.map(([value, label], i) => ({ value, label, order: i })) });
  await prisma.faq.createMany({ data: faqs.map(([question, answer], i) => ({ question, answer, order: i })) });
  await prisma.certification.createMany({ data: certifications.map(([name, description], i) => ({ name, description, order: i })) });
  const now = Date.now();
  await prisma.post.createMany({
    data: posts.map((p, i) => ({ ...p, cover: `/images/blog/${p.slug}-v2.webp`, published: true, author: 'Editorial Team', publishedAt: new Date(now - i * 9 * 86400000) })),
  });
  // Sample job openings start unpublished so they never attract real applicants by accident.
  await prisma.job.createMany({ data: jobs.map((j, i) => ({ ...j, order: i, published: false })) });
  await prisma.page.createMany({ data: pages });

  // Sample testimonials and team members are hidden until you replace them with real ones.
  await prisma.testimonial.createMany({
    data: [
      { name: 'Sample Client', role: 'Practice Manager', company: 'Multi-specialty Group', quote: 'Replace this with a real client testimonial from Admin → Testimonials, then mark it as published.', rating: 5, published: false, order: 0 },
    ],
  });
  await prisma.teamMember.createMany({
    data: [
      { name: 'Your CEO Name', position: 'Founder & CEO', bio: 'Replace with a short bio.', published: false, order: 0 },
      { name: 'Team Member', position: 'Chief Operating Officer', bio: 'Replace with a short bio.', published: false, order: 1 },
    ],
  });
  console.log('[seed] Starter content created.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
