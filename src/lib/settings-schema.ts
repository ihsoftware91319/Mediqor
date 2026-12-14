import { defaultTheme, type ThemeSettings } from './theme';

// Definitions of the editable site-wide settings. Each group is stored as one
// JSON row in the `Setting` table and edited from Admin → Site settings.
// Defaults are used for any field that has never been saved.

export type FieldType = 'text' | 'textarea' | 'markdown' | 'image' | 'list' | 'pairs' | 'url' | 'email';

export type SettingField = {
  name: string;
  label: string;
  type: FieldType;
  help?: string;
  /** For `pairs`: labels for the two inputs in each row. */
  pairLabels?: [string, string];
};

export type SettingGroup = {
  key: 'general' | 'home' | 'about' | 'seo' | 'notifications';
  title: string;
  description: string;
  fields: SettingField[];
};

export const settingGroups: SettingGroup[] = [
  {
    key: 'general',
    title: 'Company & contact',
    description: 'Company name, logo, contact details and social links shown across the whole site.',
    fields: [
      { name: 'siteName', label: 'Company name', type: 'text' },
      { name: 'nameSuffix', label: 'Logo suffix (shown in accent color)', type: 'text', help: 'Optional, e.g. "Billing".' },
      { name: 'logo', label: 'Logo image (optional)', type: 'image', help: 'If empty, a text logo is shown. Use a wide PNG/WebP, about 360×80 px.' },
      { name: 'logoLight', label: 'Logo for dark backgrounds (optional)', type: 'image' },
      { name: 'tagline', label: 'Tagline', type: 'text' },
      { name: 'phone', label: 'Phone', type: 'text' },
      { name: 'whatsapp', label: 'WhatsApp number (international format, digits only)', type: 'text', help: 'e.g. 923001234567. Leave empty to hide the WhatsApp button.' },
      { name: 'email', label: 'Email', type: 'email' },
      { name: 'address', label: 'Office address', type: 'textarea' },
      { name: 'hours', label: 'Business hours', type: 'text' },
      { name: 'mapUrl', label: 'Google Maps link', type: 'url' },
      { name: 'bookingUrl', label: 'Online booking link (Calendly / Cal.com)', type: 'url', help: 'If set, the "Book a meeting" page shows your booking calendar so clients can pick a time directly.' },
      { name: 'footerText', label: 'Footer description', type: 'textarea' },
      { name: 'facebook', label: 'Facebook URL', type: 'url' },
      { name: 'linkedin', label: 'LinkedIn URL', type: 'url' },
      { name: 'instagram', label: 'Instagram URL', type: 'url' },
      { name: 'twitter', label: 'X / Twitter URL', type: 'url' },
      { name: 'youtube', label: 'YouTube URL', type: 'url' },
    ],
  },
  {
    key: 'home',
    title: 'Home page',
    description: 'Headlines and section text on the home page. Services, stats, FAQs and testimonials have their own sections in the menu.',
    fields: [
      { name: 'heroBadge', label: 'Hero badge', type: 'text' },
      { name: 'heroTitle', label: 'Hero headline', type: 'text', help: 'Wrap words in *asterisks* to highlight them. Put {rotate} where the rotating words below should appear.' },
      { name: 'heroRotatingWords', label: 'Rotating words in the headline', type: 'list', help: 'Shown one after another where {rotate} appears in the headline, e.g. specialties.' },
      { name: 'heroText', label: 'Hero paragraph', type: 'textarea' },
      { name: 'heroPrimaryCta', label: 'Primary button text', type: 'text' },
      { name: 'heroSecondaryCta', label: 'Secondary button text', type: 'text' },
      { name: 'heroImage', label: 'Hero image', type: 'image', help: 'Used when the hero layout is set to "Photo" in Appearance. A wide, high-quality photo of your team or office works best.' },
      { name: 'heroFormTitle', label: 'Hero form title', type: 'text', help: 'Used when the hero layout is set to "Lead form" in Appearance.' },
      { name: 'heroFormText', label: 'Hero form text', type: 'textarea' },
      { name: 'trustPoints', label: 'Hero trust points', type: 'list' },
      { name: 'systemsTitle', label: 'Software strip title', type: 'text' },
      { name: 'systems', label: 'EHR / PM systems', type: 'list' },
      { name: 'servicesTitle', label: 'Services section title', type: 'text' },
      { name: 'servicesText', label: 'Services section text', type: 'textarea' },
      { name: 'processTitle', label: 'Process section title', type: 'text' },
      { name: 'processText', label: 'Process section text', type: 'textarea' },
      { name: 'steps', label: 'Process steps', type: 'pairs', pairLabels: ['Step title', 'Description'] },
      { name: 'whyTitle', label: '"Why us" title', type: 'text' },
      { name: 'whyText', label: '"Why us" text', type: 'textarea' },
      { name: 'whyPoints', label: '"Why us" points', type: 'pairs', pairLabels: ['Point', 'Description'] },
      { name: 'compareRows', label: 'Comparison table rows', type: 'list' },
      { name: 'specialtiesTitle', label: 'Specialties title', type: 'text' },
      { name: 'specialtiesText', label: 'Specialties text', type: 'textarea' },
      { name: 'ctaTitle', label: 'Call-to-action title', type: 'text' },
      { name: 'ctaText', label: 'Call-to-action text', type: 'textarea' },
    ],
  },
  {
    key: 'about',
    title: 'About page',
    description: 'Company story, mission, vision and the CEO message.',
    fields: [
      { name: 'heroTitle', label: 'Page headline', type: 'text' },
      { name: 'heroText', label: 'Intro paragraph', type: 'textarea' },
      { name: 'storyTitle', label: 'Story title', type: 'text' },
      { name: 'story', label: 'Our story', type: 'markdown' },
      { name: 'storyImage', label: 'Story image (optional)', type: 'image' },
      { name: 'mission', label: 'Mission', type: 'textarea' },
      { name: 'vision', label: 'Vision', type: 'textarea' },
      { name: 'values', label: 'Values', type: 'pairs', pairLabels: ['Value', 'Description'] },
      { name: 'ceoName', label: 'CEO name', type: 'text' },
      { name: 'ceoTitle', label: 'CEO title', type: 'text' },
      { name: 'ceoPhoto', label: 'Photo beside the message', type: 'image', help: 'A real photo of the person signing the message works best. The default is a neutral workspace photo.' },
      { name: 'ceoMessage', label: 'Message from the CEO', type: 'markdown' },
      { name: 'foundedYear', label: 'Founded year', type: 'text' },
    ],
  },
  {
    key: 'notifications',
    title: 'Email & notifications',
    description: 'Automatic email sent to people who fill in your forms. Requires the SMTP settings in the server .env file.',
    fields: [
      { name: 'autoReplySubject', label: 'Auto-reply subject', type: 'text', help: 'Leave empty to turn off auto-replies.' },
      { name: 'autoReplyBody', label: 'Auto-reply message', type: 'textarea', help: 'Use {name} for the person\'s first name. Your company name, phone and email are added at the end automatically.' },
      { name: 'applicationReplySubject', label: 'Job application auto-reply subject', type: 'text', help: 'Leave empty to turn off.' },
      { name: 'applicationReplyBody', label: 'Job application auto-reply message', type: 'textarea', help: 'Use {name} and {position}.' },
    ],
  },
  {
    key: 'seo',
    title: 'SEO & analytics',
    description: 'How the site appears in Google and when shared on social media.',
    fields: [
      { name: 'title', label: 'Default page title', type: 'text' },
      { name: 'description', label: 'Default meta description', type: 'textarea', help: 'About 150–160 characters.' },
      { name: 'keywords', label: 'Keywords', type: 'list' },
      { name: 'ogImage', label: 'Social sharing image', type: 'image', help: '1200×630 px recommended.' },
      { name: 'googleVerification', label: 'Google Search Console verification code', type: 'text' },
      { name: 'gaId', label: 'Google Analytics 4 ID', type: 'text', help: 'e.g. G-XXXXXXXXXX. Leave empty to disable.' },
    ],
  },
];

