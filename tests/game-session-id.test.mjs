import test from 'node:test';
import assert from 'node:assert/strict';
import { webcrypto } from 'node:crypto';
import { createGameSessionId } from '../lib/game-session-id.ts';

const uuidV4 = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;

test('game session ID: uses native randomUUID when available', () => {
  const expected = '12345678-1234-4123-8123-123456789abc';
  const source = {
    randomUUID() { assert.equal(this, source); return expected; },
    getRandomValues() { assert.fail('native UUID should be preferred'); },
  };
  assert.equal(createGameSessionId(source), expected);
});

test('game session ID: HTTP fallback sets UUID version and variant bits', () => {
  const source = { getRandomValues(bytes) { return bytes.fill(255); } };
  assert.equal(createGameSessionId(source), 'ffffffff-ffff-4fff-bfff-ffffffffffff');
});

test('game session ID: HTTP fallback produces distinct valid random IDs', () => {
  const source = { getRandomValues: webcrypto.getRandomValues.bind(webcrypto) };
  const ids = Array.from({ length: 100 }, () => createGameSessionId(source));
  assert.ok(ids.every(id => uuidV4.test(id)));
  assert.equal(new Set(ids).size, ids.length);
});
