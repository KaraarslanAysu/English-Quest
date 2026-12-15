import Link from 'next/link';
import type { ReactNode } from 'react';

function Wordmark() {
  return <>
    <span className="eq-auth-emblem" aria-hidden="true">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 6c-3-2-6-2-9-1v14c3-1 6-1 9 1 3-2 6-2 9-1V5c-3-1-6-1-9 1ZM12 6v14" />
      </svg>
    </span>
    <span>English<span className="eq-auth-wordmark-accent">Quest</span></span>
  </>;
}

export default function AuthBrand({ home = false, children }: { home?: boolean; children?: ReactNode }) {
  return <div className="eq-auth-brand-row">
    {home ? <Link href="/" className="eq-auth-brand" aria-label="EnglishQuest home"><Wordmark /></Link>
      : <span className="eq-auth-brand"><Wordmark /></span>}
    {children}
  </div>;
}
