import type { ComponentPropsWithoutRef, ReactNode } from 'react';
import { PracticeSpeaker } from './PracticePresentation';
import './practice-card.css';

type PracticeCardProps = {
  children: ReactNode;
  example: {
    phrase: string;
    icon?: string;
    onPlay: () => void;
    playing?: boolean;
  };
  active?: boolean;
  className?: string;
  onClick?: () => void;
};

export function PracticeCard({ children, example, active, className = '', onClick }: PracticeCardProps) {
  return (
    <article className={`eq-practice-card ${className}`} data-active={active} onClick={onClick}>
      {children}
      <div className="eq-practice-example">
        <div className="eq-practice-example-row" onClick={onClick ? undefined : example.onPlay}>
          <div className="eq-practice-example-label">
            {example.icon && <span>{example.icon}</span>}
            <p>{example.phrase}</p>
          </div>
          <button type="button" className="eq-practice-audio eq-practice-example-audio transition" aria-label={`Play ${example.phrase}`}
            aria-pressed={example.playing} onClick={event => {
              event.stopPropagation();
              example.onPlay();
            }}>
            <PracticeSpeaker />
          </button>
        </div>
      </div>
    </article>
  );
}

export function PracticeChoiceCard({ className = '', ...props }: Omit<ComponentPropsWithoutRef<'button'>, 'type'>) {
  return <button type="button" className={`eq-practice-choice-card ${className}`} {...props} />;
}
