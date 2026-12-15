import Link from 'next/link';
import { Suspense, type ReactNode } from 'react';
import { localAuthOrigin } from '@/lib/auth/local';
import { notFound } from 'next/navigation';
import './account.css';

export default function AccountLayout({ children }: { children: ReactNode }) {
  if (!localAuthOrigin()) notFound();
  return <main className="eq-account-screen"><div className="eq-container eq-stack eq-account-shell">
    <nav aria-label="Account navigation" className="eq-row">
      <Link href="/">EnglishQuest</Link><Link href="/hub">Game Hub</Link><Link href="/account/settings">Settings</Link>
    </nav>
    <Suspense fallback={<p role="status">Loading…</p>}>{children}</Suspense>
  </div></main>;
}
