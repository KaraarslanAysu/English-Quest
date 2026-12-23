import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFile, readdir } from 'node:fs/promises';
import { join } from 'node:path';
import { pronunciationKey } from '../../../lib/pronunciation.ts';
import { uploadPlan } from '../../../scripts/upload-pronunciation.mjs';

const manifests = [
  'alphabet', 'animals', 'colors', 'days', 'food-and-drinks-36', 'months', 'numbers',
];
const accents = ['en-GB', 'en-US'];
const bucket = 'pronunciation';
const previewOrigin = 'http://127.0.0.1:56721';

async function prepareBatch() {
  const root = '.eq-local/azure-speech';
  const plan = new Map();
  let duplicates = 0;
  let files = 0;
  for (const name of manifests) {
    const { items, topic } = JSON.parse(await readFile(join(root, name + '.json'), 'utf8'));
    assert.equal(topic, name === 'food-and-drinks-36' ? 'food-and-drinks' : name);
    for (const accent of accents) for (const part of ['word', 'phrase']) {
      const dir = join(root, 'generated', topic, accent, part + 's');
      assert.deepEqual((await readdir(dir)).filter(file => file.endsWith('.mp3')).sort(),
        items.map(item => item.id + '.mp3').sort());
      for (const item of items) {
        assert.match(item.id, /^[a-z0-9-]+$/);
        const letter = topic === 'alphabet' && part === 'word';
        const text = letter ? item.id : item[accent]?.[part] ?? item[part];
        const key = pronunciationKey(text, accent, letter ? 'letter' : 'text');
        assert(key, 'Every recording must have a canonical playback key');
        const bytes = await readFile(join(dir, item.id + '.mp3'));
        assert(bytes.length > 128 && bytes[0] === 255 && (bytes[1] & 224) === 224, 'Invalid source MP3');
        files++;
        if (plan.has(key)) {
          // Alphabet's example recording is preferred to another clip of the same word.
          assert(!letter, 'Duplicate Alphabet letter');
          duplicates++;
          continue;
        }
        plan.set(key, { key, bytes, digest: createHash('sha256').update(bytes).digest('hex') });
      }
    }
  }
  assert.equal(files, 600);
  return { files, duplicates, plan: [...plan.values()] };
}

export async function importPronunciation(origin, admin, anon) {
  assert.equal(origin, previewOrigin, 'Local import requires the isolated Preview gateway');
  assert(admin && anon, 'Local Storage credentials unavailable');
  const { files, duplicates, plan } = await prepareBatch();
  const base = origin + '/storage/v1/';
  const header = key => ({ apikey: key, Authorization: 'Bearer ' + key, 'Content-Type': 'application/json' });
  const request = (path, options = {}) => fetch(base + path, { ...options, redirect: 'error', signal: AbortSignal.timeout(15000) });
  const existing = await request('bucket/' + bucket, { headers: header(admin) });
  const config = { id: bucket, name: bucket, public: true, file_size_limit: 5242880, allowed_mime_types: ['audio/mpeg'] };
  const existingData = await existing.json();
  if (existing.ok) {
    assert.equal(existingData.public, config.public);
    assert.equal(existingData.file_size_limit, config.file_size_limit);
    assert.deepEqual(existingData.allowed_mime_types, config.allowed_mime_types);
  } else {
    assert(existing.status === 404 || (existing.status === 400 && String(existingData.statusCode) === '404'), 'Bucket inspection failed');
    const created = await request('bucket', { method: 'POST', headers: header(admin), body: JSON.stringify(config) });
    assert(created.ok, `Bucket creation failed (HTTP ${created.status})`);
  }

  const result = await uploadPlan(plan, { origin, bucket, secret: admin, allowLocalPreview: true });
  const list = await request('object/list/' + bucket, {
    method: 'POST', headers: header(anon), body: JSON.stringify({ prefix: 'v1', limit: 1 }),
  });
  assert(list.ok && (await list.json()).length === 0, 'Anonymous listing must stay closed');
  console.log(`Verified ${files} Azure files mapped to ${plan.length} byte-verified public objects (${duplicates} reused keys). Uploaded ${result.uploaded}; skipped ${result.skipped}.`);
}
