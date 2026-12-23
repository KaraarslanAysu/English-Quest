'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { createPronunciationPlayer, pronunciationUnavailable, type Accent } from '../../lib/pronunciation';
import { createEffects, createQuestAudio } from './audio';
import { categories, categoryIcons, type Category } from './content';
import { closeMismatch, difficulties, makeRound, reveal, uniqueItems, type Difficulty, type Round, type Vocabulary } from './round';
import './memory-quest.css';

const art = '/englishquest/memory-quest/art/';
const categoryNames = Object.keys(categories) as Category[];
const levels = Object.keys(difficulties) as Difficulty[];
const available = Object.fromEntries(categoryNames.map(name => [name, uniqueItems(categories[name]).length]));
type Screen = 'welcome' | 'setup' | 'play' | 'results';

function clock(ms: number) {
  const seconds = Math.max(0, Math.floor(ms / 1000));
  return [Math.floor(seconds / 60), seconds % 60].map(value => String(value).padStart(2, '0')).join(':');
}

function Stats({ round, elapsed }: { round: Round; elapsed: number }) {
  return <dl className="mq-stats">
    <div><dt>Time</dt><dd>{clock(elapsed)}</dd></div>
    <div><dt>Moves</dt><dd>{round.moves}</dd></div>
    <div><dt>Matches</dt><dd>{round.matched.length / 2} / {round.cards.length / 2}</dd></div>
  </dl>;
}

