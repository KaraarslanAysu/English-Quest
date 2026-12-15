import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { bindingOption, loopback, checkBridge, checkIdentity, checkListeners, checkPorts, checkStatus } from './isolation.mjs';

const project = 'englishquest-test';
const labels = { 'com.supabase.cli.project': project };
const bridge = { Name: 'supabase_network_' + project, Id: 'local-id', Driver: 'bridge',
  Scope: 'local', Labels: labels, EnableIPv6: false, Options: {} };
const binding = (...ips) => ({ '5432/tcp': ips.map(HostIp => ({ HostIp, HostPort: '56422' })) });

test('only the exact project bridge or a dedicated loopback bridge is allowed', () => {
  const name = 'eq_loopback_' + project;
  const fresh = { ...bridge, Name: name, Options: { [bindingOption]: loopback } };
  checkBridge(fresh, name, project);
  checkBridge(bridge, bridge.Name, project);
  assert.throws(() => checkBridge({ ...fresh, Options: {} }, name, project));
  for (const change of [{ Name: 'dev' }, { Driver: 'host' }, { Scope: 'swarm' },
    { Labels: {} }, { Options: { [bindingOption]: '0.0.0.0' } }, { EnableIPv6: true }])
    assert.throws(() => checkBridge({ ...bridge, ...change }, bridge.Name, project));
});

test('reject other projects, extra networks, replaced networks and wrong volumes', () => {
  const name = 'supabase_db_' + project;
  const networks = { [bridge.Name]: { NetworkID: bridge.Id } };
  const db = { Name: '/' + name, Config: { Labels: labels }, HostConfig: { NetworkMode: bridge.Name },
    NetworkSettings: { Networks: networks },
    Mounts: [{ Name: name, Type: 'volume', Destination: '/var/lib/postgresql/data' }] };
  checkIdentity(db, 'db', project, bridge, true);
  for (const change of [{ Name: '/other' }, { Config: { Labels: { 'com.supabase.cli.project': 'englishquest-dev' } } },
    { HostConfig: { NetworkMode: 'host' } }, { NetworkSettings: { Networks: { ...networks, other: {} } } },
    { NetworkSettings: { Networks: { [bridge.Name]: { NetworkID: 'other' } } } },
    { Mounts: [...db.Mounts, { Type: 'bind' }] },
    { Mounts: [{ ...db.Mounts[0], Name: 'other' }] }, { Mounts: [{ ...db.Mounts[0], Type: 'bind' }] }])
    assert.throws(() => checkIdentity({ ...db, ...change }, 'db', project, bridge, true));
});

test('accept IPv4 alone or IPv4 plus IPv6 in either order', () => {
  for (const live of [false, true]) {
    assert.deepEqual(checkPorts(binding(loopback), 5432, 56422, live), [loopback]);
    for (const pair of [[loopback, '::1'], ['::1', loopback]])
      assert.deepEqual(checkPorts(binding(...pair), 5432, 56422, live), [loopback, '::1']);
  }
  checkPorts(binding(''), 5432, 56422, false);
});

test('reject wildcards, LAN, missing, duplicate and extra mappings', () => {
  const mixed = binding(loopback, '::1');
  mixed['5432/tcp'][1].HostPort = '56322';
  for (const ports of [{}, mixed, binding(), binding(''), binding('::1'), binding('::'),
    binding('0.0.0.0'), binding('192.168.1.1'), binding(loopback, '::'), binding(loopback, ''),
    binding(loopback, '::1', '192.168.1.1'), binding(loopback, loopback), binding('::1', '::1'),
    { ...binding(loopback), '1234/tcp': [] }, { ...binding(loopback), '5432/udp': binding(loopback)['5432/tcp'] }])
    assert.throws(() => checkPorts(ports, 5432, 56422, true));
  assert.throws(() => checkPorts(binding(loopback), 5432, 56322, true));
  assert.throws(() => checkPorts(binding(loopback), undefined, undefined, true));
});

test('match macOS lsof and Linux ss listeners to the complete Docker address set', () => {
  for (const platform of ['darwin', 'linux']) {
    const line = socket => platform === 'darwin' ? 'p42\nn' + socket : 'LISTEN 0 128 ' + socket + ' 0.0.0.0:*';
    const v4 = line('127.0.0.1:56422');
    const both = v4 + '\n' + line('[::1]:56422');
    checkListeners(v4, platform, 56422, [loopback]);
    checkListeners(both, platform, 56422, [loopback, '::1']);
    for (const output of ['', both, line('*:56422'), line('[::]:56422'), line('127.0.0.1:56322'),
      v4 + '\n' + line('192.168.0.5:56422')])
      assert.throws(() => checkListeners(output, platform, 56422, [loopback]));
    assert.throws(() => checkListeners(v4, platform, 56422, [loopback, '::1']));
  }
});

test('reject wrong endpoints without echoing received values', () => {
  const status = { API_URL: 'http://127.0.0.1:56421', DB_URL: 'postgres://127.0.0.1:56422/postgres',
    ANON_KEY: true, SERVICE_ROLE_KEY: true };
  checkStatus(status, 56421);
  for (const bad of [{ DB_URL: 'invalid' }, { API_URL: 'https://example.invalid' },
    { DB_URL: status.DB_URL + '?host=example.invalid' }, { ANON_KEY: undefined }])
    assert.throws(() => checkStatus({ ...status, ...bad }, 56421), /local/);
});

test('reject unsafe arguments and inherited connection overrides before Docker', () => {
  for (const [mode, overrides] of [['production', {}], ['test', { PGHOST: 'invalid' }],
    ['test', { DOCKER_HOST: 'invalid' }], ['test', { SUPABASE_ACCESS_TOKEN: 'invalid' }]]) {
    const result = spawnSync(process.execPath, ['supabase/local/run.mjs', mode, 'verify'],
      { env: { PATH: '', ...overrides }, encoding: 'utf8' });
    assert.equal(result.status, 1);
    assert.match(result.stderr, /Specify dev|Remove inherited/);
  }
});
