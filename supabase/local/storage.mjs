import assert from 'node:assert/strict';
import { deflateSync, crc32 } from 'node:zlib';

// Deterministic RGB fixtures with no external image sources.
function png(number) {
  function int(value) {
    const bytes = Buffer.alloc(4);
    bytes.writeUInt32BE(value);
    return bytes;
  }
  function chunk(name, data) {
    const body = Buffer.concat([Buffer.from(name), data]);
    return Buffer.concat([int(data.length), body, int(crc32(body))]);
  }
  const header = Buffer.concat([int(64), int(64), Buffer.from([8, 2, 0, 0, 0])]);
  const pixels = Buffer.alloc(64 * 193);
  for (let y = 0; y < 64; y++) for (let x = 0; x < 64; x++) {
    const offset = y * 193 + x * 3 + 1;
    const dark = (y > 19 && y < 25 && (Math.abs(x - 21) < 3 || Math.abs(x - 43) < 3)) ||
      (y === 44 && x > 22 && x < 42);
    pixels.set(dark ? [40, 30, 60] : [120 + number * 9, 210 - number * 8, 130 + number * 7], offset);
  }
  return Buffer.concat([Buffer.from('89504e470d0a1a0a', 'hex'), chunk('IHDR', header),
  chunk('IDAT', deflateSync(pixels)), chunk('IEND', Buffer.alloc(0))]);
}
export async function storage({ url, ANON_KEY, SERVICE_ROLE_KEY }, seed, sql) {
  async function request(path, key, body, upload = false) {
    const response = await fetch(url + '/storage/v1/' + path, {
      redirect: 'error', signal: AbortSignal.timeout(15000), method: body ? 'POST' : 'GET',
      headers: { apikey: key, Authorization: 'Bearer ' + key, 'Content-Type': upload ? 'image/png' : 'application/json' },
      body: upload ? body : JSON.stringify(body)
    });
    if (!response.ok) throw Error('Storage ' + path + ' returned ' + response.status);
    return response;
  }
  const mime = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
  for (const name of ['game-covers', 'game-assets', 'who-is-it']) {
    const who = name === 'who-is-it';
    const items = who ? 13 : name === 'game-assets' ? 5 : 1;
    const options = { id: name, name, public: true, file_size_limit: who ? null : 5242880, allowed_mime_types: who ? null : mime };
    if (seed) await request('bucket', SERVICE_ROLE_KEY, options);
    const bucket = await (await request('bucket/' + name, SERVICE_ROLE_KEY)).json();
    assert(bucket.public && bucket.file_size_limit === options.file_size_limit);
    assert.deepEqual(bucket.allowed_mime_types, options.allowed_mime_types);
    for (let i = 1; i <= items; i++) {
      const path = name + '/' + (name === 'game-covers' ? 'cover' : i) + '.png';
      if (seed) await request('object/' + path, SERVICE_ROLE_KEY, png(i), true);
      const data = await fetch(url + '/storage/v1/object/public/' + path, { redirect: 'error', signal: AbortSignal.timeout(15000) });
      assert(data.ok && png(i).equals(Buffer.from(await data.arrayBuffer())));
    }
    const list = await (await request('object/list/' + name, ANON_KEY, { prefix: '' })).json();
    assert.equal(list.length, who ? items : 0);
  }
  assert.equal(sql("select count(*) from storage.buckets where public and not avif_autodetection and type='STANDARD' and versioning_status='DISABLED';"), '3');
  for (const role of ['anon', 'authenticated']) {
    assert.equal(sql("begin; set local role " + role + "; select count(*) from storage.objects where bucket_id='who-is-it'; rollback;"), '13');
  }
  assert.equal(sql("select count(*) from pg_policies where schemaname='storage' and cmd <> 'SELECT';"), '0');
  console.log('Three buckets, 19 public PNGs, listing policy and write policy inventory passed');
}
