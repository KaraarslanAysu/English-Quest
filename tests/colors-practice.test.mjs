import assert from 'node:assert/strict';
import test from 'node:test';
import { categories, colors, colorsIn, label } from '../learning/colors/content.ts';
import { makeQuestion } from '../learning/shared/vocabulary-quiz.ts';
import { createPronunciationPlayer } from '../lib/pronunciation.ts';

test('color filters partition the 16 colors and regional labels share one record', () => {
  assert.equal(colors.length, 16);
  assert.equal(new Set(colors.map(color => color.id)).size, 16);
  assert.deepEqual(categories.slice(1).flatMap(colorsIn).map(color => color.id).sort(), colors.map(color => color.id).sort());
  const gray = colors.find(color => color.id === 'gray');
  assert.equal(label(gray, 'en-US'), 'Gray');
  assert.equal(label(gray, 'en-GB'), 'Grey');
  assert.equal(label(gray, 'en-GB', 'example'), 'Grey elephant');
});

test('each quiz round has four distinct catalog colors and skips the previous answer', () => {
  for (const previous of colors) {
    for (const value of [0, 0.25, 0.5, 0.75, 0.99]) {
      const { answer, options } = makeQuestion(colors, previous, () => value);
      assert.notEqual(answer, previous);
      assert.equal(options.length, 4);
      assert.equal(new Set(options).size, 4);
      assert(options.every(color => colors.includes(color)));
      assert(options.includes(answer));
    }
  }
});

test('a missing recording is unavailable without calling browser speech', async (context) => {
  const previousWindow = globalThis.window;
  const previousEnv = process.env.NODE_ENV;
  const previousBucket = process.env.NEXT_PUBLIC_PRONUNCIATION_BUCKET;
  process.env.NODE_ENV = 'production';
  delete process.env.NEXT_PUBLIC_PRONUNCIATION_BUCKET;
  globalThis.window = {
    get speechSynthesis() { throw new Error('Browser speech must never be used'); },
  };
  context.after(() => {
    globalThis.window = previousWindow;
    if (previousEnv === undefined) delete process.env.NODE_ENV;
    else process.env.NODE_ENV = previousEnv;
    if (previousBucket !== undefined) process.env.NEXT_PUBLIC_PRONUNCIATION_BUCKET = previousBucket;
  });
  assert.equal(await createPronunciationPlayer().play('Red', 'en-US', 1), 'unavailable');
});

test('a configured static clip can complete or cancel without starting speech', async (context) => {
  const previousAudio = globalThis.Audio;
  const previousEnv = process.env.NODE_ENV;
  process.env.NODE_ENV = 'development';
  const previousWindow = globalThis.window;
  let audio;
  globalThis.window = {};
  globalThis.Audio = class {
    constructor(src) {
      audio = { src, play: () => Promise.resolve(), pause() { this.paused = true; } };
      return audio;
    }
  };
  context.after(() => {
    if (previousEnv === undefined) delete process.env.NODE_ENV;
    else process.env.NODE_ENV = previousEnv;
    globalThis.Audio = previousAudio;
    globalThis.window = previousWindow;
  });
  const player = createPronunciationPlayer();
  const first = player.play('Red', 'en-GB', 0.7);
  assert.equal(audio.src, '/api/pronunciation/v1/en-GB/text/red.mp3');
  assert.equal(audio.playbackRate, 0.7);
  audio.onended();
  assert.equal(await first, 'played');
  const second = player.play('Red', 'en-GB', 1);
  player.stop();
  assert.equal(await second, 'cancelled');
  assert.equal(audio.paused, true);

  const third = player.play('Red', 'en-GB', 1);
  audio.onerror();
  assert.equal(await third, 'unavailable');
});
