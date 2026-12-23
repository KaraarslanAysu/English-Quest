import test from 'node:test';
import assert from 'node:assert/strict';
import { closeMismatch, difficulties, makeRound, reveal, uniqueItems } from '../games/memory-quest/round.ts';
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

function mockAudio() {
  const events = [];
  let finishEffect;
  let finishVoice;
  const audio = createQuestAudio({
    play(name) {
      events.push(name);
      return new Promise(resolve => { finishEffect = resolve; });
    },
    stop() { events.push('stop-effect'); finishEffect?.(); },
  }, {
    play(word, accent, _rate, { volume }) {
      events.push([word, accent, volume]);
      return new Promise(resolve => { finishVoice = resolve; });
    },
    stop() { events.push('stop-voice'); finishVoice?.('cancelled'); },
  });
  return { audio, events, effectEnd: () => finishEffect(), voiceEnd: () => finishVoice('played') };
}

const flush = () => new Promise(resolve => setImmediate(resolve));

test('all desktop configurations produce their full deck and finish on the last pair', () => {
  const expected = { Easy: [6, 4, 3], Medium: [9, 6, 3], Hard: [12, 8, 3] };
  for (const [level, { pairs, columns }] of Object.entries(difficulties)) {
    let round = makeRound(sample, pairs);
    assert.deepEqual([pairs, columns, round.cards.length / columns], expected[level]);
    assert.equal(round.cards.length, pairs * 2);
    const positions = Object.groupBy(round.cards.keys(), index => round.cards[index].item.id);
    for (const [attempt, [first, second]] of Object.values(positions).entries()) {
      const time = attempt * 2 + 1;
      round = reveal(reveal(round, first, time), second, time + 1);
      assert.equal(round.moves, attempt + 1);
      assert.equal(round.endedAt, attempt + 1 === pairs ? time + 1 : null);
    }
    assert.equal(round.matched.length, round.cards.length);
  }
});

test('legacy 16-card Medium settings rebuild an 18-card board with nine unique pairs', () => {
  const round = makeRound(sample, 8);
  assert.equal(round.cards.length, 18);
  assert.equal(new Set(round.cards.map(card => card.item.id)).size, 9);
  assert.equal(makeRound(sample.slice(0, 8), 8), null);
  assert.equal(makeRound(sample, 8.5), null);
});

test('rapid matches preserve FIFO speech without interrupting playback', async () => {
  const { audio, events, effectEnd, voiceEnd } = mockAudio();
  const first = audio.match('Dog');
  await flush();
  effectEnd();
  await flush();
  const second = audio.match('Cat');
  const third = audio.match('Bird');
  audio.book('book-close');
  assert.deepEqual(events, ['match-success', ['Dog', 'en-US', .75]]);
  voiceEnd();
  assert.equal(await first, 'played');
  voiceEnd();
  assert.equal(await second, 'played');
  voiceEnd();
  assert.equal(await third, 'played');
  assert.deepEqual(events, ['match-success', ['Dog', 'en-US', .75], ['Cat', 'en-US', .75], ['Bird', 'en-US', .75]]);
});

test('results await every valid word and treasure effects play only after the drain', async () => {
  const { audio, events, effectEnd, voiceEnd } = mockAudio();
  audio.match('Dog');
  audio.match('Cat');
  let ready = false;
  const transition = audio.finish().then(result => { ready = result; });
  await audio.openTreasure();
  await flush();
  effectEnd();
  await flush();
  assert.equal(ready, false);
  voiceEnd();
  await flush();
  assert.equal(ready, false);
  assert.deepEqual(events, ['match-success', ['Dog', 'en-US', .75], ['Cat', 'en-US', .75]]);
  voiceEnd();
  await transition;
  assert.equal(ready, true);
  assert.equal(audio.match('Bird'), undefined);
  assert.equal(audio.replay('Cat', 1000), undefined);
  const treasure = audio.openTreasure();
  await audio.openTreasure();
  assert.equal(events.at(-1), 'chest-open');
  effectEnd();
  await flush();
  assert.equal(events.at(-1), 'quest-complete');
  effectEnd();
  await treasure;
  assert.equal(events.filter(event => event === 'chest-open').length, 1);
});

