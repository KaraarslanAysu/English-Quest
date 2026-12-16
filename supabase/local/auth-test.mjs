import { assertPageRedirect } from './route-assertions.mjs';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { setTimeout as delay } from 'node:timers/promises';
import { randomUUID } from 'node:crypto';
import { createClient } from '@supabase/supabase-js';

const options = { auth: { autoRefreshToken: false, persistSession: false, detectSessionInUrl: false } };

export async function verifyAuth(url, status) {
  assert.equal(url, 'http://127.0.0.1:56421');
  const admin = createClient(url, status.SERVICE_ROLE_KEY, options);
  const guest = createClient(url, status.ANON_KEY, options);

  async function account() {
    const email = `test-${randomUUID()}@example.test`;
    const password = randomUUID();
    const { data: link, error } = await admin.auth.admin.generateLink({ type: 'signup', email, password });
    assert(!error && link.user?.id, 'Local signup fixture failed');
    const id = link.user.id;
    assert(/^[0-9a-f-]{36}$/.test(id));
    const user = createClient(url, status.ANON_KEY, options);
    const unconfirmed = await user.auth.signInWithPassword({ email, password });
    assert(unconfirmed.error, 'Unconfirmed signup could sign in');
    const verified = await user.auth.verifyOtp({ type: 'email', token_hash: link.properties.hashed_token });
    assert(!verified.error && verified.data.session, 'Signup confirmation failed');
    const signIn = await user.auth.signInWithPassword({ email, password });
    assert(!signIn.error && signIn.data.session, 'Verified account could not sign in');
    assert(!(await user.from('profiles').insert({ user_id: id, display_name: 'Synthetic Player' })).error, 'Profile onboarding failed');
    return { user, id, email };
  }

  const owner = await account();
  const other = await account();
  const { data: metadata, error: metadataError } = await other.user.auth.updateUser({
    data: { active_workspace: 'teacher', role: 'admin', premium: true },
  });
  assert(!metadataError && metadata.user?.role === 'authenticated', 'User metadata changed the Auth role');
  const noTeacher = await other.user.from('teacher_profiles').select('user_id').eq('user_id', other.id);
  assert(!noTeacher.error && noTeacher.data.length === 0, 'User metadata granted Teacher access');
  assert(!(await owner.user.from('teacher_profiles').insert({ user_id: owner.id, organisation_name: 'Test Organisation' })).error);
  assert((await guest.from('profiles').select('user_id')).error, 'Anonymous profile read succeeded');
  for (const table of ['profiles', 'teacher_profiles']) {
    const own = await owner.user.from(table).select('user_id').eq('user_id', owner.id);
    assert.deepEqual(own.data, [{ user_id: owner.id }]);
    const foreign = await other.user.from(table).select('user_id').eq('user_id', owner.id);
    assert.deepEqual(foreign.data, []);
  }
  assert((await other.user.from('teacher_profiles').insert({ user_id: owner.id })).error, 'Cross-account Teacher activation succeeded');
  assert(!(await other.user.from('teacher_profiles').insert({ user_id: other.id })).error, 'Own Teacher activation failed');
  for (const [table, changes] of [['profiles', { display_name: 'Unexpected' }],
    ['teacher_profiles', { organisation_name: 'Unexpected' }]]) {
    const foreignUpdate = await other.user.from(table).update(changes).eq('user_id', owner.id).select('user_id');
    assert(!foreignUpdate.error && foreignUpdate.data.length === 0, 'Cross-account profile update succeeded');
    assert((await other.user.from(table).delete().eq('user_id', owner.id)).error, 'Profile deletion grant exists');
  }
  assert((await owner.user.from('profiles').update({ avatar_id: 'https://example.test/avatar' }).eq('user_id', owner.id)).error);
  assert((await owner.user.from('profiles').update({ created_at: new Date().toISOString() }).eq('user_id', owner.id)).error);
  const ownUpdate = await owner.user.from('profiles').update({ display_name: 'Updated Player', avatar_id: 'fox' })
    .eq('user_id', owner.id).select('avatar_id').single();
  assert.equal(ownUpdate.data?.avatar_id, 'fox');
  const playerBefore = await owner.user.from('profiles').select('*').eq('user_id', owner.id).single();
  const teacherBefore = await owner.user.from('teacher_profiles').select('*').eq('user_id', owner.id).single();
  assert(!playerBefore.error && !teacherBefore.error);
  for (const workspace of ['teacher', 'player', 'teacher', 'player']) {
    const changed = await owner.user.auth.updateUser({ data: { active_workspace: workspace } });
    assert.equal(changed.data.user?.id, owner.id);
    assert.equal(changed.data.user?.user_metadata.active_workspace, workspace);
    const playerAfter = await owner.user.from('profiles').select('*').eq('user_id', owner.id).single();
    const teacherAfter = await owner.user.from('teacher_profiles').select('*').eq('user_id', owner.id).single();
    assert.deepEqual(playerAfter.data, playerBefore.data);
    assert.deepEqual(teacherAfter.data, teacherBefore.data);
  }
  console.log('Repeated workspace preference changes preserved identity and both profile rows');
  const recovery = await admin.auth.admin.generateLink({ type: 'recovery', email: owner.email });
  assert(!recovery.error, 'Local recovery fixture failed');
  const tokenHash = recovery.data.properties.hashed_token;
  const verified = await owner.user.auth.verifyOtp({ type: 'recovery', token_hash: tokenHash });
  assert(!verified.error && verified.data.session, 'Recovery token rejected');
  assert((await guest.auth.verifyOtp({ type: 'recovery', token_hash: tokenHash })).error, 'Recovery token replay succeeded');
  const password = randomUUID();
  assert(!(await owner.user.auth.updateUser({ password })).error, 'Password reset failed');
  const refreshed = await owner.user.auth.refreshSession();
  assert(!refreshed.error && refreshed.data.user?.id === owner.id, 'Session refresh did not retain identity');
  const refreshToken = refreshed.data.session?.refresh_token;
  assert(refreshToken, 'Refresh token not issued');
  assert(!(await owner.user.auth.signOut({ scope: 'global' })).error, 'Sign-out failed');
  const revoked = await guest.auth.refreshSession({ refresh_token: refreshToken });
  assert(revoked.error && !revoked.data.session, 'Signed-out refresh token was accepted');
  assert(!(await owner.user.auth.signInWithPassword({ email: owner.email, password })).error, 'New password did not work');
  await verifyRoutes(url, status, admin, owner.email);
  console.log('Local Auth verification, JWT ownership, write denial and password recovery passed');
}

