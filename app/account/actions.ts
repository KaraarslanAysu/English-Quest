'use server';

import { createClient } from '@supabase/supabase-js';
import { redirect } from 'next/navigation';
import { avatarFor } from '@/lib/auth/avatars';
import { localAuthOrigin } from '@/lib/auth/local';
import { accountSession } from '@/lib/auth/profile';

function field(data: FormData, key: string) {
  const value = data.get(key);
  return typeof value === 'string' ? value : '';
}

function profileFields(data: FormData) {
  const displayName = field(data, 'displayName').trim();
  const organisation = field(data, 'organisation').trim();
  if ([...displayName].length < 1 || [...displayName].length > 40 ||
      [...organisation].length > 100) return null;
  return { display_name: displayName, avatar_id: avatarFor(data.get('avatar')).id, organisation };
}

export async function onboard(data: FormData) {
  const { client, user } = await accountSession(true);
  const fields = profileFields(data);
  if (!fields) redirect('/account/onboarding?status=invalid');
  const { organisation, ...profile } = fields;
  const { error } = await client.from('profiles').upsert({ user_id: user.id, ...profile }, { ignoreDuplicates: true });
  if (error) redirect('/account/onboarding?status=failed');
  if (data.get('teacher') === 'yes') {
    const { error: teacherError } = await client.from('teacher_profiles').upsert({
      user_id: user.id, organisation_name: organisation || null,
    }, { ignoreDuplicates: true });
    if (teacherError) redirect('/account/onboarding?status=failed');
  }
  redirect('/account');
}

export async function editProfile(data: FormData) {
  const { client, user } = await accountSession(true);
  const fields = profileFields(data);
  if (!fields) redirect('/account/settings?status=invalid');
  const { organisation, ...profile } = fields;
  const { error } = await client.from('profiles').update(profile).eq('user_id', user.id);
  if (error) redirect('/account/settings?status=failed');
  if (data.has('organisation')) {
    const result = await client.from('teacher_profiles')
      .update({ organisation_name: organisation || null }).eq('user_id', user.id);
    if (result.error) redirect('/account/settings?status=failed');
  }
  redirect('/account/settings?status=saved');
}

export async function activateTeacher() {
  const { client, user } = await accountSession(true);
  const { error } = await client.from('teacher_profiles').upsert({ user_id: user.id }, { ignoreDuplicates: true });
  redirect(error ? '/account/settings?status=failed' : '/account/teacher');
}

async function reauthenticate(data: FormData, email: string | undefined, id: string) {
  if (!email || !field(data, 'currentPassword')) return false;
  const client = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  });
  const result = await client.auth.signInWithPassword({ email, password: field(data, 'currentPassword') });
  if (result.error) return false;
  await client.auth.signOut({ scope: 'local' });
  return result.data.user?.id === id;
}

export async function updateCredentials(data: FormData) {
  const { client, user } = await accountSession(true);
  if (!await reauthenticate(data, user.email, user.id)) redirect('/account/settings?status=reauthenticate');
  const email = field(data, 'email').trim();
  const password = field(data, 'password');
  const changes = email && !password ? { email }
    : !email && password.length >= 12 && password === field(data, 'confirmPassword') ? { password } : null;
  if (!changes) redirect('/account/settings?status=invalid');
  const origin = localAuthOrigin();
  const { error } = await client.auth.updateUser(changes, { emailRedirectTo: origin + '/auth/confirm' });
  redirect(error ? '/account/settings?status=failed' :
    'email' in changes ? '/account/settings?status=email-pending' : '/account/settings?status=saved');
}

export async function deleteLocalAccount(data: FormData) {
  const { client, user } = await accountSession(true);
  const key = process.env.EQ_LOCAL_AUTH_ADMIN_KEY;
  if (!key || field(data, 'confirmation') !== 'DELETE' ||
      !await reauthenticate(data, user.email, user.id)) redirect('/account/settings?status=reauthenticate');

  const admin = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, key, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  });
  const { error } = await admin.auth.admin.deleteUser(user.id);
  if (error) redirect('/account/settings?status=failed');
  await client.auth.signOut({ scope: 'local' });
  redirect('/sign-in');
}
