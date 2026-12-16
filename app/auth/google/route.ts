import { type NextRequest, NextResponse } from 'next/server';
import { authClient } from '@/lib/auth/server';
import { localAuthOrigin } from '@/lib/auth/local';

export async function GET(request: NextRequest) {
  const origin = localAuthOrigin();
  if (!origin) return new NextResponse(null, { status: 404 });
  const result = (path: string) => {
    const response = NextResponse.redirect(new URL(path, origin));
    response.headers.set('Cache-Control', 'private, no-store');
    response.headers.set('Referrer-Policy', 'no-referrer');
    return response;
  };
  const failure = () => result('/sign-in?status=google');
  const code = request.nextUrl.searchParams.get('code');
  if (!code || code.length > 1024 || request.nextUrl.searchParams.has('error')) return failure();

  const client = await authClient(true);
  const { data, error } = await client.auth.exchangeCodeForSession(code);
  if (error || !data.user?.email_confirmed_at) return failure();
  return result('/account');
}
