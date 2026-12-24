
"use client";

import { Suspense, useCallback, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import GameSessionBoundary from "@/components/game/GameSessionBoundary";
import SentenceScrambleGame from "@/games/sentence-scramble/SentenceScrambleGame";
import type { SentenceQuestion } from "@/lib/sentence-scramble";
import { supabase } from "@/lib/supabase";
import { parseSoloQuestions, scrambleSoloWords, selectSoloQuestions, sentenceKey, type SoloDifficulty } from "@/games/sentence-scramble/gameplay";
import { setupPath, wasLaunchedFromSetup } from "@/games/sentence-scramble/navigation";
const previousRounds = new Map<SoloDifficulty, string[]>();

function LoadingGame() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[#FFF3DF]">
      <p className="text-lg font-semibold text-[#46516A]">Loading game...</p>
    </main>
  );
}

function SoloRound({ difficulty, onBack }: { difficulty: SoloDifficulty; onBack: () => void }) {
  const [round, setRound] = useState<{ questions: SentenceQuestion[]; generation: number } | null>(null);
  const [pool, setPool] = useState<SentenceQuestion[]>([]);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);

  const startRound = useCallback((eligible: readonly SentenceQuestion[]) => {
    const storageKey = `sentence-scramble:previous:${difficulty}`;
    let previous = previousRounds.get(difficulty) ?? [];
    try {
      const saved = sessionStorage.getItem(storageKey);
      if (saved) previous = saved.split("\n");
    } catch {
      // The in-memory history still works when browser storage is unavailable.
    }

    const questions = selectSoloQuestions(eligible, previous).map(scrambleSoloWords);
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
    const request = new AbortController();
    async function load() {
      try {
        const { data, error } = await supabase.from("game_items").select("id,name")
          .eq("game_slug", "sentence-scramble").eq("room", difficulty)
          .eq("is_active", true).abortSignal(request.signal);
        if (request.signal.aborted) return;
        if (error || !data) throw new Error("Sentence pool query failed");
        const questions = parseSoloQuestions(data, difficulty);
        setPool(questions);
        startRound(questions);
      } catch {
        if (!request.signal.aborted) setFailed(true);
      }
    }
    void load();
    return () => request.abort();
  }, [attempt, difficulty, startRound]);

  if (failed) return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-4 bg-[#FFF3DF] px-4 text-[#46516A]">
      <p role="alert">We couldn’t load the sentences. Please try again.</p>
      <div className="flex gap-2">
        <button type="button" className="eq-btn eq-btn--secondary" onClick={onBack}>Back</button>
        <button type="button" className="eq-btn eq-btn--primary" onClick={() => {
          setFailed(false);
          setAttempt(current => current + 1);
        }}>Try again</button>
      </div>
    </main>
  );

  if (!round) return <LoadingGame />;
  return <SentenceScrambleGame key={round.generation} questions={round.questions} mode="solo"
    onBack={onBack} onSoloRestart={() => startRound(pool)} />;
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
