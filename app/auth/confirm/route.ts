import { createHash } from 'node:crypto';
import { NextResponse, type NextRequest } from 'next/server';
import { authClient } from '@/lib/auth/server';
import { localAuthCookie, localAuthOrigin } from '@/lib/auth/local';

export async function GET(request: NextRequest) {
  const origin = localAuthOrigin();
  if (!origin) return new NextResponse(null, { status: 404 });

  const hash = request.nextUrl.searchParams.get('token_hash');
  const type = request.nextUrl.searchParams.get('type');
  const emailChange = request.nextUrl.searchParams.get('flow') === 'email-change';
  const redirect = (path: string) => {
    const response = NextResponse.redirect(new URL(path, origin));
    response.headers.set('Referrer-Policy', 'no-referrer');
    response.headers.set('Cache-Control', 'private, no-store');
    return response;
  };
  const failure = () => redirect(emailChange ? '/account/settings?status=failed#security' : '/verify-email?status=invalid');
  const code = request.nextUrl.searchParams.get('code');
  if (code && !hash && code.length <= 1024) {
    const client = await authClient(true);
    const { error } = await client.auth.exchangeCodeForSession(code);
    return error ? failure() : redirect('/account/settings?status=email-changed#security');
  }
  if (emailChange && !hash && !code && !request.nextUrl.searchParams.has('error')) {
    return redirect('/account/settings?status=email-pending#security');
  }
  if (!hash || hash.length > 256 || (type !== 'email' && type !== 'recovery')) return failure();

  const client = await authClient(true);
  const { data, error } = await client.auth.verifyOtp({ token_hash: hash, type });
  if (error || !data.session) return failure();

  const recovery = type === 'recovery';
  const response = redirect(recovery ? '/reset-password' : '/account');
  if (!recovery) response.cookies.delete(localAuthCookie(origin, 'verification-email'));
  if (recovery) {
    response.cookies.set(localAuthCookie(origin, 'recovery'), createHash('sha256').update(data.session.access_token).digest('hex'), {
      httpOnly: true, sameSite: 'strict', path: '/', maxAge: 300,
    });
  }
  return response;
}
