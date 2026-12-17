import Link from 'next/link';
import type { ReactNode } from 'react';
import { PracticeBadge } from './PracticePresentation';
import './practice.css';

type View = 'explore' | 'quiz';
type Accent = 'US' | 'UK';

type PracticeHeaderProps = {
  title: string;
  icon: ReactNode;
  view: View;
  accent: Accent;
  slow: boolean;
  onLeave: () => void;
  onView: (view: View) => void;
  onAccent: (accent: Accent) => void;
  onSpeed: (slow: boolean) => void;
  sequence: { icon: string; label: string; accessibleLabel?: string; onPlay: () => void };
};

export function PracticePage({ theme, header, children }: { theme: string; header: PracticeHeaderProps; children: ReactNode }) {
  return (
    <div className={`eq-practice ${theme}`} data-view={header.view}>
      <PracticeHeader {...header} />
      <main className="eq-practice-main">{children}</main>
    </div>
  );
}

function PracticeHeader({ title, icon, view, accent, slow, onLeave, onView, onAccent, onSpeed, sequence }: PracticeHeaderProps) {
  return (
    <header className="eq-practice-header">
      <div className="eq-practice-header-inner">
        <div className="eq-practice-brand">
          <Link className="eq-practice-home" href="/" aria-label="Back to Home" onNavigate={onLeave}>
            <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor"
              strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
              <path d="m3 10 9-7 9 7M5 9v11h5v-6h4v6h5V9" />
            </svg>
            <span className="eq-practice-home-label">Home</span>
          </Link>
          <span className="eq-practice-brand-icon">{icon}</span>
          <div><h1>{title}</h1><p>Listen, learn and practice</p></div>
        </div>
        <div className="eq-practice-controls">
          <div className="eq-practice-group eq-practice-mode" role="group" aria-label="Practice view">
            <button type="button" aria-pressed={view === 'explore'} onClick={() => onView('explore')}><span aria-hidden="true">▦</span> Explore</button>
            <button type="button" aria-pressed={view === 'quiz'} onClick={() => onView('quiz')}><span aria-hidden="true">✦</span> Listen &amp; Find</button>
          </div>
          <div className="eq-practice-group" role="group" aria-label="English accent">
            <button type="button" aria-pressed={accent === 'US'} onClick={() => onAccent('US')}><span aria-hidden="true">🇺🇸</span> US</button>
            <button type="button" aria-pressed={accent === 'UK'} onClick={() => onAccent('UK')}><span aria-hidden="true">🇬🇧</span> UK</button>
          </div>
          <div className="eq-practice-group" role="group" aria-label="Pronunciation speed">
            <button type="button" aria-pressed={!slow} onClick={() => onSpeed(false)}>Normal</button>
            <button type="button" aria-pressed={slow} onClick={() => onSpeed(true)}><span aria-hidden="true">🐢</span> Slow</button>
          </div>
          {view === 'explore' && (
            <button type="button" className="eq-btn eq-practice-primary eq-practice-play"
              aria-label={sequence.accessibleLabel} onClick={sequence.onPlay}>
              <span className="eq-practice-play-icon" aria-hidden="true">{sequence.icon}</span> {sequence.label}
            </button>
          )}
        </div>
      </div>
    </header>
  );
}

export function PracticeSectionHeading({ id, title, kicker, count, filters }: {
  id: string; title: string; kicker: string; count: string; filters?: ReactNode;
}) {
  return (
    <div className="eq-practice-catalogue eq-practice-section-heading">
      <div><p className="eq-practice-kicker">{kicker}</p><h2 id={id}>{title}</h2></div>
      <div className="eq-practice-filters">
        {filters}
        <PracticeBadge className="eq-practice-count" role={filters ? 'status' : undefined}>{count}</PracticeBadge>
      </div>
    </div>
  );
}

export function PracticeFilters<T extends string>({ label, options, selected, onChange }: {
  label: string; options: readonly T[]; selected: T; onChange: (option: T) => void;
}) {
  return (
    <div className="eq-practice-group" role="group" aria-label={label}>
      {options.map(option => (
        <button type="button" key={option} aria-pressed={selected === option} onClick={() => {
          if (selected !== option) onChange(option);
        }}>{option}</button>
      ))}
    </div>
  );
}
