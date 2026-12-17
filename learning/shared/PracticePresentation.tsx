import type { ReactNode } from 'react';

export function PracticeSpeaker() {
  return <span aria-hidden="true">🔊</span>;
}

export function PracticeBadge({ children, className = '', role }: { children: ReactNode; className?: string; role?: 'status' }) {
  return <span className={`eq-practice-pill ${className}`} role={role}>{children}</span>;
}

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
          <p className="eq-practice-pill eq-practice-eyebrow"><span aria-hidden="true" />Listening Game</p>
          <h2 id="practice-feature-title">Listen &amp; Find</h2>
          <p className="eq-practice-feature-description">{description}</p>
          <button type="button" className="eq-btn eq-practice-primary eq-practice-start" onClick={onStart}>
            <span aria-hidden="true">▶</span> Start Game <span aria-hidden="true">→</span>
          </button>
        </div>
        <div className="eq-practice-feature-art" aria-hidden="true">
          <span className="eq-practice-feature-note">♫</span>
          <span className="eq-practice-feature-speaker"><PracticeSpeaker /></span>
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

export function PracticeListen({ prompt, playing, onReplay, replayLabel = "Play again" }: { prompt: string; playing?: boolean; onReplay: () => void; replayLabel?: string }) {
  return (
    <div className="eq-practice-listen">
      <span className="eq-practice-listen-note" aria-hidden="true">♫</span>
      <button type="button" className="eq-practice-audio eq-practice-mobile-replay" aria-label={replayLabel} aria-busy={playing} onClick={onReplay}><PracticeSpeaker /></button>
      <p className="eq-practice-quiz-prompt">
        <span className="eq-practice-quiz-prompt-desktop">Listen to the sound</span>
        <span className="eq-practice-quiz-prompt-mobile">{prompt}</span>
      </p>
      <button type="button" className="eq-btn eq-practice-primary eq-practice-quiz-action eq-practice-audio eq-practice-replay" onClick={onReplay}>
        <PracticeSpeaker /> {playing ? 'Playing…' : 'Play Again'}
      </button>
    </div>
  );
}
