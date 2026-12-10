
"use client";

import Link from "next/link";
import type { Difficulty } from "./types";
import { isValidRange } from "./navigation";

type StartPageProps = {
  minNumber: number;
  maxNumber: number;
  difficulty: Difficulty;
  setMinNumber: (value: number) => void;
  setMaxNumber: (value: number) => void;
  setDifficulty: (value: Difficulty) => void;
  startGame: () => void;
};

const difficultyPoints: Record<Difficulty, number> = {
  easy: 10,
  medium: 15,
  hard: 20,
};

const difficultyOptions = [
  {
    id: "easy" as Difficulty,
    title: "Easy",
    subtitle: "See the number",
    example: "40",
    color: "border-[#C5DCCB] bg-[#EAF2EC]",
    selected:
      "border-[#91BBA0] bg-[#DCEBE3] shadow-[0_4px_14px_rgba(90,130,100,0.12)]",
  },
  {
    id: "medium" as Difficulty,
    title: "Medium",
    subtitle: "Read the word",
    example: "forty",
    color: "border-[#D8CBE5] bg-[#F1ECF5]",
    selected:
      "border-[#B9A3CE] bg-[#E8E0F0] shadow-[0_4px_14px_rgba(120,90,145,0.12)]",
  },
  {
    id: "hard" as Difficulty,
    title: "Hard",
    subtitle: "Listen carefully",
    example: "volume",
    color: "border-[#E5C9D1] bg-[#F7ECEF]",
    selected:
      "border-[#D6AAB8] bg-[#F2E1E5] shadow-[0_4px_14px_rgba(150,95,115,0.12)]",
  },
];

export default function StartPage({
  minNumber,
  maxNumber,
  difficulty,
  setMinNumber,
  setMaxNumber,
  setDifficulty,
  startGame,
}: StartPageProps) {
  return (
    <>
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
      >
        <div className="ambient-balloon ambient-one">
          <span className="ambient-balloon-shine" />
          <span className="ambient-balloon-glitter" />
        </div>

        <div className="ambient-balloon ambient-two">
          <span className="ambient-balloon-shine" />
          <span className="ambient-balloon-glitter" />
        </div>

        <div className="ambient-balloon ambient-three">
          <span className="ambient-balloon-shine" />
          <span className="ambient-balloon-glitter" />
        </div>

        <div className="ambient-balloon ambient-four">
          <span className="ambient-balloon-shine" />
          <span className="ambient-balloon-glitter" />
        </div>

        <div className="ambient-balloon ambient-five">
          <span className="ambient-balloon-shine" />
          <span className="ambient-balloon-glitter" />
        </div>

        <div className="ambient-balloon ambient-six">
          <span className="ambient-balloon-shine" />
          <span className="ambient-balloon-glitter" />
        </div>

        <div className="ambient-balloon ambient-seven">
          <span className="ambient-balloon-shine" />
          <span className="ambient-balloon-glitter" />
        </div>

        <div className="ambient-balloon ambient-eight">
          <span className="ambient-balloon-shine" />
          <span className="ambient-balloon-glitter" />
        </div>
      </div>

      <div className="nb-setup relative z-10 mx-auto flex flex-col items-center justify-center">
        <div className="nb-setup-heading">
          <Link href="/" aria-label="Back to home" className="nb-back">
            ← Back
          </Link>
          <h1 className="font-bold tracking-tight">
            Number <span className="text-[#009ddb]">Balloons</span>
          </h1>
        </div>

        <p className="nb-setup-subtitle text-center text-base font-medium text-[#777187] sm:text-lg">
          Choose your difficulty and number range!
        </p>

        <div className="nb-setup-card w-full rounded-3xl border border-white/70 bg-white/55 shadow-[0_18px_50px_rgba(75,80,115,0.13)] backdrop-blur-2xl">
          <div>
            <h2 className="mb-2 text-base font-bold text-[#625D70] sm:text-lg">
              Choose difficulty
            </h2>

            <div className="grid grid-cols-3 gap-2">
              {difficultyOptions.map((option) => (
                <button
                  key={option.id}
                  type="button"
                  onClick={() => setDifficulty(option.id)}
                  aria-pressed={difficulty === option.id}
                  className={`nb-difficulty rounded-xl border text-center transition ${
                    difficulty === option.id
                      ? option.selected
                      : "border-white/10 bg-white/5 hover:bg-white/10"
                  }`}
                >
                  <span className="block text-base font-bold text-[#494456] sm:text-lg">
                    {option.title}
                  </span>

                  <span className="mt-1 block text-sm font-bold text-[#8975A6] sm:text-base">
                    {option.id === "hard" ? (
                      <span className="inline-flex items-center gap-1">
                        <span>🔊</span>
                        <span>Audio</span>
                      </span>
                    ) : (
                      option.example
                    )}
                  </span>

                  <span className="mt-1 block text-xs font-medium leading-tight text-[#777187] sm:text-sm">
                    {option.subtitle}
                  </span>
                </button>
              ))}
            </div>
          </div>

          <div>
            <h2 className="mb-2 text-base font-bold text-[#625D70] sm:text-lg">
              Number range
            </h2>

            <div className="nb-range">
              <div>
                <label className="mb-1 block text-sm font-semibold text-[#009ddb] sm:text-base">
                  Minimum number
                </label>

                <input
                  type="number"
                  value={minNumber}
                  onChange={(event) =>
                    setMinNumber(Number(event.target.value))
                  }
                  className="w-full rounded-xl border border-[#E3DFE9] bg-[#F9F8FA] px-3 py-2 text-base text-[#303347] outline-none transition focus:border-[#B9A9CE] focus:ring-2 focus:ring-[#EAE4F1]"
                />
              </div>

              <div>
                <label className="mb-1 block text-sm font-semibold text-[#009ddb] sm:text-base">
                  Maximum number
                </label>

                <input
                  type="number"
                  value={maxNumber}
                  onChange={(event) =>
                    setMaxNumber(Number(event.target.value))
                  }
                  className="w-full rounded-xl border border-[#E3DFE9] bg-[#F9F8FA] px-3 py-2 text-base text-[#303347] outline-none transition focus:border-[#B9A9CE] focus:ring-2 focus:ring-[#EAE4F1]"
                />
              </div>
            </div>
          </div>

          <div className="rounded-xl bg-white/20 p-2 text-center">
            <p className="text-sm font-medium text-[#009ddb] sm:text-base">
              Selected difficulty:{" "}
              <span className="font-bold text-[#8975A6]">
                {difficulty.toUpperCase()}
              </span>
            </p>

            <p className="mt-1 text-sm text-[#777187]">
              Correct answer: {difficultyPoints[difficulty]} points
            </p>
          </div>

          <button
            onClick={startGame}
            disabled={!isValidRange(minNumber, maxNumber)}
            className="w-full rounded-xl bg-linear-to-r from-[#B18AE8] via-[#9870D5] to-[#8059C2] py-3 text-base font-bold tracking-wide text-white shadow-[0_8px_24px_rgba(137,95,190,0.35)] transition duration-300 hover:-translate-y-1 hover:shadow-[0_12px_28px_rgba(137,95,190,0.45)] active:translate-y-0 disabled:cursor-not-allowed disabled:opacity-40"
          >
            Start Game
          </button>

          <p className="text-center text-sm text-[#777187]">
            Default practice range: 1–100
          </p>
        </div>
      </div>
    </>
  );
}
