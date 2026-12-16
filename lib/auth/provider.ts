import { connection } from 'next/server';
import { localAuthOrigin } from './local';

export async function googleAvailable() {
  if (!localAuthOrigin()) return false;
  await connection();
  try {
    const response = await fetch(process.env.NEXT_PUBLIC_SUPABASE_URL + '/auth/v1/settings', {
      headers: { apikey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY! },
      cache: 'no-store', signal: AbortSignal.timeout(3000),
    });
    return response.ok && (await response.json()).external?.google === true;
  } catch {
    return false;
  }
}

export async function googleAuthorizationRedirect(url: string, api: string, origin: string) {
  try {
    const authorize = new URL(url);
    if (authorize.origin !== api || authorize.username || authorize.password ||
        authorize.pathname !== '/auth/v1/authorize' || authorize.searchParams.get('provider') !== 'google' ||
        authorize.searchParams.get('redirect_to') !== origin + '/auth/google' ||
        authorize.searchParams.get('code_challenge_method') !== 's256' ||
        !/^[\w-]{43}$/.test(authorize.searchParams.get('code_challenge') ?? '')) return null;

    // Let Auth generate OAuth state without forwarding browser cookies to Kong.
    const response = await fetch(authorize, {
      redirect: 'manual', cache: 'no-store', signal: AbortSignal.timeout(5000),
    });
    const location = response.headers.get('location');
    if (response.status !== 302 || !location) return null;
    const google = new URL(location);
    if (google.origin !== 'https://accounts.google.com' || google.username || google.password ||
        google.pathname !== '/o/oauth2/v2/auth' || !google.searchParams.get('state') ||
        google.searchParams.get('redirect_uri') !== api + '/auth/v1/callback') return null;
    return google.href;
  } catch {
    return null;
  }
}
