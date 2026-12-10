import test from 'node:test';
import assert from 'node:assert/strict';
import { launchHref, setupPath, soloPath, teacherPath, teacherHref, wasLaunchedFromSetup } from '../games/sentence-scramble/navigation.ts';

const parse = path => new URL(path, 'https://example.test');

test('sentence scramble: solo launches use the canonical route and preserve difficulty', () => {
  for (const difficulty of ['easy', 'medium', 'hard']) {
    const url = parse(launchHref(soloPath, difficulty, difficulty));
    assert.equal(url.pathname, `${setupPath}/solo`);
    assert.equal(url.searchParams.get('difficulty'), difficulty);
    assert.equal(wasLaunchedFromSetup(url.searchParams.get('session')), true);
  }
});

test('sentence scramble: direct links and stale sessions do not use browser Back', () => {
  launchHref(soloPath, 'old', 'easy');
  launchHref(teacherPath, 'current');
  assert.equal(wasLaunchedFromSetup(null), false);
  assert.equal(wasLaunchedFromSetup('old'), false);
  assert.equal(wasLaunchedFromSetup('current'), true);
});

test('sentence scramble: teacher play and setup URLs preserve only navigation identifiers', () => {
  const form = parse(launchHref(teacherPath, 'teacher-session'));
  const play = parse(teacherHref(form.searchParams.get('session'), 'play-session'));
  assert.equal(play.pathname, teacherPath);
  assert.deepEqual([...play.searchParams], [['session', 'teacher-session'], ['play', 'play-session']]);
  assert.equal(teacherHref('teacher-session'), form.pathname + form.search);
  assert.equal(teacherHref(null), teacherPath);
});
