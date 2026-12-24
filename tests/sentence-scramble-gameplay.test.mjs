import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { evaluateSentence, parseSoloQuestions, scrambleSoloWords, selectSoloQuestions, sentenceKey, shuffleWords } from '../games/sentence-scramble/gameplay.ts';

const source = readFileSync(new URL('../supabase/content/sentence-scramble.sql', import.meta.url), 'utf8');
const seed = source.split('$sentences$')[1].trim().split('\n').map((line, id) => {
  const [difficulty, sentence, translation, hint] = line.split('|');
  return { difficulty, id: String(id), name: JSON.stringify({ sentence, translation, hint }) };
});

function eligibleQuestions(difficulty) {
  return parseSoloQuestions(seed.filter(row => row.difficulty === difficulty), difficulty);
}

test('sentence scramble: incomplete sentences are not graded as incorrect', () => {
  assert.equal(evaluateSentence(['I'], ['I', 'learn.']), 'incomplete');
});

test('sentence scramble: answer matching retains case and final punctuation tolerance', () => {
  assert.equal(evaluateSentence(['i', 'learn'], ['I', 'learn.']), 'correct');
  assert.equal(evaluateSentence(['Where', 'are', 'you'], ['Where', 'are', 'you?']), 'correct');
});

test('sentence scramble: complete sentences in the wrong order are incorrect', () => {
  assert.equal(evaluateSentence(['learn', 'I'], ['I', 'learn.']), 'incorrect');
});

test('sentence scramble: retries shuffle a copy and retain duplicate words', () => {
  const original = Object.freeze(['I', 'know', 'I', 'can.']);
  const shuffled = shuffleWords(original, () => 0);
  assert.deepEqual(shuffled, ['know', 'I', 'can.', 'I']);
  assert.deepEqual(original, ['I', 'know', 'I', 'can.']);
});

test('solo seed supplies 100 unique playable sentences per difficulty', () => {
  const allKeys = new Set();
  for (const difficulty of ['easy', 'medium', 'hard']) {
    const eligible = eligibleQuestions(difficulty);
    assert.equal(eligible.length, 100);
    for (const question of eligible) {
      assert.equal(question.level.toLowerCase(), difficulty);
      assert.equal(evaluateSentence(question.words, question.answer), 'correct');
      const { words } = scrambleSoloWords(question);
      assert.deepEqual([...words].sort(), [...question.words].sort());
      assert.notDeepEqual(words, question.words);
      allKeys.add(sentenceKey(question));
    }
  }
  assert.equal(allKeys.size, 300);
});

test('consecutive solo rounds draw unique sentences and skip the preceding round at each difficulty', () => {
  for (const difficulty of ['easy', 'medium', 'hard']) {
    const eligible = eligibleQuestions(difficulty);
    let previous = [];
    for (let i = 0; i < 5; i++) {
      const current = selectSoloQuestions(eligible, previous, () => 0).map(sentenceKey);
      assert.equal(current.length, 3);
      assert.equal(new Set(current).size, 3);
      assert.ok(current.every(key => !previous.includes(key)));
      previous = current;
    }
  }
});

test('solo rounds exhaust unseen sentences before repeating and ignore duplicate entries', () => {
  const eligible = eligibleQuestions('easy').slice(0, 7);
  const duplicate = { ...eligible[0], id: 100, answer: ['i', 'eat', 'an', 'apple!'] };
  const previous = eligible.slice(0, 3).map(sentenceKey);
  const fresh = selectSoloQuestions([...eligible, duplicate], previous, () => 0).map(sentenceKey);
  assert.equal(new Set(fresh).size, 3);
  assert.ok(fresh.every(key => !previous.includes(key)));
  const small = selectSoloQuestions([...eligible.slice(0, 4), duplicate], previous, () => 0).map(sentenceKey);
  assert.equal(new Set(small).size, 3);
  assert.equal(small.filter(key => previous.includes(key)).length, 2);
});

test('solo content rejects missing and invalid database rows instead of using built-in sentences', () => {
  assert.throws(() => parseSoloQuestions([], 'easy'), /Not enough/);
  assert.throws(() => parseSoloQuestions([{ id: '1', name: '{"sentence":7}' }], 'easy'), /Invalid/);
});
