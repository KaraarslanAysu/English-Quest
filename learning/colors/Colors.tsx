'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { createPronunciationPlayer, type Accent, type PlaybackResult } from '@/lib/pronunciation';
import { categories, clipSource, colors, colorsIn, label, type Category, type Color } from './content';
import { PracticeFeature, PracticeListen, PracticeQuizIntro } from '../shared/PracticePresentation';
import { makeQuestion, type Question } from './quiz';
import '../shared/practice.css';
import './colors.css';

type View = 'explore' | 'quiz';
type Part = 'name' | 'example';

function Glyph({ name }: { name: 'speaker' | 'palette' }) {
  const paths = {
    speaker: <path d="M3 9h4l5-4v14l-5-4H3zm12 0a4 4 0 0 1 0 6m2-8a7 7 0 0 1 0 10" />,
    palette: <path d="M4 20a3 3 0 0 1-2-3V6a3 3 0 0 1 6 0v11a3 3 0 0 1-4 3zm4-9 5-6a3 3 0 0 1 5 4l-7 9m2-3h5a3 3 0 0 1 0 6H5M5 17h.01" />,
  };
  return <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"
    strokeLinecap="round" strokeLinejoin="round">{paths[name]}</svg>;
}

function Swatch({ color }: { color: Color }) {
  return <span aria-hidden="true" className="eq-practice-swatch"
    style={{ backgroundImage: `linear-gradient(145deg, ${color.shades[0]}, ${color.shades[1]})` }} />;
}

export default function Colors() {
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
  const visibleColors = colorsIn(category);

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
    if (window.history.state?.colorsView === 'quiz') {
      window.history.replaceState({ ...window.history.state, colorsView: 'explore' }, '', window.location.href);
    }
    function restore(event: PopStateEvent) {
      navigating.current = false;
      stop();
      setHeard(false);
      if (event.state?.colorsView === 'quiz') {
        setQuestion(makeQuestion(colors));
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

  async function pronounce(color: Color, part: Part, key: string, generation: number): Promise<PlaybackResult> {
    setPlaying(key);
    const result = await player.play(label(color, accent, part), accent, slow ? 0.7 : 1, clipSource(color, accent, part));
    if (generation === playback.current) {
      setPlaying(undefined);
      if (result === 'unavailable') {
        setNotice(`Audio unavailable for ${accent === 'en-GB' ? 'UK' : 'US'} English. Try again or select an accent with an installed voice.`);
      }
    }
    return result;
  }

  function playSingle(color: Color, part: Part) {
    const key = color.id + '-' + part;
    stop();
    if (playing !== key) void pronounce(color, part, key, playback.current);
  }

  async function playSequence() {
    stop();
    if (sequence) return;
    const generation = playback.current;
    setSequence(true);
    for (const color of visibleColors) {
      if (generation !== playback.current ||
          await pronounce(color, 'name', color.id + '-name', generation) !== 'played') break;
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

  function startQuestion(previous?: Color) {
    const next = makeQuestion(colors, previous);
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
      window.history.pushState({ ...window.history.state, colorsView: 'quiz' }, '', window.location.href);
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

  function answer(color: Color) {
    if (!question || !heard || selected || !question.options.includes(color)) return;
    setSelected(color.id);
    if (color === question.answer) setScore(value => value + 1);
    else setMistakes(value => value + 1);
  }

  return <div className="eq-practice eq-colors" data-view={view}>
    <header className="eq-practice-header">
      <div className="eq-practice-header-inner">
        <div className="eq-practice-brand">
          <span className="eq-practice-brand-icon"><Glyph name="palette" /></span>
          <div><h1>English Colors</h1><p>Listen, learn and practice</p></div>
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
            <span className="eq-practice-play-icon" aria-hidden="true">{sequence ? '■' : '▶'}</span> {sequence ? 'Stop' : 'Play Colors'}
          </button>}
        </div>
      </div>
    </header>

    {view === 'explore' ? <main className="eq-practice-main">
      <PracticeFeature mark="🎨" description="Listen to the color name and pick the matching shade!" onStart={() => selectView('quiz')} />
      <section aria-labelledby="colors-catalogue">
        <div className="eq-practice-catalogue eq-practice-section-heading">
          <div><p className="eq-practice-kicker">Let&apos;s learn together</p><h2 id="colors-catalogue">The Colors</h2></div>
          <div className="eq-practice-filters">
            <div className="eq-practice-group" role="group" aria-label="Color category">
              {categories.map(filter => <button type="button" key={filter} aria-pressed={category === filter} onClick={() => {
                if (filter !== category) { stop(); setCategory(filter); }
              }}>{filter}</button>)}
            </div>
            <span className="eq-practice-count" role="status">{`${visibleColors.length} ${visibleColors.length === 1 ? 'Color' : 'Colors'}`}</span>
          </div>
        </div>
        {notice && <p className="eq-practice-notice" role="status">{notice}</p>}
        <div className="eq-practice-grid">
          {visibleColors.map(color => <article className="eq-card eq-practice-card" key={color.id}>
            <div className="eq-practice-card-top">
              <span>{color.category}</span>
              <span className="eq-practice-dot" aria-hidden="true" />
            </div>
            <button type="button" className="eq-practice-swatch-button" onClick={() => playSingle(color, 'name')}
              aria-label={`Play ${label(color, accent)}`} aria-pressed={playing === color.id + '-name'}><Swatch color={color} /></button>
            <h3>{label(color, accent)}</h3>
            <button type="button" className="eq-practice-example" onClick={() => playSingle(color, 'example')}
              aria-label={`Play ${label(color, accent, 'example')}`} aria-pressed={playing === color.id + '-example'}>
              <span aria-hidden="true">{color.icon}</span><span className="eq-practice-example-text">{label(color, accent, 'example')}</span>
              <span className="eq-practice-example-speaker"><Glyph name="speaker" /></span>
            </button>
          </article>)}
        </div>
      </section>
    </main> : question && <main className="eq-practice-main">
      <div className="eq-practice-quiz">
        <PracticeQuizIntro prompt="Which color did you hear?" onRestart={restart} />
        <div className="eq-practice-quiz-stats">
          <div className="eq-card"><span>Score</span><strong>{score}</strong></div>
          <div className="eq-card"><span>Mistakes</span><strong>{mistakes}</strong></div>
        </div>
        <section className="eq-card eq-practice-quiz-card" aria-labelledby="colors-choose">
          <PracticeListen prompt="Which color did you hear?" playing={playing === 'question'}
            onReplay={() => void playQuestion(question)} />
          {notice && <p className="eq-practice-notice" role="status">{notice}</p>}
          <h3 id="colors-choose">Choose the color</h3>
          <div className="eq-practice-quiz-choices">
            {question.options.map(color => <button type="button" className="eq-practice-choice" key={color.id}
              disabled={!heard || Boolean(selected)}
              data-result={selected && (color === question.answer ? 'correct' : color.id === selected ? 'incorrect' : undefined)}
              onClick={() => answer(color)}>
              <Swatch color={color} />{label(color, accent)}
            </button>)}
          </div>
          {selected && <>
            <p className="eq-practice-result" data-result={selected === question.answer.id ? 'correct' : 'incorrect'} role="status">{selected === question.answer.id ? 'Correct!' :
              `Not quite. The answer was ${label(question.answer, accent)}.`}</p>
            <button type="button" className="eq-btn eq-practice-primary eq-practice-quiz-action eq-practice-next" onClick={() => startQuestion(question.answer)}>Next Question →</button>
          </>}
        </section>
      </div>
    </main>}
  </div>;
}
