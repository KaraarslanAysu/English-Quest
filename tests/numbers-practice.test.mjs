import assert from 'node:assert/strict';
import test from 'node:test';
import { categories, numbers, numbersIn } from '../learning/numbers/content.ts';
import { makeQuestion } from '../learning/numbers/quiz.ts';

test('Numbers Practice covers 0–20 and every ten from 30–100 exactly once', () => {
  const ranges = categories.slice(1).map(numbersIn);
  assert.deepEqual(ranges.map(range => range.length), [11, 10, 8]);
  assert.deepEqual(ranges.flat().map(item => Number(item.id)), [
    ...Array.from({ length: 21 }, (_, index) => index),
    ...Array.from({ length: 8 }, (_, index) => 30 + index * 10),
  ]);
  assert.equal(numbersIn('All').length, 29);
});

test('each Numbers listening question has four distinct entries and avoids repeating the answer', () => {
  for (const previous of numbers) {
    for (const value of [0, 0.25, 0.5, 0.99]) {
      const { answer, options } = makeQuestion(numbers, previous, () => value);
      assert.notEqual(answer.id, previous.id);
      assert.equal(options.length, 4);
      assert.equal(new Set(options.map(item => item.id)).size, 4);
      assert(options.every(item => numbers.includes(item)));
      assert(options.includes(answer));
    }
  }
});
