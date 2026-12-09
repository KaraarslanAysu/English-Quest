
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import SentenceScrambleGame from "@/games/sentence-scramble/SentenceScrambleGame";
import type { SentenceQuestion } from "@/lib/sentence-scramble";

function shuffleWords(words: string[]) {
  const shuffled = [...words];

  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }

  return shuffled;
}

export default function TeacherPage() {
  const router = useRouter();

  const [teacherSentence, setTeacherSentence] = useState("");
  const [teacherHint, setTeacherHint] = useState("");
  const [teacherTranslation, setTeacherTranslation] = useState("");
  const [error, setError] = useState("");
  const [gameQuestion, setGameQuestion] =
    useState<SentenceQuestion | null>(null);

  const startTeacherGame = () => {
    const cleanSentence = teacherSentence.trim();
    const answer = cleanSentence.split(/\s+/);

    if (!cleanSentence) {
      setError("Please enter a sentence.");
      return;
    }

    if (answer.length < 2) {
      setError("Please enter a sentence with at least two words.");
      return;
    }

    if (!/^[a-zA-Z0-9\s.,!?'"-]+$/.test(cleanSentence)) {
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

    setGameQuestion(question);
    setError("");
  };

  if (gameQuestion) {
    return (
      <SentenceScrambleGame
        questions={[gameQuestion]}
        mode="teacher"
        onBack={() => setGameQuestion(null)}
      />
    );
  }

  return (
    <main className="min-h-screen bg-[#FFF3DF] px-4 py-8 sm:px-8">
      <div className="mx-auto max-w-[620px]">
        <section className="rounded-[24px] border-2 border-[#F2D9B6] bg-[#FFFCF5] p-6 shadow-[0_18px_55px_rgba(115,79,42,0.12)] sm:p-10">
          <button
            type="button"
            onClick={() => router.push("/sentence-scramble")}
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

            <label className="mb-2 block text-sm font-bold text-[#80542F]">
              English Sentence
            </label>

            <textarea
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

            <label className="mb-2 block text-sm font-bold text-[#80542F]">
              Turkish Translation{" "}
              <span className="font-normal text-[#A58B70]">
                (Optional)
              </span>
            </label>

            <input
              type="text"
              value={teacherTranslation}
              onChange={(e) => setTeacherTranslation(e.target.value)}
              placeholder="İngilizce öğrenmeyi seviyorum."
              maxLength={150}
              className="mb-5 w-full rounded-xl border border-[#E9C99D] bg-white px-4 py-3 text-[#59452F] outline-none focus:border-[#E98D55] focus:ring-2 focus:ring-[#E98D55]/20"
            />

            <label className="mb-2 block text-sm font-bold text-[#80542F]">
              Hint{" "}
              <span className="font-normal text-[#A58B70]">
                (Optional)
              </span>
            </label>

            <textarea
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
