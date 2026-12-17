import assert from 'node:assert/strict';
import test from 'node:test';
import { categories, foodClip, foodIn, foodItems } from '../learning/food-and-drinks/content.ts';
import { makeQuestion } from '../learning/shared/vocabulary-quiz.ts';

test('Food & Drinks covers 36 unique entries in six equal categories', () => {
  const groups = categories.slice(1).map(foodIn);
  assert.deepEqual(groups.map(items => items.length), [6, 6, 6, 6, 6, 6]);
  assert.deepEqual(groups.flat(), foodIn('All'));
  assert.equal(new Set(foodItems.map(item => item.id)).size, 36);
});

test('Food & Drinks resolves distinct accent and clip paths only in development', () => {
  const original = process.env.NODE_ENV;
  try {
    process.env.NODE_ENV = 'development';
    const paths = foodItems.flatMap(item => ['en-US', 'en-GB'].flatMap(accent =>
      ['name', 'example'].map(part => foodClip(item, accent, part))));
    assert.equal(new Set(paths).size, 144);
    assert.equal(paths[0], '/learning/food-and-drinks/audio/en-US/words/apple.mp3');
    assert.equal(paths[3], '/learning/food-and-drinks/audio/en-GB/phrases/apple.mp3');
    process.env.NODE_ENV = 'production';
    assert.equal(foodClip(foodItems[0], 'en-US', 'name'), undefined);
  } finally {
    if (original === undefined) delete process.env.NODE_ENV;
    else process.env.NODE_ENV = original;
  }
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
