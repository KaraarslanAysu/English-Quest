import test from 'node:test';
import assert from 'node:assert/strict';
import { shuffleItems } from '../games/house-parts/shuffle-items.ts';

const items = Object.freeze(Array.from({ length: 12 }, (_, i) => Object.freeze({
  id: `item-${i}`,
  room: ['bedroom', 'bathroom', 'living', 'kitchen'][Math.floor(i / 3)],
})));

test('house explorer: shuffle preserves each item and its assigned room without mutating the source', () => {
  const shuffled = shuffleItems(items, () => 0);
  assert.notStrictEqual(shuffled, items);
  assert.notDeepEqual(shuffled, items);
  assert.equal(new Set(shuffled).size, items.length);
  assert.deepEqual([...shuffled].sort((a, b) => a.id.localeCompare(b.id)),
    [...items].sort((a, b) => a.id.localeCompare(b.id)));
  assert.deepEqual(items.map(item => item.id), Array.from({ length: 12 }, (_, i) => `item-${i}`));
});

test('house explorer: Fisher–Yates uses the correct shrinking random range', () => {
  const values = [0.5, 0, 0.9];
  assert.deepEqual(shuffleItems(['a', 'b', 'c', 'd'], () => values.shift()), ['d', 'b', 'a', 'c']);
  assert.equal(values.length, 0);
});

test('house explorer: different random draws can produce different rounds; empty and single-item lists are safe', () => {
  assert.notDeepEqual(shuffleItems(items, () => 0), shuffleItems(items, () => 0.8));
  assert.deepEqual(shuffleItems([]), []);
  assert.deepEqual(shuffleItems([items[0]]), [items[0]]);
});
