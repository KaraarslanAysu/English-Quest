'use server';

import { minimumPasswordLength } from '@/lib/auth/password';

import { cookies } from 'next/headers';
import { validEmail } from '@/lib/auth/verification';
import { gameDestination } from '@/lib/auth/destinations';
import { redirect, notFound } from 'next/navigation';
import { authClient } from '@/lib/auth/server';
import { localAuthCookie, localAuthOrigin } from '@/lib/auth/local';
import { googleAuthorizationRedirect } from '@/lib/auth/provider';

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

function verificationStatus(error: { status?: number }) {
  if (error.status === 429) return 'wait';
  if (!error.status || error.status >= 500) return 'delivery';
  // Keep the response generic for address-specific outcomes.
  return 'retry';
}

async function rememberVerificationEmail(origin: string, email: string) {
  (await cookies()).set(localAuthCookie(origin, 'verification-email'), email, {
    httpOnly: true, sameSite: 'lax', path: '/', maxAge: 1800,
  });
}

export async function register(data: FormData) {
  const origin = localAuthOrigin();
  if (!origin) notFound();
  const email = validEmail(field(data, 'email'));
  const displayName = field(data, 'displayName').trim();
  const teacher = field(data, 'accountType') === 'teacher';
  const organisation = teacher ? field(data, 'organisation').trim() : '';
  const password = field(data, 'password');

  if (!email || [...displayName].length < 1 || [...displayName].length > 40 ||
      [...organisation].length > 100 || password.length < minimumPasswordLength ||
      password !== field(data, 'confirmPassword')) redirect('/register?status=invalid');

  // The local Auth server must explicitly advertise email confirmation.
  const settings = await fetch(process.env.NEXT_PUBLIC_SUPABASE_URL + '/auth/v1/settings', {
    headers: { apikey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY! },
    cache: 'no-store',
    signal: AbortSignal.timeout(5000),
  }).then(async response => response.ok ? response.json() : null).catch(() => null);
  if (settings?.mailer_autoconfirm !== false) redirect('/register?status=unavailable');

  const client = await authClient(true);
  const { error } = await client.auth.signUp({
    email,
    password,
    options: { emailRedirectTo: origin + '/auth/confirm',
      data: { display_name: displayName, onboarding_choice: teacher ? 'teacher' : 'player',
        ...(organisation ? { organisation_name: organisation } : {}) } },
  });
  await rememberVerificationEmail(origin, email);
  redirect(error ? '/verify-email?status=' + verificationStatus(error) : '/verify-email');
}

export async function resendVerification(data: FormData) {
  const origin = localAuthOrigin();
  if (!origin) notFound();
  const email = validEmail(field(data, 'email'));
  if (!email) redirect('/verify-email?status=address');
  await rememberVerificationEmail(origin, email);
  const client = await authClient(true);
  const { error } = await client.auth.resend({
    type: 'signup',
    email,
    options: { emailRedirectTo: origin + '/auth/confirm' },
  });
  redirect('/verify-email?status=' + (error ? verificationStatus(error) : 'retry'));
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
  const origin = localAuthOrigin();
  if (!origin) notFound();
  const recoveryCookie = localAuthCookie(origin, 'recovery');
  const { createHash } = await import('node:crypto');
  const cookieStore = await cookies();
  const client = await authClient(true);
  const { data: identity, error: identityError } = await client.auth.getUser();
  const { data: sessionData } = await client.auth.getSession();
  const token = sessionData.session?.access_token;
  if (identityError || !identity.user || !token ||
      createHash('sha256').update(token).digest('hex') !== cookieStore.get(recoveryCookie)?.value) {
    redirect('/forgot-password?status=expired');
  }
  const password = field(data, 'password');
  if (password.length < minimumPasswordLength || password !== field(data, 'confirmPassword')) {
    redirect('/reset-password?status=invalid');
  }
  const { error } = await client.auth.updateUser({ password });
  if (error) redirect('/reset-password?status=failed');
  cookieStore.delete(recoveryCookie);
  const { error: signOutError } = await client.auth.signOut({ scope: 'global' });
  redirect(signOutError ? '/account?status=failed' : '/sign-in?status=reset');
}

export async function signInWithGoogle() {
  const origin = localAuthOrigin();
  if (!origin) notFound();
  const client = await authClient(true);
  const { data, error } = await client.auth.signInWithOAuth({
    provider: 'google',
    options: { redirectTo: origin + '/auth/google', skipBrowserRedirect: true, queryParams: { prompt: 'select_account' } },
  });
  if (error || !data.url) redirect('/sign-in?status=google');
  const target = await googleAuthorizationRedirect(data.url, process.env.NEXT_PUBLIC_SUPABASE_URL!, origin);
  redirect(target ?? '/sign-in?status=google');
}