test('restart cancels active and queued speech and invalidates the old transition', async () => {
  const { audio, events, effectEnd, voiceEnd } = mockAudio();
  const active = audio.match('Dog');
  const stale = audio.match('Cat');
  const oldTransition = audio.finish();
  await flush();
  effectEnd();
  await flush();
  audio.stop();
  const fresh = audio.match('Bird');
  assert.equal(await active, undefined);
  assert.equal(await stale, undefined);
  assert.equal(await oldTransition, false);
  await flush();
  effectEnd();
  await flush();
  voiceEnd();
  assert.equal(await fresh, 'played');
  assert.deepEqual(events.filter(Array.isArray), [['Dog', 'en-US', .75], ['Bird', 'en-US', .75]]);
});

test('disabling pronunciation drops active and queued words without disabling treasure effects', async () => {
  const { audio, events, effectEnd } = mockAudio();
  const active = audio.match('Dog');
  const pending = audio.match('Cat');
  const transition = audio.finish();
  await flush();
  effectEnd();
  await flush();
  audio.configure({ effects: true, speech: false, accent: 'en-US' });
  assert.equal(await active, undefined);
  assert.equal(await pending, undefined);
  assert.equal(await transition, true);
  const treasure = audio.openTreasure();
  assert.deepEqual(events, ['match-success', ['Dog', 'en-US', .75], 'stop-voice', 'chest-open']);
  effectEnd();
  await flush();
  effectEnd();
  await treasure;
});

test('missing, failed and interrupted pronunciation all settle before completion', async () => {
  const results = ['unavailable', new Error('play failed'), 'cancelled'];
  const heard = [];
  const audio = createQuestAudio({ async play() {}, stop() {} }, {
    async play(word) {
      heard.push(word);
      const next = results.shift();
      if (next instanceof Error) throw next;
      return next;
    },
    stop() {},
  });
  const first = audio.match('Dog');
  const second = audio.match('Cat');
  const third = audio.match('Bird');
  const ready = audio.finish();
  assert.deepEqual(await Promise.all([first, second, third]), ['unavailable', 'unavailable', 'cancelled']);
  assert.equal(await ready, true);
  assert.deepEqual(heard, ['Dog', 'Cat', 'Bird']);
});

test('accent changes cancel the old queue and future words use the new accent', async () => {
  const { audio, events, voiceEnd } = mockAudio();
  audio.configure({ effects: false, speech: true, accent: 'en-US' });
  const active = audio.match('Dog');
  await flush();
  const stale = audio.match('Cat');
  audio.configure({ effects: false, speech: true, accent: 'en-GB' });
  const fresh = audio.match('Grey');
  assert.equal(await active, undefined);
  assert.equal(await stale, undefined);
  voiceEnd();
  assert.equal(await fresh, 'played');
  assert.deepEqual(events.filter(Array.isArray), [['Dog', 'en-US', .75], ['Grey', 'en-GB', .75]]);
});

test('replay rejects duplicates while a new match waits for the current replay', async () => {
  const { audio, events, voiceEnd } = mockAudio();
  const first = audio.replay('Dog', 100);
  await flush();
  assert.equal(audio.replay('Dog', 150), undefined);
  const latest = audio.match('Cat');
  voiceEnd();
  assert.equal(await first, 'played');
  voiceEnd();
  assert.equal(await latest, 'played');
  assert.equal(audio.replay('Cat', 279), undefined);
  assert.deepEqual(events.filter(Array.isArray), [['Dog', 'en-US', .75], ['Cat', 'en-US', .75]]);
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
    assert.equal(clips[0].volume, .25);
    assert.equal(clips[1].volume, .55);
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