export type Pair = { title: string; text: string };

export type GeneralSettings = {
  siteName: string; nameSuffix: string; logo: string; logoLight: string; tagline: string; phone: string; whatsapp: string;
  email: string; address: string; hours: string; mapUrl: string; bookingUrl: string; footerText: string;
  facebook: string; linkedin: string; instagram: string; twitter: string; youtube: string;
};

export type HomeSettings = {
  heroBadge: string; heroTitle: string; heroRotatingWords: string[]; heroText: string; heroPrimaryCta: string; heroSecondaryCta: string; heroImage: string;
  heroFormTitle: string; heroFormText: string;
  trustPoints: string[]; systemsTitle: string; systems: string[]; servicesTitle: string; servicesText: string;
  processTitle: string; processText: string; steps: Pair[]; whyTitle: string; whyText: string; whyPoints: Pair[];
  compareRows: string[]; specialtiesTitle: string; specialtiesText: string; ctaTitle: string; ctaText: string;
};

export type AboutSettings = {
  heroTitle: string; heroText: string; storyTitle: string; story: string; storyImage: string; mission: string; vision: string;
  values: Pair[]; ceoName: string; ceoTitle: string; ceoPhoto: string; ceoMessage: string; foundedYear: string;
};

export type SeoSettings = {
  title: string; description: string; keywords: string[]; ogImage: string; googleVerification: string; gaId: string;
};

