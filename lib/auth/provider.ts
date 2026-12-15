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
