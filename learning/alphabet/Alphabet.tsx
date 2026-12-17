
"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { PracticeCard, PracticeChoiceCard } from "../shared/PracticeCard";
import { PracticeFeature, PracticeListen, PracticeQuizIntro } from "../shared/PracticePresentation";
import { PracticePage, PracticeSectionHeading } from "../shared/PracticePage";
import "./alphabet-responsive.css";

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
  const [mistakes, setMistakes] = useState(0);

  const [sequenceStatus, setSequenceStatus] = useState<"idle" | "playing" | "replay">("idle");
  const sequenceActiveRef = useRef(false);
  const slowRef = useRef(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const cancelTrackRef = useRef<(() => void) | null>(null);
  const quizHistoryRef = useRef(false);
  const navigationPendingRef = useRef(false);
  const playbackIdRef = useRef(0);

  const cancelPlayback = useCallback(() => {
    // Invalidate the sequence before resolving its pending track.
    playbackIdRef.current += 1;
    sequenceActiveRef.current = false;
    const audio = audioRef.current;
    cancelTrackRef.current?.();
    if (audio) {
      audio.pause();
      audio.currentTime = 0;
    }
  }, []);

  const stopAudio = useCallback(() => {
    cancelPlayback();
    setSequenceStatus((previous) => previous === "playing" ? "replay" : previous);
  }, [cancelPlayback]);

  const changeSpeed = (nextSlow: boolean) => {
    // The ref is shared by the current track and every subsequent track.
    slowRef.current = nextSlow;
    setSlow(nextSlow);
    if (audioRef.current) {
      audioRef.current.defaultPlaybackRate = nextSlow ? 0.7 : 1;
      audioRef.current.playbackRate = nextSlow ? 0.7 : 1;
    }
  };

  const playFile = (path: string, playbackId: number): Promise<boolean> => {
    return new Promise((resolve) => {
      if (playbackId !== playbackIdRef.current) {
        resolve(false);
        return;
      }

      const audio = new Audio(path);
      audio.preload = "auto";
      audio.defaultPlaybackRate = slowRef.current ? 0.7 : 1;
      audio.playbackRate = audio.defaultPlaybackRate;
      audio.preservesPitch = true;
      audioRef.current = audio;
      let finished = false;

      const finish = (completed: boolean) => {
        if (finished) return;
        finished = true;
        audio.onended = null;
        audio.onerror = null;
        audio.onpause = null;
        if (audioRef.current === audio) {
          audioRef.current = null;
          cancelTrackRef.current = null;
        }
        resolve(completed);
      };

      cancelTrackRef.current = () => finish(false);
      audio.onended = () => finish(true);
      audio.onpause = () => finish(audio.ended);
      audio.onerror = () => {
        console.error("Audio file not found:", path);
        finish(false);
      };
      audio.play().catch((error) => {
        if (!finished) console.error("Audio playback failed:", path, error);
        finish(false);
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
    const fileName = encodeURIComponent(`${letter}_${word.replace(/ /g, "_")}`);
    const path = `/audio/alphabet/${accentFolder}/words/${fileName}.mp3`;

    void playFile(path, playbackIdRef.current);
  };

  const playAlphabet = async () => {
    if (sequenceActiveRef.current) {
      stopAudio();
      return;
    }
    stopAudio();
    const currentPlaybackId = playbackIdRef.current;
    const accentFolder = accent.toLowerCase();
    sequenceActiveRef.current = true;
    setSequenceStatus("playing");

    for (const [letter] of alphabet) {
      if (currentPlaybackId !== playbackIdRef.current) return;
      const completed = await playFile(`/audio/alphabet/${accentFolder}/${letter}.mp3`, currentPlaybackId);
      if (!completed) break;
    }
    // A canceled sequence must not overwrite the state of a newer one.
    if (currentPlaybackId === playbackIdRef.current) {
      sequenceActiveRef.current = false;
      setSequenceStatus("replay");
    }
  };

  const prepareQuizQuestion = useCallback(() => {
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

    return question;
  }, []);

  const startQuizQuestion = () => {
    speakLetter(prepareQuizQuestion());
  };

  const resetQuiz = useCallback(() => {
    stopAudio();
    setScore(0);
    setMistakes(0);
    return prepareQuizQuestion();
  }, [stopAudio, prepareQuizQuestion]);

  const restartQuiz = () => {
    speakLetter(resetQuiz());
  };

  const openQuiz = () => {
    // Selecting the active tab must not reset an in-progress quiz.
    if (mode === "quiz" || navigationPendingRef.current) return;

    // Keep browser Back navigation between the quiz and Explore.
    window.history.pushState(
      { ...(window.history.state ?? {}), alphabetView: "quiz" },
      "",
      window.location.href,
    );
    quizHistoryRef.current = true;
    setMode("quiz");
    setSequenceStatus("idle");
    restartQuiz();
  };

  const openExplore = () => {
    if (mode === "explore" || navigationPendingRef.current) return;
    stopAudio();
    setSequenceStatus("idle");

    if (quizHistoryRef.current) {
      navigationPendingRef.current = true;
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
    } else {
      setMistakes((previous) => previous + 1);
    }
  };
  useEffect(() => {
    const handlePopState = (event: PopStateEvent) => {
      navigationPendingRef.current = false;
      stopAudio();
      setSequenceStatus("idle");
      if (event.state?.alphabetView === "quiz") {
        // Forward navigation starts a fresh quiz without unsolicited audio.
        if (!quizHistoryRef.current) resetQuiz();
        setMode("quiz");
        quizHistoryRef.current = true;
      } else {
        setMode("explore");
        quizHistoryRef.current = false;
      }
    };

    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, [stopAudio, resetQuiz]);
  useEffect(() => cancelPlayback, [cancelPlayback]);

  return (
    <PracticePage theme="eq-alphabet" header={{
      title: 'English Alphabet', icon: 'Aa', view: mode, accent, slow,
      onLeave: stopAudio,
      onView: next => next === 'explore' ? openExplore() : openQuiz(),
      onAccent: next => { stopAudio(); setAccent(next); },
      onSpeed: changeSpeed,
      sequence: {
        icon: sequenceStatus === 'playing' ? '⏸' : sequenceStatus === 'replay' ? '↻' : '▶',
        label: sequenceStatus === 'playing' ? 'Pause A–Z' : sequenceStatus === 'replay' ? 'Replay A–Z' : 'Play A–Z',
        accessibleLabel: sequenceStatus === 'playing' ? 'Pause alphabet' : sequenceStatus === 'replay' ? 'Replay alphabet' : 'Play alphabet',
        onPlay: playAlphabet,
      },
    }}>
        {mode === "explore" ? (
          <>
            <PracticeFeature mark="A" description="Listen to the sound and find the correct letter!" onStart={openQuiz} />
            <PracticeSectionHeading id="alphabet-catalogue" title="The Alphabet" kicker="Let's learn together" count="26 Letters" />

            {/* Alphabet cards */}
            <section className="eq-practice-grid">
              {alphabet.map((item) => (
                <PracticeCard
                  key={item[0]}
                  onClick={() => speakLetter(item[0])}
                  className="eq-alpha-card group"
                  example={{ phrase: item[2], icon: item[3], onPlay: () => speakWord(item[0], item[2]) }}
                >
                  <div className="eq-alpha-wave mb-3 flex items-center justify-end">
                    <span className="text-sm text-[#B8B4CC] transition group-hover:text-[#8174C7]">
                      〰
                    </span>
                  </div>

                  <div className="eq-alpha-letters py-2 text-center">
                    <div className="font-[Arial] text-5xl font-[number:var(--eq-font-weight-art)] tracking-tight text-[#343249] sm:text-6xl group-hover:text-[#347FB8] transition-colors duration-200">
                      {item[0]}
                      <span className="ml-1 text-4xl font-semibold text-[#C7C4D5] sm:text-5xl group-hover:text-[#80919e] transition-colors duration-200">
                        {item[1]}
                      </span>
                    </div>
                  </div>

                </PracticeCard>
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
          <section className="eq-practice-quiz">
            <PracticeQuizIntro prompt="Which letter did you hear?" onRestart={restartQuiz} />
            {/* Score and mistakes */}
            <div className="eq-alpha-stats mb-5 grid grid-cols-2 gap-3">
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
                  Mistakes
                </p>
                <p className="mt-1 text-2xl font-extrabold text-[#B95762]">
                  {mistakes}
                </p>
              </div>
            </div>

            {/* Quiz card */}
            <div className="eq-alpha-quiz-card rounded-3xl border border-[#DCEAF6] bg-white p-6 shadow-[0_8px_30px_rgba(80,120,160,0.07)] sm:p-9">
              <PracticeListen prompt="Which letter did you hear?" replayLabel="Play letter again"
                onReplay={() => speakLetter(quizQuestion)} />

              <div className="eq-alpha-choice-label mb-4 text-center">
                <h3 className="text-sm font-bold text-[#365D83]">
                  Choose the letter
                </h3>
              </div>

              <div className="eq-alpha-choices eq-practice-quiz-choices">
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
                    <PracticeChoiceCard
                      key={choice}
                      disabled={quizAnswered}
                      onClick={() => checkAnswer(choice)}
                      className={`flex h-24 items-center justify-center text-4xl font-[number:var(--eq-font-weight-art)] transition-all duration-200 disabled:cursor-default ${choiceStyle}`}
                    >
                      {choice}
                    </PracticeChoiceCard>
                  );
                })}
              </div>

              {quizAnswered && (
                <div
                  className={`eq-alpha-feedback mt-5 rounded-2xl p-4 text-center ${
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
                  className="eq-alpha-next mt-5 w-full rounded-2xl bg-[#548BBE] px-5 py-4 text-sm font-semibold text-white shadow-md shadow-[#548BBE]/20 transition hover:bg-[#3F78A8]"
                >
                  Next Question →
                </button>
              )}
            </div>

            <p className="eq-alpha-quiz-footer mt-6 text-center text-xs text-[#8299AE]">
              💙 Take your time. You can listen again!
            </p>
          </section>
        )}
    </PracticePage>
  );
}
