import Link from "next/link";
import Image from "next/image";
import type { Metadata } from "next";
import { Suspense } from "react";
import GamesSection from '@/components/GameCatalogueSection';
import AccountFeedback from '@/components/account/AccountFeedback';
import { localAuthOrigin } from '@/lib/auth/local';
import AccountNavigation from '@/components/account/AccountNavigation';
import "./englishquest-home.css";

export const metadata: Metadata = {
  title: { absolute: "EnglishQuest — Play. Practice. Improve." },
  description: "Reinforce your English with interactive games and practice activities, at home or in the classroom.",
};

type IconName = "game" | "book" | "bars" | "users" | "star" | "target" | "arrow";
function Icon({ name }: { name: IconName }) {
  const paths: Record<IconName, React.ReactNode> = {
    game: <><path d="M7 6h10c2.6 0 4 2.2 4.7 5.3l1 4.5c.6 2.9-1.6 4.2-3.5 2.4L16 15H8l-3.2 3.2C2.9 20 .7 18.7 1.3 15.8l1-4.5C3 8.2 4.4 6 7 6Z"/><path d="M7 9v5M4.5 11.5h5M16 10h.01M19 13h.01"/></>,
    book: <><path d="M12 5c-3-2-6-2-9-1v15c3-1 6-1 9 1 3-2 6-2 9-1V4c-3-1-6-1-9 1Z"/><path d="M12 5v15"/></>,
    bars: <><rect x="3" y="13" width="4" height="8" rx="1"/><rect x="10" y="8" width="4" height="13" rx="1"/><rect x="17" y="3" width="4" height="18" rx="1"/></>,
    users: <><circle cx="9" cy="7" r="3"/><path d="M2 20v-2a7 7 0 0 1 14 0v2H2ZM16 4a3 3 0 0 1 0 6m2 3a6 6 0 0 1 4 6v1h-3"/></>,
    star: <path d="m12 2 3 6.4 7 1-5 5 1.2 7L12 18l-6.2 3.4 1.2-7-5-5 7-1Z"/>,
    target: <><circle cx="11" cy="13" r="9"/><circle cx="11" cy="13" r="5"/><path d="m11 13 9-9m-4 0h4v4"/></>,
    arrow: <path d="M4 12h15m-6-6 6 6-6 6"/>,
  };
  return <svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">{paths[name]}</svg>;
}
const features: { icon: IconName; title: string; text: string }[] = [
  { icon: "game", title: "Play & Practise", text: "Reinforce English through games." },
  { icon: "bars", title: "Build Skills", text: "Practise vocabulary, grammar and more." },
  { icon: "star", title: "Stay Motivated", text: "Repeat and build confidence." },
  { icon: "users", title: "For Everyone", text: "For individual learners and classrooms." },
];

