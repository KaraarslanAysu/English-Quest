import { createServerClient } from '@supabase/ssr';
import { connection } from 'next/server';
import { cookies } from 'next/headers';
import { notFound } from 'next/navigation';
import { localAuthCookie, localAuthOrigin } from './local';

export async function authClient(writable = false) {
  // The Auth SDK reads the clock while creating and using a session client.
  await connection();
  const origin = localAuthOrigin();
  if (!origin) notFound();
  const cookieStore = await cookies();
  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookieOptions: { name: localAuthCookie(origin, 'session'), httpOnly: true },
      cookies: {
        getAll: () => cookieStore.getAll(),
        setAll: (updates) => {
          if (writable) {
            for (const { name, value, options } of updates) cookieStore.set(name, value, options);
          }
        },
      },
    },
  );
}
