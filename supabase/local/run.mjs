import { bindingOption, loopback, checkBridge, checkIdentity, checkPorts, checkListeners, checkStatus } from './isolation.mjs';
import { createHash } from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, realpathSync, statSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { createServer } from 'node:net';
import assert from 'node:assert/strict';

assert(process.argv.length === 4, 'Expected a target and one task');
const [mode, task] = process.argv.slice(2);
assert(['start', 'verify', 'bootstrap', 'app', 'assets', 'resume', 'stop', 'auth-test', 'auth-dev', 'mail-test', 'preview-content', 'preview-app', 'preview-pronunciation', 'oauth-app', 'oauth-check', 'oauth-content', 'oauth-policy'].includes(task));
for (const name of Object.keys(process.env)) {
  if (/^(DOCKER_HOST|DOCKER_CONTEXT|DOCKER_CONFIG|SUPABASE_(DB_.*|ACCESS_TOKEN|PROJECT_ID|URL|SERVICE_ROLE_KEY|ANON_KEY)|PGHOST|PGSERVICE|PGPORT|PGDATABASE|DATABASE_URL|NEXT_PUBLIC_SUPABASE_.*)$/.test(name))
    throw Error('Remove inherited Docker or database overrides before continuing');
}
assert(task !== 'mail-test' || mode === 'mail', 'Mail tests require the isolated mail project');
assert(!['preview-content', 'preview-app', 'preview-pronunciation'].includes(task) || mode === 'preview', 'Use the dedicated preview project');
assert(mode !== 'preview' || ['start', 'resume', 'bootstrap', 'stop', 'preview-content', 'preview-app', 'preview-pronunciation'].includes(task),
  'Fixture verification cannot run against preview content');
assert(['dev', 'test', 'review', 'mail', 'preview', 'oauth'].includes(mode), 'Specify dev, test, review, mail, preview or oauth');
assert(!task.startsWith('oauth-') || mode === 'oauth', 'OAuth requires its isolated project');
assert(mode !== 'oauth' || ['start', 'resume', 'bootstrap', 'stop', 'oauth-app', 'oauth-check', 'oauth-content', 'oauth-policy'].includes(task),
  'Unsupported OAuth task');
assert(task !== 'auth-test' || mode === 'test', 'Auth tests require the isolated test project');
assert(task !== 'auth-dev' || (mode === 'dev' && process.platform === 'darwin'), 'Auth development requires the local development project');
const project = 'englishquest-' + mode;
const api = { dev: 56321, test: 56421, review: 56521, mail: 56621, oauth: 56621, preview: 56721 }[mode];
const mailEnabled = mode === 'mail' || mode === 'preview';
const mailPort = api + 3;
const appPort = api + 10;
const dir = resolve('.eq-local', mode);
const ci = process.platform === 'linux' && process.env.GITHUB_ACTIONS === 'true';
assert(ci ? mode === 'test' : process.platform === 'darwin', 'Unsupported host or CI target');
const context = ci ? 'default' : 'desktop-linux';
const env = {
  PATH: process.env.PATH, HOME: process.env.HOME, DOCKER_CONTEXT: context,
  SUPABASE_TELEMETRY_DISABLED: 'true', NEXT_TELEMETRY_DISABLED: '1'
};
function run(bin, args, opts = {}) {
  const result = spawnSync(bin, args, { encoding: 'utf8', env, timeout: 60000, maxBuffer: 32 * 1024 * 1024, ...opts });
  if (result.status !== 0) {
    const issue = (result.stderr || '').match(/Unexpected column metadata|Unexpected constraints|Unexpected policies|permission denied|address already in use|connection refused|assertion failed|unhealthy|out of memory|already exists/i);
    const diagnostic = (result.stdout || '') + '\n' + (result.stderr || '');
    const reason = [
      [/environment variable.*(?:unset|not set|missing|not found|required)|(?:missing|unset).*environment variable/i, 'required environment variable unavailable'],
      [/failed to parse environment file/i, 'invalid .env syntax; put each assignment on one line'],
      [/failed to parse|failed to load config|decoding|invalid config/i, 'invalid local CLI configuration'],
      [/no such (?:container|object)|no such (?:network|image)/i, 'required Docker resource absent'],
      [/failed to pull|pull access denied/i, 'container image unavailable'],
    ].find(([pattern]) => pattern.test(diagnostic))?.[1];
    throw Error(bin + ' ' + args[0] + ' failed: ' + (reason ?? issue?.[0] ??
      (result.error?.code === 'ETIMEDOUT' ? 'timed out' : 'unrecognized local failure (output withheld)')));
  }
  return result.stdout.trim();
}
const docker = (...args) => run('docker', ['--context', context, ...args]);
const host = docker('context', 'inspect', context, '--format', '{{.Endpoints.docker.Host}}');
if (host !== (ci ? 'unix:///var/run/docker.sock' : 'unix://' + env.HOME + '/.docker/run/docker.sock'))
  throw Error('Unexpected Docker endpoint');
