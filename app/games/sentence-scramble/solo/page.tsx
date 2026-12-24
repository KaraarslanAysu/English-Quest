
"use client";

import { Suspense, useCallback, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import GameSessionBoundary from "@/components/game/GameSessionBoundary";
import SentenceScrambleGame from "@/games/sentence-scramble/SentenceScrambleGame";
import { sentenceQuestions, type SentenceQuestion } from "@/lib/sentence-scramble";
import { selectSoloQuestions, sentenceKey } from "@/games/sentence-scramble/gameplay";
import { setupPath, wasLaunchedFromSetup } from "@/games/sentence-scramble/navigation";
type Difficulty = "easy" | "medium" | "hard";
const previousRounds = new Map<Difficulty, string[]>();

function LoadingGame() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[#FFF3DF]">
      <p className="text-lg font-semibold text-[#46516A]">Loading game...</p>
    </main>
  );
}

function SoloRound({ difficulty, onBack }: { difficulty: Difficulty; onBack: () => void }) {
  const [round, setRound] = useState<{ questions: SentenceQuestion[]; generation: number } | null>(null);

  const startRound = useCallback(() => {
    const storageKey = `sentence-scramble:previous:${difficulty}`;
    let previous = previousRounds.get(difficulty) ?? [];
    try {
      const saved = sessionStorage.getItem(storageKey);
      if (saved) previous = saved.split("\n");
    } catch {
      // The in-memory history still works when browser storage is unavailable.
    }

    const eligible = sentenceQuestions.filter(question => question.level.toLowerCase() === difficulty);
    const questions = selectSoloQuestions(eligible, previous);
    const keys = questions.map(sentenceKey);
    previousRounds.set(difficulty, keys);
    try {
      sessionStorage.setItem(storageKey, keys.join("\n"));
    } catch {
      // Keep playing with the in-memory history.
    }
    setRound(current => ({ questions, generation: (current?.generation ?? 0) + 1 }));
  }, [difficulty]);

  useEffect(() => {
    const frame = requestAnimationFrame(startRound);
    return () => cancelAnimationFrame(frame);
  }, [startRound]);

  if (!round) return <LoadingGame />;
  return <SentenceScrambleGame key={round.generation} questions={round.questions} mode="solo"
    onBack={onBack} onSoloRestart={startRound} />;
}

function SoloPageContent() {
  const params = useSearchParams();
  const selected = params.get("difficulty");
  const router = useRouter();
  const session = params.get("session");
  const difficulty = selected === "medium" || selected === "hard" ? selected : "easy";

  return (
    <GameSessionBoundary>
      <SoloRound key={`${difficulty}:${session ?? ""}`} difficulty={difficulty} onBack={() => {
        if (wasLaunchedFromSetup(session)) router.back();
        else router.replace(setupPath);
      }} />
    </GameSessionBoundary>
  );
}

export default function SoloPage() {
  return (
    <Suspense fallback={<LoadingGame />}>
      <SoloPageContent />
    </Suspense>
  );
}
