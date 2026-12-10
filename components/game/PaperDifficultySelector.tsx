"use client";

export type PaperDifficulty = "easy" | "medium" | "hard";

type Props = {
  value: PaperDifficulty;
  onChange: (value: PaperDifficulty) => void;
};

// Paper theme only: other games may use different levels, labels or visual styles.
export default function PaperDifficultySelector({ value, onChange }: Props) {
  return (
<div className="mb-7">
              <p className="mb-4 text-center text-sm font-bold uppercase tracking-wider text-[#8B806F]">
                Choose your level
              </p>

              <div className="grid grid-cols-3 gap-3">
                <button
                  type="button"
                  onClick={() => onChange("easy")}
                  aria-pressed={value === "easy"}
                  className={`rounded-2xl border-2 px-2 py-4 transition hover:-translate-y-1 ${
                    value === "easy"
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
                  onClick={() => onChange("medium")}
                  aria-pressed={value === "medium"}
                  className={`rounded-2xl border-2 px-2 py-4 transition hover:-translate-y-1 ${
                    value === "medium"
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
                  onClick={() => onChange("hard")}
                  aria-pressed={value === "hard"}
                  className={`rounded-2xl border-2 px-2 py-4 transition hover:-translate-y-1 ${
                    value === "hard"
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
  );
}
