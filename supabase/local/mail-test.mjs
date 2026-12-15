import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { randomUUID } from 'node:crypto';
import { setTimeout as delay } from 'node:timers/promises';
import { createClient } from '@supabase/supabase-js';

const origin = 'http://127.0.0.1:56631';
const inbox = 'http://127.0.0.1:56624/api/v1';
const callback = origin + '/auth/confirm';

async function messages(email) {
  const response = await fetch(inbox + '/messages', { signal: AbortSignal.timeout(5000) });
  assert(response.ok, 'Mailpit inbox unavailable');
  return (await response.json()).messages.filter(message => message.To.some(to => to.Address === email));
}

async function linkFor(email, type, subject, previousLink) {
  for (let attempt = 0; attempt < 20; attempt++) {
    const matching = (await messages(email)).filter(item => item.Subject === subject);
    if (matching.length) {
      const [message] = matching;
      const response = await fetch(inbox + '/message/' + encodeURIComponent(message.ID));
      assert(response.ok, 'Captured message unavailable');
      const { HTML } = await response.json();
      const href = HTML.match(/href="([^"]+)"/)?.[1];
      assert(href, 'Template has no link');
      const link = new URL(href.replaceAll('&amp;', '&'));
      assert(link.origin === origin && link.pathname === '/auth/confirm' &&
        link.searchParams.get('type') === type && link.searchParams.get('token_hash'),
        'Template link does not target the expected local callback');
      if (link.href !== previousLink?.href) return link;
    }
    await delay(250);
  }
  throw Error('Expected message did not reach Mailpit: ' + JSON.stringify((await messages(email)).map(item => item.Subject)));
}

export async function verifyMail(url, key, mailpit) {
  assert.equal(url, 'http://127.0.0.1:56621');
  const app = spawn(process.execPath, ['node_modules/next/dist/bin/next', 'dev', '-H', '127.0.0.1', '-p', '56631'], {
    env: { PATH: process.env.PATH, HOME: process.env.HOME, NEXT_TELEMETRY_DISABLED: '1',
      EQ_LOCAL_AUTH_ORIGIN: origin, NEXT_PUBLIC_SUPABASE_URL: url, NEXT_PUBLIC_SUPABASE_ANON_KEY: key },
    stdio: 'ignore',
  });

  async function visit(input) {
    return fetch(input, { redirect: 'manual', signal: AbortSignal.timeout(30000) });
  }
  async function submit(path, fields, cookies = '') {
    const headers = cookies ? { Cookie: cookies } : {};
    const page = await fetch(origin + path, { headers, redirect: 'manual' });
    assert(page.ok, 'Expected Auth form unavailable');
    const action = (await page.text()).match(/name="(\$ACTION_ID_[^"]+)"/)?.[1];
    assert(action, 'Expected server action missing');
    const body = new FormData();
    body.set(action, '');
    for (const [name, value] of Object.entries(fields)) body.set(name, value);
    return fetch(origin + path, { method: 'POST', headers: { ...headers, Origin: origin }, body, redirect: 'manual' });
  }

  async function follow(link, expected) {
    const response = await visit(link);
    const location = response.headers.get('location');
    assert(location && new URL(location, origin).pathname === expected, 'Unexpected Auth callback destination');
    return response;
  }

  try {
    let ready;
    for (let attempt = 0; attempt < 40; attempt++) {
      assert(app.exitCode === null, 'Mail test application exited');
      ready = await visit(origin + '/sign-in').catch(() => null);
      if (ready?.ok) break;
      await delay(500);
    }
    assert(ready?.ok, 'Mail test application unavailable');
    const client = createClient(url, key, { auth: { autoRefreshToken: false, persistSession: false } });
    const email = `mail-${randomUUID()}@example.test`;
    const password = randomUUID();
    const signup = () => client.auth.signUp({ email, password, options: { emailRedirectTo: callback } });
    const recovery = () => client.auth.resetPasswordForEmail(email, { redirectTo: callback });
    const confirmationSubject = 'Confirm your EnglishQuest test account';
    const recoverySubject = 'Reset your EnglishQuest test password';

    mailpit.suspend();
    try {
      const failed = await signup();
      assert(failed.error?.status === 500, 'Signup did not report SMTP failure');
    } finally {
      await mailpit.resume();
    }
    assert.equal((await messages(email)).length, 0, 'Failed signup produced mail');
    const registered = await submit('/register', {
      email, password, confirmPassword: password, displayName: 'SMTP Test', accountType: 'player',
    });
    assert.equal(registered.headers.get('location'), '/verify-email', 'Registration retry failed');
    assert((await client.auth.signInWithPassword({ email, password })).error, 'Unconfirmed sign-in succeeded');
    const originalConfirmation = await linkFor(email, 'email', confirmationSubject);
    const throttled = await client.auth.resend({ type: 'signup', email, options: { emailRedirectTo: callback } });
    assert(throttled.error?.status === 429, 'Immediate confirmation resend was not throttled');
    await delay(2200);
    const resent = await submit('/verify-email', { email });
    assert.equal(resent.headers.get('location'), '/verify-email?status=retry', 'Confirmation resend failed');
    const confirmation = await linkFor(email, 'email', confirmationSubject, originalConfirmation);
    await follow(confirmation, '/account');
    await follow(confirmation, '/verify-email');
    assert(!(await client.auth.signInWithPassword({ email, password })).error, 'Confirmed sign-in failed');
    console.log('Confirmation delivery, SMTP failure, throttling, resend and one-time link passed');

    mailpit.suspend();
    try {
      const failed = await recovery();
      assert(failed.error?.status === 500, 'Recovery did not report SMTP failure');
    } finally {
      await mailpit.resume();
    }
    assert(!(await messages(email)).some(item => item.Subject === recoverySubject), 'Failed recovery produced mail');
    await delay(2200);
    const retried = await submit('/forgot-password', { email });
    assert.equal(retried.headers.get('location'), '/forgot-password?status=sent', 'Recovery retry failed');
    const reset = await linkFor(email, 'recovery', recoverySubject);
    const response = await follow(reset, '/reset-password');
    assert(response.headers.getSetCookie().some(cookie => cookie.startsWith('eq-recovery=')), 'Missing recovery cookie');
    await follow(reset, '/verify-email');
    const cookies = response.headers.getSetCookie().map(value => value.split(';')[0]).join('; ');
    const newPassword = randomUUID();
    const updated = await submit('/reset-password', { password: newPassword, confirmPassword: newPassword }, cookies);
    assert.equal(updated.headers.get('location'), '/sign-in?status=reset', 'Reset form failed');
    assert((await client.auth.signInWithPassword({ email, password })).error, 'Old password still works');
    assert(!(await client.auth.signInWithPassword({ email, password: newPassword })).error, 'New password did not work');
    console.log('Recovery delivery, SMTP failure, retry and one-time link passed');
  } finally {
    app.kill();
  }
}
