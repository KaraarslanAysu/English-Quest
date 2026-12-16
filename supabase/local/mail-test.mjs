import { assertPageRedirect } from './route-assertions.mjs';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { randomUUID } from 'node:crypto';
import { setTimeout as delay } from 'node:timers/promises';
import { createClient } from '@supabase/supabase-js';

const origin = 'http://127.0.0.1:56631';
const inbox = 'http://127.0.0.1:56624/api/v1';
const callback = origin + '/auth/confirm';

function sessionCookies(response, previous = '') {
  const cookies = new Map(previous.split('; ').filter(Boolean).map(pair => [pair.split('=')[0], pair]));
  for (const header of response.headers.getSetCookie()) {
    const pair = header.split(';')[0];
    cookies.set(pair.split('=')[0], pair);
  }
  return [...cookies.values()].join('; ');
}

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

async function emailChangeLink(email, api) {
  for (let attempt = 0; attempt < 20; attempt++) {
    for (const message of await messages(email)) {
      const response = await fetch(inbox + '/message/' + encodeURIComponent(message.ID));
      assert(response.ok, 'Captured message unavailable');
      const { HTML } = await response.json();
      for (const [, href] of HTML.matchAll(/href="([^"]+)"/g)) {
        const link = new URL(href.replaceAll('&amp;', '&'));
        if (link.searchParams.get('type') !== 'email_change') continue;
        assert(link.origin === api && link.pathname === '/auth/v1/verify', 'Unexpected email change link');
        return link;
      }
    }
    await delay(250);
  }
  throw Error('Secure email change message missing');
}

