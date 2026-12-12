
"use client";

import { useLayoutEffect, useId, useRef, useState } from "react";
import { Charm } from "next/font/google";
import HangmanDrawing from "./HangmanDrawing";
import "./hangman-mobile.css";

// Keep the notebook lettering on devices without the desktop cursive face.
const letterFont = Charm({
  subsets: ["latin"],
  weight: "700",
  variable: "--hg-letter-font",
  display: "swap",
  preload: false,
  adjustFontFallback: false,
});

const letters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");
const MAX_MISTAKES = 6;

interface HangmanProps {
  word: string;
  hint: string;
  mode: "teacher" | "solo";
  onBack: () => void;
}

export default function HangmanGame({ word, hint, mode, onBack }: HangmanProps) {
  const [guessedLetters, setGuessedLetters] = useState<string[]>([]);
  const hintText = hint || "No hint available. Good luck!";
  const hintDialogRef = useRef<HTMLDialogElement>(null);
  const hintDialogTitleId = useId();
  const hasHint = hint.trim().length > 0;

  // A mobile-only dialog must not remain open after leaving the route or
  // switching to the desktop layout.
  useLayoutEffect(() => {
    const dialog = hintDialogRef.current;
    const mobile = window.matchMedia("(max-width: 767px)");
    const closeOnDesktop = () => {
      if (!mobile.matches && dialog?.open) dialog.close();
    };
    mobile.addEventListener("change", closeOnDesktop);
    return () => {
      mobile.removeEventListener("change", closeOnDesktop);
      if (dialog?.open) dialog.close();
    };
  }, [hasHint]);

  const normalizedWord = word.toUpperCase();
  const wrongGuesses = guessedLetters.filter(
    (letter) => !normalizedWord.includes(letter)
  ).length;

  const isWon = normalizedWord
    .split("")
    .every((letter) => guessedLetters.includes(letter));

  const isLost = wrongGuesses >= MAX_MISTAKES;

  const gameFinished = isWon || isLost;

  const guessLetter = (letter: string) => {
    if (gameFinished || guessedLetters.includes(letter)) {
      return;
    }

    setGuessedLetters((previous) => [...previous, letter]);
  };



  return (
    <main className={`hg-game ${letterFont.variable} min-h-screen bg-[#FBEEE7] px-4 py-5 sm:px-8 sm:py-7`}>
      <div className="mx-auto max-w-295">
        <section
          className="hg-paper relative overflow-hidden rounded-[5px] border border-[#EAE4DA] bg-[#FDFBF7] px-5 py-6 shadow-[0_18px_55px_rgba(54,48,75,0.12)] sm:px-10 sm:py-8 lg:px-12"
          style={{
            backgroundImage:
              "radial-gradient(#DED8CE 1px, transparent 1px)",
            backgroundSize: "22px 22px",
          }}
        >
          {/* Notebook margin */}
          <div className="hg-margin absolute bottom-0 left-8 top-0 w-px bg-[#EABBC6] opacity-70 sm:left-12" />

          {/* Back button */}
          <button
            type="button"
            onClick={onBack}
            className="hg-back relative z-10 mb-4 rounded-full bg-[#EAE2F7] px-4 py-2 text-sm font-semibold text-[#716493] transition hover:bg-[#DDD2F0]"
          >
            ← Back
          </button>

          {/* Header */}
          <header className="hg-header relative mb-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
            <div className="hg-title pl-2">
              <p className="hg-eyebrow mb-1 text-xs font-bold uppercase tracking-[0.3em] text-[#A69BCB]">
                English Quest
              </p>

              <h1 className="font-[cursive] text-5xl font-normal tracking-wide text-[#34415C] sm:text-6xl">
                Hangman
              </h1>

              <svg
                viewBox="0 0 280 14"
                className="mt-1 h-3 w-56 sm:w-64"
                fill="none"
              >
                <path
                  d="M3 8 Q65 2 135 7 T277 6"
                  stroke="#B8A9DB"
                  strokeWidth="4"
                  strokeLinecap="round"
                />
              </svg>
            </div>

            <div className="hg-mode flex flex-wrap items-center gap-3 pl-2 sm:pt-5">
              <span className="-rotate-2 rounded-full bg-[#EAE2F7] px-5 py-2 font-medium text-[#716493]">
                {mode === "solo" ? "Solo Mode" : "Teacher Mode"}
              </span>
            </div>

            <span className="hg-header-star absolute right-1 top-0 rotate-12 text-4xl text-[#E8C9A9] sm:right-0">
              ✳
            </span>
          </header>

          {/* Main game area */}
          <div className="hg-board relative grid items-start gap-6 lg:grid-cols-[390px_minmax(0,1fr)] lg:gap-9">

            {/* Left: Polaroid */}
            <div className="hg-polaroid relative mx-auto mt-3 w-full max-w-97.5">
              <div className="hg-tape absolute -top-3 left-1/2 z-10 h-7 w-28 -translate-x-1/2 -rotate-2 bg-[#C7DEF7]/90 shadow-sm" />

              <div className="hg-photo -rotate-1 border border-[#EEE9E0] bg-white p-4 pb-5 shadow-[0_5px_18px_rgba(50,45,40,0.10)]">
                <div className="hg-drawing flex h-97.5 items-center justify-center bg-[#FBEEE7] p-4 sm:h-107.5">
                  <HangmanDrawing wrongGuesses={wrongGuesses} />
                </div>

                <p className="hg-photo-caption pt-3 text-center font-[cursive] text-2xl text-[#48516A]">
                  {isWon
                    ? "Well done!"
                    : isLost
                      ? "Try again!"
                      : "Keep trying!"}
                </p>
              </div>

              <span className="hg-photo-star absolute -bottom-5 -right-2 rotate-12 text-3xl text-[#B9DCCF]">
                ✦
              </span>
            </div>

            {/* Right: Game details */}
            <div className="hg-details min-w-0 pt-2">

              {/* Word area */}
              <div className="hg-word mb-5">
                <p className={`hg-word-label ${gameFinished ? "" : "hg-word-prompt"} mb-3 font-[cursive] text-2xl text-[#59647D]`}>
                  {isWon
                    ? "You found the word!"
                    : isLost
                      ? "The game is over!"
                      : "Guess the hidden word..."}
                </p>

                <div className="hg-word-slots flex flex-wrap gap-2 sm:gap-3">
                  {normalizedWord.split("").map((letter, index) => {
                    const isRevealed =
                      guessedLetters.includes(letter) || isLost;

                    return (
                      <div
                        key={index}
                        className="hg-slot flex h-14 w-9 items-end justify-center sm:w-12"
                      >
                        <span className="mb-1 flex h-full w-full items-end justify-center border-b-[3px] border-[#59647D] pb-1 font-[cursive] text-2xl font-bold text-[#34415C] sm:text-3xl">
                          {isRevealed ? letter : ""}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Hint and stamp */}
              <div className="hg-hint-row mb-5 flex flex-wrap items-center gap-4">
                <div className="hg-hint w-full max-w-62.5 -rotate-1 rounded-[3px_3px_14px_3px] bg-[#DCEBFA] px-4 py-3 shadow-[2px_4px_10px_rgba(50,50,70,0.06)]">
                  <p className="mb-1 text-xs font-bold uppercase tracking-[0.18em] text-[#6683A2]">
                    A little hint
                  </p>

                  <p className="hg-hint-text font-[cursive] text-2xl leading-tight text-[#34415C]">
                    {hintText}
                  </p>
                </div>

                <div className="hg-stamp rotate-3 rounded-xl border-2 border-[#D68CA3] p-1 text-center text-[#C36F89]">
                  <div className="rounded-lg border border-[#D68CA3] px-3 py-2">
                    <p className="font-[cursive] text-xl leading-none">
                      GOOD LUCK!
                    </p>
                    <p className="mt-1 text-[10px] font-bold tracking-wider">
                      YOU CAN DO IT
                    </p>
                  </div>
                </div>
              </div>

              {/* Mistake tracker */}
              <div className="hg-mistakes mb-4 flex flex-wrap items-center gap-3 pl-1">
                <span className="font-[cursive] text-xl text-[#59647D]">
                  Mistakes:
                </span>

                <div className="flex gap-2">
                  {Array.from({ length: MAX_MISTAKES }).map((_, index) => (
                    <span
                      key={index}
                      className={`h-3 w-3 rounded-full border ${
                        index < wrongGuesses
                          ? "border-[#D68CA3] bg-[#E9AFC0]"
                          : "border-[#C9C1D8] bg-transparent"
                      }`}
                    />
                  ))}
                </div>

                <span className="font-[cursive] text-lg text-[#8C829A]">
                  {wrongGuesses} / {MAX_MISTAKES}
                </span>
                {hasHint && (
                  <button
                    type="button"
                    className="hg-show-hint"
                    aria-haspopup="dialog"
                    onClick={() => hintDialogRef.current?.showModal()}
                  >
                    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M9 18h6m-5 4h4m-5-7c0-2-3-3-3-7a6 6 0 0 1 12 0c0 4-3 5-3 7" />
                    </svg>
                    Show Hint
                  </button>
                )}
              </div>

              {hasHint && (
                <dialog ref={hintDialogRef} className="hg-hint-dialog" aria-labelledby={hintDialogTitleId}>
                  <h2 id={hintDialogTitleId}>A little hint</h2>
                  <p>{hintText}</p>
                  <button type="button" onClick={() => hintDialogRef.current?.close()}>
                    Continue Playing
                  </button>
                </dialog>
              )}

              {/* Keyboard */}
              <div>
                <p className="hg-keyboard-label mb-2 font-[cursive] text-xl text-[#59647D]">
                  Choose a letter
                </p>

                <div className="hg-keyboard grid grid-cols-7 gap-1.5 sm:gap-2">
                    {letters.map((letter, index) => {
                    const isGuessed = guessedLetters.includes(letter);
                    const isCorrect = normalizedWord.includes(letter);

                    let letterStyle = "";

                    if (isGuessed && isCorrect) {
                        letterStyle =
                        "border-[#85B99A] bg-[#CDE9D5] text-[#39794D]";
                    } else if (isGuessed && !isCorrect) {
                        letterStyle =
                        "border-[#D68CA3] bg-[#F5D4DD] text-[#B85E70]";
                    } else {
                        letterStyle =
                        index % 4 === 0
                            ? "border-[#D8CDED] bg-[#EEE9F8] text-[#716493]"
                            : index % 4 === 1
                            ? "border-[#CFE0F0] bg-[#E7F0FA] text-[#587493]"
                            : index % 4 === 2
                                ? "border-[#D0E6D8] bg-[#E7F3EB] text-[#648B75]"
                                : "border-[#F0D8CC] bg-[#FBEEE7] text-[#A77D6B]";
                    }

                    return (
                        <button
                        key={letter}
                        type="button"
                        disabled={isGuessed || gameFinished}
                        onClick={() => guessLetter(letter)}
                        className={`relative flex h-9 items-center justify-center rounded-lg border font-[cursive] text-lg font-bold shadow-[0_2px_3px_rgba(40,40,70,0.04)] transition sm:h-11 sm:text-xl ${
                            isGuessed || gameFinished
                            ? "cursor-not-allowed"
                            : "hover:-translate-y-1 hover:shadow-md"
                        } ${letterStyle}`}
                        >
                        <span>{letter}</span>

                        {isGuessed && (
                            <span
                            className={`pointer-events-none absolute -right-1.5 -top-2 rotate-12 font-[cursive] text-2xl font-[number:var(--eq-font-weight-art-heavy)] leading-none ${
                                isCorrect
                                ? "text-[#16A34A]"
                                : "text-[#EF3038]"
                            }`}
                            style={{
                                textShadow: "1px 1px 0 currentColor",
                                WebkitTextStroke: "0.5px currentColor",
                            }}
                            >
                            {isCorrect ? "✓" : "✕"}
                            </span>
                        )}
                        </button>
                    );
                    })}

                </div>
              </div>

              {/* Game result */}

                {/* Game Result Popup */}
                {gameFinished && (
                <div className="hg-result-overlay fixed inset-0 z-50 flex items-center justify-center bg-[#34415C]/50 px-4 py-6 backdrop-blur-sm">
                    <div className="hg-result relative w-full max-w-md animate-[fadeIn_0.3s_ease-out] rounded-[28px] border-2 border-[#E5D9F0] bg-[#FFFCF8] p-7 text-center shadow-[0_20px_70px_rgba(40,35,65,0.25)] sm:p-9">

                    {/* Decorative elements */}
                    <span className="absolute left-5 top-4 rotate-[-15deg] text-3xl text-[#E8C9A9]">
                        ✳
                    </span>

                    <span className="absolute right-5 top-5 rotate-12 text-3xl text-[#B9DCCF]">
                        ✦
                    </span>

                    <div className="mb-4 text-6xl">
                        {isWon ? "🎉" : "💗"}
                    </div>

                    <h2 className="font-[cursive] text-4xl font-bold text-[#59647D] sm:text-5xl">
                        {isWon ? "Congratulations!" : "Game Over!"}
                    </h2>

                    <p className="mt-3 text-base leading-7 text-[#8C829A]">
                        {isWon
                        ? "Amazing! You guessed the word correctly!"
                        : "Don't worry! Every mistake helps you learn."}
                    </p>

                    {!isWon && (
                        <div className="mt-5 rounded-xl bg-[#F5EAF0] px-4 py-3">
                        <p className="text-xs font-bold uppercase tracking-wider text-[#B47791]">
                            The secret word was
                        </p>

                        <p className="mt-1 font-[cursive] text-3xl font-bold tracking-wider text-[#59647D]">
                            {normalizedWord}
                        </p>
                        </div>
                    )}

                    <button
                        type="button"
                        onClick={onBack}
                        className="mt-7 w-full rounded-xl bg-[#8C79B8] px-6 py-3.5 font-bold text-white shadow-[0_4px_0_#716493] transition hover:-translate-y-0.5 hover:brightness-105"
                    >
                        Play Again ↻
                    </button>
                    <button
                    type="button"
                    onClick={onBack}
                    className="mt-3 w-full rounded-xl border-2 border-[#D8CDED] bg-white px-6 py-3 font-bold text-[#716493] transition hover:bg-[#F3EFFA]"
                    >
                    Main Menu
                    </button>
                    <p className="mt-4 font-[cursive] text-lg text-[#B0A3BE]">
                        Keep learning, keep shining! ✨
                    </p>
                    </div>
                </div>
                )}
            </div>
          </div>

          {/* Footer note */}
          <div className="hg-note relative mt-6 border-t border-dashed border-[#DCD5CA] pt-3 text-center">
            <p className="font-[cursive] text-lg text-[#9290A0]">
              ✎ Every letter brings you closer to the answer!
            </p>
          </div>
        </section>

        <p className="hg-footer mt-3 text-center text-sm text-[#9993A8]">
          English Quest · Learn through play
        </p>
      </div>
    </main>
  );
}
