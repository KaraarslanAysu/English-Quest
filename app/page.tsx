
import Link from "next/link";

const games = [
  {
    title: "Number Balloons",
    description: "Listen to numbers and pop the correct balloons.",
    category: "NUMBER PRACTICE",
    icon: "🎈",
    color: "bg-[#F0EDFA]",
    href: "/games/number-balloons",
  },
  {
    title: "The Haunted Mansion",
    description: "Explore a mysterious mansion and solve English challenges.",
    category: "ADVENTURE GAME",
    icon: "🏰",
    color: "bg-[#F8F0EA]",
    href: "#",
    comingSoon: true,
  },
  {
    title: "The Escape",
    description: "Complete language challenges and find your way out.",
    category: "PUZZLE GAME",
    icon: "🚪",
    color: "bg-[#F9EEF3]",
    href: "#",
    comingSoon: true,
  },
];

const learningActivities = [
  {
    title: "Alphabet",
    description: "Discover English letters and their pronunciation.",
    category: "A–Z",
    icon: "🔤",
    color: "bg-[#EEF2F9]",
    href: "/learning/alphabet",
  },
  {
    title: "Vocabulary",
    description: "Learn useful English words through pictures.",
    category: "NEW WORDS",
    icon: "📚",
    color: "bg-[#F6EFF6]",
    href: "/learning/vocabulary",
    comingSoon: true,
  },
  {
    title: "Grammar",
    description: "Build sentences and understand English grammar.",
    category: "LANGUAGE BASICS",
    icon: "✏️",
    color: "bg-[#F1F4EE]",
    href: "/learning/grammar",
    comingSoon: true,
  },
  {
    title: "Listening",
    description: "Listen carefully and improve your understanding.",
    category: "LISTENING",
    icon: "🎧",
    color: "bg-[#F8F1E9]",
    href: "/learning/listening",
    comingSoon: true,
  },
  {
    title: "Reading",
    description: "Explore short stories and English texts.",
    category: "READING",
    icon: "📖",
    color: "bg-[#EEF2F7]",
    href: "/learning/reading",
    comingSoon: true,
  },
];

