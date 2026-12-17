import assert from 'node:assert/strict';
import test from 'node:test';
import { topicItems } from '../learning/vocabulary-topics/content.ts';
import { makeQuestion } from '../learning/shared/vocabulary-quiz.ts';

test('new Practice topics preserve category sizes and calendar order', () => {
  for (const [topic, categories] of Object.entries({
    animals: { 'Pets & Farm': 8, Wild: 8, 'Birds & Sea': 8 },
    days: { Weekday: 5, Weekend: 2 },
    months: { Winter: 3, Spring: 3, Summer: 3, Autumn: 3 },
  })) {
    const entries = topicItems[topic];
    assert.equal(new Set(entries.map(item => item.id)).size, entries.length);
    assert.deepEqual(Object.fromEntries(Object.entries(Object.groupBy(entries, item => item.category))
      .map(([category, items]) => [category, items.length])), categories);
  }
  assert.deepEqual(topicItems.days.map(item => item.abbreviation), ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN']);
  assert.deepEqual(topicItems.months.map(item => item.number), Array.from({ length: 12 }, (_, i) => i + 1));
});

test('each new topic provides four distinct answers without repeating the previous prompt', () => {
  for (const entries of Object.values(topicItems)) {
    for (const previous of entries) {
      const { answer, options } = makeQuestion(entries, previous, () => .5);
      assert.notEqual(answer.id, previous.id);
      assert.equal(new Set(options.map(item => item.id)).size, 4);
      assert(options.includes(answer));
      assert(options.every(item => entries.includes(item)));
    }
  }
});
