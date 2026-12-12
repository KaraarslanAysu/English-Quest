import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import vm from 'node:vm';
import ts from 'typescript';
import React from 'react';

// Exercise the actual page handlers with a small hook harness. Browser tests
// separately verify React Activity's real hide/reveal lifecycle.
const require = createRequire(import.meta.url);
const source = readFileSync(new URL('../app/games/hangman/teacher/page.tsx', import.meta.url), 'utf8');
const js = ts.transpileModule(source, { compilerOptions: {
  module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX, esModuleInterop: true,
} }).outputText;

function harness() {
  const state = [];
  const routes = [];
  let cursor = 0;
  let cleanup;
  const mockReact = {
    ...React,
    useState(initial) {
      const index = cursor++;
      if (!(index in state)) state[index] = initial;
      return [state[index], value => { state[index] = value; }];
    },
    useCallback: callback => callback,
    useLayoutEffect: effect => { cleanup ??= effect(); },
  };
  function Game() { return null; }
  const localRequire = name => {
    if (name === 'react') return mockReact;
    if (name === 'next/navigation') return { useRouter: () => ({ back: () => routes.push('back'), replace: path => routes.push(path) }), useSearchParams: () => new URLSearchParams() };
    if (name === '@/games/hangman/navigation') return { returnToSetup: (router) => router.replace('/games/hangman'), teacherPath: '/games/hangman/teacher' };
    if (name === '@/games/hangman/HangmanGame') return { __esModule: true, default: Game };
    return require(name);
  };
  const mod = { exports: {} };
  vm.runInThisContext(`(function(require,module,exports){${js}\n})`)(localRequire, mod, mod.exports);
  const render = () => {
    cursor = 0;
    const content = mod.exports.default().props.children;
    const session = content.type(content.props);
    return session.type(session.props);
  };
  const flatten = el => React.isValidElement(el)
    ? [el, ...React.Children.toArray(el.props.children).flatMap(flatten)] : [];
  const find = (type, text) => flatten(render()).find(el => el.type === type && (!text || el.props.children === text));
  const fill = (word, hint) => {
    find('input').props.onChange({ target: { value: word } });
    find('textarea').props.onChange({ target: { value: hint } });
  };
  return { render, find, fill, routes, hide: () => cleanup(),
    values: () => [find('input').props.value, find('textarea').props.value] };
}

test('hangman teacher: leaving the form clears the word, hint and validation error', () => {
  const h = harness();
  h.fill('bad word', 'old hint');
  h.find('button', 'Start Game →').props.onClick();
  assert.ok(JSON.stringify(h.render()).includes('Please enter one word'));
  h.find('button', '← Back to Hangman').props.onClick();
  assert.deepEqual(h.routes, ['/games/hangman']);
  assert.deepEqual(h.values(), ['', '']);
  assert.ok(!JSON.stringify(h.render()).includes('Please enter one word'));
});

test('hangman teacher: route cleanup resets an unfinished game and its form', () => {
  const h = harness();
  h.fill('apple', 'fruit');
  h.find('button', 'Start Game →').props.onClick();
  assert.equal(h.render().props.word, 'APPLE');
  h.hide();
  assert.deepEqual(h.values(), ['', '']);
});

test('hangman teacher: gameplay Back preserves the current word and hint for editing', () => {
  const h = harness();
  h.fill('apple', 'fruit');
  h.find('button', 'Start Game →').props.onClick();
  h.render().props.onBack();
  assert.deepEqual(h.values(), ['APPLE', 'fruit']);
});


test('hangman teacher: hints are limited to 150 characters including pasted input', () => {
  const h = harness();
  const longHint = 'm'.repeat(200);
  h.fill('apple', longHint);
  assert.equal(h.find('textarea').props.maxLength, 150);
  assert.equal(h.values()[1], 'm'.repeat(150));
  h.find('button', 'Start Game →').props.onClick();
  assert.equal(h.render().props.hint.length, 150);
  h.render().props.onBack();
  assert.equal(h.values()[1].length, 150);
});
