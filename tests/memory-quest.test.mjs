import test from 'node:test';
import assert from 'node:assert/strict';
import { closeMismatch, makeRound, reveal, uniqueItems } from '../games/memory-quest/round.ts';
import { createQuestAudio } from '../games/memory-quest/audio.ts';

const sample = Array.from({ length: 14 }, (_, i) => ({ id: String(i), word: 'Word ' + i, visual: String(i), kind: 'digit' }));
const colliding = [...sample, { ...sample[0], id: 'other', visual: 'unique' },
  { ...sample[1], id: 'picture', word: 'Other word' }];

test('deck has a single visual and word per pair even with overlapping vocabulary', () => {
  assert.equal(uniqueItems(colliding).length, 14);
  assert.equal(makeRound(colliding, 15), null);
  const round = makeRound(colliding, 12, () => .5);
  assert.equal(round.cards.length, 24);
  assert.equal(round.startedAt, null);
  assert.deepEqual(round.opened, []);
  const pairs = Object.groupBy(round.cards, card => card.item.id);
  assert.equal(Object.keys(pairs).length, 12);
  for (const pair of Object.values(pairs)) assert.deepEqual(pair.map(card => card.face).sort(), ['visual', 'word']);
});

test('rapid input is locked on mismatch and results stop on final match', () => {
  let round = makeRound(sample, 2, () => .5);
  const other = round.cards.findIndex(card => card.item.id !== round.cards[0].item.id);
  round = reveal(round, 0, 100);
  assert.equal(reveal(round, 0, 150), round);
  round = reveal(round, other, 200);
  assert.equal(round.moves, 1);
  assert.equal(reveal(round, 3, 250), round);
  round = closeMismatch(round);
  assert.deepEqual(round.opened, []);
  const firstPair = round.cards.findIndex((card, index) => index > 0 && card.item.id === round.cards[0].item.id);
  round = reveal(reveal(round, 0, 300), firstPair, 400);
  assert.equal(round.matched.length, 2);
  assert.equal(reveal(round, 0, 450), round);
  const last = [0, 1, 2, 3].filter(index => !round.matched.includes(index));
  round = reveal(reveal(round, last[0], 500), last[1], 600);
  assert.equal(round.startedAt, 100);
  assert.equal(round.endedAt, 600);
  assert.equal(round.moves, 3);
  assert.equal(reveal(round, 0, 700), round);
  const restarted = makeRound(sample, 2, () => .01);
  assert.deepEqual([restarted.moves, restarted.matched.length, restarted.startedAt], [0, 0, null]);
  assert.notDeepEqual(restarted.cards, round.cards);
});

test('final cues wait for effect and pronunciation and restart cancels queued steps', async () => {
  const events = [];
  let finish;
  const audio = createQuestAudio({
    play(name) {
      events.push(name);
      return new Promise(resolve => { finish = resolve; });
    },
    stop() { finish?.(); },
  }, {
    play(word) {
      events.push(word);
      return new Promise(resolve => { finish = resolve; });
    },
    stop() { finish?.(); },
  });
  const sequence = audio.run([
    () => audio.effect('match-success'),
    () => audio.pronounce('Dog', 'en-GB', 1),
    () => audio.effect('chest-open'),
    () => audio.effect('quest-complete'),
  ], true);
  await Promise.resolve();
  await audio.run([() => audio.effect('book-open')]);
  assert.deepEqual(events, ['match-success']);
  finish();
  await Promise.resolve();
  assert.deepEqual(events, ['match-success', 'Dog']);
  finish('played');
  await Promise.resolve();
  assert.deepEqual(events, ['match-success', 'Dog', 'chest-open']);
  audio.stop();
  await sequence;
  assert.equal(events.includes('quest-complete'), false);
});

test('effect player settles on media error, rejection and cancellation', async () => {
  const { createEffects } = await import('../games/memory-quest/audio.ts');
  const original = globalThis.Audio;
  const clips = [];
  globalThis.Audio = class {
    constructor(url) { this.url = url; clips.push(this); }
    play() { return this.url.includes('book-close') ? Promise.reject(new Error('blocked')) : Promise.resolve(); }
    pause() { this.paused = true; }
  };
  try {
    const effects = createEffects();
    const first = effects.play('book-open');
    const obsolete = clips[0].onended;
    const second = effects.play('chest-open');
    await first;
    assert.equal(clips[0].paused, true);
    obsolete();
    assert.equal(clips[1].paused, undefined);
    clips[1].onerror();
    await second;
    await effects.play('book-close');
    assert.equal(clips[2].paused, true);
    const final = effects.play('quest-complete');
    effects.stop();
    await final;
    assert.equal(clips[3].paused, true);
  } finally {
    if (original === undefined) delete globalThis.Audio;
    else globalThis.Audio = original;
  }
});
