import { Suspense } from 'react';
import Link from 'next/link';
import { resendVerification } from '../actions';

export default function VerifyEmail(props: { searchParams: Promise<{ status?: string }> }) {
  return <Suspense fallback={<p role="status">Loading…</p>}><VerifyEmailContent {...props} /></Suspense>;
}

async function VerifyEmailContent({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  return <>
    <h1 className="eq-heading">Verify your email</h1>
    {(await searchParams).status === 'invalid'
      ? <p role="alert">This link could not be verified. Request a new link.</p>
      : <p role="status">Check your inbox if a confirmation link was sent. Wait briefly before trying again.</p>}
    <form className="eq-stack" action={resendVerification}>
      <label className="eq-field">Email<input className="eq-control" name="email" type="email" autoComplete="email" required /></label>
      <button className="eq-btn eq-btn--primary">Resend confirmation link</button>
    </form>
    <Link href="/sign-in">Go to sign in</Link>
    <Link href="/forgot-password">Request password recovery</Link>
  </>;
}
