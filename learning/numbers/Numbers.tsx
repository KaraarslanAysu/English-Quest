'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { createPronunciationPlayer, type Accent, type PlaybackResult } from '@/lib/pronunciation';
import { categories, categoryOf, clipSource, numbers, numbersIn, type Category, type NumberItem } from './content';
import { makeQuestion, type Question } from './quiz';
import '../colors/colors.css';
import './numbers.css';

type View = 'explore' | 'quiz';
type Part = 'name' | 'example';

function Glyph({ name }: { name: 'speaker' | 'note' }) {
  const paths = {
    speaker: <path d="M3 9h4l5-4v14l-5-4H3zm12 0a4 4 0 0 1 0 6m2-8a7 7 0 0 1 0 10" />,
    note: <path d="M10 17a3 3 0 1 1-3-3h3V4h7v4h-7z" fill="currentColor" />,
  };
  return <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"
    strokeLinecap="round" strokeLinejoin="round">{paths[name]}</svg>;
}

function NumberPanel({ item }: { item: NumberItem }) {
  return <span aria-hidden="true" className="eq-colors-swatch">{item.id}</span>;
}

export default function Numbers() {
  const [player] = useState(createPronunciationPlayer);
  const [view, setView] = useState<View>('explore');
  const [category, setCategory] = useState<Category>('All');
  const [accent, setAccent] = useState<Accent>('en-US');
  const [slow, setSlow] = useState(false);
  const [playing, setPlaying] = useState<string>();
  const [sequence, setSequence] = useState(false);
  const [notice, setNotice] = useState('');
  const [question, setQuestion] = useState<Question>();
  const [heard, setHeard] = useState(false);
  const [selected, setSelected] = useState<string>();
  const [score, setScore] = useState(0);
  const [mistakes, setMistakes] = useState(0);
  const playback = useRef(0);
  const navigating = useRef(false);
  const visibleNumbers = numbersIn(category);

  const cancelPlayback = useCallback(() => {
    playback.current++;
    player.stop();
  }, [player]);

  const stop = useCallback(() => {
    cancelPlayback();
    setPlaying(undefined);
    setSequence(false);
    setNotice('');
  }, [cancelPlayback]);

  useEffect(() => {
    // Some browsers discover installed voices asynchronously on the first read.
    window.speechSynthesis?.getVoices();
    return cancelPlayback;
  }, [cancelPlayback]);

  useEffect(() => {
    // A full reload starts on Explore, even if the current history entry was a quiz.
    if (window.history.state?.numbersView === 'quiz') {
      window.history.replaceState({ ...window.history.state, numbersView: 'explore' }, '', window.location.href);
    }
    function restore(event: PopStateEvent) {
      navigating.current = false;
      stop();
      setHeard(false);
      if (event.state?.numbersView === 'quiz') {
        setQuestion(makeQuestion(numbers));
        setSelected(undefined);
        setScore(0);
        setMistakes(0);
        setView('quiz');
      } else {
        setView('explore');
      }
    }
    window.addEventListener('popstate', restore);
    return () => window.removeEventListener('popstate', restore);
  }, [stop]);

  async function pronounce(item: NumberItem, part: Part, key: string, generation: number): Promise<PlaybackResult> {
    setPlaying(key);
    const result = await player.play(item[part], accent, slow ? 0.7 : 1, clipSource(item, accent, part));
    if (generation === playback.current) {
      setPlaying(undefined);
      if (result === 'unavailable') {
        setNotice(`Audio unavailable for ${accent === 'en-GB' ? 'UK' : 'US'} English. Try again or select an accent with an installed voice.`);
      }
    }
    return result;
  }

  function playSingle(item: NumberItem, part: Part) {
    const key = item.id + '-' + part;
    stop();
    if (playing !== key) void pronounce(item, part, key, playback.current);
  }

  async function playSequence() {
    stop();
    if (sequence) return;
    const generation = playback.current;
    setSequence(true);
    for (const item of visibleNumbers) {
      if (generation !== playback.current ||
          await pronounce(item, 'name', item.id + '-name', generation) !== 'played') break;
    }
    if (generation === playback.current) setSequence(false);
  }

  async function playQuestion(next: Question) {
    stop();
    setHeard(false);
    const generation = playback.current;
    const result = await pronounce(next.answer, 'name', 'question', generation);
    if (generation === playback.current && result === 'played') setHeard(true);
  }

  function startQuestion(previous?: NumberItem) {
    const next = makeQuestion(numbers, previous);
    setQuestion(next);
    setSelected(undefined);
    void playQuestion(next);
  }

  function restart() {
    setScore(0);
    setMistakes(0);
    startQuestion();
  }

  function selectView(next: View) {
    if (view === next || navigating.current) return;
    if (next === 'quiz') {
      window.history.pushState({ ...window.history.state, numbersView: 'quiz' }, '', window.location.href);
      setView(next);
      restart();
    } else {
      stop();
      navigating.current = true;
      window.history.back();
    }
  }

  function changeAccent(next: Accent) {
    if (accent === next) return;
    stop();
    setHeard(false);
    setAccent(next);
  }

  function changeSpeed(next: boolean) {
    if (slow === next) return;
    stop();
    setHeard(false);
    setSlow(next);
  }

  function answer(item: NumberItem) {
    if (!question || !heard || selected || !question.options.includes(item)) return;
    setSelected(item.id);
    if (item === question.answer) setScore(value => value + 1);
    else setMistakes(value => value + 1);
  }

  return <div className="eq-colors eq-numbers" data-view={view}>
    <header className="eq-colors-header">
      <div className="eq-practice-header-inner">
        <div className="eq-colors-brand">
          <span className="eq-colors-brand-icon">123</span>
          <div><h1>English Numbers</h1><p>Listen, learn and practice</p></div>
        </div>
        <div className="eq-colors-controls">
          <div className="eq-colors-group eq-colors-mode" role="group" aria-label="Practice view">
            <button type="button" aria-pressed={view === 'explore'} onClick={() => selectView('explore')}><span aria-hidden="true">▦</span> Explore</button>
            <button type="button" aria-pressed={view === 'quiz'} onClick={() => selectView('quiz')}><span aria-hidden="true">✦</span> Listen &amp; Find</button>
          </div>
          <div className="eq-colors-group" role="group" aria-label="English accent">
            <button type="button" aria-pressed={accent === 'en-US'} onClick={() => changeAccent('en-US')}><span aria-hidden="true">🇺🇸</span> US</button>
            <button type="button" aria-pressed={accent === 'en-GB'} onClick={() => changeAccent('en-GB')}><span aria-hidden="true">🇬🇧</span> UK</button>
          </div>
          <div className="eq-colors-group" role="group" aria-label="Pronunciation speed">
            <button type="button" aria-pressed={!slow} onClick={() => changeSpeed(false)}>Normal</button>
            <button type="button" aria-pressed={slow} onClick={() => changeSpeed(true)}><span aria-hidden="true">🐢</span> Slow</button>
          </div>
          {view === 'explore' && <button type="button" className="eq-btn eq-colors-primary eq-practice-play" onClick={playSequence}>
            <span aria-hidden="true">{sequence ? '■' : '▶'}</span> {sequence ? 'Stop' : 'Play Numbers'}
          </button>}
        </div>
      </div>
    </header>

    {view === 'explore' ? <main className="eq-practice-main">
      <section className="eq-colors-hero eq-practice-feature" aria-labelledby="numbers-intro">
        <div>
          <p className="eq-colors-eyebrow"><span aria-hidden="true">● </span>Listening Game</p>
          <h2 id="numbers-intro">Listen &amp; Find</h2>
          <p>Listen to the number pronunciation and select the matching digit!</p>
          <button type="button" className="eq-btn eq-colors-primary eq-practice-start" onClick={() => selectView('quiz')}>
            <span aria-hidden="true">▶</span> Start Game <span aria-hidden="true">→</span>
          </button>
        </div>
        <div className="eq-colors-hero-art" aria-hidden="true">
          <span className="eq-colors-hero-note"><Glyph name="note" /></span>
          <span className="eq-colors-hero-speaker"><Glyph name="speaker" /></span>
          <span className="eq-colors-hero-palette">123</span>
        </div>
      </section>
      <section aria-labelledby="numbers-catalogue">
        <div className="eq-colors-catalogue eq-practice-section-heading">
          <div><p className="eq-colors-kicker">Count &amp; pronounce</p><h2 id="numbers-catalogue">The Numbers</h2></div>
          <div className="eq-colors-filters">
            <div className="eq-colors-group" role="group" aria-label="Number range">
              {categories.map(filter => <button type="button" key={filter} aria-pressed={category === filter} onClick={() => {
                if (filter !== category) { stop(); setCategory(filter); }
              }}>{filter}</button>)}
            </div>
            <span className="eq-colors-count" role="status">{`${visibleNumbers.length} ${visibleNumbers.length === 1 ? 'Number' : 'Numbers'}`}</span>
          </div>
        </div>
        {notice && <p className="eq-colors-notice" role="status">{notice}</p>}
        <div className="eq-practice-grid">
          {visibleNumbers.map(item => <article className="eq-card eq-colors-card" key={item.id}>
            <div className="eq-colors-card-top">
              <span>{categoryOf(item)}</span>
              <span className="eq-colors-dot" aria-hidden="true" />
            </div>
            <button type="button" className="eq-colors-swatch-button" onClick={() => playSingle(item, 'name')}
              aria-label={`Play ${item.name}`} aria-pressed={playing === item.id + '-name'}><NumberPanel item={item} /></button>
            <h3>{item.name}</h3>
            <button type="button" className="eq-colors-example" onClick={() => playSingle(item, 'example')}
              aria-label={`Play ${item.example}`} aria-pressed={playing === item.id + '-example'}>
              <span aria-hidden="true">{item.icon}</span><span className="eq-practice-example-text">{item.example}</span>
              <span className="eq-colors-example-speaker"><Glyph name="speaker" /></span>
            </button>
          </article>)}
        </div>
      </section>
    </main> : question && <main className="eq-practice-main">
      <div className="eq-practice-quiz">
        <header className="eq-colors-quiz-banner eq-practice-quiz-banner">
          <span className="eq-colors-note"><Glyph name="note" /></span>
          <div><p className="eq-colors-eyebrow">Listening Game</p><h2>Listen &amp; Find</h2><p>Which number did you hear?</p></div>
          <button type="button" className="eq-btn eq-colors-restart" onClick={restart}><span aria-hidden="true">↻</span> Restart</button>
        </header>
        <div className="eq-colors-counters eq-practice-quiz-stats">
          <div className="eq-card"><span>Score</span><strong>{score}</strong></div>
          <div className="eq-card"><span>Mistakes</span><strong>{mistakes}</strong></div>
        </div>
        <section className="eq-card eq-colors-question eq-practice-quiz-card" aria-labelledby="numbers-choose">
          <span className="eq-colors-note"><Glyph name="note" /></span>
          <p className="eq-practice-quiz-prompt"><span className="eq-practice-quiz-prompt-desktop">Listen to the sound</span>
            <span className="eq-practice-quiz-prompt-mobile">Which number did you hear?</span></p>
          <button type="button" className="eq-btn eq-colors-primary eq-practice-quiz-action eq-practice-replay" onClick={() => void playQuestion(question)}>
            <span aria-hidden="true">▶</span> {playing === 'question' ? 'Playing…' : 'Play Again'}
          </button>
          {notice && <p className="eq-colors-notice" role="status">{notice}</p>}
          <h3 id="numbers-choose">Choose the number</h3>
          <div className="eq-colors-choices eq-practice-quiz-choices">
            {question.options.map(item => <button type="button" className="eq-colors-choice" key={item.id}
              disabled={!heard || Boolean(selected)}
              data-result={selected && (item === question.answer ? 'correct' : item.id === selected ? 'incorrect' : undefined)}
              onClick={() => answer(item)}>
              <NumberPanel item={item} />{item.name}
            </button>)}
          </div>
          {!selected && <p className="eq-numbers-quiz-hint">Select the matching number above</p>}
          {selected && <>
            <p className="eq-colors-result" role="status">{selected === question.answer.id ? 'Correct!' :
              `Not quite. The answer was ${question.answer.name}.`}</p>
            <button type="button" className="eq-btn eq-colors-primary eq-practice-quiz-action" onClick={() => startQuestion(question.answer)}>Next Question →</button>
          </>}
        </section>
      </div>
    </main>}
  </div>;
}
