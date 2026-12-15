import { Suspense, type ReactNode } from 'react';
import { localAuthOrigin } from '@/lib/auth/local';
import { notFound } from 'next/navigation';
import AccountNavigation from '@/components/account/AccountNavigation';
import './account.css';

export default function AccountLayout({ children }: { children: ReactNode }) {
  if (!localAuthOrigin()) notFound();
  return <div className="eq-account-screen">
    <AccountNavigation />
    <main className="eq-container eq-stack eq-account-shell">
      <Suspense fallback={<p role="status">Loading…</p>}>{children}</Suspense>
    </main>
  </div>;
}
