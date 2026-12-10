import test from 'node:test';
import assert from 'node:assert/strict';
import { getGameCategories, getGameLabels, getFacetCounts, filterGames } from '../lib/game-categories.ts';
const games = [
  {slug:'number-balloons', categories:['Listening','Vocabulary'], topics:['Numbers'], game_types:['Arcade'], category:'NUMBER PRACTICE'},
  {slug:'hangman', categories:['Vocabulary','Writing & Spelling'], topics:['General English'], game_types:['Guessing'], category:'PUZZLE GAME'},
  {slug:'house-parts', categories:['Vocabulary'], topics:['House & Rooms'], game_types:['Exploration']},
  {slug:'sentence-scramble', categories:['Grammar'], topics:['Sentence Structure'], game_types:['Puzzle'], category:'ADVENTURE GAME'},
  {slug:'who-is-it', categories:['Vocabulary','Reading'], topics:['People'], game_types:['Guessing']},
  {slug:'the-escape-2', categories:[], topics:[], game_types:[], coming_soon:true},
  {slug:'the-escape', categories:[], topics:[], game_types:[], coming_soon:true},
];
const slugs = rows => rows.map(g => g.slug);
test('all seven active fixture rows appear once in original order', () => assert.deepEqual(filterGames(games),games));
test('category filters use database labels exclusively', () => {
  assert.deepEqual(slugs(filterGames(games,{categories:'Vocabulary'})),['number-balloons','hangman','house-parts','who-is-it']);
  assert.deepEqual(slugs(filterGames(games,{categories:'Grammar'})),['sentence-scramble']);
  assert.deepEqual(filterGames(games,{categories:'ADVENTURE GAME'}),[]);
});
test('all three facets combine with AND', () => assert.deepEqual(slugs(filterGames(games,{categories:'Vocabulary',topics:'People',game_types:'Guessing'})),['who-is-it']));
test('incompatible filters give no results', () => assert.deepEqual(filterGames(games,{categories:'Grammar',topics:'Numbers',game_types:'Arcade'}),[]));
test('topic and type can be selected independently', () => {
  assert.deepEqual(slugs(filterGames(games,{topics:'Numbers'})),['number-balloons']);
  assert.deepEqual(slugs(filterGames(games,{game_types:'Guessing'})),['hangman','who-is-it']);
});
test('category order and counts omit unused labels', () => assert.deepEqual(getFacetCounts(games,'categories'),[
  {key:'vocabulary',label:'Vocabulary',count:4},{key:'grammar',label:'Grammar',count:1},{key:'listening',label:'Listening',count:1},{key:'reading',label:'Reading',count:1},{key:'writing & spelling',label:'Writing & Spelling',count:1},
]));
test('case and whitespace variants are deduplicated', () => {
  const row={slug:'x',categories:[' Vocabulary ','vocabulary','VOCABULARY'],topics:[' Food  & Drinks ','food & drinks']};
  assert.deepEqual(getGameCategories(row),['Vocabulary']);
  assert.deepEqual(getFacetCounts([row],'topics'),[{key:'food & drinks',label:'Food & Drinks',count:1}]);
  assert.deepEqual(filterGames([row],{topics:' FOOD & DRINKS '}),[row]);
});
test('new database categories, topics and types require no slug changes', () => {
  const row={slug:'new',categories:['Speaking','Custom Skill'],topics:['Animals','Nature'],game_types:['Memory','Matching']};
  assert.deepEqual(filterGames([...games,row],{categories:'Speaking',topics:'Nature',game_types:'Matching'}),[row]);
  assert.equal(getFacetCounts([...games,row],'topics').some(x=>x.label==='Animals'),true);
  assert.equal(getFacetCounts([...games,row],'categories').some(x=>x.label==='Custom Skill'),true);
});
test('editing the database overrides earlier labels even on a known slug', () => {
  const row={...games[0],categories:['Reading'],topics:['Travel'],game_types:['Quiz']};
  assert.deepEqual(filterGames([row],{categories:'Listening'}),[]);
  assert.deepEqual(filterGames([row],{categories:'Reading',topics:'Travel',game_types:'Quiz'}),[row]);
});
test('unclassified games never infer categories from slug or old category', () => {
  const row={slug:'number-balloons',category:'NUMBER PRACTICE',categories:[]};
  assert.deepEqual(getGameCategories(row),[]);
  assert.deepEqual(filterGames([row]),[row]);
  assert.deepEqual(filterGames([row],{categories:'Listening'}),[]);
});
test('null, blank and unexpected array elements are ignored safely', () => {
  assert.deepEqual(getGameLabels({slug:'x',topics:null},'topics'),[]);
  assert.deepEqual(getGameLabels({slug:'x',game_types:[' ',null,7,'Memory']},'game_types'),['Memory']);
});
test('database labels are treated as data, not object keys or split strings', () => {
  assert.deepEqual(getGameLabels({slug:'x',topics:['__proto__','Food, drinks']},'topics'),['__proto__','Food, drinks']);
});
