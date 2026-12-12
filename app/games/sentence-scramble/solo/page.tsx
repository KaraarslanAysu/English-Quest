
"use client";

import { Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import GameSessionBoundary from "@/components/game/GameSessionBoundary";
import SentenceScrambleGame from "@/games/sentence-scramble/SentenceScrambleGame";
import { sentenceQuestions } from "@/lib/sentence-scramble";
import { setupPath, wasLaunchedFromSetup } from "@/games/sentence-scramble/navigation";
type Difficulty = "easy" | "medium" | "hard";

function SoloPageContent() {
  const searchParams = useSearchParams();
  const selectedDifficulty = searchParams.get("difficulty");
  const router = useRouter();
  const session = searchParams.get("session");
  const difficulty: Difficulty =
    selectedDifficulty === "medium" || selectedDifficulty === "hard"
      ? selectedDifficulty
      : "easy";

  const questions = sentenceQuestions.filter(
    (question) => question.level.toLowerCase() === difficulty
  );

  return (
    <GameSessionBoundary>
      <SentenceScrambleGame
        key={session ?? difficulty}
        questions={questions}
        mode="solo"
        onBack={() => {
          if (wasLaunchedFromSetup(session)) router.back();
          else router.replace(setupPath);
        }}
      />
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
