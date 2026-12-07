
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import HangmanDrawing from "./HangmanDrawing";

type Difficulty = "easy" | "medium" | "hard";

export default function StartPage() {
  const router = useRouter();

  const [selectedDifficulty, setSelectedDifficulty] =
    useState<Difficulty>("easy");

  const startSoloMode = () => {
    router.push(`/games/hangman/solo?difficulty=${selectedDifficulty}`);
  };

  const openTeacherMode = () => {
    router.push("/games/hangman/teacher");
  };

  return (
    <main className="min-h-screen bg-[#FFF3DF] px-4 py-6 sm:px-8 sm:py-9">
      <div className="mx-auto max-w-[1080px]">
        <section
          className="relative overflow-hidden rounded-[24px] border-2 border-[#F2D9B6] bg-[#FFFCF5] px-6 py-8 shadow-[0_18px_55px_rgba(115,79,42,0.12)] sm:px-12 sm:py-10"
          style={{
            backgroundImage:
              "radial-gradient(#E9DCC9 1px, transparent 1px)",
            backgroundSize: "22px 22px",
          }}
        >
          {/* Decorative circles */}
          <div className="absolute -right-12 -top-14 h-44 w-44 rounded-full bg-[#FFE2A9]/50" />
          <div className="absolute -bottom-16 -left-12 h-48 w-48 rounded-full bg-[#D9EEE0]/60" />

          {/* Header */}
          <header className="relative text-center">
            <div className="mb-3 inline-flex rotate-[-2deg] rounded-full bg-[#FFE4AE] px-5 py-2 text-xs font-bold uppercase tracking-[0.25em] text-[#A56B26] shadow-sm">
              English Quest
            </div>

            <h1 className="font-[cursive] text-5xl font-bold text-[#34415C] sm:text-7xl">
              Hangman!
            </h1>

            <p className="mt-3 font-[cursive] text-xl text-[#E17B62] sm:text-2xl">
              Learn English, one word at a time!
            </p>

            <span className="absolute right-2 top-0 rotate-12 text-5xl text-[#F2B84B]">
              ✳
            </span>
            <span className="absolute left-2 top-8 -rotate-12 text-3xl text-[#77BFA3]">
              ✦
            </span>
          </header>

          {/* Main Game Area */}
          <div className="relative mx-auto mt-10 max-w-[620px]">
            <div className="mb-7 text-center">
              <h2 className="font-[cursive] text-3xl font-bold text-[#46516A] sm:text-4xl">
                Let's Play!
              </h2>

              <p className="mt-2 text-sm text-[#898174] sm:text-base">
                Choose your level and have fun!
              </p>
            </div>

            {/* Difficulty Selection */}
            <div className="mb-7">
              <p className="mb-4 text-center text-sm font-bold uppercase tracking-wider text-[#8B806F]">
                Choose your level
              </p>

              <div className="grid grid-cols-3 gap-3">
                <button
                  type="button"
                  onClick={() => setSelectedDifficulty("easy")}
                  aria-pressed={selectedDifficulty === "easy"}
                  className={`rounded-2xl border-2 px-2 py-4 transition hover:-translate-y-1 ${
                    selectedDifficulty === "easy"
                      ? "border-[#579B68] bg-[#D9F0D8] shadow-[0_4px_0_#579B68]"
                      : "border-[#B8DDBB] bg-[#F3FAF1]"
                  }`}
                >
                  <span className="block text-2xl">🌱</span>
                  <span className="mt-2 block font-bold text-[#39794D]">
                    Easy
                  </span>
                  <span className="mt-1 block text-xs text-[#668477]">
                    A1–A2
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setSelectedDifficulty("medium")}
                  aria-pressed={selectedDifficulty === "medium"}
                  className={`rounded-2xl border-2 px-2 py-4 transition hover:-translate-y-1 ${
                    selectedDifficulty === "medium"
                      ? "border-[#D5A83D] bg-[#FFF0BC] shadow-[0_4px_0_#D5A83D]"
                      : "border-[#F1DDA5] bg-[#FFFAE9]"
                  }`}
                >
                  <span className="block text-2xl">⭐</span>
                  <span className="mt-2 block font-bold text-[#9A7626]">
                    Medium
                  </span>
                  <span className="mt-1 block text-xs text-[#9A875D]">
                    B1–B2
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setSelectedDifficulty("hard")}
                  aria-pressed={selectedDifficulty === "hard"}
                  className={`rounded-2xl border-2 px-2 py-4 transition hover:-translate-y-1 ${
                    selectedDifficulty === "hard"
                      ? "border-[#D98270] bg-[#FFE0D7] shadow-[0_4px_0_#D98270]"
                      : "border-[#F0C1B6] bg-[#FFF2EE]"
                  }`}
                >
                  <span className="block text-2xl">🔥</span>
                  <span className="mt-2 block font-bold text-[#B85E50]">
                    Hard
                  </span>
                  <span className="mt-1 block text-xs text-[#A77D75]">
                    C1
                  </span>
                </button>
              </div>
            </div>

            {/* Play Button */}
            <button
              type="button"
              onClick={startSoloMode}
              className="w-full rounded-2xl bg-[#579BD6] px-6 py-4 text-xl font-bold text-white shadow-[0_5px_0_#3978AE] transition hover:-translate-y-1 hover:brightness-105 active:translate-y-1 active:shadow-none"
            >
              ▶ Play
            </button>
          </div>

          {/* Teacher Mode Link */}
          <div className="relative mx-auto mt-10 max-w-[620px] border-t border-dashed border-[#E5D6C1] pt-6 text-center">
            <p className="text-sm text-[#898174]">
              Are you a teacher?
            </p>

            <button
              type="button"
              onClick={openTeacherMode}
              className="mt-2 font-bold text-[#C77B43] underline decoration-dashed underline-offset-4 transition hover:text-[#A65D30]"
            >
              Click here for Teacher Mode →
            </button>

            <p className="mt-2 text-xs text-[#A18E78]">
              Create a game with your own word.
            </p>
          </div>

          {/* Footer Illustration */}
          <div className="relative mt-9 flex flex-col items-center justify-center gap-2 border-t border-dashed border-[#E5D6C1] pt-6 sm:flex-row sm:gap-5">
            <div className="h-24 w-20 opacity-90">
              <HangmanDrawing wrongGuesses={0} />
            </div>

            <p className="font-[cursive] text-xl text-[#8B806F]">
              Every game is a new chance to learn!
            </p>

            <span className="text-3xl text-[#E98D8D]">♡</span>
          </div>
        </section>

        <p className="mt-4 text-center text-sm text-[#A18E78]">
          English Quest · Learn through play
        </p>
      </div>
    </main>
  );
}
