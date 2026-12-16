import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { avatarFor, avatarGroup, avatars } from '../lib/auth/avatars.ts';

test('predefined avatar IDs are unique, backwards compatible and match the database constraint', () => {
  const ids = avatars.map(avatar => avatar.id);
  assert.equal(new Set(ids).size, ids.length);
  assert.equal(ids.length, 28);
  assert.deepEqual(Object.fromEntries(['characters', 'animals', 'icons'].map(group =>
    [group, ids.filter(id => avatarGroup(id) === group).length])),
  { characters: 12, animals: 12, icons: 4 });
  for (const id of ['default', 'comet', 'spark', 'bloom']) assert.equal(avatarFor(id).id, id);
  assert.equal(avatarFor('https://example.test/avatar').id, 'default');
  const migration = readFileSync(new URL('../supabase/migrations/20261216000000_profile_avatar_categories.sql', import.meta.url), 'utf8');
  const constraint = /CHECK \(avatar_id IN \(([^)]+)\)\)/.exec(migration)?.[1];
  assert(constraint);
  assert.deepEqual([...constraint.matchAll(/'([^']+)'/g)].map(match => match[1]), ids);
});