env.DOCKER_HOST = host;
console.log('Local Docker', docker('info', '--format', '{{.ServerVersion}} {{.Architecture}}'), project);
let network = 'eq_loopback_' + project;
const services = ['db', 'auth', 'rest', 'storage', 'kong'];
if (mailEnabled) services.push('inbucket');
const nameOf = service => 'supabase_' + service + '_' + project;
function parseLocal(raw) {
  try { return JSON.parse(raw); }
  catch { throw Error('Invalid local service response'); }
}

// Stopping must still work when startup only created part of the stack.
function stopProject() {
  const rows = docker('ps', '--no-trunc', '--filter', 'label=com.supabase.cli.project=' + project,
    '--format', '{{.ID}} {{.Names}}').split('\n');
  const ids = rows.map(row => row.split(' '))
    .filter(([,name]) => services.some(service => nameOf(service) === name))
    .map(([id]) => id);
  if (ids.length) docker('stop', ...ids);
  console.log('Verified project services stopped');
}
if (task === 'stop') {
  stopProject();
  process.exit(0);
}
// Review changes to the complete template before allowing new CLI settings.
const template = readFileSync('supabase/config.toml', 'utf8').replaceAll('\r\n', '\n');
assert(createHash('sha256').update(template).digest('hex') ===
  'ca42eb4a16d69450ac8ae336851a346ab6e723aebda18bda89bfb1fcee3ac8ba', 'Unreviewed CLI settings');
const mailConfig = mailEnabled ? readFileSync('supabase/local/mail/config.toml', 'utf8') : '';
if (mailConfig) assert(createHash('sha256').update(mailConfig).digest('hex') ===
  'f1abe68440e361442d87db6d29d813aeda213a6e1b4361d42ba7a0d6abdec52f', 'Unreviewed mail settings');
const oauthConfig = mode === 'oauth' ? readFileSync('supabase/local/oauth.toml', 'utf8') : '';
if (oauthConfig) assert(createHash('sha256').update(oauthConfig).digest('hex') ===
  'cc7065af2e318b79c8e7295ac982ed633e46def74a2f1e30e855f1264b62504a', 'Unreviewed OAuth settings');
const config = template.replace('englishquest-dev', project)
  .replace('56321', String(api)).replace('56322', String(api + 1)).replace('56320', String(api - 1))
  .replace('[local_smtp]\nenabled = false', mailEnabled
    ? '[local_smtp]\nenabled = true\nport = ' + mailPort : '[local_smtp]\nenabled = false') + (mailConfig ? '\n' + mailConfig.replaceAll('56631', String(appPort)) : '') + (oauthConfig ? '\n' + oauthConfig : '');

mkdirSync('.eq-local', {recursive:true});
assert(realpathSync('.eq-local') === resolve('.eq-local'));
mkdirSync(dir, {recursive:true});
assert(realpathSync(dir) === dir);
mkdirSync(dir + '/supabase', { recursive: true });
assert(realpathSync(dir + '/supabase') === dir + '/supabase');
for (const f of ['.env', '.env.local', 'supabase/.env', 'supabase/.temp/project-ref', 'supabase/migrations', 'supabase/seed.sql'])
  if (mode !== 'oauth' || f !== '.env') assert(!existsSync(dir + '/' + f), 'Unexpected linked state or local override');
