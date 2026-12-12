import test from 'node:test';
import assert from 'node:assert/strict';
import { launchHref, returnToSetup, setupPath, soloPath, teacherPath } from '../games/hangman/navigation.ts';

// Exercise the actual navigation helper against a minimal browser history model.
function historyModel(entries) {
  let index = entries.length - 1;
  return {
    back: () => { index = Math.max(0, index - 1); },
    replace: href => { entries[index] = href; },
    current: () => entries[index],
    length: () => entries.length,
  };
}

for (const path of [soloPath, teacherPath]) {
  test(`hangman ${path}: in-app Back then browser Back reaches home`, () => {
    const session = crypto.randomUUID();
    const href = launchHref(path, session, 'medium');
    const url = new URL(href, 'https://example.test');
    assert.equal(url.pathname, path);
    assert.equal(url.searchParams.get('difficulty'), path === soloPath ? 'medium' : null);
    const history = historyModel(['/', setupPath, href]);
    returnToSetup(history, path, url.searchParams.get('session'));
    assert.equal(history.current(), setupPath);
    assert.equal(history.length(), 3);
    history.back();
    assert.equal(history.current(), '/');
  });
}

test('hangman: direct, stale and mismatched sessions replace the current page safely', () => {
  launchHref(soloPath, 'old', 'easy');
  launchHref(teacherPath, 'current');
  for (const [path, session] of [[soloPath, null], [soloPath, 'old'], [soloPath, 'current']]) {
    const history = historyModel([path]);
    returnToSetup(history, path, session);
    assert.equal(history.current(), setupPath);
    assert.equal(history.length(), 1);
  }
});
