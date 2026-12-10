import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';
import vm from 'node:vm';
import ts from 'typescript';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';

// A small harness for these components only; no Next server or Supabase needed.
const project = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const require = createRequire(import.meta.url);
function harness(root) {
  let selected = 'easy';
  const routes = [];
  const cache = new Map();
  function load(path) {
    if (cache.has(path)) return cache.get(path).exports;
    const mod = {exports:{}};
    cache.set(path,mod);
    const js = ts.transpileModule(readFileSync(path,'utf8'), {compilerOptions:{module:ts.ModuleKind.CommonJS,jsx:ts.JsxEmit.ReactJSX,esModuleInterop:true}}).outputText;
    const localRequire = name => {
      if (name==='next/navigation') return {useRouter:()=>({push:url=>routes.push(url)})};
      if (name==='react') return {...React,useState:()=>[selected, value=>{ selected=value; }]};
      if (name.startsWith('@/')) return load(resolve(root,name.slice(2)+'.tsx'));
      if (name === './navigation') return load(resolve(dirname(path), 'navigation.ts'));
      if (name.startsWith('.')) return load(resolve(dirname(path),name+'.tsx'));
      return require(name);
    };
    vm.runInThisContext('(function(require,module,exports){'+js+'\n})',{filename:path})(localRequire,mod,mod.exports);
    return mod.exports;
  }
  function expand(el) {
    if (!React.isValidElement(el)) return [];
    if (typeof el.type==='function') return expand(el.type(el.props));
    return [el,...React.Children.toArray(el.props.children).flatMap(expand)];
  }
  return { load, routes, set: value=>{ selected=value; }, expand };
}
const games = ['hangman','sentence-scramble'];
const levels = ['easy','medium','hard'];
const sha = value=>createHash('sha256').update(value).digest('hex');
const snapshots = JSON.parse(readFileSync(new URL('./shared-game-start.snapshots.json',import.meta.url),'utf8'));
for (const game of games) {
  test(`${game}: original HTML and styles preserved for all three levels`, ()=>{
    const h=harness(project);
    const Start=h.load(resolve(project,`games/${game}/StartPage.tsx`)).default;
    for (const level of levels) {
      h.set(level);
      assert.equal(sha(renderToStaticMarkup(React.createElement(Start))), snapshots[game][level]);
    }
  });
  test(`${game}: difficulty selection and solo / teacher navigation`, ()=>{
    const h=harness(project);
    const Start=h.load(resolve(project,`games/${game}/StartPage.tsx`)).default;
    const buttons=()=>h.expand(React.createElement(Start)).filter(e=>e.type==='button');
    for (const [i,level] of levels.entries()) {
      buttons()[i].props.onClick();
      const current=buttons();
      assert.equal(current.filter(x=>x.props['aria-pressed']===true).length,1);
      assert.equal(current[i].props['aria-pressed'],true);
      current.find(x=>x.props.className==='eq-paper-game-play').props.onClick();
      const solo = new URL(h.routes.at(-1), 'https://example.test');
      assert.equal(solo.pathname, `/games/${game}/solo`);
      assert.equal(solo.searchParams.get('difficulty'), level);
      if (game === 'sentence-scramble') assert.ok(solo.searchParams.get('session'));
      else assert.equal(solo.searchParams.get('session'), null);
    }
    buttons().find(x=>x.props.className==='eq-paper-game-teacher').props.onClick();
    const teacher = new URL(h.routes.at(-1), 'https://example.test');
    assert.equal(teacher.pathname, `/games/${game}/teacher`);
    if (game === 'sentence-scramble') assert.ok(teacher.searchParams.get('session'));
    else assert.equal(teacher.searchParams.get('session'), null);
  });
}
