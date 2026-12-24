import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { evaluateSentence, parseSoloQuestions, scrambleSoloWords, selectSoloQuestions, sentenceKey, shuffleWords, tokenizeSentence } from '../games/sentence-scramble/gameplay.ts';

const source = readFileSync(new URL('../supabase/content/sentence-scramble.sql', import.meta.url), 'utf8');
const seed = source.split('$sentences$')[1].trim().split('\n').map((line, id) => {
  const [difficulty, sentence, translation, hint] = line.split('|');
  return { difficulty, id: String(id), name: JSON.stringify({ sentence, translation, hint }) };
});

function eligibleQuestions(difficulty) {
  return parseSoloQuestions(seed.filter(row => row.difficulty === difficulty), difficulty);
}

test('sentence scramble: incomplete sentences are not graded as incorrect', () => {
  assert.equal(evaluateSentence(['I'], ['I', 'learn.']), 'incomplete');
});

test('sentence scramble: answer matching retains case and final punctuation tolerance', () => {
  assert.equal(evaluateSentence(['i', 'learn'], ['I', 'learn.']), 'correct');
  assert.equal(evaluateSentence(['Where', 'are', 'you'], ['Where', 'are', 'you?']), 'correct');
});

test('sentence scramble: complete sentences in the wrong order are incorrect', () => {
  assert.equal(evaluateSentence(['learn', 'I'], ['I', 'learn.']), 'incorrect');
});

test('sentence scramble: punctuation, capitals and contractions stay in the word tiles', () => {
  const solo = eligibleQuestions('easy').find(question => question.answer.join(' ') === 'Do you like soup?');
  assert.deepEqual(solo.words, ['Do', 'you', 'like', 'soup?']);
  assert.ok(scrambleSoloWords(solo).words.includes('soup?'));
  const original = 'If I could, I’d ask, “Do you like soup?”';
  const tokens = tokenizeSentence(original);
  assert.equal(tokens.join(' '), original);
  assert.equal(evaluateSentence(tokens, tokens), 'correct');
  assert.equal(evaluateSentence(tokenizeSentence('If I could I’d ask, “Do you like soup?”'), tokens), 'incorrect');
});

test('teacher sentences and custom word lists keep punctuation attached', () => {
  assert.deepEqual(tokenizeSentence('Do you like soup ?'), ['Do', 'you', 'like', 'soup?']);
  assert.deepEqual(tokenizeSentence('She said , " Don’t go ! "'), ['She', 'said,', '"Don’t', 'go!"']);
  const custom = ['Please', 'don\'t', 'go!'];
  assert.equal(evaluateSentence(custom, custom), 'correct');
  assert.equal(evaluateSentence(['Please', 'go!', 'don\'t'], custom), 'incorrect');
});

test('sentence scramble: retries shuffle a copy and retain duplicate words', () => {
  const original = Object.freeze(['I', 'know', 'I', 'can.']);
  const shuffled = shuffleWords(original, () => 0);
  assert.deepEqual(shuffled, ['know', 'I', 'can.', 'I']);
  assert.deepEqual(original, ['I', 'know', 'I', 'can.']);
});

test('solo seed supplies 100 unique playable sentences per difficulty', () => {
  const allKeys = new Set();
  for (const difficulty of ['easy', 'medium', 'hard']) {
    const eligible = eligibleQuestions(difficulty);
    assert.equal(eligible.length, 100);
    const stored = seed.filter(row => row.difficulty === difficulty);
    for (const [index, question] of eligible.entries()) {
      assert.equal(question.level.toLowerCase(), difficulty);
      assert.equal(question.words.join(' '), JSON.parse(stored[index].name).sentence);
      assert.ok(question.words.every(word => !/^\p{P}+$/u.test(word)));
      assert.equal(evaluateSentence(question.words, question.answer), 'correct');
      const { words } = scrambleSoloWords(question);
      assert.deepEqual([...words].sort(), [...question.words].sort());
      assert.notDeepEqual(words, question.words);
      allKeys.add(sentenceKey(question));
    }
  }
  assert.equal(allKeys.size, 300);
});

test('consecutive solo rounds draw unique sentences and skip the preceding round at each difficulty', () => {
  for (const difficulty of ['easy', 'medium', 'hard']) {
    const eligible = eligibleQuestions(difficulty);
    let previous = [];
    for (let i = 0; i < 5; i++) {
      const current = selectSoloQuestions(eligible, previous, () => 0).map(sentenceKey);
      assert.equal(current.length, 3);
      assert.equal(new Set(current).size, 3);
      assert.ok(current.every(key => !previous.includes(key)));
      previous = current;
    }
  }
});

test('solo rounds exhaust unseen sentences before repeating and ignore duplicate entries', () => {
  const eligible = eligibleQuestions('easy').slice(0, 7);
  const duplicate = { ...eligible[0], id: 100, answer: ['i', 'eat', 'an', 'apple!'] };
  const previous = eligible.slice(0, 3).map(sentenceKey);
  const fresh = selectSoloQuestions([...eligible, duplicate], previous, () => 0).map(sentenceKey);
  assert.equal(new Set(fresh).size, 3);
  assert.ok(fresh.every(key => !previous.includes(key)));
  const small = selectSoloQuestions([...eligible.slice(0, 4), duplicate], previous, () => 0).map(sentenceKey);
  assert.equal(new Set(small).size, 3);
  assert.equal(small.filter(key => previous.includes(key)).length, 2);
});

test('solo content rejects missing and invalid database rows instead of using built-in sentences', () => {
  assert.throws(() => parseSoloQuestions([], 'easy'), /Not enough/);
  assert.throws(() => parseSoloQuestions([{ id: '1', name: '{"sentence":7}' }], 'easy'), /Invalid/);
});
