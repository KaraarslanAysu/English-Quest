import { createHash } from 'node:crypto';
import { NextResponse, type NextRequest } from 'next/server';
import { authClient } from '@/lib/auth/server';
import { verificationEmailCookie } from '@/lib/auth/verification';
import { localAuthOrigin } from '@/lib/auth/local';

export async function GET(request: NextRequest) {
  const origin = localAuthOrigin();
  if (!origin) return new NextResponse(null, { status: 404 });

  const hash = request.nextUrl.searchParams.get('token_hash');
  const type = request.nextUrl.searchParams.get('type');
  const failure = () => {
    const response = NextResponse.redirect(new URL('/verify-email?status=invalid', origin));
    response.headers.set('Referrer-Policy', 'no-referrer');
    response.headers.set('Cache-Control', 'private, no-store');
    return response;
  };
  const code = request.nextUrl.searchParams.get('code');
  if (code && !hash && code.length <= 1024) {
    const client = await authClient(true);
    const { error } = await client.auth.exchangeCodeForSession(code);
    const response = NextResponse.redirect(new URL(error ? '/verify-email?status=invalid' : '/account/settings', origin));
    response.headers.set('Referrer-Policy', 'no-referrer');
    response.headers.set('Cache-Control', 'private, no-store');
    return response;
  }
  if (!hash || hash.length > 256 || (type !== 'email' && type !== 'recovery')) return failure();

  const client = await authClient(true);
  const { data, error } = await client.auth.verifyOtp({ token_hash: hash, type });
  if (error || !data.session) return failure();

  const recovery = type === 'recovery';
  const response = NextResponse.redirect(new URL(recovery ? '/reset-password' : '/account', origin));
  response.headers.set('Referrer-Policy', 'no-referrer');
  response.headers.set('Cache-Control', 'private, no-store');
  if (!recovery) response.cookies.delete(verificationEmailCookie);
  if (recovery) {
    response.cookies.set('eq-recovery', createHash('sha256').update(data.session.access_token).digest('hex'), {
      httpOnly: true, sameSite: 'strict', path: '/', maxAge: 300,
    });
  }
  return response;
}
