import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdir, writeFile, realpath } from 'node:fs/promises';
import { resolve } from 'node:path';
import { buckets, catalog, mimeTypes } from './spec.mjs';

const origin = new URL(process.env.NEXT_PUBLIC_SUPABASE_URL);
const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? '';
const anonymous = key.startsWith('sb_publishable_') ||
  (key.split('.').length === 3 && JSON.parse(Buffer.from(key.split('.')[1], 'base64url')).role === 'anon');
assert(anonymous && origin.protocol === 'https:' && origin.hostname.endsWith('.supabase.co') &&
  !origin.port && !origin.username && !origin.password && origin.pathname === '/' && !origin.search && !origin.hash,
'Expected an HTTPS Supabase public content source and public key');

const root = resolve('.eq-local');
await mkdir(root, { recursive: true });
assert.equal(await realpath(root), root);
const folder = resolve(root, 'preview-content');
await mkdir(folder, { recursive: true });
assert.equal(await realpath(folder), folder);

const rows = {};
const objects = {};
const prefix = '/storage/v1/object/public/';
async function get(url, headers) {
  const response = await fetch(url, { headers, redirect: 'error', signal: AbortSignal.timeout(20000) });
  assert(response.ok, 'Public content request failed with HTTP ' + response.status);
  return response;
}
async function capture(value, bucket, relative) {
  const url = new URL(relative ? prefix + bucket + '/' + value.split('/').map(encodeURIComponent).join('/') : value, origin);
  assert(url.origin === origin.origin && !url.search && !url.hash && !url.username && !url.password &&
    url.pathname.startsWith(prefix + bucket + '/'), 'Image is outside the approved public bucket');
  const response = await get(url);
  const type = response.headers.get('content-type')?.split(';')[0];
  const extension = mimeTypes[type];
  assert(extension, 'Unexpected asset content type');
  const bytes = Buffer.from(await response.arrayBuffer());
  assert(bytes.length > 0 && bytes.length <= 5 * 1024 * 1024, 'Invalid asset size');
  const file = createHash('sha256').update(bytes).digest('hex') + '.' + extension;
  const path = bucket + '/preview/' + file;
  if (!objects[path]) {
    await writeFile(resolve(folder, file), bytes, { flag: 'wx' }).catch(error => {
      if (error.code !== 'EEXIST') throw error;
    });
    objects[path] = type;
  }
  return relative ? 'preview/' + file : path;
}

for (const [table, columns] of Object.entries(catalog)) {
  const url = new URL('/rest/v1/' + table, origin);
  url.search = new URLSearchParams({ select: columns.join(','), is_active: 'eq.true', order: 'sort_order.asc,id.asc', limit: '501' });
  const result = await (await get(url, { apikey: key })).json();
  assert(Array.isArray(result) && result.length > 0 && result.length <= 500, 'Unexpected public row count');
  for (const row of result) {
    const field = table === 'who_is_it_characters' ? 'image_path' : 'image_url';
    if (row[field]) row[field] = await capture(row[field], buckets[table], field === 'image_path');
  }
  rows[table] = result;
  console.log(table + ': ' + result.length + ' public rows');
}

await writeFile(resolve(folder, 'manifest.json'), JSON.stringify({ rows, objects }), { flag: 'wx' });
console.log(Object.keys(objects).length + ' public assets staged locally');