export type NotificationSettings = { autoReplySubject: string; autoReplyBody: string; applicationReplySubject: string; applicationReplyBody: string };

export type SettingsMap = { general: GeneralSettings; home: HomeSettings; about: AboutSettings; seo: SeoSettings; notifications: NotificationSettings; theme: ThemeSettings };

export const defaultSettings: SettingsMap = {
  general: {
    siteName: 'Mediqor',
    nameSuffix: 'Billing',
    logo: '',
    logoLight: '',
    tagline: 'Medical billing & revenue cycle management',
    phone: '+1 (800) 555-0142',
    whatsapp: '',
    email: 'hello@mediqor.example',
    address: '1200 Market Street, Suite 400, Wilmington, DE 19801',
    hours: 'Mon – Fri, 8:00 AM – 7:00 PM EST',
    mapUrl: '',
    bookingUrl: '',
    footerText: 'End-to-end medical billing and revenue cycle management that helps practices get paid accurately, quickly and in full.',
    facebook: '', linkedin: '', instagram: '', twitter: '', youtube: '',
  },
  home: {
    heroBadge: 'Free 90-day revenue leakage audit',
    heroTitle: 'Get your *{rotate}* practice paid faster, and in full.',
    heroRotatingWords: ['cardiology', 'orthopedic', 'family medicine', 'behavioral health', 'urgent care', 'physical therapy'],
    heroText: 'Certified coders and billers who look after your claims, denials and follow-up end to end, so your front desk can get back to patients and your collections stop leaking.',
    heroPrimaryCta: 'Get a Free Revenue Audit',
    heroSecondaryCta: 'Explore services',
    heroImage: '/images/home/hero-team.webp',
    heroFormTitle: 'Get your free revenue audit',
    heroFormText: 'See where your practice is losing money. Results in 5 business days, no obligation.',
    trustPoints: ['HIPAA compliant', 'No long-term contracts', 'Live in 2–3 weeks'],
    systemsTitle: 'Experienced with leading EHR & practice management systems',
    systems: ['Epic', 'athenahealth', 'eClinicalWorks', 'NextGen', 'AdvancedMD', 'Kareo / Tebra', 'DrChrono', 'Practice Fusion', 'Cerner', 'Allscripts'],
    servicesTitle: 'Complete revenue cycle services, under one roof',
    servicesText: 'From the first eligibility check to the final payment posted, a single accountable team owns every step.',
    processTitle: 'A clear path from first call to higher collections',
    processText: 'A structured onboarding with no disruption to your practice and no lost claims during the switch.',
    steps: [
      { title: 'Free revenue audit', text: 'We review 90 days of claims, denials and A/R to show exactly where revenue is leaking.' },
      { title: 'Onboarding that fits around your practice', text: 'We connect to your EHR/PM system, map payers and fee schedules, and set up workflows in 2–3 weeks.' },
      { title: 'Daily claim management', text: 'Your dedicated team codes, scrubs, submits, posts payments and works every denial, every day.' },
      { title: 'Transparent reporting', text: 'Live dashboards and a monthly review call keep you in control of performance and growth.' },
    ],
    whyTitle: 'An extension of your practice, not just a vendor',
    whyText: 'In-house billing is expensive to staff and hard to scale. We give you a full team of specialists for less than the cost of one biller.',
    whyPoints: [
      { title: 'Dedicated account manager', text: 'One point of contact who knows your practice, payers and goals.' },
      { title: 'Specialty-specific expertise', text: 'Coders trained in the rules and modifiers your specialty depends on.' },
      { title: 'Responsive support', text: 'Same-day answers for your staff and a courteous helpline for patients.' },
      { title: 'Security built in', text: 'BAA, encrypted access, audit trails and annual HIPAA training.' },
    ],
    compareRows: [
      'Dedicated, certified billing team',
      'Claims submitted within 48 hours',
      'Every denial worked and appealed',
      'Live performance dashboard',
      'No hiring, training or turnover costs',
      'Paid only on what we collect',
    ],
    specialtiesTitle: 'Billing expertise across 40+ specialties',
    specialtiesText: 'Every specialty has its own codes, payer policies and pitfalls. Our teams are organized by specialty so you get people who already know yours.',
    ctaTitle: 'Find out how much revenue your practice is leaving on the table.',
    ctaText: 'Get a no-cost, no-obligation audit of your claims, denials and A/R. Results in 5 business days.',
  },
  about: {
    heroTitle: 'We exist so providers can focus on care, not claims',
    heroText: 'We help independent practices, groups and clinics take back control of their revenue with certified people, disciplined processes and honest reporting.',
    storyTitle: 'Built by people who have run the front desk and the back office',
    story:
      'Our founders spent years inside physician practices watching good care go under-paid — a modifier missed here, an appeal that never got filed there, a payer that quietly changed its rules. We started this company to fix that, with people who know the work, processes we actually follow, and reporting you can check yourself.\n\nToday our coders, billers and account managers work as part of each client\'s team. One shared goal: every claim paid accurately and on time.',
    storyImage: '/images/about/story-office.webp',
    mission: 'To protect the financial health of healthcare providers so they can spend their time and energy on patient care.',
    vision: 'To be the most trusted revenue cycle partner for independent practices, known for accuracy, transparency and results.',
    values: [
      { title: 'Transparency', text: 'You see what we see. Live dashboards, open reporting and no hidden fees.' },
      { title: 'Accuracy', text: 'Getting it right the first time is faster and cheaper than fixing it later.' },
      { title: 'Accountability', text: 'Clear targets for every client, reviewed together every month.' },
      { title: 'Partnership', text: 'We succeed only when you do, which is why we are paid on collections.' },
    ],
    ceoName: 'The Mediqor team',
    ceoTitle: '',
    ceoPhoto: '/images/about/team-note.webp',
    ceoMessage:
      'When we started this company, the promise was simple: treat every client\'s revenue as carefully as if it were our own.\n\nProviders already carry enough pressure. Billing should not be the thing that keeps you up at night. So our team works every claim, every denial and every patient call as if the practice were ours.\n\nIf you are considering us, we would be glad to show you what that promise looks like in practice — starting with a straight answer about where your revenue is leaking.',
    foundedYear: '2014',
  },
  notifications: {
    autoReplySubject: 'We received your request',
    autoReplyBody: 'Hi {name},\n\nThank you for contacting us. A billing specialist will review your request and get back to you within one business day.\n\nIf it is urgent, please call us directly.',
    applicationReplySubject: 'We received your application',
    applicationReplyBody: 'Hi {name},\n\nThank you for applying for the {position} position. Our HR team will review your application and contact you if your profile matches our requirements.',
  },
  theme: defaultTheme,
  seo: {
    title: 'Medical Billing & Revenue Cycle Management Services',
    description: 'End-to-end medical billing, coding, credentialing and denial management for physician practices, groups and clinics. Cleaner claims, faster payments, fewer denials.',
    keywords: ['medical billing', 'revenue cycle management', 'medical coding', 'credentialing', 'denial management', 'RCM services'],
    ogImage: '/images/og-default.webp',
    googleVerification: '',
    gaId: '',
  },
};
