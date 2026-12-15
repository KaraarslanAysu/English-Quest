import { Suspense } from 'react';
import { gameDestination } from '@/lib/auth/destinations';
import Link from 'next/link';
import { signIn } from '../actions';
import GoogleSignInOption from '../google-option';
import { PasswordField } from '../fields';

export default function SignIn(props: { searchParams: Promise<{ status?: string; returnTo?: string }> }) {
  return <Suspense fallback={<p role="status">Loading…</p>}><SignInContent {...props} /></Suspense>;
}

async function SignInContent({ searchParams }: { searchParams: Promise<{ status?: string; returnTo?: string }> }) {
  const { status, returnTo } = await searchParams;
  return <>
    <header className="eq-auth-heading">
      <h1 className="eq-heading">Sign in</h1>
      <p>Access your profile and jump back into your games.</p>
    </header>
    {status === 'failed' && <p role="alert">Sign-in failed. Check your details and email verification.</p>}
    {status === 'reset' && <p role="status">Password updated. Sign in with your new password.</p>}
    {status === 'google' && <p role="alert">Google sign-in could not be completed.</p>}
    <form className="eq-stack" action={signIn}>
      {gameDestination(returnTo) && <input type="hidden" name="returnTo" value={returnTo} />}
      <label className="eq-field">Email<input className="eq-control" name="email" type="email" autoComplete="email" required /></label>
      <PasswordField current />
      <button className="eq-btn eq-btn--primary">Sign in</button>
    </form>
    <div className="eq-auth-links">
      <Link href="/forgot-password">Forgot your password?</Link>
      <Link href="/register">Create a test account</Link>
    </div>
    <GoogleSignInOption />
  </>;
}
