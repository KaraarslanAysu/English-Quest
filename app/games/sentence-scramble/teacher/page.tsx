
"use client";

import { createGameSessionId } from "@/lib/game-session-id";

import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { setupPath, teacherHref, wasLaunchedFromSetup } from "@/games/sentence-scramble/navigation";
import GameSessionBoundary from "@/components/game/GameSessionBoundary";
import SentenceScrambleGame from "@/games/sentence-scramble/SentenceScrambleGame";
import type { SentenceQuestion } from "@/lib/sentence-scramble";

import { shuffleWords, tokenizeSentence } from "@/games/sentence-scramble/gameplay";

function TeacherPageContent() {
  const searchParams = useSearchParams();
  // Next.js can preserve inactive pages. A fresh launch must own a fresh form,
  // while form-to-game navigation retains the same session key.
  const session = searchParams.get("session");
  return (
    <GameSessionBoundary>
      <TeacherSession key={session ?? "direct"} session={session} play={searchParams.get("play")} />
    </GameSessionBoundary>
  );
}

function TeacherSession({ session, play }: { session: string | null; play: string | null }) {
  const router = useRouter();

  const [teacherSentence, setTeacherSentence] = useState("");
  const [teacherHint, setTeacherHint] = useState("");
  const [teacherTranslation, setTeacherTranslation] = useState("");
  const [error, setError] = useState("");
  const [gameQuestion, setGameQuestion] =
    useState<{ id: string; question: SentenceQuestion } | null>(null);

  const startTeacherGame = () => {
    const cleanSentence = teacherSentence.trim();
    const answer = tokenizeSentence(cleanSentence);

    if (!cleanSentence) {
      setError("Please enter a sentence.");
      return;
    }

    if (answer.length < 2) {
      setError("Please enter a sentence with at least two words.");
      return;
    }

    if (!/^[a-zA-Z0-9\s.,!?;:'’‘"“”()…–—-]+$/.test(cleanSentence)) {
      setError("Please use English letters and standard punctuation only.");
      return;
    }

    if (answer.length > 15) {
      setError("Please enter a sentence with no more than 15 words.");
      return;
    }

    const question: SentenceQuestion = {
      id: Date.now(),
      level: "Teacher Challenge",
      words: shuffleWords(answer),
      answer,
      hint: teacherHint.trim() || "Think about the correct English word order.",
      translation: teacherTranslation.trim() || "No translation provided.",
    };

    const playId = createGameSessionId();
    setGameQuestion({ id: playId, question });
    setError("");

    // Create a real history step without putting teacher-authored text in the URL.
    // Direct or reloaded play links have no in-memory question and show the form.
    if (play) window.history.replaceState(null, "", teacherHref(session));
    window.history.pushState(null, "", teacherHref(session, playId));
    window.scrollTo({ top: 0, behavior: "instant" });
  };

  function leaveForHome() {
    setTeacherSentence("");
    setTeacherHint("");
    setTeacherTranslation("");
    setError("");
    setGameQuestion(null);
    router.push("/");
  }

  if (gameQuestion && gameQuestion.id === play) {
    return (
      <SentenceScrambleGame
        key={gameQuestion.id}
        questions={[gameQuestion.question]}
        mode="teacher"
        onBack={() => router.back()}
        onHome={leaveForHome}
      />
    );
  }

  return (
    <main className="min-h-screen bg-[#FFF3DF] px-4 py-8 sm:px-8">
      <div className="mx-auto max-w-[620px]">
        <section className="rounded-[24px] border-2 border-[#F2D9B6] bg-[#FFFCF5] p-6 shadow-[0_18px_55px_rgba(115,79,42,0.12)] sm:p-10">
          <button
            type="button"
            onClick={() => {
              if (wasLaunchedFromSetup(session) && !play) router.back();
              else router.replace(setupPath);
            }}
            className="mb-7 font-semibold text-[#A56B26] transition hover:text-[#80542F]"
          >
            ← Back to Sentence Scramble
          </button>

          <div className="text-center">
            <div className="mb-3 inline-flex rotate-[-2deg] rounded-full bg-[#FFE4AE] px-5 py-2 text-xs font-bold uppercase tracking-[0.2em] text-[#A56B26]">
              English Quest
            </div>

            <h1 className="font-[cursive] text-4xl font-bold text-[#34415C] sm:text-5xl">
              Teacher Mode
            </h1>

            <p className="mt-3 text-[#898174]">
              Create a game with your own sentence!
            </p>
          </div>

          <div className="mt-9 rounded-2xl border-2 border-[#F3B36B] bg-[#FFF9ED] p-6">
            <h2 className="mb-6 font-[cursive] text-3xl font-bold text-[#80542F]">
              Create Your Sentence
            </h2>

            <label htmlFor="scramble-teacher-sentence" className="mb-2 block text-sm font-bold text-[#80542F]">
              English Sentence
            </label>

            <textarea
              id="scramble-teacher-sentence"
              value={teacherSentence}
              onChange={(e) => {
                setTeacherSentence(e.target.value);
                setError("");
              }}
              placeholder="Example: I love learning English."
              maxLength={150}
              rows={3}
              className="mb-5 w-full resize-none rounded-xl border border-[#E9C99D] bg-white px-4 py-3 text-[#59452F] outline-none focus:border-[#E98D55] focus:ring-2 focus:ring-[#E98D55]/20"
            />

            <label htmlFor="scramble-teacher-translation" className="mb-2 block text-sm font-bold text-[#80542F]">
              Turkish Translation{" "}
              <span className="font-normal text-[#A58B70]">
                (Optional)
              </span>
            </label>

            <input
              id="scramble-teacher-translation"
              type="text"
              value={teacherTranslation}
              onChange={(e) => setTeacherTranslation(e.target.value)}
              placeholder="İngilizce öğrenmeyi seviyorum."
              maxLength={150}
              className="mb-5 w-full rounded-xl border border-[#E9C99D] bg-white px-4 py-3 text-[#59452F] outline-none focus:border-[#E98D55] focus:ring-2 focus:ring-[#E98D55]/20"
            />

            <label htmlFor="scramble-teacher-hint" className="mb-2 block text-sm font-bold text-[#80542F]">
              Hint{" "}
              <span className="font-normal text-[#A58B70]">
                (Optional)
              </span>
            </label>

            <textarea
              id="scramble-teacher-hint"
              value={teacherHint}
              onChange={(e) => setTeacherHint(e.target.value)}
              placeholder="Write a little hint for your students..."
              maxLength={120}
              rows={3}
              className="mb-4 w-full resize-none rounded-xl border border-[#E9C99D] bg-white px-4 py-3 text-[#59452F] outline-none focus:border-[#E98D55] focus:ring-2 focus:ring-[#E98D55]/20"
            />

            <p className="mb-4 text-xs text-[#A58B70]">
              Maximum 15 words per sentence.
            </p>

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
    <Suspense fallback={<p role="status" className="py-8 text-center">Loading game...</p>}>
      <TeacherPageContent />
    </Suspense>
  );
}
