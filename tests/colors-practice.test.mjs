import assert from 'node:assert/strict';
import test from 'node:test';
import { categories, colors, colorsIn, label } from '../learning/colors/content.ts';
import { makeQuestion } from '../learning/shared/vocabulary-quiz.ts';
import { createPronunciationPlayer, findLocalVoice } from '../lib/pronunciation.ts';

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

test('pronunciation rejects remote or wrong-accent voices and only succeeds after completed speech', async (context) => {
  const localUK = { lang: 'en_GB', localService: true };
  const remoteUS = { lang: 'en-US', localService: false };
  const localUS = { lang: 'en-US', localService: true };
  let voices = [remoteUS, localUK];
  assert.equal(findLocalVoice([remoteUS, localUK], 'en-US'), undefined);

  let utterance;
  let cancelled = 0;
  const oldWindow = globalThis.window;
  const oldUtterance = globalThis.SpeechSynthesisUtterance;
  globalThis.window = { speechSynthesis: {
    speaking: true,
    getVoices: () => voices,
    speak: value => { utterance = value; },
    cancel: () => { cancelled++; },
  } };
  globalThis.SpeechSynthesisUtterance = class {
    constructor(text) { this.text = text; }
  };
  context.after(() => {
    globalThis.window = oldWindow;
    globalThis.SpeechSynthesisUtterance = oldUtterance;
  });

  const player = createPronunciationPlayer();
  assert.equal(await player.play('Red', 'en-US', 1), 'unavailable');
  const first = player.play('Grey', 'en-GB', 0.7);
  assert.equal(utterance.text, 'Grey');
  assert.equal(utterance.rate, 0.7);
  assert.equal(utterance.voice, localUK);
  player.stop();
  assert.equal(await first, 'cancelled');
  assert.equal(cancelled, 1);

  const silent = player.play('Grey', 'en-GB', 1);
  utterance.onend();
  assert.equal(await silent, 'unavailable');
  const success = player.play('Grey', 'en-GB', 1);
  utterance.onstart();
  utterance.onend();
  assert.equal(await success, 'played');

  voices = [remoteUS, localUK, localUS];
  const uk = player.play('Grey', 'en-GB', 1);
  const ukUtterance = utterance;
  const us = player.play('Gray', 'en-US', 1);
  assert.equal(await uk, 'cancelled');
  assert.equal(ukUtterance.onend, null);
  assert.equal(utterance.voice, localUS);
  assert.equal(utterance.lang, 'en-US');
  utterance.onstart();
  utterance.onend();
  assert.equal(await us, 'played');

  const updatedUK = { lang: 'en-GB', localService: true };
  voices = [updatedUK];
  assert.equal(await player.play('Gray', 'en-US', 1), 'unavailable');
  const replacement = player.play('Grey', 'en-GB', 1);
  assert.equal(utterance.voice, updatedUK);
  player.stop();
  assert.equal(await replacement, 'cancelled');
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
  player.stop();
  assert.equal(await third, 'cancelled');
});
