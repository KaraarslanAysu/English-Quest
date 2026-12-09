
"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import SentenceScrambleGame from "@/games/sentence-scramble/SentenceScrambleGame";
import { sentenceQuestions } from "@/lib/sentence-scramble";
import { useRouter } from "next/navigation";
type Difficulty = "easy" | "medium" | "hard";

function SoloPageContent() {
  const searchParams = useSearchParams();
  const selectedDifficulty = searchParams.get("difficulty");
const router = useRouter();
  const difficulty: Difficulty =
    selectedDifficulty === "medium" || selectedDifficulty === "hard"
      ? selectedDifficulty
      : "easy";

  const questions = sentenceQuestions.filter(
    (question) => question.level.toLowerCase() === difficulty
  );

  return (
    <SentenceScrambleGame
      questions={questions}
      mode="solo"
      onBack={() => router.push("/sentence-scramble")}
    />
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
      <SoloPageContent  />
    </Suspense>
  );
}
