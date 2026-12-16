'use server';

import { minimumPasswordLength } from '@/lib/auth/password';

import { createClient, type User } from '@supabase/supabase-js';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { avatarFor } from '@/lib/auth/avatars';
import { validEmail } from '@/lib/auth/verification';
import { localAuthOrigin } from '@/lib/auth/local';
import { workspacePath, type Workspace } from '@/lib/auth/workspace';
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
  const { data: created, error } = await client.from('profiles')
    .upsert({ user_id: user.id, ...profile }, { ignoreDuplicates: true }).select('user_id').maybeSingle();
  if (error) redirect('/account/onboarding?status=failed');
  if (!created) redirect('/account');
  if (data.get('teacher') === 'yes') {
    const { error: teacherError } = await client.from('teacher_profiles').upsert({
      user_id: user.id, organisation_name: organisation || null,
    }, { ignoreDuplicates: true });
    if (teacherError) redirect('/account/settings?status=failed#teacher-space');
    const { error: preferenceError } = await client.auth.updateUser({ data: { active_workspace: 'teacher' } });
    if (preferenceError) redirect('/account/settings?status=failed#teacher-space');
  }
  redirect('/account');
}

export async function editProfile(data: FormData) {
  const { client, user } = await accountSession(true);
  if (data.get('section') === 'teacher') {
    const organisation = field(data, 'organisation').trim();
    if ([...organisation].length > 100) redirect('/account/settings?status=invalid#teacher-space');
    const result = await client.from('teacher_profiles')
      .update({ organisation_name: organisation || null }).eq('user_id', user.id).select('user_id').single();
    redirect(result.error ? '/account/settings?status=failed#teacher-space' : '/account/settings?status=saved#teacher-space');
  }
  const fields = profileFields(data);
  if (!fields) redirect('/account/settings?status=invalid');
  const { display_name, avatar_id } = fields;
  const { error } = await client.from('profiles').update({ display_name, avatar_id }).eq('user_id', user.id);
  if (error) redirect('/account/settings?status=failed');
  redirect('/account/settings?status=saved');
}

export async function switchWorkspace(workspace: Workspace) {
  const { client, user } = await accountSession(true);
  if (workspace !== 'player' && workspace !== 'teacher') redirect('/account');
  if (workspace === 'teacher') {
    const { data: teacher, error } = await client.from('teacher_profiles')
      .select('user_id').eq('user_id', user.id).maybeSingle();
    if (error || !teacher) redirect('/account/settings?status=teacher-required#teacher-space');
  }
  const { error } = await client.auth.updateUser({ data: { active_workspace: workspace } });
  redirect(error ? '/account/settings?status=failed' : workspacePath(workspace) + '?status=workspace-' + workspace);
}

export async function activateTeacher() {
  const { client, user } = await accountSession(true);
  const { error } = await client.from('teacher_profiles').upsert({ user_id: user.id }, { ignoreDuplicates: true });
  if (!error) revalidatePath('/', 'layout');
  redirect('/account/settings?status=' + (error ? 'failed' : 'teacher-enabled') + '#teacher-space');
}

async function reauthenticate(data: FormData, user: User) {
  const { email, id, identities } = user;
  // Provider-only identities require a separate, recent provider proof for sensitive changes.
  if (!identities?.some(identity => identity.provider === 'email')) return false;
  if (!email || !field(data, 'currentPassword')) return false;
  const client = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  });
  const result = await client.auth.signInWithPassword({ email, password: field(data, 'currentPassword') });
  if (result.error) return false;
  await client.auth.signOut({ scope: 'local' });
  return result.data.user?.id === id;
}

function securityResult(status: string): never {
  redirect('/account/settings?status=' + status + '#security');
}

export async function updateEmail(data: FormData) {
  const { client, user } = await accountSession(true);
  const email = validEmail(field(data, 'email'));
  if (!email || email.toLowerCase() === user.email?.toLowerCase()) securityResult('invalid');
  if (!await reauthenticate(data, user)) securityResult('reauthenticate');
  const { error } = await client.auth.updateUser({ email }, { emailRedirectTo: localAuthOrigin() + '/auth/confirm?flow=email-change' });
  securityResult(error ? 'failed' : 'email-pending');
}

export async function updatePassword(data: FormData) {
  const { client, user } = await accountSession(true);
  const password = field(data, 'password');
  if (password.length < minimumPasswordLength || password !== field(data, 'confirmPassword')) securityResult('invalid');
  if (!await reauthenticate(data, user)) securityResult('reauthenticate');
  const { error } = await client.auth.updateUser({ password });
  securityResult(error ? 'failed' : 'saved');
}

export async function deleteLocalAccount(data: FormData) {
  const { client, user } = await accountSession(true);
  const key = process.env.EQ_LOCAL_AUTH_ADMIN_KEY;
  if (!key || field(data, 'confirmation') !== 'DELETE' ||
      !await reauthenticate(data, user)) redirect('/account/settings?status=reauthenticate');

  const admin = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, key, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  });
  const { error } = await admin.auth.admin.deleteUser(user.id);
  if (error) redirect('/account/settings?status=failed');
  await client.auth.signOut({ scope: 'local' });
  redirect('/sign-in');
}
