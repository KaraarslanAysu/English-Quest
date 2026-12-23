import { createHash } from 'node:crypto';
import { readFile, realpath, stat } from 'node:fs/promises';
import { dirname, isAbsolute, relative, resolve, sep } from 'node:path';
import { pathToFileURL } from 'node:url';
import { pronunciationKey } from '../lib/pronunciation.ts';

const limit = 5 * 1024 * 1024;
const hash = bytes => createHash('sha256').update(bytes).digest('hex');

export async function planUploads(manifestPath) {
  const root = await realpath(dirname(resolve(manifestPath)));
  const entries = JSON.parse(await readFile(manifestPath, 'utf8'));
  if (!Array.isArray(entries) || !entries.length) throw Error('Provide a non-empty approved recording manifest.');
  const planned = new Map();

  for (const [index, entry] of entries.entries()) {
    const row = index + 1;
    if (!entry || typeof entry.text !== 'string' || typeof entry.file !== 'string'
      || isAbsolute(entry.file) || !entry.file.toLowerCase().endsWith('.mp3')
      || !['en-GB', 'en-US'].includes(entry.accent) || !['text', 'letter'].includes(entry.kind)
      || typeof entry.rightsEvidence !== 'string' || !entry.rightsEvidence.trim()) {
      throw Error(`Invalid or unapproved manifest row ${row}.`);
    }
    const key = pronunciationKey(entry.text, entry.accent, entry.kind);
    if (!key) throw Error(`Invalid pronunciation key at row ${row}.`);
    const path = await realpath(resolve(root, entry.file));
    const localPath = relative(root, path);
    if (localPath.startsWith('..' + sep) || localPath === '..' || isAbsolute(localPath)) {
      throw Error(`File outside manifest directory at row ${row}.`);
    }

    const metadata = await stat(path);
    if (!metadata.isFile() || metadata.size < 4 || metadata.size > limit) {
      throw Error(`Invalid MP3 file size at row ${row}.`);
    }
    const bytes = await readFile(path);
    if (bytes.toString('ascii', 0, 3) !== 'ID3' && !(bytes[0] === 0xff && (bytes[1] & 0xe0) === 0xe0)) {
      throw Error(`Missing MP3 signature at row ${row}.`);
    }
    const digest = hash(bytes);
    const previous = planned.get(key);
    if (previous && previous.digest !== digest) throw Error(`Conflicting recordings for ${key}.`);
    if (!previous) planned.set(key, { key, bytes, digest });
  }
  return [...planned.values()];
}

export async function uploadPlan(plan, { origin, bucket, secret, request = fetch, allowLocalPreview = false }) {
  const endpoint = new URL(origin);
  const localPreview = allowLocalPreview && origin === 'http://127.0.0.1:56721';
  if ((!localPreview && endpoint.protocol !== 'https:') || endpoint.origin !== origin || !/^[a-z0-9][a-z0-9-]*$/.test(bucket) || !secret) {
    throw Error('Set a bare HTTPS project origin, bucket name and private upload credential.');
  }

  const headers = { apikey: secret };
  // Legacy service-role keys are JWTs. New sb_secret keys use the apikey header.
  if (!secret.startsWith('sb_secret_')) headers.Authorization = `Bearer ${secret}`;
  const options = () => ({ redirect: 'error', signal: AbortSignal.timeout(15000) });
  const result = { uploaded: 0, skipped: 0 };

  async function check(url, item) {
    const response = await request(url, options());
    if (response.status === 404) return false;
    if (response.status === 400) {
      const error = await response.json().catch(() => null);
      if (String(error?.statusCode) === '404' || error?.code === 'NoSuchKey') return false;
    }
    if (!response.ok) throw Error(`Public read failed for ${item.key} (HTTP ${response.status}).`);
    if (hash(Buffer.from(await response.arrayBuffer())) !== item.digest) {
      throw Error(`Remote content conflicts at ${item.key}. Existing object was preserved.`);
    }
    return true;
  }

  for (const item of plan) {
    const url = `${origin}/storage/v1/object/public/${bucket}/${item.key}`;
    if (await check(url, item)) {
      result.skipped++;
      continue;
    }
    const upload = await request(`${origin}/storage/v1/object/${bucket}/${item.key}`, {
      ...options(), method: 'POST',
      headers: { ...headers, 'Content-Type': 'audio/mpeg', 'Cache-Control': 'max-age=3600', 'x-upsert': 'false' },
      body: item.bytes,
    });
    const uploaded = upload.ok;
    // Storage versions report concurrent duplicate uploads as HTTP 400 or 409.
    if (!uploaded && ![400, 409].includes(upload.status)) {
      throw Error(`Upload failed for ${item.key} (HTTP ${upload.status}).`);
    }
    if (!await check(url, item)) throw Error(`Object could not be verified after upload (HTTP ${upload.status}).`);
    if (uploaded) result.uploaded++;
    else result.skipped++;
  }
  return result;
}

async function main() {
  const [, , manifest, mode, ...extra] = process.argv;
  if (!manifest || (mode !== undefined && mode !== '--apply') || extra.length) {
    throw Error('Usage: node scripts/upload-pronunciation.mjs <approved-manifest.json> [--apply]');
  }
  const plan = await planUploads(manifest);
  console.log(`Validated ${plan.length} unique objects (${plan.reduce((sum, item) => sum + item.bytes.length, 0)} bytes).`);
  if (!mode) {
    console.log('Dry run complete. No network requests made.');
    return;
  }
  const result = await uploadPlan(plan, {
    origin: process.env.PRONUNCIATION_UPLOAD_SUPABASE_URL,
    bucket: process.env.PRONUNCIATION_UPLOAD_BUCKET,
    secret: process.env.PRONUNCIATION_UPLOAD_KEY,
  });
  console.log(`Uploaded ${result.uploaded}; skipped ${result.skipped} byte-identical objects.`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch(error => {
    // Print our sanitized failures without HTTP response bodies or credentials.
    console.error(error instanceof SyntaxError ? 'Invalid JSON in manifest.' : error.message);
    process.exitCode = 1;
  });
}
