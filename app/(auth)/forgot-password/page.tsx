import { Suspense } from 'react';
import { recover } from '../actions';

export default function ForgotPassword(props: { searchParams: Promise<{ status?: string }> }) {
  return <Suspense fallback={<p role="status">Loading…</p>}><ForgotPasswordContent {...props} /></Suspense>;
}

async function ForgotPasswordContent({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  const { status } = await searchParams;
  return <>
    <h1 className="eq-heading">Recover your account</h1>
    {status === 'sent' && <p role="status">If an eligible account exists, check your inbox for a recovery link.</p>}
    {status === 'expired' && <p role="alert">Request a new recovery link to continue.</p>}
    <form className="eq-stack" action={recover}>
      <label className="eq-field">Email<input className="eq-control" name="email" type="email" autoComplete="email" required /></label>
      <button className="eq-btn eq-btn--primary">Request recovery link</button>
    </form>
  </>;
}
