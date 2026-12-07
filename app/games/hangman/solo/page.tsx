
"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import SoloGame from "@/games/hangman/SoloGame";

type Difficulty = "easy" | "medium" | "hard";

function SoloPageContent() {
  const searchParams = useSearchParams();
  const selectedDifficulty = searchParams.get("difficulty");

  const difficulty: Difficulty =
    selectedDifficulty === "medium" || selectedDifficulty === "hard"
      ? selectedDifficulty
      : "easy";

  return <SoloGame difficulty={difficulty} />;
}

export default function SoloPage() {
  return (
    <Suspense
      fallback={
        <main className="flex min-h-screen items-center justify-center bg-[#FFF3DF]">
          <p className="text-lg font-semibold text-[#46516A]">
            Loading game...
          </p>
        </main>
      }
    >
      <SoloPageContent />
    </Suspense>
  );
}
