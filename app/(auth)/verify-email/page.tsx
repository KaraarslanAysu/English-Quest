import Link from 'next/link';

export default async function VerifyEmail({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  return <>
    <h1 className="eq-heading">Verify your email</h1>
    {(await searchParams).status === 'invalid'
      ? <p role="alert">This link could not be verified. Request a new link.</p>
      : <p role="status">If verification is available, check your inbox for the confirmation link.</p>}
    <Link href="/sign-in">Go to sign in</Link>
    <Link href="/forgot-password">Request password recovery</Link>
  </>;
}
