import Link from 'next/link';
import { CircleAlert } from 'lucide-react';
import AuthFrame from '../login/AuthFrame';
import { checkResetToken } from '../reset-actions';
import ResetForm from './ResetForm';

export const metadata = { title: 'Choose a new password' };

export default async function ResetPasswordPage({ searchParams }: { searchParams: Promise<{ token?: string }> }) {
  const token = (await searchParams).token || '';
  const { valid, needCode } = await checkResetToken(token);
  return (
    <AuthFrame title="Choose a new password" intro={() => 'Setting a new password signs you out on every other device.'}>
      {valid ? (
        <ResetForm token={token} needCode={needCode} />
      ) : (
        <div className="a-alert a-alert-error" role="alert"><CircleAlert />This reset link has expired or was already used.</div>
      )}
      <p style={{ marginTop: 18, fontSize: '0.88rem', textAlign: 'center' }}>
        {valid ? <Link href="/admin/login" className="a-link">Back to sign in</Link> : <Link href="/admin/forgot-password" className="a-link">Ask for a new link</Link>}
      </p>
    </AuthFrame>
  );
}
