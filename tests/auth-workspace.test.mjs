import assert from 'node:assert/strict';
import test from 'node:test';
import { activeWorkspace, profilePath, workspacePath } from '../lib/auth/workspace.ts';

test('workspace preferences require Teacher capability to resolve to Teacher Space', () => {
  for (const preference of ['teacher', 'player', 'invalid', undefined]) {
    assert.equal(activeWorkspace(preference, false), 'player');
  }
  assert.equal(profilePath(activeWorkspace('teacher', true)), '/account/teacher');
  assert.equal(profilePath(activeWorkspace('player', true)), '/account/player');
  assert.equal(activeWorkspace(undefined, true), 'player');
  assert.equal(workspacePath('player'), '/');
  assert.equal(workspacePath('teacher'), '/account/teacher');
});
