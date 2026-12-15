import assert from 'node:assert/strict';
import test from 'node:test';
import { gameDestination } from '../lib/auth/destinations.ts';

test('post-auth return accepts only existing public game and practice paths', () => {
  for (const path of ['/games/hangman/teacher', '/games/sentence-scramble/teacher', '/learning/alphabet']) {
    assert.equal(gameDestination(path), path);
  }
  for (const path of ['https://example.test', '//example.test', '/\\example.test', '/%2fexample.test',
    '/games/hangman?next=//example.test', '/games/../account', '/account/settings', undefined]) {
    assert.equal(gameDestination(path), null);
  }
});
