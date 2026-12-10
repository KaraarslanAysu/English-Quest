import test from 'node:test';
import assert from 'node:assert/strict';
import {
  defaultSettings, isValidRange, readSettings, settingsHref,
  setupPath, playPath, registerLaunch, wasLaunchedFromSetup,
} from '../games/number-balloons/navigation.ts';

test('number balloons: defaults and each difficulty round-trip through route parameters', () => {
  assert.deepEqual(readSettings(new URLSearchParams()), defaultSettings);
  for (const difficulty of ['easy', 'medium', 'hard']) {
    const settings = { difficulty, minNumber: 0, maxNumber: 45 };
    for (const path of [setupPath, playPath]) {
      const url = new URL(settingsHref(path, settings, 'test-session'), 'https://example.test');
      assert.equal(url.pathname, path);
      assert.deepEqual(readSettings(url.searchParams), settings);
      assert.equal(url.searchParams.get('session'), path === playPath ? 'test-session' : null);
    }
  }
});

test('number balloons: invalid route values fall back to a safe configuration', () => {
  for (const query of ['min=9&max=3', 'min=-1&max=100', 'min=2.5&max=9', 'min=NaN&max=9', 'min=0&max=Infinity', 'min=0&max=9007199254740992']) {
    assert.deepEqual(readSettings(new URLSearchParams(query)), defaultSettings);
  }
  assert.deepEqual(readSettings(new URLSearchParams('difficulty=unknown&min=&max=')), defaultSettings);
  assert.equal(isValidRange(0, 1), true);
  assert.equal(isValidRange(2, 2), false);
});

test('number balloons: only the current in-tab launch may use browser Back', () => {
  assert.equal(wasLaunchedFromSetup(null), false);
  assert.equal(wasLaunchedFromSetup('direct-link'), false);
  registerLaunch('first');
  assert.equal(wasLaunchedFromSetup('first'), true);
  registerLaunch('second');
  assert.equal(wasLaunchedFromSetup('first'), false);
  assert.equal(wasLaunchedFromSetup('second'), true);
});
