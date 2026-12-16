import { Suspense } from 'react';
import { cookies } from 'next/headers';
import Link from 'next/link';
import { validEmail } from '@/lib/auth/verification';
import { localAuthCookie, localAuthOrigin } from '@/lib/auth/local';
import { notFound } from 'next/navigation';
import { resendVerification } from '../actions';

const messages = {
  invalid: 'This link could not be verified. It may have expired or already been used.',
  address: 'Enter a valid email address.',
  wait: 'Wait briefly before requesting another confirmation link.',
  delivery: 'Mailpit could not receive the message. Try again shortly.',
  retry: 'If this address needs verification, check Mailpit for a new link.',
} as const;

export default function VerifyEmail(props: { searchParams: Promise<{ status?: string }> }) {
  return <Suspense fallback={<p role="status">Loading…</p>}><VerifyEmailContent {...props} /></Suspense>;
}

async function VerifyEmailContent({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  const { status } = await searchParams;
  const origin = localAuthOrigin();
  if (!origin) notFound();
  const email = validEmail((await cookies()).get(localAuthCookie(origin, 'verification-email'))?.value ?? '');
  const message = status && Object.hasOwn(messages, status) ? messages[status as keyof typeof messages] : null;
  return <>
    <header className="eq-auth-heading">
      <h1 className="eq-heading">Verify your email</h1>
      {email && <p className="eq-verification-address">{email}</p>}
      <p>Open your local Mailpit inbox and use the latest confirmation link.</p>
    </header>
    {message && <p role={status === 'retry' ? 'status' : 'alert'}>{message}</p>}
    <form className="eq-stack" action={resendVerification}>
      <label className="eq-field">Email<input className="eq-control" name="email" type="email"
        autoComplete="email" maxLength={254} required defaultValue={email ?? ''} /></label>
      <button className="eq-btn eq-btn--primary">Resend confirmation link</button>
    </form>
    <div className="eq-auth-links"><Link href="/sign-in">Go to sign in</Link><Link href="/register">Use a different email</Link></div>
  </>;
}
