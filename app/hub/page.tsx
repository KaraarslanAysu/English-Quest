import Link from 'next/link';
import { Suspense } from 'react';
import { connection } from 'next/server';
import GamesSection from '@/components/GameCatalogueSection';
import { profileSession } from '@/lib/auth/profile';
import '../englishquest-home.css';
import '../account/account.css';

async function Hub() {
  await connection();
  const { teacher } = await profileSession();
  return <main className="eqh-home eq-container eq-stack eq-account-shell">
    <nav aria-label="Game Hub navigation" className="eq-row">
      <Link href="/">EnglishQuest</Link><Link href="/account/player">Player Profile</Link>
      {teacher && <Link href="/account/teacher">Teacher Space</Link>}
    </nav>
    <h1 className="eq-heading">Game Hub</h1>
    <Suspense fallback={<p role="status">Loading games…</p>}><GamesSection /></Suspense>
    <section className="eq-card eq-account-card eq-stack" aria-labelledby="hub-practice">
      <h2 className="eq-subheading" id="hub-practice">Learning &amp; Practice</h2>
      <Link href="/learning/alphabet">Alphabet Practice</Link>
    </section>
  </main>;
}

export default function Page() {
  return <Suspense fallback={<p role="status">Loading Game Hub…</p>}><Hub /></Suspense>;
}
