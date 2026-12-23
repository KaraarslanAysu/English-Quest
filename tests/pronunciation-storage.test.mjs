import assert from 'node:assert/strict';
import test from 'node:test';
import { createPronunciationPlayer, pronunciationKey, pronunciationSources } from '../lib/pronunciation.ts';

test('pronunciation keys share text across features and separate letters and accents', () => {
  assert.equal(pronunciationKey('  Red   apple ', 'en-US'), 'v1/en-US/text/red_20apple.mp3');
  assert.equal(pronunciationKey('A', 'en-GB', 'letter'), 'v1/en-GB/letter/a.mp3');
  assert.notEqual(pronunciationKey('A', 'en-GB'), pronunciationKey('A', 'en-GB', 'letter'));
  assert.notEqual(pronunciationKey('Dog', 'en-US'), pronunciationKey('Dog', 'en-GB'));
  assert.equal(pronunciationKey('../secret', 'en-GB'), undefined);
});

test('Storage is preferred; the loopback archive is excluded from production requests', (context) => {
  const keys = ['NODE_ENV', 'NEXT_PUBLIC_SUPABASE_URL', 'NEXT_PUBLIC_PRONUNCIATION_BUCKET'];
  const original = keys.map(key => process.env[key]);
  context.after(() => keys.forEach((key, index) => {
    if (original[index] === undefined) delete process.env[key];
    else process.env[key] = original[index];
  }));
  process.env.NEXT_PUBLIC_SUPABASE_URL = 'https://project.supabase.co';
  process.env.NEXT_PUBLIC_PRONUNCIATION_BUCKET = 'pronunciation';
  const remote = 'https://project.supabase.co/storage/v1/object/public/pronunciation/v1/en-US/text/dog.mp3';
  process.env.NODE_ENV = 'development';
  assert.deepEqual(pronunciationSources('Dog', 'en-US', 'text'), [remote, '/api/pronunciation/v1/en-US/text/dog.mp3']);
  const letterKey = 'v1/en-GB/letter/a.mp3';
  const remoteLetter = 'https://project.supabase.co/storage/v1/object/public/pronunciation/' + letterKey;
  assert.deepEqual(pronunciationSources('A', 'en-GB', 'letter'), ['/api/pronunciation/' + letterKey, remoteLetter]);
  process.env.NODE_ENV = 'production';
  assert.deepEqual(pronunciationSources('Dog', 'en-US', 'text'), [remote]);
  assert.deepEqual(pronunciationSources('A', 'en-GB', 'letter'), [remoteLetter]);
  process.env.NEXT_PUBLIC_SUPABASE_URL = 'http://127.0.0.1:56621';
  assert.deepEqual(pronunciationSources('Dog', 'en-US', 'text'), []);
});

test('players arbitrate pronunciation globally and change the current recording speed', async (context) => {
  const previous = { Audio: globalThis.Audio, env: process.env.NODE_ENV };
  process.env.NODE_ENV = 'development';
  const clips = [];
  globalThis.Audio = class {
    constructor(url) { this.url = url; clips.push(this); }
    play() { return Promise.resolve(); }
    pause() { this.paused = true; }
  };
  context.after(() => {
    globalThis.Audio = previous.Audio;
    if (previous.env === undefined) delete process.env.NODE_ENV;
    else process.env.NODE_ENV = previous.env;
  });
  const practice = createPronunciationPlayer();
  const game = createPronunciationPlayer();
  const first = practice.play('A', 'en-US', 1, { kind: 'letter' });
  practice.setRate(.7);
  assert.equal(clips[0].playbackRate, .7);
  const second = game.play('Dog', 'en-US', .85, { volume: .75 });
  assert.equal(await first, 'cancelled');
  assert.equal(clips[0].paused, true);
  assert.equal(clips[1].volume, .75);
  practice.stop();
  clips[1].onended();
  assert.equal(await second, 'played');
});
