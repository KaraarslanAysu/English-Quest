
"use client";

import { useEffect, useRef, useState } from "react";

const alphabet = [
  ["A", "a", "Apple", "🍎", "#F2A5B5", "#FFF1F4"],
  ["B", "b", "Book", "📘", "#91B9E8", "#EFF6FF"],
  ["C", "c", "Cat", "🐱", "#E9B96E", "#FFF8EA"],
  ["D", "d", "Dog", "🐶", "#8BCBB2", "#EDFAF4"],
  ["E", "e", "Elephant", "🐘", "#AAA0E8", "#F3F0FF"],
  ["F", "f", "Fish", "🐟", "#82C9DB", "#EFFBFF"],
  ["G", "g", "Guitar", "🎸", "#E7A8CC", "#FFF2F9"],
  ["H", "h", "House", "🏡", "#B6A1E8", "#F6F1FF"],
  ["I", "i", "Ice Cream", "🍦", "#EBAF88", "#FFF4EC"],
  ["J", "j", "Juice", "🧃", "#E8CC79", "#FFFBEA"],
  ["K", "k", "Key", "🔑", "#83C9BD", "#EFFAF8"],
  ["L", "l", "Lion", "🦁", "#D9AE7D", "#FFF6EC"],
  ["M", "m", "Moon", "🌙", "#A3A9E8", "#F1F2FF"],
  ["N", "n", "Notebook", "📓", "#91C9AD", "#F0FAF3"],
  ["O", "o", "Orange", "🍊", "#EBA77D", "#FFF4EC"],
  ["P", "p", "Pencil", "✏️", "#91B9E8", "#EFF6FF"],
  ["Q", "q", "Queen", "👑", "#BBA0E8", "#F7F1FF"],
  ["R", "r", "Rainbow", "🌈", "#E7A0B4", "#FFF1F4"],
  ["S", "s", "Sun", "☀️", "#E9BE76", "#FFF9EA"],
  ["T", "t", "Tree", "🌳", "#91C9A0", "#F0FAF1"],
  ["U", "u", "Umbrella", "☂️", "#B6A0E8", "#F5F1FF"],
  ["V", "v", "Violin", "🎻", "#DDA2C7", "#FFF2F8"],
  ["W", "w", "Water", "💧", "#86C2E5", "#EFF8FF"],
  ["X", "x", "X-ray", "🩻", "#A5B2C4", "#F3F6FA"],
  ["Y", "y", "Yellow", "💛", "#D9BD72", "#FFF9E9"],
  ["Z", "z", "Zebra", "🦓", "#A5A5B5", "#F4F4F8"],
];

