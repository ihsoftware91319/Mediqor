import { redirect } from 'next/navigation';
import { ShieldCheck } from 'lucide-react';
import { getSession } from '@/lib/auth';
import { getSettings } from '@/lib/data';
import LoginForm from './LoginForm';

export const metadata = { title: 'Sign in' };

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  if (await getSession()) redirect('/admin');
  const [{ general: g }, sp] = await Promise.all([getSettings(), searchParams]);
  return (
    <div className="login-wrap">
      <div className="login-art">
        <div className="a-brand" style={{ padding: 0 }}>
          <span className="a-brand-mark"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="#2dd4bf" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M3 12.5h4l2.2-5.5 3.6 11 2.2-5.5H21" /></svg></span>
          <span>{g.siteName}<small>Admin panel</small></span>
        </div>
        <div>
          <h2>Manage your website, leads and applications in one place.</h2>
          <p style={{ marginTop: 14 }}>Update services, publish articles, review enquiries and respond faster.</p>
        </div>
        <p style={{ display: 'flex', gap: 8, alignItems: 'center', fontSize: '0.85rem' }}><ShieldCheck size={16} color="#2dd4bf" />Secure, encrypted session</p>
      </div>
      <div className="login-form">
        <div className="login-box">
          <h1>Welcome back</h1>
          <p className="muted" style={{ marginBottom: 26 }}>Sign in to the {g.siteName} admin panel.</p>
          <LoginForm next={sp.next} />
        </div>
      </div>
    </div>
  );
}