if (mode === 'oauth' && task === 'start') {
  const credentialFile = dir + '/.env';
  assert(existsSync(credentialFile) && realpathSync(credentialFile) === credentialFile, 'Expected private OAuth credentials file');
}
const file = dir + '/supabase/config.toml';
let stopOnFailure = false;
process.on('exit', code => {
  if (code && stopOnFailure) stopProject();
});
for (const signal of ['SIGINT','SIGTERM']) process.once(signal, () => process.exit(1));
function verifyNetwork() {
  const [bridge] = parseLocal(docker('network', 'inspect', network));
  checkBridge(bridge, network, project);
  return bridge;
}

function verifyListeners(port, addresses) {
  const output = ci
    ? run('ss', ['-H', '-ltn', 'sport = :' + port])
    : run('lsof', ['-nP', '-iTCP:' + port, '-sTCP:LISTEN', '-Fn']);
  checkListeners(output, process.platform, port, addresses);
  console.log('Docker and OS listeners agree:', port, addresses.join(', '));
}

assert(run('supabase', ['--version']).split('\n')[0] === '3.6.0', 'Use Supabase CLI 3.6.0');
if (mailConfig) {
  for (const name of ['confirmation.html', 'recovery.html']) {
    const source = readFileSync('supabase/local/mail/' + name);
    const target = dir + '/supabase/' + name;
    if (task === 'start' && !existsSync(target)) writeFileSync(target, source, { flag: 'wx' });
    else assert(realpathSync(target) === target && source.equals(readFileSync(target)), 'Unexpected Mailpit template');
  }
}
let reuseEmptyOAuthBridge = false;
if (task === 'start' || task === 'oauth-check') {
  for (const [kind, flag, format] of [['ps', '-a', '{{.Names}}'], ['volume', 'ls', '{{.Name}}'], ['network', 'ls', '{{.Name}}']]) {
    const names = docker(kind, flag, '--format', format).split('\n').filter(name => name.includes(project));
    if (mode === 'oauth' && kind === 'network' && names.length === 1 && names[0] === network) {
      assert(!Object.keys(verifyNetwork().Containers ?? {}).length, 'OAuth bridge is in use');
      reuseEmptyOAuthBridge = true;
    } else assert(!names.length, 'Existing project resources');
  }
  for (const port of [api - 1, api, api + 1, ...(mailEnabled ? [mailPort, appPort] : mode === 'oauth' ? [appPort] : [])]) {
    await new Promise((ok, fail) => {
      const s = createServer().once('error', fail);
      s.listen(port, '127.0.0.1', () => s.close(ok));
    });
  }
  if (task === 'oauth-check') {
    console.log('OAuth project ID and loopback ports available');
    process.exit(0);
  }
  if (existsSync(file)) {
    assert(realpathSync(file) === file && readFileSync(file, 'utf8') === config);
  } else writeFileSync(file, config, { flag: 'wx' });
  if (!reuseEmptyOAuthBridge) docker('network','create','--driver','bridge','--opt',bindingOption+'='+loopback,network);
  verifyNetwork();
  stopOnFailure = true;
  console.log('Local ports available, starting platform services');
  run('supabase', ['start', '--network-id', network, '-x', 'studio,postgres-meta,logflare,vector,supavisor,edge-runtime,realtime,imgproxy' + (mailEnabled ? '' : ',mailpit')], { cwd: dir, timeout: 720000 });
  console.log('Started');
}
const previousOAuthConfig = config.split('\n[auth.hook.before_user_created]')[0];
const installedConfig = readFileSync(file, 'utf8');
assert(realpathSync(file) === file && (installedConfig === config ||
  (mode === 'oauth' && ['oauth-content', 'oauth-policy'].includes(task) && installedConfig === previousOAuthConfig)),
  'Unexpected local configuration or OAuth Auth service upgrade required');
