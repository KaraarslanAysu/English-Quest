
"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import GameSessionBoundary from "@/components/game/GameSessionBoundary";
import SoloGame from "@/games/hangman/SoloGame";

type Difficulty = "easy" | "medium" | "hard";

function SoloPageContent() {
  const searchParams = useSearchParams();
  const selectedDifficulty = searchParams.get("difficulty");

  const difficulty: Difficulty =
    selectedDifficulty === "medium" || selectedDifficulty === "hard"
      ? selectedDifficulty
      : "easy";

  const session = searchParams.get("session");

  return (
    <GameSessionBoundary>
      <SoloGame key={session ?? difficulty} difficulty={difficulty} session={session} />
    </GameSessionBoundary>
  );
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
