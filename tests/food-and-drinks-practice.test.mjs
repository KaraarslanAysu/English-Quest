import assert from 'node:assert/strict';
import test from 'node:test';
import { categories, foodIn, foodItems } from '../learning/food-and-drinks/content.ts';
import { makeQuestion } from '../learning/shared/vocabulary-quiz.ts';

test('Food & Drinks covers 36 unique entries in six equal categories', () => {
  const groups = categories.slice(1).map(foodIn);
  assert.deepEqual(groups.map(items => items.length), [6, 6, 6, 6, 6, 6]);
  assert.deepEqual(groups.flat(), foodIn('All'));
  assert.equal(new Set(foodItems.map(item => item.id)).size, 36);
});

test('Food & Drinks rounds use four distinct named items and skip the last answer', () => {
  for (const previous of foodItems) {
    const { answer, options } = makeQuestion(foodItems, previous, () => .5);
    assert.notEqual(answer.id, previous.id);
    assert.equal(new Set(options.map(item => item.name)).size, 4);
    assert(options.includes(answer));
    assert(options.every(item => foodItems.includes(item)));
  }
});