if (!ci && task !== 'start' && mode !== 'review') {
  const actual = docker('inspect', nameOf('db'), '--format', '{{.HostConfig.NetworkMode}}');
  if (actual === 'supabase_network_' + project) network = actual;
}
const bridge = verifyNetwork();
stopOnFailure = true;
function container(service, requireLive) {
  const [info] = parseLocal(docker('inspect', nameOf(service)));
  const live = info.State.Running;
  const pendingOAuthAuth = mode === 'oauth' && service === 'auth' && info.State.Status === 'created';
  assert(live || (!requireLive && (info.State.Status === 'exited' || pendingOAuthAuth)), 'Unexpected service state');
  checkIdentity(info, service, project, bridge, live);
  const port = { db: 5432, kong: 8000, inbucket: 8025 }[service];
  const hostPort = service === 'db' ? api + 1 : service === 'inbucket' ? mailPort : api;
  if (mode === 'oauth' && service === 'auth' && !['oauth-content', 'oauth-policy'].includes(task)) {
    for (const [hook, fn] of [['BEFORE_USER_CREATED', 'before_user_created'], ['CUSTOM_ACCESS_TOKEN', 'custom_access_token']]) {
      assert(info.Config.Env.includes('GOTRUE_HOOK_' + hook + '_ENABLED=true') &&
        info.Config.Env.includes('GOTRUE_HOOK_' + hook + '_URI=pg-functions://postgres/eq_oauth/' + fn),
      'OAuth Auth container lacks the required tester hooks');
    }
  }
  if (mailEnabled && service === 'auth') {
    assert(info.Config.Env.includes('GOTRUE_SMTP_HOST=' + nameOf('inbucket')) &&
      info.Config.Env.includes('GOTRUE_SMTP_PORT=1025'), 'Auth must send only to project Mailpit');
  }
  const requested = checkPorts(info.HostConfig.PortBindings, port, hostPort, false);
  if (live) {
    const actual = checkPorts(info.NetworkSettings.Ports, port, hostPort, true);
    if (requested.length) assert.deepEqual(actual, requested);
    if (port) verifyListeners(hostPort, actual);
  }
  if (service === 'db') assert(/^(public\.ecr\.aws\/)?supabase\/postgres:17\./.test(info.Config.Image));
  return info.Id;
}
const stack = services.map(service => container(service, task !== 'resume'));
const [id] = stack;
async function healthy(ids) {
  for (let i=0; i<90; i++) {
    const states = parseLocal(docker('inspect', ...ids));
    if (states.length === ids.length && states.every(info => info.State.Running && (!info.State.Health || info.State.Health.Status === 'healthy'))) return;
    await new Promise(resolve => setTimeout(resolve, 1000));
  }
  throw Error('Local service health timeout');
}
if (task === 'resume') {
  assert(Object.keys(bridge.Containers).every(member => stack.includes(member)), 'Unexpected network member');
  docker('start', id);
  await healthy([id]);
  assert(container('db', true) === id);
  if (mailEnabled) {
    // Kong serves the custom templates. Auth must see it during startup.
    const mailDependencies = ['kong', 'inbucket'].map(service => stack[services.indexOf(service)]);
    docker('start', ...mailDependencies);
    await healthy(mailDependencies);
    docker('start', ...stack.slice(1).filter(member => !mailDependencies.includes(member)));
  } else docker('start', ...stack.slice(1));
}
await healthy(stack);
const current = verifyNetwork();
assert(current.Id === bridge.Id && Object.keys(current.Containers).length === stack.length &&
  stack.every(id => Object.hasOwn(current.Containers, id)), 'Unexpected network membership');
