

import NumberBalloons from "../games/number-balloons/NumberBalloons";

export default function Home() {
  return <NumberBalloons />;
}


/*export default function Home() {
  return (
    <main className="min-h-screen bg-[#101426] text-white">
      <nav className="flex items-center justify-between px-8 py-6">
        <h1 className="text-2xl font-bold tracking-wide">
          English<span className="text-cyan-400">Quest</span>
        </h1>

        <div className="flex items-center gap-6 text-sm text-gray-300">
          <a href="#games" className="hover:text-cyan-400">
            Games
          </a>
          <a href="#about" className="hover:text-cyan-400">
            About
          </a>
          <button className="rounded-full border border-white/20 px-5 py-2 hover:bg-white/10">
            Sign In
          </button>
        </div>
      </nav>

      <section className="mx-auto flex max-w-6xl flex-col items-center px-6 py-24 text-center">
        <span className="mb-6 rounded-full border border-cyan-400/30 bg-cyan-400/10 px-4 py-2 text-sm text-cyan-300">
          Learn English. Play. Explore.
        </span>

        <h2 className="max-w-4xl text-5xl font-bold leading-tight md:text-7xl">
          Your English Journey
          <span className="block bg-gradient-to-r from-cyan-300 to-purple-400 bg-clip-text text-transparent">
            Starts Here.
          </span>
        </h2>

        <p className="mt-8 max-w-2xl text-lg leading-8 text-gray-400">
          Improve your English through interactive games,
          exciting challenges and unforgettable adventures.
        </p>

        <a
          href="#games"
          className="mt-10 rounded-full bg-cyan-400 px-8 py-4 font-semibold text-[#101426] transition hover:bg-cyan-300"
        >
          Explore Games →
        </a>
      </section>

      <section id="games" className="mx-auto max-w-6xl px-6 pb-24">
        <h3 className="mb-3 text-3xl font-bold">Choose Your Adventure</h3>
        <p className="mb-10 text-gray-400">
          Learn English through a different kind of experience.
        </p>

        <div className="grid gap-6 md:grid-cols-3">
          <div className="rounded-2xl border border-white/10 bg-white/5 p-7 transition hover:border-cyan-400/50">
            <div className="mb-5 text-4xl">🎈</div>
            <h4 className="mb-3 text-xl font-semibold">Number Balloons</h4>
            <p className="text-sm leading-6 text-gray-400">
              Listen to English numbers and pop the correct balloons.
            </p>
            <span className="mt-6 inline-block text-sm text-cyan-300">
              Coming soon
            </span>
          </div>

          <div className="rounded-2xl border border-white/10 bg-white/5 p-7 transition hover:border-purple-400/50">
            <div className="mb-5 text-4xl">🏰</div>
            <h4 className="mb-3 text-xl font-semibold">The Haunted Mansion</h4>
            <p className="text-sm leading-6 text-gray-400">
              Explore a mysterious mansion and solve English challenges.
            </p>
            <span className="mt-6 inline-block text-sm text-purple-300">
              Coming soon
            </span>
          </div>

          <div className="rounded-2xl border border-white/10 bg-white/5 p-7 transition hover:border-pink-400/50">
            <div className="mb-5 text-4xl">🚪</div>
            <h4 className="mb-3 text-xl font-semibold">The Escape</h4>
            <p className="text-sm leading-6 text-gray-400">
              Complete language challenges and find your way out.
            </p>
            <span className="mt-6 inline-block text-sm text-pink-300">
              Coming soon
            </span>
          </div>
        </div>
      </section>

      <footer className="border-t border-white/10 px-6 py-8 text-center text-sm text-gray-500">
        © 2026 English Quest. Learn through adventure.
      </footer>
    </main>
  );
}
*/