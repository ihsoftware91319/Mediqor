'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard, Inbox, FileUser, Layers, Newspaper, Briefcase, Users, MessageSquareQuote, CircleHelp, Hash,
  Stethoscope, Award, FileText, Image as ImageIcon, Settings, UserCog, ExternalLink, LogOut, Menu, KeyRound, Palette, History, Trophy,
} from 'lucide-react';
import { logout } from '@/app/admin/actions';

type Counts = { leads: number; applications: number };

type NavItem = { href: string; label: string; Icon: typeof Inbox; exact?: boolean; count?: keyof Counts; adminOnly?: boolean };

const groups: { label: string; items: NavItem[] }[] = [
  { label: '', items: [{ href: '/admin', label: 'Dashboard', Icon: LayoutDashboard, exact: true }] },
  {
    label: 'Inbox',
    items: [
      { href: '/admin/leads', label: 'Leads & enquiries', Icon: Inbox, count: 'leads' },
      { href: '/admin/applications', label: 'Job applications', Icon: FileUser, count: 'applications' },
    ],
  },
  {
    label: 'Website content',
    items: [
      { href: '/admin/content/services', label: 'Services', Icon: Layers },
      { href: '/admin/content/case-studies', label: 'Case studies', Icon: Trophy },
      { href: '/admin/content/posts', label: 'Blog posts', Icon: Newspaper },
      { href: '/admin/content/jobs', label: 'Job openings', Icon: Briefcase },
      { href: '/admin/content/team', label: 'Team', Icon: Users },
      { href: '/admin/content/testimonials', label: 'Testimonials', Icon: MessageSquareQuote },
      { href: '/admin/content/faqs', label: 'FAQs', Icon: CircleHelp },
      { href: '/admin/content/stats', label: 'Key numbers', Icon: Hash },
      { href: '/admin/content/specialties', label: 'Specialties', Icon: Stethoscope },
      { href: '/admin/content/certifications', label: 'Certifications', Icon: Award },
      { href: '/admin/content/pages', label: 'Legal pages', Icon: FileText },
      { href: '/admin/media', label: 'Media library', Icon: ImageIcon },
    ],
  },
  {
    label: 'Settings',
    items: [
      { href: '/admin/appearance', label: 'Appearance', Icon: Palette, adminOnly: true },
      { href: '/admin/settings', label: 'Site settings', Icon: Settings, adminOnly: true },
      { href: '/admin/users', label: 'Users', Icon: UserCog, adminOnly: true },
      { href: '/admin/activity', label: 'Activity log', Icon: History, adminOnly: true },
      { href: '/admin/account', label: 'My account', Icon: KeyRound },
    ],
  },
];

export default function Shell({
  user, counts, siteName, children,
}: { user: { name: string; email: string; role: string }; counts: Counts; siteName: string; children: React.ReactNode }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  useEffect(() => setOpen(false), [pathname]);

  const isActive = (href: string, exact?: boolean) => (exact ? pathname === href : pathname === href || pathname.startsWith(href + '/'));
  const current = groups.flatMap((g) => g.items).find((i) => isActive(i.href, i.exact));

  return (
    <div className={`a-shell${open ? ' open' : ''}`}>
      <aside className="a-side" aria-label="Admin navigation">
        <div className="a-brand">
          <span className="a-brand-mark">
            <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="#2dd4bf" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M3 12.5h4l2.2-5.5 3.6 11 2.2-5.5H21" /></svg>
          </span>
          <span>{siteName}<small>Admin panel</small></span>
        </div>
        <nav className="a-nav">
          {groups.map((g) => (
            <div key={g.label || 'main'} style={{ display: 'contents' }}>
              {g.label && <div className="a-nav-label">{g.label}</div>}
              {g.items
                .filter((i) => !i.adminOnly || user.role === 'ADMIN')
                .map((i) => (
                  <Link key={i.href} href={i.href} className={isActive(i.href, i.exact) ? 'active' : undefined}>
                    <i.Icon />{i.label}
                    {i.count && counts[i.count] > 0 && <span className="count">{counts[i.count]}</span>}
                  </Link>
                ))}
            </div>
          ))}
        </nav>
        <div className="a-side-foot">
          <span className="a-avatar">{user.name.charAt(0).toUpperCase()}</span>
          <span style={{ minWidth: 0 }}><b>{user.name}</b><small>{user.role === 'ADMIN' ? 'Administrator' : 'Editor'}</small></span>
          <form action={logout}><button className="a-icon-btn" title="Sign out" aria-label="Sign out"><LogOut /></button></form>
        </div>
      </aside>
      <div className="a-main">
        <div className="a-top">
          <button className="a-btn a-btn-ghost menu" aria-label="Open menu" onClick={() => setOpen(true)}><Menu /></button>
          <span className="a-top-title">{current?.label || 'Admin'}</span>
          <div className="a-top-actions">
            <a href="/" target="_blank" rel="noopener" className="a-btn a-btn-sm"><ExternalLink />View website</a>
          </div>
        </div>
        <div className="a-content">{children}</div>
      </div>
    </div>
  );
}
