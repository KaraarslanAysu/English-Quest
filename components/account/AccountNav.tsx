import Link from 'next/link';
import { authClient } from '@/lib/auth/server';
import { googleAvailable } from '@/lib/auth/provider';
import { activeWorkspace } from '@/lib/auth/workspace';
import AccountMenu from './AccountMenu';
import SignInEntry from './SignInEntry';

export default async function AccountNav({ home }: { home: boolean }) {
  const client = await authClient();
  const { data: { user } } = await client.auth.getUser();
  if (!user?.email_confirmed_at) return <div className="eq-account-nav-actions">
    {home && <Link href="/#games" className="eq-btn eq-btn--secondary eq-btn--sm eq-guest-start">Get started</Link>}
    <SignInEntry google={await googleAvailable()} />
    <Link href="/register" className="eq-btn eq-btn--primary eq-btn--sm">Register</Link>
  </div>;
  const [{ data: profile }, { data: teacher }] = await Promise.all([
    client.from('profiles').select('avatar_id,display_name').eq('user_id', user.id).maybeSingle(),
    client.from('teacher_profiles').select('user_id').eq('user_id', user.id).maybeSingle(),
  ]);
  return <AccountMenu avatar={profile?.avatar_id ?? 'default'} name={profile?.display_name ?? 'Your account'} teacher={Boolean(teacher)}
    workspace={activeWorkspace(user.user_metadata.active_workspace, Boolean(teacher))} />;
}