export default function MemoryQuest() {
  const [screen, setScreen] = useState<Screen>('welcome');
  const [category, setCategory] = useState<Category>('Animals');
  const [difficulty, setDifficulty] = useState<Difficulty>('Easy');
  const [accent, setAccent] = useState<Accent>('en-US');
  const [effects, setEffects] = useState(true);
  const [speech, setSpeech] = useState(true);
  const [round, setRound] = useState<Round | null>(null);
  const [elapsed, setElapsed] = useState(0);
  const [chestOpen, setChestOpen] = useState(false);
  const [notice, setNotice] = useState('');
  const current = useRef<Round | null>(null);
  const mismatch = useRef<ReturnType<typeof setTimeout> | null>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const [audio] = useState(() => createQuestAudio(createEffects(), createPronunciationPlayer()));
  const { pairs, columns } = difficulties[difficulty];

  function update(next: Round | null) {
    current.current = next;
    setRound(next);
  }

  useEffect(() => {
    return () => {
      if (mismatch.current !== null) clearTimeout(mismatch.current);
      audio.stop();
    };
  }, [audio]);

  useEffect(() => {
    if (screen !== 'welcome') heading.current?.focus();
  }, [screen]);

  useEffect(() => {
    if (screen !== 'results') return;
    // Paint the closed chest before starting its opening transition and sound.
    let frame = requestAnimationFrame(() => {
      frame = requestAnimationFrame(() => {
        setChestOpen(true);
        void audio.openTreasure();
      });
    });
    return () => cancelAnimationFrame(frame);
  }, [screen, audio]);

  const startedAt = round?.startedAt;
  const endedAt = round?.endedAt;
  useEffect(() => {
    if (startedAt == null || endedAt != null) return;
    const timer = setInterval(() => {
      if (current.current?.startedAt === startedAt && current.current.endedAt === null) {
        setElapsed(performance.now() - startedAt);
      }
    }, 250);
    return () => clearInterval(timer);
  }, [startedAt, endedAt]);

  function clearRound() {
    if (mismatch.current !== null) clearTimeout(mismatch.current);
    mismatch.current = null;
    current.current = null;
    audio.stop();
    setNotice('');
    setChestOpen(false);
  }

  function start() {
    clearRound();
    const next = makeRound(categories[category], pairs);
    if (!next) return;
    update(next);
    setElapsed(0);
    setScreen('play');
  }

  function go(next: Screen) {
    clearRound();
    update(null);
    setScreen(next);
  }

  function chooseCategory(next: Category) {
    clearRound();
    setCategory(next);
    if (available[next] < pairs) setDifficulty('Easy');
  }

  function word(item: Vocabulary) {
    return accent === 'en-GB' ? item.ukWord ?? item.word : item.word;
  }

  function reportPlayback(result: string | undefined) {
    if (result === 'unavailable') setNotice(pronunciationUnavailable(accent));
  }

  function changeAudio(next: { effects: boolean; speech: boolean; accent: Accent }) {
    audio.configure(next);
    if (next.speech !== speech || next.accent !== accent) {
      setNotice(currentNotice => currentNotice.startsWith('Pronunciation') ? '' : currentNotice);
    }
    setEffects(next.effects);
    setSpeech(next.speech);
    setAccent(next.accent);
  }

  const audioControls = <fieldset className="mq-audio-panel"><legend>Audio settings</legend>
    <div className="mq-audio">
      <label data-enabled={effects}><input type="checkbox" checked={effects}
        onChange={event => changeAudio({ effects: event.target.checked, speech, accent })} /> Sound effects</label>
      <label data-enabled={speech}><input type="checkbox" checked={speech}
        onChange={event => changeAudio({ effects, speech: event.target.checked, accent })} /> Pronunciation</label>
      <label>Accent <select value={accent} onChange={event => changeAudio({ effects, speech, accent: event.target.value === 'en-GB' ? 'en-GB' : 'en-US' })}>
        <option value="en-US">US</option><option value="en-GB">UK</option>
      </select></label>
    </div>
  </fieldset>;

  function playCard(index: number, now: number) {
    const previous = current.current;
    if (!previous) return;
    const next = reveal(previous, index, now);
    if (next === previous) return;
    update(next);
    if (next.matched.length > previous.matched.length) {
      const completedAt = next.endedAt;
      setNotice(completedAt === null ? 'Pair matched.' : 'All pairs matched. Finishing the round.');
      void audio.match(word(next.cards[index].item))?.then(reportPlayback);
      if (completedAt !== null) {
        setElapsed(completedAt - (next.startedAt ?? completedAt));
        void audio.finish().then(ready => {
          if (ready && current.current === next) {
            setNotice('All pairs matched.');
            setScreen('results');
          }
        });
      }
      return;
    }
    audio.book('book-open');
    setNotice(next.opened.length === 2 ? 'Those cards do not match.' : '');
    if (next.opened.length === 2) {
      mismatch.current = setTimeout(() => {
        mismatch.current = null;
        if (current.current !== next) return;
        update(closeMismatch(next));
        audio.book('book-close');
      }, 1200);
    }
  }

  return <main className="mq-scene" data-screen={screen}>
    <header className="mq-header">
      <Link href="/" onNavigate={clearRound} className="mq-home">◈ EnglishQuest</Link>
      {screen === 'play' && round && <Stats round={round} elapsed={elapsed} />}
    </header>

    {screen === 'welcome' && <section className="mq-welcome">
      <div className="mq-paper">
        <h1 ref={heading} tabIndex={-1}>Memory Quest</h1>
        <p>Find the matching pairs and unlock the library’s treasures!</p>
      </div>
      <button className="mq-primary" type="button" onClick={() => go('setup')}>▶ Play Game</button>
    </section>}

    {screen === 'setup' && <section className="mq-paper mq-setup">
      <button type="button" className="mq-secondary mq-back" onClick={() => go('welcome')}>← Back</button>
      <h1 ref={heading} tabIndex={-1}>Memory Quest</h1>
      <fieldset><legend>Choose a category</legend>
        <div className="mq-options">
          {categoryNames.map(name => <button key={name} type="button" aria-pressed={name === category} onClick={() => chooseCategory(name)}>
            <span aria-hidden="true">{categoryIcons[name]}</span>{name}
          </button>)}
        </div>
      </fieldset>
      <fieldset><legend>Choose a difficulty</legend>
        <div className="mq-options mq-levels">
          {levels.map(level => {
            const { pairs } = difficulties[level];
            return <button key={level} type="button" aria-pressed={level === difficulty}
              disabled={available[category] < pairs} onClick={() => setDifficulty(level)}>
              {level}<small>{pairs} pairs / {pairs * 2} cards</small>
            </button>;
          })}
        </div>
      </fieldset>
      {audioControls}
      <button className="mq-primary" type="button" disabled={available[category] < pairs} onClick={start}>▶ Start Game</button>
    </section>}

    {screen === 'play' && round && <section className="mq-play">
      <div className="mq-toolbar">
        <button type="button" className="mq-secondary" onClick={() => go('setup')}>Settings</button>
        <h1 ref={heading} tabIndex={-1}>{category}</h1>
        <button type="button" className="mq-secondary" onClick={start}>Restart</button>
      </div>
      {audioControls}
      <div className="mq-board-fit" data-cards={round.cards.length}
        style={{ '--mq-cols': columns, '--mq-rows': round.cards.length / columns } as CSSProperties}>
        <div className="mq-board-stack">
          <div className="mq-paper mq-grid">
            {round.cards.map(({ item, face }, index) => {
              const matched = round.matched.includes(index);
              const visible = matched || round.opened.includes(index);
              const value = face === 'word' ? word(item) : item.visual;
              return <div className="mq-cell" key={index}>
                <button type="button" className="mq-card" data-revealed={visible} data-matched={matched}
                  data-mismatch={round.opened.length === 2 && round.opened.includes(index)}
                  aria-disabled={visible || round.opened.length === 2 || round.endedAt !== null}
                  aria-label={visible ? `${matched ? 'Matched' : 'Revealed'} ${face === 'word' ? 'word' : 'picture'}: ${word(item)}` : `Reveal card ${index + 1}`}
                  onClick={event => playCard(index, event.timeStamp)}>
                  <Image src={art + 'book-closed.webp'} alt="" fill sizes="(min-width: 1024px) 25vh, 100px" className="mq-closed" />
                  <Image src={art + 'book-revealed.webp'} alt="" fill sizes="(min-width: 1024px) 25vh, 100px" className="mq-open" />
                  {visible && <span aria-hidden="true" className={`mq-face mq-face-${face === 'word' ? 'word' : item.kind}`}
                    style={face === 'visual' && item.kind === 'swatch' ? { backgroundColor: value } : undefined}>
                    {face !== 'visual' || item.kind !== 'swatch' ? value : null}
                  </span>}
                </button>
                {matched && face === 'word' && <button className="mq-replay" type="button" disabled={!speech || round.endedAt !== null}
                  aria-label={`Hear ${word(item)} again`} onClick={() => { void audio.replay(word(item), performance.now())?.then(reportPlayback); }}><span aria-hidden="true">🔊</span></button>}
              </div>;
            })}
          </div>
          <Image className="mq-board-chest" src={art + 'chest-closed.webp'} alt="" width={144} height={108} />
        </div>
      </div>
    </section>}

    {screen === 'results' && round && <section className="mq-results">
      <h1 className="mq-paper" ref={heading} tabIndex={-1}>Quest Complete!</h1>
      <p>You found all the pairs!</p>
      <div className="mq-chest" data-open={chestOpen}>
        <Image src={art + 'chest-closed.webp'} alt="" fill sizes="320px" className="mq-closed" />
        <Image src={art + 'chest-open.webp'} alt={chestOpen ? 'Open treasure chest' : ''} fill sizes="320px" className="mq-open" />
      </div>
      <div className="mq-paper"><Stats round={round} elapsed={elapsed} /></div>
      <div className="mq-results-actions">
        <button className="mq-secondary" type="button" onClick={start}>↻ Play Again</button>
        <button className="mq-primary" type="button" onClick={() => go('setup')}>Choose Category</button>
      </div>
    </section>}
    <p className={notice.startsWith('Pronunciation') ? 'mq-notice' : 'sr-only'} role="status">{notice}</p>
  </main>;
}
