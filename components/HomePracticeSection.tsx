import Link from 'next/link';

const topics = [
  { slug: 'alphabet', title: 'Alphabet', description: 'Learn letters and sounds from A to Z, then put them into practice.', marks: ['A', 'B', 'C'] },
  { slug: 'colors', title: 'Colors', description: 'Explore English color names and match the shades you hear.', marks: ['', '', ''] },
  { slug: 'numbers', title: 'Numbers', description: 'Practise counting in English and match the numbers you hear.', marks: ['1', '2', '3'] },
  { slug: 'food-and-drinks', title: 'Food & Drinks', description: 'Learn English food and drink words, then match the words you hear.', marks: ['☕︎', '🥐︎'] },
  { slug: 'animals', title: 'Animals', description: 'Learn animal names and match the animals you hear.', marks: ['🐾︎', '🐾︎'] },
  { slug: 'days', title: 'Days of the Week', description: 'Practise the names of the days from Monday to Sunday.', marks: ['7', 'D'] },
  { slug: 'months', title: 'Months of the Year', description: 'Learn the months and explore their seasons.', marks: ['1', '2'] },
  { slug: null, title: 'Skill Practice', description: 'Grammar, listening and reading practice.', marks: ['◎'] },
] as const;

const iconPaths: Record<string, string> = {
  '☕︎': 'M4 10h13v3a6.5 6.5 0 0 1-13 0v-3Zm13 1h2a2 2 0 1 1 0 4h-3M8 3l1 4m3-5 1 4',
  '🥐︎': 'M4 10c3-4 13-4 16 0l2 5c.5 2-1 3-3 2l-3-2a12 12 0 0 1-8 0l-3 2c-2 1-3.5 0-3-2l2-5Zm4 5-2-7m10 7 2-7M10 15l-1-8m5 8 1-8',
  '🐾︎': 'M7 17c0-2 3-6 5-6s5 4 5 6c0 3-4 2-5 2s-5 1-5-2ZM2 9a2 2 0 1 0 4 0 2 2 0 1 0-4 0Zm5-5a2 2 0 1 0 4 0 2 2 0 1 0-4 0Zm6 0a2 2 0 1 0 4 0 2 2 0 1 0-4 0Zm5 5a2 2 0 1 0 4 0 2 2 0 1 0-4 0Z',
};

function PracticeCard({ topic }: { topic: (typeof topics)[number] }) {
  const className = 'eq-card eqh-practiceCard';
  const content = <>
    <span className="eqh-practiceArt" aria-hidden="true">
      {topic.marks.map((mark, index) => <span key={index}>
        {iconPaths[mark] ? <svg viewBox="0 0 24 24" fill={mark === '🐾︎' ? 'currentColor' : 'none'}
          stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
          <path d={iconPaths[mark]} />
        </svg> : mark}
      </span>)}
    </span>
    <h3 className="eq-subheading">{topic.title}</h3>
    <p>{topic.description}</p>
  </>;

  if (!topic.slug) {
    return <article className={className} data-topic="skills">
      {content}
      <span className="eqh-soon">Coming soon</span>
    </article>;
  }

  return <Link href={`/learning/${topic.slug}`} className={`${className} eq-card--interactive`} data-topic={topic.slug}>
    {content}
    <span className="eqh-inlineLink">Start practice
      <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor"
        strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
        <path d="M4 12h15m-6-6 6 6-6 6" />
      </svg>
    </span>
  </Link>;
}

export default function HomePracticeSection() {
  return (
    <section id="learning" className="eqh-practiceSection" aria-labelledby="practice-title">
      <div className="eq-container">
        <div className="eqh-sectionHeading">
          <h2 className="eq-heading" id="practice-title">Learning &amp; Practice</h2>
          <p>Build a stronger English foundation with focused activities.</p>
        </div>
        <div className="eqh-practiceGrid">
          {topics.map(topic => <PracticeCard key={topic.title} topic={topic} />)}
        </div>
      </div>
    </section>
  );
}
