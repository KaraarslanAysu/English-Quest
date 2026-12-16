import assert from 'node:assert/strict';

const app = 'http://127.0.0.1:56631';
const api = 'http://127.0.0.1:56621';
const request = (url, options) => fetch(url, { redirect: 'manual', signal: AbortSignal.timeout(10000), ...options });

const page = await request(app + '/sign-in');
const html = await page.text();
const form = [...html.matchAll(/<form\b[^>]*>.*?<\/form>/gs)].find(match => match[0].includes('Continue with Google'));
const action = form?.[0].match(/name="(\$ACTION_ID_[^"]+)"/)?.[1];
assert(action, 'Google sign-in form unavailable');
const body = new FormData();
body.set(action, '');
const initiation = await request(app + '/sign-in', { method: 'POST', headers: { Origin: app }, body });
assert.equal(initiation.status, 303);
const google = new URL(initiation.headers.get('location'));
assert(google.searchParams.get('prompt') === 'select_account', 'Google account selection was not requested');
assert(google.origin === 'https://accounts.google.com' && google.searchParams.get('redirect_uri') === api + '/auth/v1/callback',
  'Unexpected Google authorization destination');
assert(initiation.headers.getSetCookie().some(cookie => cookie.includes('code-verifier') && /HttpOnly/i.test(cookie)),
  'HttpOnly PKCE verifier unavailable');
const state = google.searchParams.get('state');
assert(state, 'OAuth state unavailable');

for (const [params, size] of [
  [{ state, error: 'access_denied' }, 12000],
  [{ state: '00000000-0000-4000-8000-000000000000', code: 'synthetic' }, 16000],
]) {
  const callback = await request(api + '/auth/v1/callback?' + new URLSearchParams(params), {
    headers: { Cookie: 'fixture=' + 'a'.repeat(size) },
  });
  assert([302, 303].includes(callback.status), 'OAuth callback did not reach Supabase Auth');
  const next = new URL(callback.headers.get('location'));
  assert(next.origin === app && (next.pathname === '/' || next.pathname === '/auth/google'), 'Unexpected Auth redirect');
  const handled = await request(next);
  assert(handled.headers.has('location') &&
    new URL(handled.headers.get('location'), app).href === app + '/sign-in?status=google', 'Expected the friendly sign-in error');
}

const oversized = await request(api + '/auth/v1/callback', { headers: { Cookie: 'fixture=' + 'a'.repeat(35000) } });
assert.equal(oversized.status, 400, 'Gateway accepted a header beyond its configured limit');
const friendly = await request(app + '/sign-in?status=google');
assert((await friendly.text()).includes('Google sign-in could not be completed.'), 'The sign-in error did not render');
console.log('OAuth callback, PKCE initiation, friendly errors and gateway header limit passed');