async function verifyRoutes(url, status, admin, email) {
  const origin = 'http://127.0.0.1:56431';
  const server = spawn(process.execPath, ['node_modules/next/dist/bin/next', 'dev', '-H', '127.0.0.1', '-p', '56431'], {
    env: {
      PATH: process.env.PATH, HOME: process.env.HOME, NEXT_TELEMETRY_DISABLED: '1',
      EQ_LOCAL_AUTH_ORIGIN: origin, NEXT_PUBLIC_SUPABASE_URL: url,
      NEXT_PUBLIC_SUPABASE_ANON_KEY: status.ANON_KEY,
    },
    stdio: 'ignore',
  });
  const request = (path, headers) => fetch(origin + path, {
    headers, redirect: 'manual', signal: AbortSignal.timeout(30000),
  });
  try {
    let signIn;
    for (let attempt = 0; attempt < 30; attempt++) {
      assert(server.exitCode === null, 'Local Auth application exited');
      try {
        signIn = await request('/sign-in');
        break;
      } catch {
        await delay(500);
      }
    }
    assert.equal(signIn?.status, 200, 'Local sign-in route did not start');
    const withoutSession = await request('/account');
    await assertPageRedirect(withoutSession, '/sign-in');
    for (const [path, message] of [
      ['/register?status=invalid', 'Check the name fields and confirm your password.'],
      ['/sign-in?status=failed', 'Sign-in failed.'],
      ['/forgot-password?status=expired', 'Request a new recovery link to continue.'],
      ['/verify-email?status=invalid', 'This link could not be verified.'],
    ]) {
      const page = await request(path);
      assert(page.ok && (await page.text()).includes(message), 'URL status was not rendered at ' + path);
    }
    const invalid = await request('/auth/confirm?type=recovery&token_hash=invalid');
    assert.equal(new URL(invalid.headers.get('location')).pathname, '/verify-email');

    const link = await admin.auth.admin.generateLink({ type: 'recovery', email });
    assert(!link.error, 'Recovery route fixture failed');
    const hash = encodeURIComponent(link.data.properties.hashed_token);
    const confirmation = await request('/auth/confirm?type=recovery&token_hash=' + hash);
    assert.equal(new URL(confirmation.headers.get('location')).pathname, '/reset-password');
    const cookies = confirmation.headers.getSetCookie().map(value => value.split(';')[0]).join('; ');
    assert(cookies.includes('eq-56431-recovery='), 'Recovery cookie missing');
    const reset = await request('/reset-password', { Cookie: cookies });
    assert.equal(reset.status, 200);
    const account = await request('/account', { Cookie: cookies });
    await assertPageRedirect(account, '/hub');
    assert.equal((await request('/account/teacher', { Cookie: cookies })).status, 200);
    console.log('Local SSR callback, session cookies and protected routes passed');
  } finally {
    server.kill();
  }
}
