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
    play(word, accent, _rate, _src, volume) {
      events.push([word, accent, volume]);
      return new Promise(resolve => { finishVoice = resolve; });
    },
    stop() { events.push('stop-voice'); finishVoice?.('cancelled'); },
  });
  return { audio, events, effectEnd: () => finishEffect(), voiceEnd: () => finishVoice('played') };
}

const flush = async () => { await Promise.resolve(); await Promise.resolve(); };

test('difficulty pair count drives each actual deck size', () => {
  for (const [level, pairs] of Object.entries(difficulties)) {
    assert.equal(pairs, { Easy: 6, Medium: 8, Hard: 12 }[level]);
    assert.equal(makeRound(sample, pairs).cards.length, pairs * 2);
  }
});

test('rapid matches keep only the latest feedback; book interactions never interrupt speech', async () => {
  const { audio, events, effectEnd, voiceEnd } = mockAudio();
  const old = audio.match('Dog');
  const latest = audio.match('Cat');
  effectEnd();
  await flush();
  audio.book('book-close');
  await audio.replay('Cat', 100);
  assert.deepEqual(events, ['match-success', 'stop-effect', 'match-success', ['Cat', 'en-US', .75]]);
  voiceEnd();
  await Promise.all([old, latest]);
});

test('final feedback replaces old audio, reveals chest in order, and runs once', async () => {
  const { audio, events, effectEnd, voiceEnd } = mockAudio();
  const old = audio.match('Dog');
  const final = audio.match('Cat', () => events.push('show-chest'));
  await audio.match('Bird', () => events.push('duplicate'));
  effectEnd();
  await flush();
  voiceEnd();
  await flush();
  assert.deepEqual(events, ['match-success', 'stop-effect', 'match-success', ['Cat', 'en-US', .75], 'show-chest', 'chest-open']);
  effectEnd();
  await flush();
  assert.equal(events.at(-1), 'quest-complete');
  effectEnd();
  await Promise.all([old, final]);
});

test('muting only cancels its own channel and prevents a pending request from reviving', async () => {
  const { audio, events, effectEnd, voiceEnd } = mockAudio();
  const first = audio.match('Dog');
  audio.configure({ effects: true, speech: false, accent: 'en-US' });
  assert.deepEqual(events, ['match-success']);
  audio.configure({ effects: true, speech: true, accent: 'en-US' });
  effectEnd();
  await first;
  assert.deepEqual(events, ['match-success']);
  const next = audio.match('Cat');
  audio.configure({ effects: false, speech: true, accent: 'en-US' });
  await flush();
  assert.deepEqual(events.slice(-2), ['stop-effect', ['Cat', 'en-US', .75]]);
  voiceEnd();
  await next;
});

test('replay rejects duplicates, applies a 180 ms guard, and navigation cancels it', async () => {
  const { audio, events, voiceEnd } = mockAudio();
  audio.configure({ effects: true, speech: true, accent: 'en-GB' });
  const first = audio.replay('Cat', 100);
  await audio.replay('Cat', 150);
  voiceEnd();
  await first;
  await audio.replay('Cat', 279);
  const replay = audio.replay('Cat', 280);
  audio.stop();
  await replay;
  assert.deepEqual(events, [['Cat', 'en-GB', .75], ['Cat', 'en-GB', .75], 'stop-voice']);
});

test('failed or muted audio still completes and cleanup invalidates a prior chest callback', async () => {
  let opened = 0;
  const audio = createQuestAudio({
    async play() { throw new Error('missing'); }, stop() {},
  }, { async play() { return 'unavailable'; }, stop() {} });
  await audio.match('Cat', () => opened++);
  assert.equal(opened, 1);
  audio.configure({ effects: false, speech: false, accent: 'en-US' });
  await audio.match('Cat', () => opened++);
  assert.equal(opened, 2);
  const pending = audio.match('Dog', () => opened++);
  audio.stop();
  await pending;
  assert.equal(opened, 2);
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
