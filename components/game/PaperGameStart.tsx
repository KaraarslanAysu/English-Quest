"use client";

import type { ReactNode } from "react";
import PaperDifficultySelector, { type PaperDifficulty } from "./PaperDifficultySelector";

type Props = {
  title: string;
  subtitle: string;
  selectedDifficulty: PaperDifficulty;
  setSelectedDifficulty: (value: PaperDifficulty) => void;
  startSoloMode: () => void;
  openTeacherMode: () => void;
  teacherDescription: string;
  footerMessage: string;
  footerIllustration: ReactNode;
};

// Presentation only. The game owns its difficulty state, routing and rules.
export default function PaperGameStart({
  title, subtitle, selectedDifficulty, setSelectedDifficulty,
  startSoloMode, openTeacherMode, teacherDescription, footerMessage, footerIllustration,
}: Props) {
  return (
    <main className="eq-paper-game-page">
      <div className="eq-paper-game-shell">
        <section
          className="eq-paper-game-panel"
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
              {title}
            </h1>

            <p className="mt-3 font-[cursive] text-xl text-[#E17B62] sm:text-2xl">
              {subtitle}
            </p>

            <span className="absolute right-2 top-0 rotate-12 text-5xl text-[#F2B84B]">
              ✳
            </span>
            <span className="absolute left-2 top-8 -rotate-12 text-3xl text-[#77BFA3]">
              ✦
            </span>
          </header>

          {/* Main Game Area */}
          <div className="eq-paper-game-content">
            <div className="mb-7 text-center">
              <h2 className="font-[cursive] text-3xl font-bold text-[#46516A] sm:text-4xl">
                Let&apos;s Play!
              </h2>

              <p className="mt-2 text-sm text-[#898174] sm:text-base">
                Choose your level and have fun!
              </p>
            </div>

            <PaperDifficultySelector value={selectedDifficulty} onChange={setSelectedDifficulty} />

            {/* Play Button */}
            <button
              type="button"
              onClick={startSoloMode}
              className="eq-paper-game-play"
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
              className="eq-paper-game-teacher"
            >
              Click here for Teacher Mode →
            </button>

            <p className="mt-2 text-xs text-[#A18E78]">
              {teacherDescription}
            </p>
          </div>

          {/* Footer Illustration */}
          <div className="relative mt-9 flex flex-col items-center justify-center gap-2 border-t border-dashed border-[#E5D6C1] pt-6 sm:flex-row sm:gap-5">
            {footerIllustration}

            <p className="font-[cursive] text-xl text-[#8B806F]">
              {footerMessage}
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
