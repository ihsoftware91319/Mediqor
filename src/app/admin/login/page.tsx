import Link from 'next/link';
import { redirect } from 'next/navigation';
import { CircleCheck } from 'lucide-react';
import { getSession } from '@/lib/auth';
import AuthFrame from './AuthFrame';
import LoginForm from './LoginForm';

export const metadata = { title: 'Sign in' };

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string; reset?: string }> }) {
  if (await getSession()) redirect('/admin');
  const sp = await searchParams;
  return (
    <AuthFrame title="Welcome back" intro={(name) => `Sign in to the ${name} admin panel.`}>
      {sp.reset === '1' && (
        <div className="a-alert a-alert-ok" role="status" style={{ marginBottom: 18 }}><CircleCheck />Your password has been changed. Sign in with your new password.</div>
      )}
      <LoginForm next={sp.next} />
      <p style={{ marginTop: 18, fontSize: '0.88rem', textAlign: 'center' }}>
        <Link href="/admin/forgot-password" className="a-link">Forgot your password?</Link>
      </p>
    </AuthFrame>
  );
}
