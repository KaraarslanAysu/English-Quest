
"use client";

import { Suspense, useCallback, useLayoutEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import HangmanGame from "@/games/hangman/HangmanGame";
import { returnToSetup, teacherPath } from "@/games/hangman/navigation";

const MAX_HINT_LENGTH = 150;

function TeacherPageContent() {
  const session = useSearchParams().get("session");
  return <TeacherSession key={session ?? "direct"} session={session} />;
}

function TeacherSession({ session }: { session: string | null }) {
  const router = useRouter();

  const [teacherWord, setTeacherWord] = useState("");
  const [teacherHint, setTeacherHint] = useState("");
  const [error, setError] = useState("");
  const [gameStarted, setGameStarted] = useState(false);

  const resetTeacherSession = useCallback(() => {
    setTeacherWord("");
    setTeacherHint("");
    setError("");
    setGameStarted(false);
  }, []);

  // Cache Components preserve hidden routes. End the teacher session when
  // leaving this route, but keep the draft when returning from gameplay.
  useLayoutEffect(() => resetTeacherSession, [resetTeacherSession]);

  const leaveTeacherMode = () => {
    resetTeacherSession();
    returnToSetup(router, teacherPath, session);
  };

  const startTeacherGame = () => {
    const cleanWord = teacherWord.trim();

    if (!cleanWord) {
      setError("Please enter a secret word.");
      return;
    }

    if (!/^[a-zA-Z]+$/.test(cleanWord)) {
      setError("Please enter one word using English letters only.");
      return;
    }

    setTeacherWord(cleanWord.toUpperCase());
    setError("");
    setGameStarted(true);
  };

  if (gameStarted) {
    return (
     <HangmanGame
  word={teacherWord}
  hint={teacherHint.trim()}
  mode="teacher"
  onBack={() => setGameStarted(false)}
/>
    );
  }

  return (
    <main className="min-h-screen bg-[#FFF3DF] px-4 py-8 sm:px-8">
      <div className="mx-auto max-w-[620px]">
        <section className="rounded-[24px] border-2 border-[#F2D9B6] bg-[#FFFCF5] p-6 shadow-[0_18px_55px_rgba(115,79,42,0.12)] sm:p-10">
          <button
            type="button"
            onClick={leaveTeacherMode}
            className="mb-7 font-semibold text-[#A56B26] transition hover:text-[#80542F]"
          >
            ← Back to Hangman
          </button>

          <div className="text-center">
            <div className="mb-3 inline-flex rotate-[-2deg] rounded-full bg-[#FFE4AE] px-5 py-2 text-xs font-bold uppercase tracking-[0.2em] text-[#A56B26]">
              English Quest
            </div>

            <h1 className="font-[cursive] text-4xl font-bold text-[#34415C] sm:text-5xl">
              Teacher Mode
            </h1>

            <p className="mt-3 text-[#898174]">
              Create a game with your own word!
            </p>
          </div>

          <div className="mt-9 rounded-2xl border-2 border-[#F3B36B] bg-[#FFF9ED] p-6">
            <h2 className="mb-6 font-[cursive] text-3xl font-bold text-[#80542F]">
              Create Your Word
            </h2>

            <label htmlFor="hangman-teacher-word" className="mb-2 block text-sm font-bold text-[#80542F]">
              Secret Word
            </label>

            <input
              id="hangman-teacher-word"
              type="text"
              value={teacherWord}
              onChange={(e) => {
                setTeacherWord(e.target.value);
                setError("");
              }}
              placeholder="Enter an English word..."
              maxLength={30}
              className="mb-5 w-full rounded-xl border border-[#E9C99D] bg-white px-4 py-3 text-[#59452F] outline-none focus:border-[#E98D55] focus:ring-2 focus:ring-[#E98D55]/20"
            />

            <label htmlFor="hangman-teacher-hint" className="mb-2 block text-sm font-bold text-[#80542F]">
              Hint{" "}
              <span className="font-normal text-[#A58B70]">
                (Optional)
              </span>
            </label>

            <textarea
              id="hangman-teacher-hint"
              aria-describedby="hangman-teacher-hint-count"
              value={teacherHint}
              onChange={(e) => setTeacherHint(e.target.value.slice(0, MAX_HINT_LENGTH))}
              placeholder="Write a little hint for your students..."
              maxLength={MAX_HINT_LENGTH}
              rows={3}
              className="mb-1 w-full resize-none rounded-xl border border-[#E9C99D] bg-white px-4 py-3 text-[#59452F] outline-none focus:border-[#E98D55] focus:ring-2 focus:ring-[#E98D55]/20"
            />

            <div id="hangman-teacher-hint-count" className="mb-4 flex flex-wrap items-center justify-between gap-1 text-xs text-[#80542F]">
              <span>Keep your hint short and clear.</span>
              <span>{teacherHint.length} / {MAX_HINT_LENGTH}</span>
            </div>

            {error && (
              <p className="mb-4 text-sm font-medium text-red-600">
                {error}
              </p>
            )}

            <button
              type="button"
              onClick={startTeacherGame}
              className="w-full rounded-xl bg-[#E98D55] px-5 py-3 font-bold text-white shadow-[0_4px_0_#C76C3D] transition hover:brightness-105"
            >
              Start Game →
            </button>
          </div>
        </section>

        <p className="mt-4 text-center text-sm text-[#A18E78]">
          English Quest · Learn through play
        </p>
      </div>
    </main>
  );
}

export default function TeacherPage() {
  return (
    <Suspense fallback={<main className="flex min-h-screen items-center justify-center bg-[#FFF3DF]">Loading game...</main>}>
      <TeacherPageContent />
    </Suspense>
  );
}
