import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import vm from 'node:vm';
import ts from 'typescript';
import React from 'react';

// Model the boundary's state and effect cleanup, without a Next.js server.
// Real Activity hide/reveal and game interactions are checked separately.
const require = createRequire(import.meta.url);
const source = readFileSync(new URL('../components/game/GameSessionBoundary.tsx', import.meta.url), 'utf8');
const js = ts.transpileModule(source, { compilerOptions: {
  module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX, esModuleInterop: true,
} }).outputText;

function harness(preserveOnBack = false) {
  let generation = 0;
  let routeId = 'initial';
  let cleanup;
  let active = false;
  const child = React.createElement('span', null, 'game');
  const mod = { exports: {} };
  const localRequire = name => {
    if (name === 'react') return {
      ...React,
      useState: () => [generation, update => { generation = update(generation); }],
      useLayoutEffect: effect => {
        if (!active) {
          active = true;
          cleanup = effect();
        }
      },
    };
    if (name === 'next/navigation') return { useRouter: () => ({ bfcacheId: routeId }) };
    return require(name);
  };
  vm.runInThisContext(`(function(require,module,exports){${js}\n})`)(localRequire, mod, mod.exports);
  return {
    render: () => mod.exports.default({ children: child, preserveOnBack }),
    hide: () => { cleanup?.(); active = false; },
    navigate: id => { routeId = id; },
    child,
  };
}

test('game session: hiding an active round invalidates its entire subtree', () => {
  const h = harness();
  const first = h.render();
  h.hide();
  const next = h.render();
  assert.notEqual(next.key, first.key);
  h.hide();
  assert.notEqual(h.render().key, next.key);
});

test('game session: ordinary rerenders preserve the round and add no DOM wrapper', () => {
  const h = harness();
  const first = h.render();
  const next = h.render();
  assert.equal(first.type, React.Fragment);
  assert.equal(first.props.children, h.child);
  assert.equal(next.key, first.key);
});

test('game session: setup keeps the selection on Back but resets on a fresh route entry', () => {
  const h = harness(true);
  const first = h.render();
  h.hide();
  assert.equal(h.render().key, first.key);
  h.navigate('fresh-entry');
  assert.notEqual(h.render().key, first.key);
});