export default function Alphabet() {
  const [accent, setAccent] = useState<"US" | "UK">("US");
  const [slow, setSlow] = useState(false);
  const [mode, setMode] = useState<"explore" | "quiz">("explore");

  const [quizQuestion, setQuizQuestion] = useState("A");
  const [quizChoices, setQuizChoices] = useState(["A", "B", "C", "D"]);
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [quizAnswered, setQuizAnswered] = useState(false);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const quizHistoryRef = useRef(false);
  const playbackIdRef = useRef(0);

  const stopAudio = () => {
    playbackIdRef.current += 1;

    if (audioRef.current) {
      const currentAudio = audioRef.current;
      audioRef.current = null;
      currentAudio.pause();
      currentAudio.currentTime = 0;
    }
  };

  const playFile = (
    path: string,
    playbackId: number
  ): Promise<void> => {
    return new Promise((resolve) => {
      if (playbackId !== playbackIdRef.current) {
        resolve();
        return;
      }

      const audio = new Audio(path);
      audio.preload = "auto";
      audio.playbackRate = slow ? 0.8 : 1;

      audioRef.current = audio;

      let finished = false;

      const finish = () => {
        if (finished) return;
        finished = true;

        if (audioRef.current === audio) {
          audioRef.current = null;
        }

        resolve();
      };

      audio.onended = finish;

      audio.onerror = () => {
        console.error("Audio file not found:", path);
        finish();
      };

      audio.onpause = finish;

      audio.play().catch((error) => {
        console.error("Audio playback failed:", path, error);
        finish();
      });
    });
  };

  const speakLetter = (letter: string) => {
    stopAudio();

    const accentFolder = accent.toLowerCase();
    const fileName = letter.toUpperCase();
    const path = `/audio/alphabet/${accentFolder}/${fileName}.mp3`;

    void playFile(path, playbackIdRef.current);
  };

  const speakWord = (letter: string, word: string) => {
    stopAudio();

    const accentFolder = accent.toLowerCase();
    const fileName = encodeURIComponent(`${letter}_${word}`);
    const path = `/audio/alphabet/${accentFolder}/words/${fileName}.mp3`;

    void playFile(path, playbackIdRef.current);
  };

  const playAlphabet = async () => {
    stopAudio();

    const currentPlaybackId = playbackIdRef.current;
    const accentFolder = accent.toLowerCase();

    for (const item of alphabet) {
      if (currentPlaybackId !== playbackIdRef.current) {
        return;
      }

      const letter = item[0];
      const path = `/audio/alphabet/${accentFolder}/${letter}.mp3`;

      await playFile(path, currentPlaybackId);
    }
  };

  const startQuizQuestion = () => {
    const shuffled = [...alphabet].sort(() => Math.random() - 0.5);
    const question = shuffled[0][0];

    const choices = [
      question,
      ...shuffled.slice(1, 4).map((item) => item[0]),
    ].sort(() => Math.random() - 0.5);

    setQuizQuestion(question);
    setQuizChoices(choices);
    setSelectedAnswer(null);
    setQuizAnswered(false);

    speakLetter(question);
  };

  const openQuiz = () => {
  stopAudio();

  // Add a history entry when entering the quiz so Back can return to Explore.
  if (mode !== "quiz") {
    window.history.pushState(
      {
        ...(window.history.state ?? {}),
        alphabetView: "quiz",
      },
      "",
      window.location.href
    );

    quizHistoryRef.current = true;
  }

  setMode("quiz");
  setScore(0);
  setStreak(0);
  startQuizQuestion();
};

const openExplore = () => {
  stopAudio();

  if (mode === "quiz" && quizHistoryRef.current) {
    window.history.back();
    return;
  }

  setMode("explore");
};
  const checkAnswer = (answer: string) => {
    if (quizAnswered) return;

    setSelectedAnswer(answer);
    setQuizAnswered(true);

    if (answer === quizQuestion) {
      setScore((previous) => previous + 1);
      setStreak((previous) => previous + 1);
    } else {
      setStreak(0);
    }
  };
useEffect(() => {
  const handlePopState = (event: PopStateEvent) => {
    if (event.state?.alphabetView === "quiz") {
      setMode("quiz");
      quizHistoryRef.current = true;
    } else {
      stopAudio();
      setMode("explore");
      quizHistoryRef.current = false;
    }
  };

  window.addEventListener("popstate", handlePopState);

  return () => {
    window.removeEventListener("popstate", handlePopState);
  };
}, []);
  useEffect(() => {
    return () => {
      playbackIdRef.current += 1;

      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
    };
  }, []);

  return (
    <div className="min-h-screen bg-[#F7F9FC] text-[#29283B]">
      {/* Header */}
      <header className="sticky top-0 z-30 border-b border-[#E5EAF0] bg-white/90 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-4 lg:flex-row lg:items-center lg:justify-between sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#EAE7FA] font-bold text-xl text-[#8174C7]">
              Aa
            </div>

            <div>
              <h1 className="text-lg font-extrabold tracking-tight sm:text-xl">
                English Alphabet
              </h1>
              <p className="text-xs text-[#85839A]">
                Listen, learn and practice
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="flex rounded-xl bg-[#F0F3F8] p-1">
              <button
                type="button"
                onClick={openExplore}
                className={`rounded-lg px-3 py-2 text-sm font-semibold transition ${
                mode === "explore"
                    ? "bg-[#EAE7FA] text-[#8174C7] shadow-sm"
                    : "text-[#77758B] hover:bg-[#DED9F5]"
                }`}
              >
                ▦ Explore
              </button>

              <button
                type="button"
                onClick={openQuiz}
                className={`rounded-lg px-3 py-2 text-sm font-bold transition ${
                  mode === "quiz"
                    ? "bg-[#548BBE] text-white shadow-sm"
                    : "text-[#477CA9] hover:bg-[#DCEEFF]"
                }`}
              >
                ✦ Listen & Find
              </button>
            </div>

            <div className="flex rounded-xl bg-[#F0F3F8] p-1">
              <button
                type="button"
                onClick={() => {
                  stopAudio();
                  setAccent("US");
                }}
                className={`rounded-lg px-3 py-2 text-sm font-semibold ${
                  accent === "US"
                    ? "bg-white text-[#7166B5] shadow-sm"
                    : "text-[#77758B]"
                }`}
              >
                🇺🇸 US
              </button>

              <button
                type="button"
                onClick={() => {
                  stopAudio();
                  setAccent("UK");
                }}
                className={`rounded-lg px-3 py-2 text-sm font-semibold ${
                  accent === "UK"
                    ? "bg-white text-[#7166B5] shadow-sm"
                    : "text-[#77758B]"
                }`}
              >
                🇬🇧 UK
              </button>
            </div>

            <div className="flex rounded-xl bg-[#F0F3F8] p-1">
              <button
                type="button"
                onClick={() => setSlow(false)}
                className={`rounded-lg px-3 py-2 text-sm font-semibold ${
                  !slow
                    ? "bg-white text-[#7166B5] shadow-sm"
                    : "text-[#77758B]"
                }`}
              >
                Normal
              </button>

              <button
                type="button"
                onClick={() => setSlow(true)}
                className={`rounded-lg px-3 py-2 text-sm font-semibold ${
                  slow
                    ? "bg-white text-[#7166B5] shadow-sm"
                    : "text-[#77758B]"
                }`}
              >
                🐢 Slow
              </button>
            </div>

            {mode === "explore" && (
              <button
                type="button"
                onClick={playAlphabet}
                className="rounded-xl bg-[#548BBE] px-4 py-2.5 text-sm font-bold text-white shadow-md shadow-[#548BBE]/20 transition hover:bg-[#3F78A8]"
              >
                ▶ Play A–Z
              </button>
            )}
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-7 sm:px-6 sm:py-9">
        {mode === "explore" ? (
          <>
            {/* Listen & Find featured game card */}
            <section className="relative mb-7 overflow-hidden rounded-4xl border border-[#C7E2F8] bg-[#DCEEFF] p-6 shadow-[0_8px_28px_rgba(84,139,190,0.10)] sm:p-8 lg:p-9">
              <div className="pointer-events-none absolute -right-10 -top-14 h-52 w-52 rounded-full bg-white/40" />
              <div className="pointer-events-none absolute -bottom-20 right-36 h-48 w-48 rounded-full bg-[#BBDCF7]/50" />

              <div className="relative z-10 flex flex-col items-center gap-6 sm:flex-row sm:justify-between">
                <div className="max-w-lg">
                  <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/80 bg-white/70 px-3 py-1.5 text-[10px] font-extrabold uppercase tracking-[0.16em] text-[#548BBE]">
                    <span className="h-2 w-2 rounded-full bg-[#548BBE]" />
                    Listening Game
                  </div>

                  <h2 className="text-3xl font-extrabold tracking-tight text-[#365D83] sm:text-4xl">
                    Listen & Find
                  </h2>

                  <p className="mt-3 max-w-md text-sm leading-6 text-[#557795]">
                    Listen to the sound and find the correct letter!
                  </p>

                  <button
                    type="button"
                    onClick={openQuiz}
                    className="mt-6 inline-flex items-center gap-3 rounded-2xl bg-[#548BBE] px-6 py-3.5 text-sm font-semibold text-white shadow-lg shadow-[#548BBE]/25 transition duration-200 hover:-translate-y-0.5 hover:bg-[#3F78A8] hover:shadow-xl active:translate-y-0"
                  >
                    <span>▶</span>
                    Start Game
                    <span className="text-lg">→</span>
                  </button>
                </div>

                <div className="relative flex h-36 w-36 shrink-0 items-center justify-center rounded-full border-8 border-white/60 bg-white/70 shadow-inner sm:h-44 sm:w-44">
                  <div className="absolute inset-3 rounded-full border border-[#BBDCF7]" />
                  <span className="text-6xl text-[#548BBE] sm:text-7xl">
                    ♫
                  </span>
                  <span className="absolute -right-1 top-5 flex h-11 w-11 items-center justify-center rounded-2xl bg-white text-2xl shadow-md">
                    🔊
                  </span>
                  <span className="absolute -bottom-1 left-1 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#548BBE] text-2xl font-[number:var(--eq-font-weight-art)] text-white shadow-md">
                    A
                  </span>
                </div>
              </div>
            </section>

            {/* How to use 
            <section className="mb-6 flex flex-col gap-5 rounded-3xl border border-[#EAE8F3] bg-white p-5 shadow-[0_5px_24px_rgba(80,70,130,0.04)] lg:flex-row lg:items-center lg:justify-between">
              <div className="flex items-start gap-3">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#F0EDFF] text-xl text-[#8174C7]">
                  ♫
                </div>

                <div>
                  <h2 className="mb-1 text-sm font-bold">
                    How to use
                  </h2>
                  <p className="max-w-xl text-xs leading-6 text-[#85839A]">
                    Tap a letter to hear its sound. Tap the speaker to hear the word.
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1.5 rounded-xl bg-[#F5F4FA] p-1">
                <span className="rounded-lg bg-white px-3 py-2 text-xs font-bold text-[#7166B5] shadow-sm">
                  A–Z (26)
                </span>
              </div>
            </section>
*/}
            {/* Alphabet title */}
            <div className="mb-5 flex items-end justify-between">
              <div>
                <p className="mb-1 text-xs font-bold uppercase tracking-[0.16em] text-[#9489D0]">
                  Let&apos;s learn together
                </p>
                <h2 className="text-xl font-extrabold tracking-tight sm:text-2xl">
                  The Alphabet
                </h2>
              </div>

              <span className="rounded-full bg-[#ECE9FA] px-3 py-1.5 text-xs font-bold text-[#8174C7]">
                26 Letters
              </span>
            </div>

            {/* Alphabet cards */}
            <section className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
              {alphabet.map((item) => (
                <article
                  key={item[0]}
                  onClick={() => speakLetter(item[0])}
                  className="group cursor-pointer rounded-3xl border border-[#EAE8F1] bg-white p-3.5 shadow-[0_4px_18px_rgba(80,70,130,0.035)] hover:border-[#D9D3F3] sm:p-4
                  transition-all duration-200 ease-out
hover:-translate-y-1
hover:bg-[#E8F5FF]
hover:shadow-md"
                >
                  <div className="mb-3 flex items-center justify-end">
                    <span className="text-sm text-[#B8B4CC] transition group-hover:text-[#8174C7]">
                      〰
                    </span>
                  </div>

                  <div className="py-2 text-center">
                    <div className="font-[Arial] text-5xl font-[number:var(--eq-font-weight-art)] tracking-tight text-[#343249] sm:text-6xl group-hover:text-[#347FB8] transition-colors duration-200">
                      {item[0]}
                      <span className="ml-1 text-4xl font-semibold text-[#C7C4D5] sm:text-5xl group-hover:text-[#80919e] transition-colors duration-200">
                        {item[1]}
                      </span>
                    </div>
                  </div>

                  <div className="mt-4 border-t border-[#F0EEF5] pt-3">
                    <div className="flex items-center justify-between gap-2 rounded-2xl bg-[#F8F7FB] px-2.5 py-2.5">
                      <div className="flex min-w-0 items-center gap-2">
                        <span className="text-xl">{item[3]}</span>

                        <p className="truncate text-xs font-bold text-[#48455D]">
                          {item[2]}
                        </p>
                      </div>

                      <button
                      
                        type="button"
                        aria-label={`Play ${item[2]}`}
                        onClick={(e) => {
                          e.stopPropagation();
                          speakWord(item[0], item[2]);
                        }}
                        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#ECEAF3] bg-white text-xl text-[#548BBE] transition hover:bg-[#087dc0] "
                      >
                        🔊
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </section>

            <div className="mt-8 rounded-2xl border border-[#EAE8F3] bg-white/70 px-5 py-4 text-center">
              <p className="text-xs text-[#9290A4]">
                💜 Listen and practice every day!
              </p>
            </div>
          </>
        ) : (
          /* Listen & Find game */
          <section className="mx-auto max-w-2xl">
            <div className="mb-6 rounded-4xl border border-[#C7E2F8] bg-[#DCEEFF] px-5 py-7 text-center sm:px-8">
              <div className="mx-auto mb-3 flex h-16 w-16 items-center justify-center rounded-2xl bg-white text-3xl text-[#548BBE] shadow-sm">
                ♫
              </div>

              <p className="mb-2 text-xs font-extrabold uppercase tracking-[0.16em] text-[#548BBE]">
                Listening Game
              </p>

              <h2 className="text-2xl font-extrabold tracking-tight text-[#365D83] sm:text-3xl">
                Listen & Find
              </h2>

              <p className="mt-2 text-sm text-[#557795]">
                Which letter did you hear?
              </p>
            </div>

            {/* Score and streak */}
            <div className="mb-5 grid grid-cols-2 gap-3">
              <div className="rounded-2xl border border-[#DCEAF6] bg-white p-4 text-center shadow-[0_4px_18px_rgba(80,120,160,0.05)]">
                <p className="text-xs font-semibold text-[#7C98B0]">
                  Score
                </p>
                <p className="mt-1 text-2xl font-extrabold text-[#548BBE]">
                  {score}
                </p>
              </div>

              <div className="rounded-2xl border border-[#DCEAF6] bg-white p-4 text-center shadow-[0_4px_18px_rgba(80,120,160,0.05)]">
                <p className="text-xs font-semibold text-[#7C98B0]">
                  Streak
                </p>
                <p className="mt-1 text-2xl font-extrabold text-[#E6A66F]">
                  {streak} 🔥
                </p>
              </div>
            </div>

            {/* Quiz card */}
            <div className="rounded-3xl border border-[#DCEAF6] bg-white p-6 shadow-[0_8px_30px_rgba(80,120,160,0.07)] sm:p-9">
              <div className="mb-7 text-center">
                <div className="mx-auto mb-4 flex h-28 w-28 items-center justify-center rounded-full border-8 border-[#EAF5FF] bg-[#DCEEFF] text-5xl text-[#548BBE]">
                  ♫
                </div>

                <p className="mb-4 text-sm font-semibold text-[#6F8DA8]">
                  Listen to the sound
                </p>

                <button
                  type="button"
                  onClick={() => speakLetter(quizQuestion)}
                  className="inline-flex items-center gap-2 rounded-2xl bg-[#548BBE] px-8 py-4 text-sm font-semibold text-white shadow-lg shadow-[#548BBE]/20 transition hover:-translate-y-0.5 hover:bg-[#3F78A8] active:translate-y-0"
                >
                  <span className="text-lg">🔊</span>
                  Play Again
                </button>
              </div>

              <div className="mb-4 text-center">
                <h3 className="text-sm font-bold text-[#365D83]">
                  Choose the letter
                </h3>
              </div>

              <div className="grid grid-cols-2 gap-3">
                {quizChoices.map((choice) => {
                  const isCorrect = choice === quizQuestion;
                  const isSelected = choice === selectedAnswer;

                  let choiceStyle =
                    "border-[#DCEAF6] bg-[#F3F9FF] text-[#365D83] hover:border-[#8FC3EA] hover:bg-[#E5F2FF]";

                  if (quizAnswered && isCorrect) {
                    choiceStyle =
                      "border-[#8BCBB2] bg-[#EDFAF4] text-[#368568]";
                  } else if (quizAnswered && isSelected && !isCorrect) {
                    choiceStyle =
                      "border-[#E7A0B4] bg-[#FFF1F4] text-[#C45F7D]";
                  }

                  return (
                    <button
                      key={choice}
                      type="button"
                      disabled={quizAnswered}
                      onClick={() => checkAnswer(choice)}
                      className={`flex h-24 items-center justify-center rounded-2xl border-2 text-4xl font-[number:var(--eq-font-weight-art)] transition-all duration-200 disabled:cursor-default ${choiceStyle}`}
                    >
                      {choice}
                    </button>
                  );
                })}
              </div>

              {quizAnswered && (
                <div
                  className={`mt-5 rounded-2xl p-4 text-center ${
                    selectedAnswer === quizQuestion
                      ? "bg-[#EDFAF4] text-[#368568]"
                      : "bg-[#FFF1F4] text-[#C45F7D]"
                  }`}
                >
                  <p className="text-sm font-extrabold">
                    {selectedAnswer === quizQuestion
                      ? "🎉 Correct!"
                      : `Try again! The answer is ${quizQuestion}.`}
                  </p>
                </div>
              )}

              {quizAnswered && (
                <button
                  type="button"
                  onClick={startQuizQuestion}
                  className="mt-5 w-full rounded-2xl bg-[#548BBE] px-5 py-4 text-sm font-semibold text-white shadow-md shadow-[#548BBE]/20 transition hover:bg-[#3F78A8]"
                >
                  Next Question →
                </button>
              )}
            </div>

            <p className="mt-6 text-center text-xs text-[#8299AE]">
              💙 Take your time. You can listen again!
            </p>
          </section>
        )}
      </main>
    </div>
  );
}
