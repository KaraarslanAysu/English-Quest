import test from 'node:test';
import assert from 'node:assert/strict';
import { evaluateSentence, selectSoloQuestions, sentenceKey, shuffleWords } from '../games/sentence-scramble/gameplay.ts';
import { sentenceQuestions } from '../lib/sentence-scramble.ts';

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

test('solo rounds use all three eligible sentences in a different order with the current pool', () => {
  for (const level of ['Easy', 'Medium', 'Hard']) {
    const eligible = sentenceQuestions.filter(question => question.level === level);
    let previous = [];
    for (let i = 0; i < 5; i++) {
      const current = selectSoloQuestions(eligible, previous, () => 0).map(sentenceKey);
      assert.equal(current.length, 3);
      assert.deepEqual(new Set(current), new Set(eligible.map(sentenceKey)));
      assert.notEqual(current[0], previous[0]);
      previous = current;
    }
  }
});

test('solo rounds exhaust unseen sentences before repeating and ignore duplicate entries', () => {
  const eligible = sentenceQuestions.slice(0, 7);
  const duplicate = { ...eligible[0], id: 100, answer: ['i', 'eat', 'an', 'apple!'] };
  const previous = eligible.slice(0, 3).map(sentenceKey);
  const fresh = selectSoloQuestions([...eligible, duplicate], previous, () => 0).map(sentenceKey);
  assert.equal(new Set(fresh).size, 3);
  assert.ok(fresh.every(key => !previous.includes(key)));
  const small = selectSoloQuestions([...eligible.slice(0, 4), duplicate], previous, () => 0).map(sentenceKey);
  assert.equal(new Set(small).size, 3);
  assert.equal(small.filter(key => previous.includes(key)).length, 2);
});
