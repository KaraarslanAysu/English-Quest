import Link from 'next/link';
import { Suspense } from 'react';
import { localAuthOrigin } from '@/lib/auth/local';
import AccountNav from './AccountNav';
import AuthBrand from './AuthBrand';
import '@/app/(auth)/auth.css';
import '@/app/account/account.css';

export default function AccountNavigation({ current }: { current?: 'home' | 'hub' }) {
  const home = current === 'home';
  return <header className="eq-account-header">
    <div className="eq-container eq-account-header-inner">
      <AuthBrand home />
      <nav aria-label="Main navigation" className="eq-account-nav">
        <Link href="/" aria-current={home ? 'page' : undefined}>Home</Link>
        <Link href="/#games">Games</Link>
        <Link href="/#learning">Learning</Link>
        <Link href="/#classroom">For classrooms</Link>
      </nav>
      <div className="eq-account-header-actions">
        {localAuthOrigin() ? <Suspense fallback={null}><AccountNav home={home} /></Suspense>
          : home && <Link href="/#games" className="eq-btn eq-btn--primary eq-btn--sm">Get started</Link>}
      </div>
    </div>
  </header>;
}