export async function verifyMail(url, key, mailpit, adminKey) {
  assert.equal(url, 'http://127.0.0.1:56621');
  const app = spawn(process.execPath, ['node_modules/next/dist/bin/next', 'dev', '-H', '127.0.0.1', '-p', '56631'], {
    env: { PATH: process.env.PATH, HOME: process.env.HOME, NEXT_TELEMETRY_DISABLED: '1',
      EQ_LOCAL_AUTH_ORIGIN: origin, EQ_LOCAL_AUTH_ADMIN_KEY: adminKey, NEXT_PUBLIC_SUPABASE_URL: url, NEXT_PUBLIC_SUPABASE_ANON_KEY: key },
    stdio: 'ignore',
  });

  async function visit(input) {
    return fetch(input, { redirect: 'manual', signal: AbortSignal.timeout(30000) });
  }
  async function submit(path, fields, cookies = '', marker) {
    const headers = cookies ? { Cookie: cookies } : {};
    const page = await fetch(origin + path, { headers, redirect: 'manual' });
    assert(page.ok, 'Expected Auth form unavailable');
    const html = await page.text();
    const form = marker ? [...html.matchAll(/<form\b[^>]*>.*?<\/form>/gs)]
      .find(match => match[0].includes(marker))?.[0] : html;
    const action = form?.match(/name="(\$ACTION_ID_[^"]+)"/)?.[1];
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
    const confirmed = await follow(confirmation, '/account');
    const accountCookies = sessionCookies(confirmed);
    const onboarding = await submit('/account/onboarding', {
      displayName: 'Mail Test Player', avatar: 'nova',
    }, accountCookies, 'name="displayName"');
    assert.equal(onboarding.headers.get('location'), '/account');
    const accountHeaders = { Cookie: accountCookies };
    await assertPageRedirect(await fetch(origin + '/account/onboarding', { headers: accountHeaders, redirect: 'manual' }), '/account');
    await assertPageRedirect(await fetch(origin + '/account/teacher', { headers: accountHeaders, redirect: 'manual' }), '/account/player');
    const activated = await submit('/account/settings', {}, accountCookies, 'Confirm activation');
    assert.equal(activated.headers.get('location'), '/account/settings?status=teacher-enabled#teacher-space');
    await assertPageRedirect(await fetch(origin + '/account', { headers: accountHeaders, redirect: 'manual' }), '/');
    const organisation = await submit('/account/settings', { section: 'teacher', organisation: 'Test Organisation' },
      accountCookies, 'name="organisation"');
    assert.equal(organisation.headers.get('location'), '/account/settings?status=saved#teacher-space');
    const teacherPage = await fetch(origin + '/account/teacher', { headers: { Cookie: accountCookies } });
    assert(teacherPage.ok && (await teacherPage.text()).includes('Test Organisation'), 'Teacher profile not visible');
    const edited = await submit('/account/settings', { displayName: 'Revised Player', avatar: 'otter' },
      accountCookies, 'name="displayName"');
    assert.equal(edited.headers.get('location'), '/account/settings?status=saved');
    const home = await fetch(origin + '/', { headers: { Cookie: accountCookies } });
    assert(home.ok && (await home.text()).includes('Explore Games'), 'Homepage catalogue unavailable');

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
    assert(response.headers.getSetCookie().some(cookie => /^eq-56631-recovery=.*; HttpOnly; SameSite=strict/i.test(cookie)),
      'Missing protected recovery cookie');
    await follow(reset, '/verify-email');
    const cookies = response.headers.getSetCookie().map(value => value.split(';')[0]).join('; ');
    const newPassword = randomUUID();
    const updated = await submit('/reset-password', { password: newPassword, confirmPassword: newPassword }, cookies);
    assert.equal(updated.headers.get('location'), '/sign-in?status=reset', 'Reset form failed');
    assert((await client.auth.signInWithPassword({ email, password })).error, 'Old password still works');
    assert(!(await client.auth.signInWithPassword({ email, password: newPassword })).error, 'New password did not work');
    const login = await submit('/sign-in', { email, password: newPassword });
    const signedIn = sessionCookies(login);
    const authCookies = login.headers.getSetCookie().filter(cookie => /^eq-56631-session(?:\.\d+)?=/.test(cookie));
    assert(authCookies.length && authCookies.every(cookie => /; HttpOnly/i.test(cookie) && /; SameSite=Lax/i.test(cookie)),
      'Session cookies must be HttpOnly and SameSite=Lax');
    const protectedPage = await fetch(origin + '/account/player', { headers: { Cookie: signedIn } });
    assert(protectedPage.headers.get('cache-control')?.includes('no-store'), 'Profile response could be cached');
    const settingsPassword = randomUUID();
    const deniedChange = await submit('/account/settings', {
      currentPassword: password, password: settingsPassword, confirmPassword: settingsPassword,
    }, signedIn, 'name="confirmPassword"');
    assert.equal(deniedChange.headers.get('location'), '/account/settings?status=reauthenticate#security');
    const changed = await submit('/account/settings', {
      currentPassword: newPassword, password: settingsPassword, confirmPassword: settingsPassword,
    }, signedIn, 'name="confirmPassword"');
    assert.equal(changed.headers.get('location'), '/account/settings?status=saved#security');
    assert((await client.auth.signInWithPassword({ email, password: newPassword })).error,
      'Password change retained the old password');
    const changedLogin = await submit('/sign-in', { email, password: settingsPassword });
    const updatedSession = sessionCookies(changedLogin);

    const newEmail = `changed-${randomUUID()}@example.test`;
    const changeFields = { email: newEmail, currentPassword: settingsPassword };
    const deniedEmail = await submit('/account/settings', { ...changeFields, currentPassword: password }, updatedSession, 'name="email"');
    assert.equal(deniedEmail.headers.get('location'), '/account/settings?status=reauthenticate#security');
    assert.equal((await messages(newEmail)).length, 0, 'Denied email change sent mail');
    const pending = await submit('/account/settings', changeFields, updatedSession, 'name="email"');
    assert.equal(pending.headers.get('location'), '/account/settings?status=email-pending#security');
    const currentAddress = await emailChangeLink(email, url);
    const newAddress = await emailChangeLink(newEmail, url);
    const first = await visit(currentAddress);
    const firstLocation = new URL(first.headers.get('location'));
    assert(firstLocation.origin === origin && firstLocation.pathname === '/auth/confirm' &&
      !firstLocation.searchParams.has('code'), 'First confirmation must stay pending');
    const firstCallback = await visit(firstLocation);
    assert.equal(new URL(firstCallback.headers.get('location')).searchParams.get('status'), 'email-pending');
    assert((await client.auth.signInWithPassword({ email: newEmail, password: settingsPassword })).error,
      'New email worked before both confirmations');
    const final = await visit(newAddress);
    const finalLocation = new URL(final.headers.get('location'));
    assert(finalLocation.origin === origin && finalLocation.pathname === '/auth/confirm' && finalLocation.searchParams.has('code'),
      'Final email change confirmation did not issue a PKCE code');
    const confirmedChange = await fetch(finalLocation, {
      headers: { Cookie: sessionCookies(pending, updatedSession) }, redirect: 'manual', signal: AbortSignal.timeout(30000),
    });
    const confirmedSettings = new URL(confirmedChange.headers.get('location'));
    assert(confirmedSettings.pathname === '/account/settings' && confirmedSettings.searchParams.get('status') === 'email-changed',
      'Email change did not show confirmed feedback');
    assert((await client.auth.signInWithPassword({ email, password: settingsPassword })).error, 'The previous email still signs in');
    const newLogin = await submit('/sign-in', { email: newEmail, password: settingsPassword });
    assert.equal(newLogin.headers.get('location'), '/account');
    const newSession = sessionCookies(newLogin);
    console.log('Email change required both inboxes and the initiating browser PKCE session');

    const rejected = await submit('/account/settings', { confirmation: 'DELETE', currentPassword: password },
      newSession, 'name="confirmation"');
    assert.equal(rejected.headers.get('location'), '/account/settings?status=reauthenticate');
    const deleted = await submit('/account/settings', { confirmation: 'DELETE', currentPassword: settingsPassword },
      newSession, 'name="confirmation"');
    assert.equal(deleted.headers.get('location'), '/sign-in');
    assert((await client.auth.signInWithPassword({ email: newEmail, password: settingsPassword })).error, 'Deleted test account could sign in');
    const afterDeletion = await fetch(origin + '/account/player', { headers: { Cookie: newSession }, redirect: 'manual' });
    await assertPageRedirect(afterDeletion, '/sign-in');
    console.log('Recovery delivery, retry, onboarding, profile editing, homepage catalogue and synthetic account deletion passed');
  } finally {
    app.kill();
  }
}
