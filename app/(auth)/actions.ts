'use server';

import { gameDestination } from '@/lib/auth/destinations';
import { redirect, notFound } from 'next/navigation';
import { authClient } from '@/lib/auth/server';
import { localAuthOrigin } from '@/lib/auth/local';

function field(data: FormData, key: string) {
  const value = data.get(key);
  return typeof value === 'string' ? value : '';
}

export async function signIn(data: FormData) {
  if (!localAuthOrigin()) notFound();
  const client = await authClient(true);
  const { error } = await client.auth.signInWithPassword({
    email: field(data, 'email').trim(),
    password: field(data, 'password'),
  });
  const game = gameDestination(data.get('returnTo'));
  redirect(error ? '/sign-in?status=failed' + (game ? '&returnTo=' + encodeURIComponent(game) : '') : game ?? '/account');
}

export async function register(data: FormData) {
  const origin = localAuthOrigin();
  if (!origin) notFound();
  const displayName = field(data, 'displayName').trim();
  const teacher = field(data, 'accountType') === 'teacher';
  const organisation = teacher ? field(data, 'organisation').trim() : '';
  const password = field(data, 'password');

  if ([...displayName].length < 1 || [...displayName].length > 40 ||
      [...organisation].length > 100 || password.length < 12 ||
      password !== field(data, 'confirmPassword')) redirect('/register?status=invalid');

  // The local Auth server must explicitly advertise email confirmation.
  const settings = await fetch(process.env.NEXT_PUBLIC_SUPABASE_URL + '/auth/v1/settings', {
    headers: { apikey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY! },
    cache: 'no-store',
    signal: AbortSignal.timeout(5000),
  }).then(async response => response.ok ? response.json() : null).catch(() => null);
  if (settings?.mailer_autoconfirm !== false) redirect('/register?status=unavailable');

  const client = await authClient(true);
  await client.auth.signUp({
    email: field(data, 'email').trim(),
    password,
    options: { emailRedirectTo: origin + '/auth/confirm',
      data: { display_name: displayName, onboarding_choice: teacher ? 'teacher' : 'player',
        ...(organisation ? { organisation_name: organisation } : {}) } },
  });
  redirect('/verify-email');
}

export async function resendVerification(data: FormData) {
  const origin = localAuthOrigin();
  if (!origin) notFound();
  const client = await authClient(true);
  await client.auth.resend({
    type: 'signup',
    email: field(data, 'email').trim(),
    options: { emailRedirectTo: origin + '/auth/confirm' },
  });
  redirect('/verify-email?status=retry');
}

export async function recover(data: FormData) {
  const origin = localAuthOrigin();
  if (!origin) notFound();
  const client = await authClient(true);
  await client.auth.resetPasswordForEmail(field(data, 'email').trim(), {
    redirectTo: origin + '/auth/confirm',
  });
  redirect('/forgot-password?status=sent');
}

export async function signOut() {
  if (!localAuthOrigin()) notFound();
  const client = await authClient(true);
  const { error } = await client.auth.signOut({ scope: 'local' });
  redirect(error ? '/account?status=failed' : '/sign-in');
}

export async function resetPassword(data: FormData) {
  if (!localAuthOrigin()) notFound();
  const { cookies } = await import('next/headers');
  const { createHash } = await import('node:crypto');
  const cookieStore = await cookies();
  const client = await authClient(true);
  const { data: identity, error: identityError } = await client.auth.getUser();
  const { data: sessionData } = await client.auth.getSession();
  const token = sessionData.session?.access_token;
  if (identityError || !identity.user || !token ||
      createHash('sha256').update(token).digest('hex') !== cookieStore.get('eq-recovery')?.value) {
    redirect('/forgot-password?status=expired');
  }
  const password = field(data, 'password');
  if (password.length < 12 || password !== field(data, 'confirmPassword')) {
    redirect('/reset-password?status=invalid');
  }
  const { error } = await client.auth.updateUser({ password });
  if (error) redirect('/reset-password?status=failed');
  cookieStore.delete('eq-recovery');
  const { error: signOutError } = await client.auth.signOut({ scope: 'global' });
  redirect(signOutError ? '/account?status=failed' : '/sign-in?status=reset');
}

export async function signInWithGoogle() {
  const origin = localAuthOrigin();
  if (!origin) notFound();
  const client = await authClient(true);
  const { data, error } = await client.auth.signInWithOAuth({
    provider: 'google',
    options: { redirectTo: origin + '/auth/google', skipBrowserRedirect: true },
  });
  if (error || !data.url) redirect('/sign-in?status=google');
  const target = new URL(data.url);
  if (target.origin !== process.env.NEXT_PUBLIC_SUPABASE_URL ||
      target.pathname !== '/auth/v1/authorize') redirect('/sign-in?status=google');
  redirect(target.toString());
}