assert.deepEqual(services.map(service => container(service, true)), stack);
if (mode === 'oauth') {
  const kong = nameOf('kong');
  const hasHeaderBudget = () => docker('exec', kong, 'sh', '-c',
    'grep -hE "^[[:space:]]*large_client_header_buffers 4 32k;[[:space:]]*$" /usr/local/kong/nginx*.conf || true') !== '';
  // Loopback browsers share a cookie host across ports. Keep the larger limit scoped to this gateway.
  if (!hasHeaderBudget()) {
    docker('exec', '-e', 'KONG_NGINX_HTTP_LARGE_CLIENT_HEADER_BUFFERS=4 32k', kong, 'kong', 'reload');
  }
  assert(hasHeaderBudget(), 'OAuth gateway header limit is not configured');
  await healthy([stack[services.indexOf('kong')]]);
}
const status = parseLocal(run('supabase', ['status', '-o', 'json'], { cwd: dir }));
const url = 'http://127.0.0.1:' + api;
checkStatus(status, api);
const assets = url + '/storage/v1/object/public';
function sql(input) {
  return run('docker', ['--context', context, 'exec', '-i', id, 'psql', '-X', '-qAt', '-v', 'ON_ERROR_STOP=1',
    '-v', 'assets=' + assets, '-h', '/var/run/postgresql', '-U', 'postgres', '-d', 'postgres'], { input });
}
const version = sql("select current_setting('server_version') where inet_client_addr() is null and current_database()='postgres' and current_user='postgres';");
assert(version.startsWith('17.'));
console.log('Verified local project, network, volume, ports and PostgreSQL socket:', version);
if (task === 'start' || task === 'resume') process.exit(0);
if (task === 'preview-pronunciation') {
  const { importPronunciation } = await import('./content/import-pronunciation.mjs');
  await importPronunciation(url, status.SERVICE_ROLE_KEY, status.ANON_KEY);
  process.exit(0);
}

const read = path => readFileSync('supabase/' + path, 'utf8');
if (mode === 'oauth' && ['bootstrap', 'oauth-policy'].includes(task)) {
  sql(read('local/oauth-policy.sql'));
  const list = resolve(dir, 'testers.txt');
  if (existsSync(list)) {
    assert(realpathSync(list) === list && (statSync(list).mode & 0o777) === 0o600, 'Tester list must be a private mode-600 file');
    const emails = readFileSync(list, 'utf8').split(/\r?\n/).map(line => line.trim().toLowerCase()).filter(Boolean);
    assert(emails.length <= 100 && emails.every(email => email.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)),
      'Invalid local tester list');
    const values = Buffer.from(JSON.stringify([...new Set(emails)])).toString('hex');
    sql(`BEGIN; DELETE FROM eq_oauth.testers;
      INSERT INTO eq_oauth.testers SELECT jsonb_array_elements_text(convert_from(decode('${values}','hex'),'UTF8')::jsonb); COMMIT;`);
  }
  if (task === 'oauth-policy') {
    sql(read('local/oauth-policy-test.sql'));
    console.log('OAuth Auth hook policy checks passed');
    process.exit(0);
  }
}
const checks = ['SAVEPOINT probes;', read('local/check.sql'), read('local/inventory.sql'), 'ROLLBACK TO probes;',
  ...['anon', 'authenticated'].map(role => 'SET LOCAL ROLE ' + role + '; SET LOCAL plpgsql.check_asserts = on;\n' + read('local/client.sql') + '\nRESET ROLE;')].join('\n');
