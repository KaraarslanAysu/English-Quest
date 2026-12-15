import { Suspense } from 'react';
import Link from 'next/link';
import GoogleSignInOption from '../google-option';
import RegistrationForm from '../registration-form';

export default function Register(props: { searchParams: Promise<{ status?: string }> }) {
  return <Suspense fallback={<p role="status">Loading…</p>}><RegisterContent {...props} /></Suspense>;
}

async function RegisterContent({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  const { status } = await searchParams;
  return <>
    <header className="eq-auth-heading">
      <h1 className="eq-heading">Create a test account</h1>
      <p>Choose how you want to play. You can enable Teacher Space later.</p>
    </header>
    {status === 'invalid' && <p role="alert">Check the name fields and confirm your password.</p>}
    {status === 'unavailable' && <p role="alert">Registration requires email confirmation on this test server.</p>}
    <RegistrationForm />
    <GoogleSignInOption />
    <div className="eq-auth-links"><Link href="/sign-in">Already registered? Sign in</Link></div>
  </>;
}
