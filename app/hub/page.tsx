import Link from 'next/link';
import { Suspense } from 'react';
import GamesSection from '@/components/GameCatalogueSection';
import AccountNavigation from '@/components/account/AccountNavigation';
import { profileSession } from '@/lib/auth/profile';
import '../englishquest-home.css';
import '../account/account.css';

async function Hub() {
  const { teacher } = await profileSession();
  return <div className="eq-account-screen eqh-home eq-hub-screen">
    <AccountNavigation current="hub" />
    <main className="eq-container eq-stack eq-hub-content">
      <header className="eq-hub-intro">
        <div className="eq-auth-heading">
          <h1 className="eq-heading">Game Hub</h1>
          <p>Choose a game to practise English in a fun way.</p>
        </div>
        {teacher && <Link className="eq-btn eq-btn--outline" href="/account/teacher">Teacher Space</Link>}
      </header>
      <section aria-label="Games">
        <Suspense fallback={<p role="status">Loading games…</p>}><GamesSection /></Suspense>
      </section>
      <section className="eq-card eq-account-card eq-stack eq-hub-practice" aria-labelledby="hub-practice">
        <h2 className="eq-subheading" id="hub-practice">Learning &amp; Practice</h2>
        <Link href="/learning/alphabet">Alphabet Practice</Link>
      </section>
    </main>
  </div>;
}

export default function Page() {
  return <Suspense fallback={<p role="status">Loading Game Hub…</p>}><Hub /></Suspense>;
}
