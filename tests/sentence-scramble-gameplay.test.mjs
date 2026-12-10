import test from 'node:test';
import assert from 'node:assert/strict';
import { evaluateSentence, shuffleWords } from '../games/sentence-scramble/gameplay.ts';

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
