import { notFound, redirect } from 'next/navigation';
import { signOut } from '../(auth)/actions';
import { authClient } from '@/lib/auth/server';
import { localAuthOrigin } from '@/lib/auth/local';

export default async function Account() {
  if (!localAuthOrigin()) notFound();
  const client = await authClient();
  const { data: { user }, error } = await client.auth.getUser();
  if (error || !user?.email_confirmed_at) redirect('/sign-in');
  return <main className="eq-container eq-stack">
    <h1 className="eq-heading">Test account</h1>
    <p>Your local email has been verified.</p>
    <form action={signOut}><button className="eq-btn eq-btn--primary">Sign out</button></form>
  </main>;
}
