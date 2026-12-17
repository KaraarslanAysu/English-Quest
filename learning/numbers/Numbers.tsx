'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { createPronunciationPlayer, type Accent, type PlaybackResult } from '@/lib/pronunciation';
import { categories, categoryOf, clipSource, numbers, numbersIn, type Category, type NumberItem } from './content';
import { PracticeFeature, PracticeListen, PracticeQuizIntro } from '../shared/PracticePresentation';
import { makeQuestion, type Question } from './quiz';
import '../shared/practice.css';
import './numbers.css';

type View = 'explore' | 'quiz';
type Part = 'name' | 'example';

function Glyph({ name }: { name: 'speaker' }) {
  const paths = {
    speaker: <path d="M3 9h4l5-4v14l-5-4H3zm12 0a4 4 0 0 1 0 6m2-8a7 7 0 0 1 0 10" />,
  };
  return <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"
    strokeLinecap="round" strokeLinejoin="round">{paths[name]}</svg>;
}

function NumberPanel({ item }: { item: NumberItem }) {
  return <span aria-hidden="true" className="eq-practice-swatch">{item.id}</span>;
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

  return <div className="eq-practice eq-numbers" data-view={view}>
    <header className="eq-practice-header">
      <div className="eq-practice-header-inner">
        <div className="eq-practice-brand">
          <span className="eq-practice-brand-icon">123</span>
          <div><h1>English Numbers</h1><p>Listen, learn and practice</p></div>
        </div>
        <div className="eq-practice-controls">
          <div className="eq-practice-group eq-practice-mode" role="group" aria-label="Practice view">
            <button type="button" aria-pressed={view === 'explore'} onClick={() => selectView('explore')}><span aria-hidden="true">▦</span> Explore</button>
            <button type="button" aria-pressed={view === 'quiz'} onClick={() => selectView('quiz')}><span aria-hidden="true">✦</span> Listen &amp; Find</button>
          </div>
          <div className="eq-practice-group" role="group" aria-label="English accent">
            <button type="button" aria-pressed={accent === 'en-US'} onClick={() => changeAccent('en-US')}><span aria-hidden="true">🇺🇸</span> US</button>
            <button type="button" aria-pressed={accent === 'en-GB'} onClick={() => changeAccent('en-GB')}><span aria-hidden="true">🇬🇧</span> UK</button>
          </div>
          <div className="eq-practice-group" role="group" aria-label="Pronunciation speed">
            <button type="button" aria-pressed={!slow} onClick={() => changeSpeed(false)}>Normal</button>
            <button type="button" aria-pressed={slow} onClick={() => changeSpeed(true)}><span aria-hidden="true">🐢</span> Slow</button>
          </div>
          {view === 'explore' && <button type="button" className="eq-btn eq-practice-primary eq-practice-play" onClick={playSequence}>
            <span className="eq-practice-play-icon" aria-hidden="true">{sequence ? '■' : '▶'}</span> {sequence ? 'Stop' : 'Play Numbers'}
          </button>}
        </div>
      </div>
    </header>

    {view === 'explore' ? <main className="eq-practice-main">
      <PracticeFeature mark="123" description="Listen to the number pronunciation and select the matching digit!" onStart={() => selectView('quiz')} />
      <section aria-labelledby="numbers-catalogue">
        <div className="eq-practice-catalogue eq-practice-section-heading">
          <div><p className="eq-practice-kicker">Count &amp; pronounce</p><h2 id="numbers-catalogue">The Numbers</h2></div>
          <div className="eq-practice-filters">
            <div className="eq-practice-group" role="group" aria-label="Number range">
              {categories.map(filter => <button type="button" key={filter} aria-pressed={category === filter} onClick={() => {
                if (filter !== category) { stop(); setCategory(filter); }
              }}>{filter}</button>)}
            </div>
            <span className="eq-practice-count" role="status">{`${visibleNumbers.length} ${visibleNumbers.length === 1 ? 'Number' : 'Numbers'}`}</span>
          </div>
        </div>
        {notice && <p className="eq-practice-notice" role="status">{notice}</p>}
        <div className="eq-practice-grid">
          {visibleNumbers.map(item => <article className="eq-card eq-practice-card" key={item.id}>
            <div className="eq-practice-card-top">
              <span>{categoryOf(item)}</span>
              <span className="eq-practice-dot" aria-hidden="true" />
            </div>
            <button type="button" className="eq-practice-swatch-button" onClick={() => playSingle(item, 'name')}
              aria-label={`Play ${item.name}`} aria-pressed={playing === item.id + '-name'}><NumberPanel item={item} /></button>
            <h3>{item.name}</h3>
            <button type="button" className="eq-practice-example" onClick={() => playSingle(item, 'example')}
              aria-label={`Play ${item.example}`} aria-pressed={playing === item.id + '-example'}>
              <span aria-hidden="true">{item.icon}</span><span className="eq-practice-example-text">{item.example}</span>
              <span className="eq-practice-example-speaker"><Glyph name="speaker" /></span>
            </button>
          </article>)}
        </div>
      </section>
    </main> : question && <main className="eq-practice-main">
      <div className="eq-practice-quiz">
        <PracticeQuizIntro prompt="Which number did you hear?" onRestart={restart} />
        <div className="eq-practice-quiz-stats">
          <div className="eq-card"><span>Score</span><strong>{score}</strong></div>
          <div className="eq-card"><span>Mistakes</span><strong>{mistakes}</strong></div>
        </div>
        <section className="eq-card eq-practice-quiz-card" aria-labelledby="numbers-choose">
          <PracticeListen prompt="Which number did you hear?" playing={playing === 'question'}
            onReplay={() => void playQuestion(question)} />
          {notice && <p className="eq-practice-notice" role="status">{notice}</p>}
          <h3 id="numbers-choose">Choose the number</h3>
          <div className="eq-practice-quiz-choices">
            {question.options.map(item => <button type="button" className="eq-practice-choice" key={item.id}
              disabled={!heard || Boolean(selected)}
              data-result={selected && (item === question.answer ? 'correct' : item.id === selected ? 'incorrect' : undefined)}
              onClick={() => answer(item)}>
              <NumberPanel item={item} />{item.name}
            </button>)}
          </div>
          {!selected && <p className="eq-practice-quiz-hint">Select the matching number above</p>}
          {selected && <>
            <p className="eq-practice-result" data-result={selected === question.answer.id ? 'correct' : 'incorrect'} role="status">{selected === question.answer.id ? 'Correct!' :
              `Not quite. The answer was ${question.answer.name}.`}</p>
            <button type="button" className="eq-btn eq-practice-primary eq-practice-quiz-action eq-practice-next" onClick={() => startQuestion(question.answer)}>Next Question →</button>
          </>}
        </section>
      </div>
    </main>}
  </div>;
}
