'use client';

import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { createPronunciationPlayer, type Accent, type PlaybackResult } from '@/lib/pronunciation';
import { PracticeCard, PracticeChoiceCard } from './PracticeCard';
import { PracticeBadge, PracticeFeature, PracticeListen, PracticeQuizIntro } from './PracticePresentation';
import { PracticeFilters, PracticePage, PracticeSectionHeading } from './PracticePage';
import { makeQuestion, type Question } from './vocabulary-quiz';

type View = 'explore' | 'quiz';
type Part = 'name' | 'example';

type VocabularyItem = { id: string; icon: string; category: string };
type VocabularyPracticeProps<Item, Category> = {
  slug: string;
  theme: string;
  title: string;
  icon: ReactNode;
  mark: string;
  description: string;
  kicker: string;
  sectionTitle: string;
  itemLabel: string;
  itemPlural: string;
  filterLabel: string;
  playLabel: string;
  quizPrompt: string;
  choicePrompt: string;
  items: readonly Item[];
  categories: readonly [Category, ...Category[]];
  visibleItems: (category: Category) => readonly Item[];
  label: (item: Item, accent: Accent, part?: Part) => string;
  clipSource: (item: Item, accent: Accent, part: Part) => string | undefined;
  renderVisual: (item: Item) => ReactNode;
  showExampleIcon?: boolean;
};