async function WorkspaceFeedback({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  const { status } = await searchParams;
  return status === 'workspace-player' ? <AccountFeedback status={status} /> : null;
}

export default function Home({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  return (
    <div className="eqh-home" id="top">
      <AccountNavigation current="home" />
      {localAuthOrigin() && <Suspense fallback={null}><WorkspaceFeedback searchParams={searchParams} /></Suspense>}
      <main>
        <section className="eqh-heroSection" aria-labelledby="hero-title">
          <div className={`eq-container eqh-hero`}>
            <div className="eqh-heroCopy">
              <p className="eq-eyebrow eqh-eyebrow">PLAY · PRACTISE · REINFORCE</p>
              <h1 id="hero-title">Make English practice <span>feel like <em>play.</em></span></h1>
              <p className="eqh-heroText">Reinforce what you know through interactive English games and focused practice — at home or in the classroom.</p>
              <div className="eqh-actions">
                <Link href="#games" className="eq-btn eq-btn--primary eq-lift" replace><Icon name="game"/> Explore Games</Link>
                <Link href="#learning" className="eq-btn eq-btn--secondary eq-lift" replace><Icon name="book"/> Start Learning</Link>
              </div>
            </div>
            <div className="eqh-heroArt">
              <Image src="/englishquest/hero-learner.webp" alt="" width={474} height={315} priority unoptimized />
            </div>
          </div>
        </section>
        <div className={`eq-container eqh-featureStrip`}>
          {features.map((feature, i) => <div key={feature.title} className="eqh-feature"><span className={`eqh-featureIcon ${i % 2 ? "eqh-goldIcon" : ""}`}><Icon name={feature.icon}/></span><div><strong>{feature.title}</strong><p>{feature.text}</p></div></div>)}
        </div>
        <section id="games" className={`eq-container eqh-section`} aria-labelledby="games-title">
          <div className="eqh-sectionHeading">
            <h2 className="eq-heading" id="games-title">Explore Games</h2><p>Find your next challenge and strengthen your English through play.</p>
          </div>
          <Suspense fallback={<div className="eqh-notice" role="status">Loading games…</div>}><GamesSection /></Suspense>
        </section>
        <section id="learning" className="eqh-practiceSection" aria-labelledby="practice-title">
          <div className="eq-container">
            <div className="eqh-sectionHeading"><h2 className="eq-heading" id="practice-title">Learning &amp; Practice</h2><p>Build a stronger English foundation with focused activities.</p></div>
            <div className="eqh-practiceGrid">
              <Link href="/learning/alphabet" className={`eq-card eqh-practiceCard eq-card--interactive eq-lift eqh-alphabetCard`}>
                <div className="eqh-alphabetArt" aria-hidden="true"><span>A</span><span>B</span><span>C</span></div>
                <div><h3 className="eq-subheading">Alphabet</h3><p>Learn letters and sounds from A to Z, then put them into practice.</p><span className="eqh-inlineLink">Start practice <Icon name="arrow"/></span></div>
              </Link>
              <Link href="/learning/colors" className="eq-card eqh-practiceCard eq-card--interactive eq-lift"><span className="eqh-practiceIcon"><Icon name="book"/></span><h3 className="eq-subheading">Colors</h3><p>Explore English color names and match the shades you hear.</p><span className="eqh-inlineLink">Start practice <Icon name="arrow"/></span></Link>
              <Link href="/learning/numbers" className="eq-card eqh-practiceCard eq-card--interactive eq-lift"><span className="eqh-practiceIcon eqh-numbersIcon" aria-hidden="true">123</span><h3 className="eq-subheading">Numbers</h3><p>Practise counting in English and match the numbers you hear.</p><span className="eqh-inlineLink">Start practice <Icon name="arrow"/></span></Link>
              <Link href="/learning/food-and-drinks" className="eq-card eqh-practiceCard eq-card--interactive eq-lift"><span className="eqh-practiceIcon" aria-hidden="true">🍽️</span><h3 className="eq-subheading">Food &amp; Drinks</h3><p>Learn English food and drink words, then match the words you hear.</p><span className="eqh-inlineLink">Start practice <Icon name="arrow"/></span></Link>
              <Link href="/learning/animals" className="eq-card eqh-practiceCard eq-card--interactive eq-lift"><span className="eqh-practiceIcon" aria-hidden="true">🐾</span><h3 className="eq-subheading">Animals</h3><p>Learn animal names and match the animals you hear.</p><span className="eqh-inlineLink">Start practice <Icon name="arrow"/></span></Link>
              <Link href="/learning/days" className="eq-card eqh-practiceCard eq-card--interactive eq-lift"><span className="eqh-practiceIcon" aria-hidden="true">🗓️</span><h3 className="eq-subheading">Days of the Week</h3><p>Practise the names of the days from Monday to Sunday.</p><span className="eqh-inlineLink">Start practice <Icon name="arrow"/></span></Link>
              <Link href="/learning/months" className="eq-card eqh-practiceCard eq-card--interactive eq-lift"><span className="eqh-practiceIcon" aria-hidden="true">📅</span><h3 className="eq-subheading">Months of the Year</h3><p>Learn the months and explore their seasons.</p><span className="eqh-inlineLink">Start practice <Icon name="arrow"/></span></Link>
              <article className="eq-card eqh-practiceCard"><span className="eqh-practiceIcon"><Icon name="target"/></span><h3 className="eq-subheading">Skill Practice</h3><p>Grammar, listening and reading practice.</p><span className="eqh-soon">Coming soon</span></article>
            </div>
          </div>
        </section>
        <section id="classroom" className={`eq-container eqh-section`} aria-labelledby="audience-title">
          <div className="eqh-sectionHeading"><h2 className="eq-heading" id="audience-title">Use EnglishQuest</h2><p>A flexible and engaging space for learners and educators.</p></div>
          <div className="eqh-audienceGrid">
            <article className="eq-card eqh-audienceCard"><Image src="/englishquest/solo-learner.webp" alt="" width={190} height={143} unoptimized/><div><h3 className="eq-subheading">For Individual Learners</h3><p>Practise, play and improve your English at your own pace.</p><Link href="#games" className="eq-btn eq-btn--secondary eq-lift" replace>Find a game <Icon name="arrow"/></Link></div></article>
            <article className="eq-card eqh-audienceCard"><Image src="/englishquest/teacher.webp" alt="" width={177} height={143} unoptimized/><div><h3 className="eq-subheading">For Teachers</h3><p>Bring play into the classroom with warm-ups and English revision activities.</p><Link href="#games" className="eq-btn eq-btn--secondary eq-lift" replace>Explore classroom games <Icon name="arrow"/></Link></div></article>
          </div>
          <div className="eqh-finalCta"><div><h2 className="eq-heading">Start your English quest today!</h2><p>Pick a game and make English practice part of your day.</p><Link href="#games" className="eq-btn eq-btn--primary eq-lift" replace>Start playing <Icon name="arrow"/></Link></div><Image src="/englishquest/quest-path.webp" alt="" width={352} height={158} unoptimized/></div>
        </section>
      </main>
      <footer className="eqh-footer"><div className={`eq-container eqh-footerInner`}><Link href="/" className="eqh-brand"><span className="eqh-brandIcon"><Icon name="book"/></span>English<span>Quest</span></Link><p>Play. Practise. Improve.</p><span>© 2026 EnglishQuest</span></div></footer>
    </div>
  );
}
