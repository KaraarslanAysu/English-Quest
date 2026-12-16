import { createServerClient } from '@supabase/ssr';
import { NextResponse, type NextRequest } from 'next/server';
import { localAuthCookie, localAuthOrigin } from '@/lib/auth/local';

export async function proxy(request: NextRequest) {
  const origin = localAuthOrigin();
  if (!origin || request.headers.get('host') !== new URL(origin).host) {
    return request.nextUrl.pathname === '/' ? NextResponse.next() : new NextResponse(null, { status: 404 });
  }

  let response = NextResponse.next({ request });
  const client = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookieOptions: { name: localAuthCookie(origin, 'session'), httpOnly: true },
      cookies: {
        getAll: () => request.cookies.getAll(),
        setAll: (updates, headers) => {
          for (const { name, value } of updates) request.cookies.set(name, value);
          response = NextResponse.next({ request });
          for (const { name, value, options } of updates) response.cookies.set(name, value, options);
          for (const [name, value] of Object.entries(headers ?? {})) response.headers.set(name, value);
        },
      },
    },
  );
  if (!request.nextUrl.pathname.startsWith('/auth/')) await client.auth.getClaims();
  response.headers.set('Cache-Control', 'private, no-store');
  return response;
}

export const config = {
  matcher: ['/', '/hub', '/account/:path*', '/auth/:path*', '/sign-in', '/register', '/verify-email', '/forgot-password', '/reset-password'],
};
