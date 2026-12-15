import { gameDestination } from '@/lib/auth/destinations';
import Link from 'next/link';
import { signIn } from '../actions';
import { googleAvailable } from '@/lib/auth/provider';
import { signInWithGoogle } from '../actions';
import { PasswordField } from '../fields';

export default async function SignIn({ searchParams }: { searchParams: Promise<{ status?: string; returnTo?: string }> }) {
  const { status, returnTo } = await searchParams;
  return <>
    <h1 className="eq-heading">Sign in</h1>
    {status === 'failed' && <p role="alert">Sign-in failed. Check your details and email verification.</p>}
    {status === 'reset' && <p role="status">Password updated. Sign in with your new password.</p>}
    {status === 'google' && <p role="alert">Google sign-in could not be completed.</p>}
    <form className="eq-stack" action={signIn}>
      {gameDestination(returnTo) && <input type="hidden" name="returnTo" value={returnTo} />}
      <label className="eq-field">Email<input className="eq-control" name="email" type="email" autoComplete="email" required /></label>
      <PasswordField current />
      <button className="eq-btn eq-btn--primary">Sign in</button>
    </form>
    <Link href="/forgot-password">Forgot your password?</Link>
    <Link href="/register">Create a local test account</Link>
    {await googleAvailable() && <form action={signInWithGoogle}><button className="eq-btn eq-btn--secondary">Continue with Google</button></form>}
  </>;
}
