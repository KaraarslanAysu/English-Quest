import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';

export async function authClient(writable = false) {
  const cookieStore = await cookies();
  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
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
