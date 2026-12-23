import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import { planUploads, uploadPlan } from '../scripts/upload-pronunciation.mjs';

const bytes = Buffer.from([0xff, 0xfb, 0x90, 0x64]);
const item = {
  key: 'v1/en-US/text/dog.mp3', bytes, digest: createHash('sha256').update(bytes).digest('hex'),
};

test('offline manifest collapses an identical key and rejects conflicts or missing approval', async context => {
  const dir = await mkdtemp(join(tmpdir(), 'eq-audio-test-'));
  context.after(() => rm(dir, { recursive: true, force: true }));
  const manifest = join(dir, 'manifest.json');
  const row = { file: 'one.mp3', text: 'Dog', accent: 'en-US', kind: 'text', rightsEvidence: 'test only' };
  await writeFile(join(dir, 'one.mp3'), bytes);
  await writeFile(join(dir, 'two.mp3'), Buffer.concat([bytes, Buffer.from([1])]));
  await writeFile(manifest, JSON.stringify([row, { ...row, text: ' dog ' }]));
  assert.deepEqual(await planUploads(manifest), [item]);
  await writeFile(manifest, JSON.stringify([row, { ...row, file: 'two.mp3' }]));
  await assert.rejects(planUploads(manifest), /Conflicting recordings/);
  await writeFile(manifest, JSON.stringify([{ ...row, rightsEvidence: '' }]));
  await assert.rejects(planUploads(manifest), /unapproved/);
});

test('reruns skip identical public objects and never overwrite remote conflicts', async () => {
  let remote;
  let writes = 0;
  const config = {
    origin: 'https://test.example', bucket: 'pronunciation', secret: 'sb_secret_mock',
    async request(url, options) {
      if (options.method === 'POST') {
        assert.match(url, /\/storage\/v1\/object\/pronunciation\//);
        assert.equal(options.headers['x-upsert'], 'false');
        assert.equal(options.headers.apikey, 'sb_secret_mock');
        writes++;
        remote = options.body;
        return new Response(null, { status: 201 });
      }
      assert.match(url, /\/storage\/v1\/object\/public\//);
      assert.equal(options.headers, undefined);
      return remote ? new Response(remote) : Response.json({ statusCode: '404' }, { status: 400 });
    },
  };
  assert.deepEqual(await uploadPlan([item], config), { uploaded: 1, skipped: 0 });
  assert.deepEqual(await uploadPlan([item], config), { uploaded: 0, skipped: 1 });
  remote = Buffer.from('different');
  await assert.rejects(uploadPlan([item], config), /Remote content conflicts/);
  assert.equal(writes, 1);
});
