import Link from 'next/link';
import { connection } from 'next/server';
import { authClient } from '@/lib/auth/server';
import { googleAvailable } from '@/lib/auth/provider';
import { Avatar } from './Avatar';
import SignInEntry from './SignInEntry';
import '@/app/account/account.css';

export default async function AccountNav() {
  await connection();
  const client = await authClient();
  const { data: { user } } = await client.auth.getUser();
  if (!user?.email_confirmed_at) return <div className="eq-account-nav-actions">
    <SignInEntry google={await googleAvailable()} /><Link href="/register" className="eq-btn eq-btn--primary eq-btn--sm">Register</Link>
  </div>;
  const { data } = await client.from('profiles').select('avatar_id').eq('user_id', user.id).maybeSingle();
  return <Link href="/account" className="eq-btn eq-btn--outline eq-btn--sm">
    <Avatar id={data?.avatar_id ?? 'default'} /> Account
  </Link>;
}
