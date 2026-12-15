import assert from 'node:assert/strict';

export const bindingOption = 'com.docker.network.bridge.host_binding_ipv4';
export const loopback = '127.0.0.1';

export function checkBridge(info, network, project) {
  assert(info.Name === network && info.Driver === 'bridge' && info.Scope === 'local' && info.Id,
    'Unexpected Docker network');
  const binding = info.Options?.[bindingOption];
  if (network === 'supabase_network_' + project) {
    // Existing CLI-created bridges inherit Docker Desktop's host default.
    assert(['englishquest-dev', 'englishquest-test'].includes(project) &&
      info.Labels?.['com.supabase.cli.project'] === project && info.EnableIPv6 === false &&
      (binding === undefined || binding === loopback), 'Unexpected CLI bridge');
  } else {
    assert(network === 'eq_loopback_' + project && binding === loopback, 'Expected a loopback bridge');
  }
}

export function checkIdentity(info, service, project, network, live) {
  const name = 'supabase_' + service + '_' + project;
  assert(info.Name === '/' + name && info.Config.Labels['com.supabase.cli.project'] === project,
    'Unexpected project or service');
  const networks = info.NetworkSettings.Networks;
  assert(Object.keys(networks).length === 1 && Object.hasOwn(networks, network.Name) &&
    [network.Name, network.Id].includes(info.HostConfig.NetworkMode) &&
    (!live || networks[network.Name].NetworkID === network.Id), 'Unexpected container network');
  if (service === 'db' || service === 'storage') {
    const destination = service === 'db' ? '/var/lib/postgresql/data' : '/mnt';
    assert(info.Mounts.length === 1 && info.Mounts.some(m => m.Type === 'volume' && m.Name === name && m.Destination === destination),
      'Unexpected project volume');
  }
}

function checkAddresses(addresses) {
  const unique = new Set(addresses);
  assert(unique.size === addresses.length && unique.has(loopback) &&
    addresses.every(ip => ip === loopback || ip === '::1'), 'Unexpected or missing loopback address');
  return addresses.sort();
}

// A blank address may request the host default. Never accept it as live evidence.
export function checkPorts(ports, port, hostPort, live) {
  const exposed = Object.entries(ports).filter(([, bindings]) => bindings !== null);
  if (!port) {
    assert(!exposed.length, 'Unexpected service port');
    return [];
  }
  assert(exposed.length === 1 && exposed[0][0] === port + '/tcp', 'Unexpected port set');
  const bindings = exposed[0][1];
  assert(Array.isArray(bindings) && bindings.every(b => b.HostPort === String(hostPort)),
    'Unexpected host port');
  const addresses = bindings.map(b => b.HostIp);
  if (!live && addresses.length === 1 && addresses[0] === '') return [];
  return checkAddresses(addresses);
}

export function checkListeners(output, platform, port, expected) {
  const lines = output.trim().split('\n');
  const sockets = platform === 'darwin'
    ? lines.filter(line => line.startsWith('n')).map(line => line.slice(1))
    : lines.map(line => line.trim().split(/\s+/)[3]);
  const addresses = sockets.map(socket => {
    if (socket === loopback + ':' + port) return loopback;
    if (socket === '[::1]:' + port) return '::1';
    throw Error('Unexpected OS listener');
  });
  assert.deepEqual(checkAddresses(addresses), expected, 'Docker and OS listeners disagree');
}

export function checkStatus(status, api) {
  let db;
  try {
    db = new URL(status.DB_URL);
  } catch {
    throw Error('Invalid local database status');
  }
  assert(status.API_URL === 'http://' + loopback + ':' + api &&
    ['postgres:', 'postgresql:'].includes(db.protocol) && db.hostname === loopback &&
    db.port === String(api + 1) && db.pathname === '/postgres' && !db.search && !db.hash &&
    status.ANON_KEY && status.SERVICE_ROLE_KEY, 'Unexpected local endpoints or missing local keys');
}
