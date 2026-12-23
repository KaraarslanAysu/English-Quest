
"use client";

import { pronunciationUnavailable } from "@/lib/pronunciation";
import type { CSSProperties } from "react";
import type { Balloon, Difficulty } from "./types";

type GamePageProps = {
  difficulty: Difficulty;
  score: number;
  mistakes: number;
  gameOver: boolean;
  targetNumber: number;
  balloons: Balloon[];
  explodingBalloons: number[];
  confettiBalloons: number[];
  targetPrompt: string;
  audioUnavailable: boolean;
  speakTarget: () => void;
  startGame: () => void;
  onBack: () => void;
  removeBalloon: (id: number) => void;
  handleBalloonMiss: (balloon: Balloon) => void;
  finishBalloonPop: (id: number) => void;
  handleBalloonClick: (balloon: Balloon) => void;
};


const balloonColors = [
  "from-[#FF9FC5] via-[#F47DAE] to-[#DB5792]", // Pink
  "from-[#8EDCFA] via-[#55BCEB] to-[#328CCB]", // Sky blue
  "from-[#C7A4FA] via-[#A77AE9] to-[#8055C9]", // Purple
  "from-[#FFE09A] via-[#FFC56E] to-[#F29A43]", // Yellow
  "from-[#9CE8CE] via-[#65D0AA] to-[#39A985]", // Mint green
  "from-[#A8B8FF] via-[#8298F0] to-[#596DCE]", // Periwinkle
  "from-[#FFB5CE] via-[#F28FB5] to-[#D86698]", // Rose pink
  "from-[#A5E5FF] via-[#70CDED] to-[#42A9D5]", // Turquoise
  "from-[#E6A9F5] via-[#CE80E7] to-[#A354C4]", // Lilac
  "from-[#C5EE91] via-[#9DD96C] to-[#6DB64C]", // Lime green
  "from-[#FFC28F] via-[#FFA16E] to-[#E87555]", // Orange
  "from-[#A6CCFF] via-[#7EAFF0] to-[#527ED0]", // Blue
  "from-[#FFF3A6] via-[#FFD95C] to-[#EFB83E]", // Sunshine yellow
  "from-[#B8F0A5] via-[#82D66F] to-[#51B94E]", // Fresh green
  "from-[#FFD0A8] via-[#FFAA78] to-[#F47D4F]", // Peach orange
  "from-[#A1F0E4] via-[#5ED6C5] to-[#31B6A5]", // Aqua
  "from-[#F8B4A8] via-[#F28B7E] to-[#D96566]", // Coral
  "from-[#D8C4FF] via-[#B79AF2] to-[#9271D6]", // Soft violet
];


