import { notFound, redirect } from 'next/navigation';
import { localAuthOrigin } from './local';
import { authClient } from './server';

export async function accountSession(writable = false) {
  if (!localAuthOrigin()) notFound();
  const client = await authClient(writable);
  const { data: { user }, error } = await client.auth.getUser();
  if (error || !user?.email_confirmed_at) redirect('/sign-in');
  return { client, user };
}

export async function profileSession() {
  const account = await accountSession();
  const { data: profile, error } = await account.client.from('profiles')
    .select('display_name,avatar_id').eq('user_id', account.user.id).maybeSingle();
  if (error) throw Error('Profile could not be loaded');
  if (!profile) redirect('/account/onboarding');
  const { data: teacher, error: teacherError } = await account.client.from('teacher_profiles')
    .select('organisation_name').eq('user_id', account.user.id).maybeSingle();
  if (teacherError) throw Error('Teacher access could not be loaded');
  return { ...account, profile, teacher };
}
