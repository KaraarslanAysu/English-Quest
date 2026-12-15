import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { avatarFor, avatars } from '../lib/auth/avatars.ts';

test('predefined avatar IDs are unique, backwards compatible and match the database constraint', () => {
  const ids = avatars.map(avatar => avatar.id);
  assert.equal(new Set(ids).size, ids.length);
  assert(ids.length >= 12 && ids.length <= 16);
  for (const id of ['default', 'comet', 'spark', 'bloom']) assert.equal(avatarFor(id).id, id);
  assert.equal(avatarFor('https://example.test/avatar').id, 'default');
  const migration = readFileSync(new URL('../supabase/migrations/20261215020000_expand_profile_avatars.sql', import.meta.url), 'utf8');
  const constraint = /CHECK \(avatar_id IN \(([^)]+)\)\)/.exec(migration)?.[1];
  assert(constraint);
  assert.deepEqual([...constraint.matchAll(/'([^']+)'/g)].map(match => match[1]), ids);
});
