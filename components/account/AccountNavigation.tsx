import Link from 'next/link';
import AuthBrand from './AuthBrand';
import '@/app/(auth)/auth.css';

export default function AccountNavigation({ current }: { current?: 'hub' }) {
  return <header className="eq-account-header">
    <div className="eq-container eq-account-header-inner">
      <AuthBrand home />
      <nav aria-label="Account navigation" className="eq-account-nav">
        <Link href="/hub" aria-current={current === 'hub' ? 'page' : undefined}>Game Hub</Link>
        <Link href="/account/player">Profile</Link>
        <Link href="/account/settings">Settings</Link>
      </nav>
    </div>
  </header>;
}
