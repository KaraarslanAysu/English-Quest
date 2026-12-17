type FeatureProps = {
  mark: string;
  description: string;
  onStart: () => void;
};

export function PracticeFeature({ mark, description, onStart }: FeatureProps) {
  return (
    <section className="eq-practice-feature" aria-labelledby="practice-feature-title">
      <div className="eq-practice-feature-inner">
        <div className="eq-practice-feature-copy">
          <p className="eq-practice-eyebrow"><span aria-hidden="true" />Listening Game</p>
          <h2 id="practice-feature-title">Listen &amp; Find</h2>
          <p className="eq-practice-feature-description">{description}</p>
          <button type="button" className="eq-btn eq-practice-primary eq-practice-start" onClick={onStart}>
            <span aria-hidden="true">▶</span> Start Game <span aria-hidden="true">→</span>
          </button>
        </div>
        <div className="eq-practice-feature-art" aria-hidden="true">
          <span className="eq-practice-feature-note">♫</span>
          <span className="eq-practice-feature-speaker">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"
              strokeLinecap="round" strokeLinejoin="round">
              <path d="M3 9h4l5-4v14l-5-4H3zm12 0a4 4 0 0 1 0 6m2-8a7 7 0 0 1 0 10" />
            </svg>
          </span>
          <span className="eq-practice-feature-mark">{mark}</span>
        </div>
      </div>
    </section>
  );
}

export function PracticeQuizIntro({ prompt, onRestart }: { prompt: string; onRestart: () => void }) {
  return (
    <header className="eq-practice-quiz-banner">
      <span className="eq-practice-quiz-banner-icon" aria-hidden="true">♫</span>
      <div className="eq-practice-quiz-copy">
        <p className="eq-practice-eyebrow">Listening Game</p>
        <h2><span className="eq-practice-mobile-note" aria-hidden="true">♫ </span>Listen &amp; Find</h2>
        <p className="eq-practice-quiz-description">{prompt}</p>
      </div>
      <button type="button" className="eq-practice-restart" onClick={onRestart}>
        <span aria-hidden="true">↻</span> Restart
      </button>
    </header>
  );
}

export function PracticeListen({ prompt, playing, onReplay }: { prompt: string; playing: boolean; onReplay: () => void }) {
  return (
    <div className="eq-practice-listen">
      <span className="eq-practice-listen-note" aria-hidden="true">♫</span>
      <button type="button" className="eq-practice-mobile-replay" aria-label="Play again" aria-busy={playing} onClick={onReplay}>🔊</button>
      <p className="eq-practice-quiz-prompt">
        <span className="eq-practice-quiz-prompt-desktop">Listen to the sound</span>
        <span className="eq-practice-quiz-prompt-mobile">{prompt}</span>
      </p>
      <button type="button" className="eq-btn eq-practice-primary eq-practice-quiz-action eq-practice-replay" onClick={onReplay}>
        <span aria-hidden="true">🔊</span> {playing ? 'Playing…' : 'Play Again'}
      </button>
    </div>
  );
}