export default function GamePage({
  difficulty,
  score,
  mistakes,
  gameOver,
  balloons,
  explodingBalloons,
  confettiBalloons,
  targetPrompt,
  targetNumber,
  audioUnavailable,
  speakTarget,
  startGame,
  onBack,
  handleBalloonMiss,
  finishBalloonPop,
  handleBalloonClick,
}: GamePageProps) {
  return (
    <div className="nb-game mx-auto flex max-w-6xl flex-col">

      {/* Top header: Title - Target - Score */}
      <header className="nb-game-header grid shrink-0 items-center">

        {/* Back, title and difficulty share one compact header column. */}
        <div className="nb-game-heading min-w-0">
          <button
            type="button"
            onClick={onBack}
            aria-label="Back to game setup"
            className="nb-back"
          >
            ← Back
          </button>
          <h1 className="nb-game-title font-extrabold tracking-tight text-[#51436C]">
            Number <span className="text-[#8E6AD0]">Balloons</span>
          </h1>
          <p className="text-[9px] font-bold tracking-[0.18em] text-[#927EAD] sm:text-xs">
            {difficulty.toUpperCase()} MODE
          </p>
        </div>

        {/* Target prompt */}

{/* Digital target display */}
<div className="nb-target mx-auto w-full min-w-0">
  <div className="nb-target-card rounded-2xl border border-[#8170AA]/70 bg-linear-to-b from-[#39334F] to-[#211E35] px-4 py-2.5 shadow-[0_6px_22px_rgba(75,55,115,0.28),inset_0_1px_0_rgba(255,255,255,0.12)] sm:px-5 sm:py-3">
    <p className="text-center text-[9px] font-bold uppercase tracking-[0.22em] text-[#C5B5E8] sm:text-[10px]">
      {difficulty === "hard" && !audioUnavailable
        ? "Listen carefully"
        : "Find the correct number"}
    </p>

    <div className="mt-1 flex items-center justify-center gap-3">
      <h2 className="nb-target-text min-w-0 text-center font-black text-[#A9F4D0] drop-shadow-[0_0_9px_rgba(169,244,208,0.55)]">
        {audioUnavailable ? targetNumber : targetPrompt}
      </h2>

      {difficulty === "hard" && (
        <button
          type="button"
          onClick={speakTarget}
          aria-label="Listen to the number again"
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#BDA5E7]/60 bg-white/10 text-3xl text-white transition hover:scale-110 hover:bg-white/20 sm:h-9 sm:w-9"
        >
          🔊
        </button>
      )}
    </div>

    {audioUnavailable && <p className="text-center text-xs text-[#E2D8F7]" role="status">{pronunciationUnavailable("en-US")}</p>}
    <p className="mt-1 text-center text-[10px] font-medium text-[#C5B5E8] sm:text-xs">
      Click the matching balloon
    </p>
  </div>
</div>


        {/* Score and mistakes */}
        <div className="nb-score">
          <div className="nb-score-card rounded-xl border border-white/70 bg-white/65 px-2.5 py-2 shadow-[0_5px_18px_rgba(120,95,160,0.10)] backdrop-blur-xl sm:rounded-2xl sm:px-4 sm:py-3">
            <p className="text-[10px] font-semibold text-[#8975A6] sm:text-sm">
              Score
            </p>
            <p className="text-lg font-extrabold text-[#8059C2] sm:text-2xl">
              {score}
            </p>
          </div>

          <div className="nb-score-card rounded-xl border border-white/70 bg-white/65 px-2.5 py-2 shadow-[0_5px_18px_rgba(220,110,150,0.10)] backdrop-blur-xl sm:rounded-2xl sm:px-4 sm:py-3">
            <p className="text-[10px] font-semibold text-[#C77B9B] sm:text-sm">
              Mistakes
            </p>
            <p className="text-lg font-extrabold text-[#DF719C] sm:text-2xl">
              {mistakes}/3
            </p>
          </div>
        </div>
      </header>

      {/* Balloon game area */}
      <section className="relative min-h-0 flex-1 overflow-hidden rounded-3xl border border-white/70 bg-linear-to-br from-[#E7DDFB] via-[#DCEBFA] to-[#F8DFEC] shadow-[0_18px_45px_rgba(115,100,160,0.16)]">

        {/* Soft ambient background */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          <div className="absolute -left-16 top-20 h-48 w-48 rounded-full bg-[#D4B8F5]/35 blur-3xl" />
          <div className="absolute -right-12 top-32 h-52 w-52 rounded-full bg-[#A9DDF5]/40 blur-3xl" />
          <div className="absolute bottom-0 left-1/3 h-48 w-48 rounded-full bg-[#F5C5DB]/40 blur-3xl" />
        </div>

        {gameOver && (
          <div className="absolute inset-0 z-30 flex flex-col items-center justify-center bg-[#E9DFF5]/85 px-4 text-center backdrop-blur-md">
            <div className="rounded-3xl border border-white/80 bg-white/75 p-8 shadow-[0_15px_45px_rgba(110,80,150,0.18)]">
              <h2 className="text-4xl font-extrabold tracking-wide text-[#D66D9A] sm:text-5xl">
                GAME OVER
              </h2>

              <p className="mt-4 text-base font-medium text-[#777187] sm:text-lg">
                You made 3 mistakes!
              </p>

              <p className="mt-3 text-xl font-extrabold text-[#8059C2] sm:text-2xl">
                Final score: {score}
              </p>

              <button
                onClick={startGame}
                className="mt-8 rounded-xl bg-linear-to-r from-[#B18AE8] via-[#9870D5] to-[#8059C2] px-9 py-3.5 text-base font-bold text-white shadow-[0_8px_24px_rgba(137,95,190,0.30)] transition duration-300 hover:-translate-y-1 hover:shadow-[0_12px_28px_rgba(137,95,190,0.40)]"
              >
                Play Again
              </button>
            </div>
          </div>
        )}

        {/* Floating balloons */}
        <div className="absolute inset-0">
          {balloons.map((balloon) => (
            <div
              key={balloon.id}
              onAnimationEnd={(event) => {
  if (event.target === event.currentTarget) {
    handleBalloonMiss(balloon);
  }
}}
              className="balloon-flight absolute"
              style={{
                animationPlayState: explodingBalloons.includes(balloon.id)
                  ? "paused"
                  : "running",
                left: `${balloon.left}%`,
                marginLeft: "-40px",
                animationDuration: `${balloon.duration}s`,
              }}
            >
              <button
                onClick={() => handleBalloonClick(balloon)}
                onAnimationEnd={(event) => {
                  if (
                    event.target === event.currentTarget &&
                    explodingBalloons.includes(balloon.id)
                  ) {
                    finishBalloonPop(balloon.id);
                  }
                }}
                disabled={
                  explodingBalloons.includes(balloon.id) || gameOver
                }
                aria-label={`Balloon number ${balloon.number}`}
                className={`balloon-sway ${
                  explodingBalloons.includes(balloon.id)
                    ? "balloon-pop"
                    : ""
                } relative flex h-25 w-22 items-center justify-center rounded-[50%_50%_46%_46%] border border-white/60 bg-linear-to-br ${balloonColors[balloon.colorIndex]} text-xl font-[number:var(--eq-font-weight-art)] text-white shadow-[inset_-9px_-10px_15px_rgba(0,0,0,0.12),inset_8px_8px_15px_rgba(255,255,255,0.45),0_12px_25px_rgba(100,80,140,0.22)] transition hover:brightness-110 active:scale-90`}
              >
                <span className="absolute left-3 top-4 h-7 w-3 rotate-25 rounded-full bg-white/60 blur-[1px]" />

                <span className="relative z-10 drop-shadow-sm">
                  {balloon.number}
                </span>

                <span className="balloon-knot absolute -bottom-2 left-1/2 h-3 w-3 -translate-x-1/2 bg-current" />

                <span className="absolute -bottom-18.75 left-1/2 h-17.5 w-px -translate-x-1/2 bg-[#A99BBF]/50" />
              </button>

              {/* Confetti stays attached to the balloon */}
              {confettiBalloons.includes(balloon.id) && (
                <div className="confetti-burst" aria-hidden="true">
                  {Array.from({ length: 36 }).map((_, index) => {
                    const angle = (index / 36) * Math.PI * 2;
                    const distance = 85 + (index % 4) * 25;

                    const particleStyle = {
                      "--x": `${Math.cos(angle) * distance}px`,
                      "--y": `${Math.sin(angle) * distance}px`,
                      animationDelay: `${(index % 6) * 0.025}s`,
                    } as CSSProperties;

                    return (
                      <span
                        key={index}
                        className="confetti-piece"
                        style={particleStyle}
                      />
                    );
                  })}
                </div>
              )}
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