export default function Home() {
  return (
    <main className="min-h-screen bg-[#FAF9F6] text-[#25232D]">
      {/* Navigation */}
      <header className="sticky top-0 z-50 border-b border-[#EAE7EF] bg-[#FAF9F6]/90 backdrop-blur-xl">
        <nav className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5">
          <Link href="/" className="text-2xl font-bold tracking-tight">
            English<span className="text-[#8D7AB8]">Quest</span>
          </Link>

          <div className="flex items-center gap-6 text-sm font-medium text-[#686574]">
            <Link href="/" className="transition hover:text-[#8D7AB8]">
              Home
            </Link>
            <a href="#games" className="transition hover:text-[#8D7AB8]">
              Games
            </a>
            <a href="#learning" className="transition hover:text-[#8D7AB8]">
              Learning
            </a>
          </div>
        </nav>
      </header>

      {/* Hero */}
      <section className="relative overflow-hidden px-6 py-24 md:py-32">
        <div className="pointer-events-none absolute -right-20 -top-20 h-80 w-80 rounded-full bg-[#DDD5F0]/50 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 -left-20 h-72 w-72 rounded-full bg-[#E4EAF6]/70 blur-3xl" />

        <div className="relative mx-auto max-w-5xl text-center">
          <span className="inline-flex rounded-full border border-[#DED7ED] bg-white/70 px-5 py-2 text-xs font-semibold tracking-[0.18em] text-[#8875B2]">
            LEARN · PLAY · EXPLORE
          </span>

          <h1 className="mt-8 text-5xl font-bold leading-tight tracking-tight md:text-7xl">
            Make English
            <span className="block bg-linear-to-r from-[#9B89C4] to-[#7198BD] bg-clip-text text-transparent">
              an adventure.
            </span>
          </h1>

          <p className="mx-auto mt-7 max-w-2xl text-base leading-8 text-[#777482] md:text-lg">
            Discover a new way to learn English through interactive games,
            creative activities and exciting challenges.
          </p>

          <a
            href="#games"
            className="mt-10 inline-flex items-center gap-3 rounded-full bg-[#8978B4] px-8 py-4 text-sm font-semibold text-white shadow-lg shadow-[#8978B4]/20 transition hover:-translate-y-1 hover:bg-[#7968A5]"
          >
            Explore activities
            <span>→</span>
          </a>
        </div>
      </section>

      {/* Games */}
      <section id="games" className="mx-auto max-w-7xl scroll-mt-28 px-6 pb-24">
        <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="mb-3 text-xs font-bold tracking-[0.2em] text-[#9785BD]">
              PLAY & HAVE FUN
            </p>
            <h2 className="text-3xl font-bold tracking-tight md:text-4xl">
              Explore Games
            </h2>
            <p className="mt-3 text-[#85818E]">
              Learn English through fun and interactive games.
            </p>
          </div>
        </div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {games.map((game) => (
            <Link
              key={game.title}
              href={game.href}
              className={`group overflow-hidden rounded-3xl border border-[#EBE8EF] bg-white p-5 shadow-sm transition duration-300 hover:-translate-y-2 hover:shadow-xl ${
                game.comingSoon ? "cursor-default" : ""
              }`}
            >
              <div
                className={`flex h-44 items-center justify-center rounded-2xl ${game.color}`}
              >
                <span className="text-7xl transition duration-300 group-hover:scale-110">
                  {game.icon}
                </span>
              </div>

              <div className="px-1 pb-2 pt-6">
                <p className="text-[10px] font-bold tracking-[0.18em] text-[#9A88BE]">
                  {game.category}
                </p>
                <h3 className="mt-3 text-xl font-bold">{game.title}</h3>
                <p className="mt-3 min-h-12 text-sm leading-6 text-[#85818E]">
                  {game.description}
                </p>
                <div className="mt-5 flex items-center justify-between">
                  <span className="text-sm font-semibold text-[#8875B2]">
                    {game.comingSoon ? "Coming soon" : "Play now"}
                  </span>
                  <span className="text-lg text-[#8875B2] transition group-hover:translate-x-1">
                    →
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Learning */}
      <section
        id="learning"
        className="scroll-mt-28 border-y border-[#EEEAF2] bg-[#F3F0F8] px-6 py-24"
      >
        <div className="mx-auto max-w-7xl">
          <div className="mb-10">
            <p className="mb-3 text-xs font-bold tracking-[0.2em] text-[#9785BD]">
              LEARN SOMETHING NEW
            </p>
            <h2 className="text-3xl font-bold tracking-tight md:text-4xl">
              Explore Learning
            </h2>
            <p className="mt-3 text-[#85818E]">
              Discover English step by step with interactive activities.
            </p>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {learningActivities.map((activity) => (
              <Link
                key={activity.title}
                href={activity.href}
                className={`group rounded-3xl border border-white bg-white p-5 shadow-sm transition duration-300 hover:-translate-y-2 hover:shadow-xl ${
                  activity.comingSoon ? "cursor-default" : ""
                }`}
              >
                <div
                  className={`flex h-36 items-center justify-center rounded-2xl ${activity.color}`}
                >
                  <span className="text-6xl transition duration-300 group-hover:scale-110">
                    {activity.icon}
                  </span>
                </div>

                <div className="pt-6">
                  <p className="text-[10px] font-bold tracking-[0.18em] text-[#9A88BE]">
                    {activity.category}
                  </p>
                  <h3 className="mt-3 text-xl font-bold">
                    {activity.title}
                  </h3>
                  <p className="mt-3 min-h-12 text-sm leading-6 text-[#85818E]">
                    {activity.description}
                  </p>
                  <div className="mt-5 flex items-center justify-between">
                    <span className="text-sm font-semibold text-[#8875B2]">
                      {activity.comingSoon ? "Coming soon" : "Explore"}
                    </span>
                    <span className="text-lg text-[#8875B2] transition group-hover:translate-x-1">
                      →
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="px-6 py-10">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 text-center sm:flex-row sm:text-left">
          <Link href="/" className="text-xl font-bold">
            English<span className="text-[#8D7AB8]">Quest</span>
          </Link>
          <p className="text-sm text-[#96929E]">
            © 2026 English Quest. Learn through adventure.
          </p>
        </div>
      </footer>
    </main>
  );
}
