import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFile, realpath } from 'node:fs/promises';
import { resolve } from 'node:path';
import { buckets, catalog, mimeTypes } from './spec.mjs';

export async function importPreview(url, status, sql) {
  assert(['http://127.0.0.1:56721', 'http://127.0.0.1:56621'].includes(url), 'Unexpected content target');
  const folder = resolve('.eq-local/preview-content');
  assert.equal(await realpath(folder), folder);
  const manifest = resolve(folder, 'manifest.json');
  assert.equal(await realpath(manifest), manifest);
  const { rows, objects } = JSON.parse(await readFile(manifest, 'utf8'));
  // Editorial corrections live alongside the snapshot and never change its source records.
  const editorialPath = resolve(folder, 'descriptions.json');
  const editorial = await realpath(editorialPath).then(async path => {
    assert.equal(path, editorialPath);
    return JSON.parse(await readFile(path, 'utf8'));
  }).catch(error => {
    if (error.code === 'ENOENT') return {};
    throw error;
  });
  assert(editorial && typeof editorial === 'object' && !Array.isArray(editorial));
  for (const [slug, description] of Object.entries(editorial)) {
    const game = rows.games.find(row => row.slug === slug);
    assert(game && typeof description === 'string' && description.trim() === description &&
      description.length > 0 && description.length <= 500, 'Invalid local catalogue description correction');
    game.description = description;
  }
  const storage = url + '/storage/v1/';
  const admin = { apikey: status.SERVICE_ROLE_KEY, Authorization: 'Bearer ' + status.SERVICE_ROLE_KEY };
  const objectData = new Map();

  for (const [path, type] of Object.entries(objects)) {
    const match = /^(game-covers|game-assets|who-is-it)\/preview\/([a-f0-9]{64})\.(png|jpg|webp|gif)$/.exec(path);
    assert(match && Object.hasOwn(mimeTypes, type) && mimeTypes[type] === match[3], 'Invalid preview image path');
    const file = resolve(folder, match[2] + '.' + match[3]);
    assert.equal(await realpath(file), file);
    const bytes = await readFile(file);
    assert(bytes.length > 0 && bytes.length <= 5 * 1024 * 1024);
    assert.equal(createHash('sha256').update(bytes).digest('hex'), match[2]);
    objectData.set(path, { bytes, type });
  }

  for (const [table, columns] of Object.entries(catalog)) {
    assert(Array.isArray(rows[table]) && rows[table].length > 0 && rows[table].length <= 500);
    for (const row of rows[table]) {
      assert(Object.keys(row).length === columns.length && columns.every(key => Object.hasOwn(row, key)));
      assert(row.is_active === true, 'Preview accepts active public content only');
      if (table === 'who_is_it_characters') assert(objectData.has(buckets[table] + '/' + row.image_path));
      else if (row.image_url !== null) {
        assert(typeof row.image_url === 'string' && row.image_url.startsWith(buckets[table] + '/preview/') &&
          objectData.has(row.image_url), 'Preview image is missing');
        row.image_url = storage + 'object/public/' + row.image_url;
      }
    }
  }

  async function request(path, options = {}) {
    return fetch(storage + path, { redirect: 'error', signal: AbortSignal.timeout(15000), ...options });
  }
  for (const bucket of Object.values(buckets)) {
    const existing = await request('bucket/' + bucket, { headers: admin });
    if (existing.ok) {
      assert((await existing.json()).public, 'Preview bucket is private');
      continue;
    }
    assert([400, 404].includes(existing.status), 'Preview bucket could not be inspected');
    const created = await request('bucket', {
      method: 'POST', headers: { ...admin, 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: bucket, name: bucket, public: true, file_size_limit: 5242880,
        allowed_mime_types: Object.keys(mimeTypes) }),
    });
    assert(created.ok, 'Preview bucket could not be created');
  }
  for (const [path, { bytes, type }] of objectData) {
    const existing = await request('object/public/' + path);
    if (existing.ok) {
      assert(bytes.equals(Buffer.from(await existing.arrayBuffer())), 'Existing preview object differs');
      continue;
    }
    const uploaded = await request('object/' + path, {
      method: 'POST', headers: { ...admin, 'Content-Type': type }, body: bytes,
    });
    assert(uploaded.ok, 'Preview object upload failed');
    const verified = await request('object/public/' + path);
    assert(verified.ok && bytes.equals(Buffer.from(await verified.arrayBuffer())), 'Preview image was not served intact');
  }

  const statements = Object.entries(catalog).map(([table, columns]) => {
    const conflict = table === 'games' ? 'slug' : 'id';
    const hex = Buffer.from(JSON.stringify(rows[table])).toString('hex');
    const mutable = columns.filter(column => column !== 'id' && column !== conflict);
    return [
      'UPDATE public.' + table + ' SET is_active = false WHERE is_active;',
      'INSERT INTO public.' + table + '(' + columns.join(', ') + ') SELECT ' + columns.join(', ') +
      ' FROM jsonb_populate_recordset(NULL::public.' + table + ", convert_from(decode('" + hex +
      "', 'hex'), 'UTF8')::jsonb) ON CONFLICT (" + conflict + ') DO UPDATE SET ' +
      mutable.map(column => column + '=EXCLUDED.' + column).join(', ') + ';',
    ].join('\n');
  });
  sql(['BEGIN;', ...statements, 'COMMIT;'].join('\n'));
  for (const table of Object.keys(catalog)) {
    assert.equal(sql('SELECT count(*) FROM public.' + table + ' WHERE is_active;'), String(rows[table].length));
    console.log(table + ': ' + rows[table].length + ' active preview rows');
  }
  console.log(objectData.size + ' original preview images verified');
}