export function VocabularyPractice<Item extends VocabularyItem, Category extends string>({
  slug, theme, title, icon, mark, description, kicker, sectionTitle, itemLabel, itemPlural, filterLabel,
  playLabel, quizPrompt, choicePrompt, items, categories, visibleItems, label, clipSource, renderVisual, showExampleIcon = true,
}: VocabularyPracticeProps<Item, Category>) {
  const viewKey = slug + 'View';
  const [player] = useState(createPronunciationPlayer);
  const [view, setView] = useState<View>('explore');
  const [category, setCategory] = useState<Category>(categories[0]);
  const [accent, setAccent] = useState<Accent>('en-US');
  const [slow, setSlow] = useState(false);
  const [playing, setPlaying] = useState<string>();
  const [sequence, setSequence] = useState(false);
  const [notice, setNotice] = useState('');
  const [question, setQuestion] = useState<Question<Item>>();
  const [heard, setHeard] = useState(false);
  const [selected, setSelected] = useState<string>();
  const [score, setScore] = useState(0);
  const [mistakes, setMistakes] = useState(0);
  const playback = useRef(0);
  const navigating = useRef(false);
  const visible = visibleItems(category);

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
    if (window.history.state?.[viewKey] === 'quiz') {
      window.history.replaceState({ ...window.history.state, [viewKey]: 'explore' }, '', window.location.href);
    }
    function restore(event: PopStateEvent) {
      navigating.current = false;
      stop();
      setHeard(false);
      if (event.state?.[viewKey] === 'quiz') {
        setQuestion(makeQuestion(items));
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
  }, [items, stop, viewKey]);

  async function pronounce(item: Item, part: Part, key: string, generation: number): Promise<PlaybackResult> {
    setPlaying(key);
    const result = await player.play(label(item, accent, part), accent, slow ? 0.7 : 1, clipSource(item, accent, part));
    if (generation === playback.current) {
      setPlaying(undefined);
      if (result === 'unavailable') {
        setNotice(`Audio unavailable for ${accent === 'en-GB' ? 'UK' : 'US'} English. Try again or select an accent with an installed voice.`);
      }
    }
    return result;
  }

  function playSingle(item: Item, part: Part) {
    const key = item.id + '-' + part;
    stop();
    if (playing !== key) void pronounce(item, part, key, playback.current);
  }

  async function playSequence() {
    stop();
    if (sequence) return;
    const generation = playback.current;
    setSequence(true);
    for (const item of visible) {
      if (generation !== playback.current ||
          await pronounce(item, 'name', item.id + '-name', generation) !== 'played') break;
    }
    if (generation === playback.current) setSequence(false);
  }

  async function playQuestion(next: Question<Item>) {
    stop();
    setHeard(false);
    const generation = playback.current;
    const result = await pronounce(next.answer, 'name', 'question', generation);
    if (generation === playback.current && result === 'played') setHeard(true);
  }

  function startQuestion(previous?: Item) {
    const next = makeQuestion(items, previous);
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
      window.history.pushState({ ...window.history.state, [viewKey]: 'quiz' }, '', window.location.href);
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

  function answer(item: Item) {
    if (!question || !heard || selected || !question.options.includes(item)) return;
    setSelected(item.id);
    if (item === question.answer) setScore(value => value + 1);
    else setMistakes(value => value + 1);
  }

  return <PracticePage theme={theme} header={{
    title, icon, view, slow, accent: accent === 'en-US' ? 'US' : 'UK',
    onLeave: stop, onView: selectView, onAccent: next => changeAccent(next === 'US' ? 'en-US' : 'en-GB'), onSpeed: changeSpeed,
    sequence: { icon: sequence ? '■' : '▶', label: sequence ? 'Stop' : playLabel, onPlay: playSequence },
  }}>
    {view === 'explore' ? <>
      <PracticeFeature mark={mark} description={description} onStart={() => selectView('quiz')} />
      <section aria-labelledby={`${slug}-catalogue`}>
        <PracticeSectionHeading id={`${slug}-catalogue`} title={sectionTitle} kicker={kicker}
          count={`${visible.length} ${visible.length === 1 ? itemLabel : itemPlural}`}
          filters={<PracticeFilters label={filterLabel} options={categories} selected={category}
            onChange={filter => { stop(); setCategory(filter); }} />} />
        {notice && <p className="eq-practice-notice" role="status">{notice}</p>}
        <div className="eq-practice-grid">
          {visible.map(item => <PracticeCard key={item.id} active={playing === item.id + '-name' || playing === item.id + '-example'}
            example={{ phrase: label(item, accent, 'example'), icon: showExampleIcon ? item.icon : undefined,
              playing: playing === item.id + '-example', onPlay: () => playSingle(item, 'example') }}>
            <div className="eq-practice-card-content">
              <div className="eq-practice-card-top">
                <PracticeBadge className="eq-practice-category">{item.category}</PracticeBadge>
                <span className="eq-practice-dot" aria-hidden="true" />
              </div>
              <button type="button" className="eq-practice-swatch-button" onClick={() => playSingle(item, 'name')}
                aria-label={`Play ${label(item, accent)}`} aria-pressed={playing === item.id + '-name'}>{renderVisual(item)}</button>
              <h3>{label(item, accent)}</h3>
            </div>
          </PracticeCard>)}
        </div>
      </section>
    </> : question && (
      <div className="eq-practice-quiz">
        <PracticeQuizIntro prompt={quizPrompt} onRestart={restart} />
        <div className="eq-practice-quiz-stats">
          <div className="eq-card"><span>Score</span><strong>{score}</strong></div>
          <div className="eq-card"><span>Mistakes</span><strong>{mistakes}</strong></div>
        </div>
        <section className="eq-card eq-practice-quiz-card" aria-labelledby={`${slug}-choose`}>
          <PracticeListen prompt={quizPrompt} playing={playing === 'question'}
            onReplay={() => void playQuestion(question)} />
          {notice && <p className="eq-practice-notice" role="status">{notice}</p>}
          <h3 id={`${slug}-choose`}>{choicePrompt}</h3>
          <div className="eq-practice-quiz-choices">
            {question.options.map(item => <PracticeChoiceCard className="eq-practice-choice" key={item.id}
              disabled={!heard || Boolean(selected)}
              data-result={selected && (item === question.answer ? 'correct' : item.id === selected ? 'incorrect' : undefined)}
              onClick={() => answer(item)}>
              {renderVisual(item)}
              <span className="eq-practice-choice-label"><span>{label(item, accent)}</span></span>
            </PracticeChoiceCard>)}
          </div>
          {selected && <>
            <p className="eq-practice-result" data-result={selected === question.answer.id ? 'correct' : 'incorrect'} role="status">{selected === question.answer.id ? 'Correct!' :
              `Not quite. The answer was ${label(question.answer, accent)}.`}</p>
            <button type="button" className="eq-btn eq-practice-primary eq-practice-quiz-action eq-practice-next" onClick={() => startQuestion(question.answer)}>Next Question →</button>
          </>}
        </section>
      </div>
    )}
  </PracticePage>;
}
