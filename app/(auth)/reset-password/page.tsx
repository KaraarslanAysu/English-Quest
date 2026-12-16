import { Suspense } from 'react';
import { cookies } from 'next/headers';
import { notFound, redirect } from 'next/navigation';
import { localAuthCookie, localAuthOrigin } from '@/lib/auth/local';
import { resetPassword } from '../actions';
import { PasswordField } from '../fields';

export default function ResetPassword(props: { searchParams: Promise<{ status?: string }> }) {
  return <Suspense fallback={<p role="status">Loading…</p>}><ResetPasswordContent {...props} /></Suspense>;
}

async function ResetPasswordContent({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  const origin = localAuthOrigin();
  if (!origin) notFound();
  if (!(await cookies()).has(localAuthCookie(origin, 'recovery'))) redirect('/forgot-password?status=expired');
  return <>
    <h1 className="eq-heading">Reset your password</h1>
    {(await searchParams).status && <p role="alert">The password could not be updated. Check both fields and try again.</p>}
    <form className="eq-stack" action={resetPassword}>
      <PasswordField /><PasswordField confirm />
      <button className="eq-btn eq-btn--primary">Update password</button>
    </form>
  </>;
}
