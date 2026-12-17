import type { ComponentPropsWithoutRef, ReactNode } from 'react';
import './practice-card.css';

type PracticeCardProps = {
  children: ReactNode;
  example: {
    phrase: string;
    icon: string;
    audioIcon?: ReactNode;
    onPlay: () => void;
    playing?: boolean;
  };
  className?: string;
  onClick?: () => void;
};

export function PracticeCard({ children, example, className = '', onClick }: PracticeCardProps) {
  return (
    <article className={`eq-practice-card ${className}`} onClick={onClick}>
      {children}
      <div className="eq-practice-example">
        <div className="eq-practice-example-row" onClick={onClick ? undefined : example.onPlay}>
          <div className="eq-practice-example-label">
            <span>{example.icon}</span>
            <p>{example.phrase}</p>
          </div>
          <button type="button" className="eq-practice-example-audio transition" aria-label={`Play ${example.phrase}`}
            aria-pressed={example.playing} onClick={event => {
              event.stopPropagation();
              example.onPlay();
            }}>
            {example.audioIcon ?? <SpeakerIcon />}
          </button>
        </div>
      </div>
    </article>
  );
}

function SpeakerIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 9h4l5-4v14l-5-4H3zm12 0a4 4 0 0 1 0 6m2-8a7 7 0 0 1 0 10" />
    </svg>
  );
}

export function PracticeChoiceCard({ className = '', ...props }: Omit<ComponentPropsWithoutRef<'button'>, 'type'>) {
  return <button type="button" className={`eq-practice-choice-card ${className}`} {...props} />;
}
