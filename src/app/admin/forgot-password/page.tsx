import Link from 'next/link';
import { redirect } from 'next/navigation';
import { getSession } from '@/lib/auth';
import AuthFrame from '../login/AuthFrame';
import ForgotForm from './ForgotForm';

export const metadata = { title: 'Forgot password' };

export default async function ForgotPasswordPage() {
  if (await getSession()) redirect('/admin/account');
  return (
    <AuthFrame title="Forgot your password?" intro={() => 'Enter the email you sign in with and we will send you a link to choose a new password.'}>
      <ForgotForm />
      <p style={{ marginTop: 18, fontSize: '0.88rem', textAlign: 'center' }}>
        <Link href="/admin/login" className="a-link">Back to sign in</Link>
      </p>
    </AuthFrame>
  );
}