const versions = ['20261210000000_game_catalog_facets', '20261210010000_restrict_public_game_data_access'];
const migrations = versions.map(name => {
  const source = read('migrations/' + name + '.sql');
  // Keep the original SQL intact on disk. One outer transaction provides atomicity.
  assert(source.match(/^BEGIN;$/gm)?.length === 1 && source.match(/^COMMIT;$/gm)?.length === 1);
  return source.replace(/^BEGIN;$/m, '').replace(/^COMMIT;$/m, '');
});
const marker = "SELECT current_setting('server_version_num')::integer / 10000 = 17 AND inet_client_addr() IS NULL";
if (task === 'bootstrap') {
  assert(sql(marker + " AND NOT EXISTS (SELECT FROM pg_tables WHERE schemaname='public') AND NOT EXISTS (SELECT FROM storage.buckets);") === 't', 'Not an empty project');
  const bootstrap = ['BEGIN;', "SET LOCAL eq.target='local';",
    read('local/baseline.sql'), read(mode === 'preview' ? 'local/content/preview-words.sql' : 'local/seed.sql'), ...migrations,
    read('local/harden.sql'), ...(mode === 'preview' ? [] : [checks]),
    'CREATE SCHEMA eq_local;',
    'CREATE TABLE eq_local.applied(project text, version text PRIMARY KEY);',
    ...versions.map(v => "INSERT INTO eq_local.applied VALUES ('" + project + "','" + v + "');")
  ].join('\n');
  sql(bootstrap + '\nROLLBACK;');
  console.log('Clean bootstrap and constraint/role rehearsal passed');
  sql(bootstrap + '\nCOMMIT;');
  console.log('Second clean bootstrap passed');
}
const applied = sql("SELECT project || ':' || version FROM eq_local.applied ORDER BY version;");
assert(applied === versions.map(v => project + ':' + v).join('\n'), 'Unexpected local version records');
if (['auth-test', 'auth-dev', 'mail-test', 'preview-app', 'oauth-app'].includes(task)) {
  const phase = '20261215000000_account_profiles';
  const recorded = sql("SELECT to_regclass('eq_local.phase_one') IS NOT NULL;");
  if (recorded === 'f') {
    const source = read('migrations/' + phase + '.sql');
    assert(source.startsWith('BEGIN;') && source.trimEnd().endsWith('COMMIT;'));
    sql(source.replace(/COMMIT;\s*$/, "CREATE TABLE eq_local.phase_one(version text PRIMARY KEY); "
      + "INSERT INTO eq_local.phase_one VALUES ('" + phase + "'); COMMIT;"));
  }
  assert(sql("SELECT version FROM eq_local.phase_one WHERE version = '" + phase + "';") === phase, 'Unexpected Phase 1 version');
  for (const migration of ['20261215010000_profile_self_service', '20261215020000_expand_profile_avatars', '20261216000000_profile_avatar_categories']) {
    if (sql("SELECT count(*) FROM eq_local.phase_one WHERE version = '" + migration + "';") === '0') {
      const source = read('migrations/' + migration + '.sql');
      assert(source.startsWith('BEGIN;') && source.trimEnd().endsWith('COMMIT;'));
      sql(source.replace(/COMMIT;\s*$/, "INSERT INTO eq_local.phase_one VALUES ('" + migration + "'); COMMIT;"));
    }
  }
  if (task === 'auth-test') {
    const { verifyAuth } = await import('./auth-test.mjs');
    await verifyAuth(url, status);
  } else if (task === 'auth-dev' || task === 'preview-app' || task === 'oauth-app') {
    const result = spawnSync(process.execPath, ['node_modules/next/dist/bin/next', 'dev', '-H', '127.0.0.1', '-p', String(appPort)], {
      env: { ...env, EQ_LOCAL_AUTH_ORIGIN: 'http://127.0.0.1:' + appPort, NEXT_PUBLIC_SUPABASE_URL: url,
        NEXT_PUBLIC_SUPABASE_ANON_KEY: status.ANON_KEY,
        ...(mode === 'preview' ? { NEXT_PUBLIC_PRONUNCIATION_BUCKET: 'pronunciation' } : {}),
        ...(mode === 'oauth' ? {} : { EQ_LOCAL_AUTH_ADMIN_KEY: status.SERVICE_ROLE_KEY }) }, stdio: 'inherit',
    });
    process.exit(result.status ?? 1);
  }
}
if (task === 'preview-content' || task === 'oauth-content') {
  const { importPreview } = await import('./content/import.mjs');
  await importPreview(url, status, sql);
}
if (task === 'mail-test') {
  const { verifyMail } = await import('./mail-test.mjs');
  await verifyMail(url, status.ANON_KEY, {
    suspend() { docker('stop', nameOf('inbucket')); },
    async resume() {
      docker('start', nameOf('inbucket'));
      await healthy([stack.at(-1)]);
      container('inbucket', true);
    },
  }, status.SERVICE_ROLE_KEY);
}
if (task === 'verify') {
  sql('BEGIN;\n' + checks + '\nROLLBACK;');
  console.log('Schema, constraints, grants and client checks passed');
}
if (task === 'assets') assert(sql('select count(*) from storage.buckets;') === '0', 'Nonempty Storage');
if (mode !== 'preview' && ['bootstrap', 'verify', 'assets'].includes(task)) {
  const { storage } = await import('./storage.mjs');
  await storage({ url, ANON_KEY: status.ANON_KEY, SERVICE_ROLE_KEY: status.SERVICE_ROLE_KEY }, task !== 'verify', sql);
}
if (task === 'verify') {
  // Exercise the HTTP boundary separately from the SQL role checks.
  for (const [name, count] of Object.entries({ games: 5, words: 3, game_items: 4, who_is_it_characters: 12, player_word_history: 0 })) {
    const response = await fetch(url + '/rest/v1/' + name + '?select=id', {
      headers: { apikey: status.ANON_KEY, Authorization: 'Bearer ' + status.ANON_KEY }, redirect: 'error', signal: AbortSignal.timeout(15000)
    });
    if (count === 0) assert([401, 403].includes(response.status));
    else {
      assert.equal(response.status, 200);
      assert.equal((await response.json()).length, count);
    }
  }
  console.log('Anonymous REST content and history checks passed');
}
if (task === 'app') {
  const appEnv = { ...env, NEXT_PUBLIC_SUPABASE_URL: url, NEXT_PUBLIC_SUPABASE_ANON_KEY: status.ANON_KEY };
  for (const [command, ...args] of [['npx', '--no-install', 'next', 'typegen'], ['npm', 'run', 'typecheck'],
  ['npm', 'run', 'lint'], ['npm', 'run', 'test'], ['npm', 'run', 'build']]) {
    const result = spawnSync(command, args, { env: appEnv, encoding: 'utf8', timeout: 240000 });
    const metrics = (result.stdout || '').match(/(?:tests|pass|fail|skipped) \d+|\(\d+\/\d+\)/g);
    console.log(args.join(' '), result.status, metrics?.join(' ') ?? '');
    if (result.status !== 0) process.exit(1);
  }
  const { spawn } = await import('node:child_process');
  const port = api + 10;
  const server = spawn(process.execPath, ['node_modules/next/dist/bin/next', 'start', '-H', '127.0.0.1', '-p', String(port)],
    { env: appEnv, stdio: ['ignore', 'pipe', 'ignore'] });
  try {
    await new Promise((ok, fail) => {
      const timer = setTimeout(() => fail(Error('Server startup timeout')), 30000);
      server.stdout.on('data', d => { if (/Ready|ready/i.test(String(d))) { clearTimeout(timer); ok(); } });
      server.once('exit', () => { clearTimeout(timer); fail(Error('Server exited')); });
    });
    for (const path of ['/sign-in', '/register', '/forgot-password', '/reset-password', '/auth/confirm', '/auth/google', '/account', '/account/player', '/account/teacher', '/account/settings']) {
      const res = await fetch('http://127.0.0.1:' + port + path, { redirect: 'manual', signal: AbortSignal.timeout(15000) });
      assert.equal(res.status, 404, 'Local Auth route reachable in production build');
    }
    console.log('Local Auth routes disabled in production build');
    const legacy = await fetch('http://127.0.0.1:' + port + '/hub', { redirect: 'manual', signal: AbortSignal.timeout(15000) });
    assert.equal(legacy.status, 307);
    assert.equal(legacy.headers.get('location'), '/');
    for (const path of ['/', '/learning/alphabet', '/learning/colors', ...['hangman', 'hangman/teacher', 'sentence-scramble',
      'sentence-scramble/teacher', 'number-balloons', 'house-parts', 'who-is-it'].map(p => '/games/' + p)]) {
      const res = await fetch('http://127.0.0.1:' + port + path, { redirect: 'error', signal: AbortSignal.timeout(15000) });
      const html = await res.text();
      assert.equal(res.status, 200);
      if (path === '/') assert(html.includes('Practice with Hangman') && !html.includes('Inactive fixture') && html.includes('/learning/colors'));
      if (path === '/learning/colors') assert(html.includes('English Colors') && html.includes('16 Colors'));
      console.log(path, res.status);
    }
  } finally { server.kill(); }
}
