
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import HangmanGame from "./HangmanGame";
import { returnToSetup, soloPath } from "./navigation";

type Difficulty = "easy" | "medium" | "hard";

interface WordEntry {
  word: string;
  definition: string;
}

interface SoloGameProps {
  difficulty: Difficulty;
  session: string | null;
}

export default function SoloGame({ difficulty, session }: SoloGameProps) {
  const router = useRouter();
  const goBack = () => returnToSetup(router, soloPath, session);

  const [selectedWord, setSelectedWord] = useState<WordEntry | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    let isActive = true;

    async function loadWord() {
      setLoading(true);
      setError("");
      setSelectedWord(null);

      const { data, error } = await supabase
        .from("words")
        .select("word, definition")
        .eq("difficulty", difficulty);

      if (!isActive) return;

      if (error) {
        console.error("Supabase error:", error);
        setError("We couldn't load the words. Please try again.");
        setLoading(false);
        return;
      }

      if (!data || data.length === 0) {
        setError("No words found for this difficulty level.");
        setLoading(false);
        return;
      }

      const randomIndex = Math.floor(Math.random() * data.length);

      setSelectedWord(data[randomIndex]);
      setLoading(false);
    }

    loadWord();

    return () => {
      isActive = false;
    };
  }, [difficulty, retry]);

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#FFF3DF] px-4">
        <div className="text-center">
          <div className="text-5xl">📚</div>
          <p className="mt-4 text-lg font-semibold text-[#46516A]">
            Finding your word...
          </p>
        </div>
      </main>
    );
  }

  if (error || !selectedWord) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#FFF3DF] px-4">
        <div className="w-full max-w-md rounded-3xl bg-[#FFFCF5] p-8 text-center shadow-lg">
          <div className="text-5xl">🌱</div>

          <h1 className="mt-4 text-2xl font-bold text-[#34415C]">
            Oops!
          </h1>

          <p className="mt-3 text-[#898174]">
            {error || "Something went wrong."}
          </p>

          <button
            type="button"
            onClick={() => setRetry((current) => current + 1)}
            className="mt-6 w-full rounded-xl bg-[#579BD6] px-5 py-3 font-bold text-white transition hover:brightness-105"
          >
            Try Again
          </button>

          <button
            type="button"
            onClick={goBack}
            className="mt-4 font-semibold text-[#A56B26] hover:underline"
          >
            ← Back to Main Menu
          </button>
        </div>
      </main>
    );
  }

  return (
    <HangmanGame
      word={selectedWord.word.toUpperCase()}
      hint={selectedWord.definition}
      mode="solo"
      onBack={goBack}
    />
  );
}
