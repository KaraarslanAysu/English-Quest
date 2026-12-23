
"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import type { GameSettings } from "./navigation";
import GamePage from "./GamePage";
import { createPronunciationPlayer } from "@/lib/pronunciation";

import type { Balloon, Difficulty } from "./types";

const balloonColors = [
  "from-pink-400 to-rose-600",
  "from-cyan-300 to-blue-600",
  "from-purple-400 to-violet-700",
  "from-amber-300 to-orange-500",
  "from-teal-300 to-emerald-600",
  "from-indigo-400 to-blue-700",
  "from-rose-300 to-pink-600",
  "from-sky-300 to-cyan-600",
  "from-fuchsia-400 to-purple-700",
  "from-lime-300 to-green-600",
  "from-orange-300 to-red-500",
  "from-blue-300 to-indigo-600",
];


const difficultyPoints: Record<Difficulty, number> = {
  easy: 10,
  medium: 15,
  hard: 20,
};

function numberToWords(number: number): string {
  const ones = [
    "zero", "one", "two", "three", "four",
    "five", "six", "seven", "eight", "nine",
    "ten", "eleven", "twelve", "thirteen",
    "fourteen", "fifteen", "sixteen",
    "seventeen", "eighteen", "nineteen",
  ];

  const tens = [
    "", "", "twenty", "thirty", "forty",
    "fifty", "sixty", "seventy", "eighty", "ninety",
  ];

  function convertBelowThousand(value: number): string {
    if (value < 20) {
      return ones[value];
    }

    if (value < 100) {
      const remainder = value % 10;

      return (
        tens[Math.floor(value / 10)] +
        (remainder ? "-" + ones[remainder] : "")
      );
    }

    const remainder = value % 100;

    return (
      ones[Math.floor(value / 100)] +
      " hundred" +
      (remainder
        ? " " + convertBelowThousand(remainder)
        : "")
    );
  }

  if (number < 1000) {
    return convertBelowThousand(number);
  }

  const scales = [
    { value: 1_000_000_000, name: "billion" },
    { value: 1_000_000, name: "million" },
    { value: 1000, name: "thousand" },
  ];

  let remainder = number;
  const parts: string[] = [];

  for (const scale of scales) {
    if (remainder >= scale.value) {
      const amount = Math.floor(remainder / scale.value);

      parts.push(
        convertBelowThousand(amount) + " " + scale.name
      );

      remainder %= scale.value;
    }
  }

  if (remainder > 0) {
    parts.push(convertBelowThousand(remainder));
  }

  return parts.join(" ");
}

export default function NumberBalloons({
  minNumber,
  maxNumber,
  difficulty,
  onBack,
}: GameSettings & { onBack: () => void }) {
  const handledMissesRef = useRef<Set<number>>(new Set());
  const popTimers = useRef(new Set<number>());

  const [audioUnavailableFor, setAudioUnavailableFor] = useState<number | null>(null);
  const [pronunciation] = useState(createPronunciationPlayer);
  const speakNumber = useCallback((number: number) => {
    void pronunciation.play(numberToWords(number), "en-US", 0.85).then(result => {
      if (result !== "cancelled") setAudioUnavailableFor(result === "unavailable" ? number : null);
    });
  }, [pronunciation]);

  const [gameStarted, setGameStarted] = useState(false);
  const [gameOver, setGameOver] = useState(false);

  const [balloons, setBalloons] = useState<Balloon[]>([]);
  const [explodingBalloons, setExplodingBalloons] = useState<number[]>([]);
  const [confettiBalloons, setConfettiBalloons] = useState<number[]>([]);

  const [score, setScore] = useState(0);
  const [mistakes, setMistakes] = useState(0);
  const [targetNumber, setTargetNumber] = useState(23);

  const balloonsRef = useRef<Balloon[]>([]);
  const nextBalloonId = useRef(0);

  const groupNumber = useRef(0);
  const groupPosition = useRef(0);
  const targetPosition = useRef(0);

  const lastTargetPosition = useRef<number | null>(null);
  const lastTargetColor = useRef<number | null>(null);

  const generateRandomNumber = useCallback(() => {
    return (
      Math.floor(Math.random() * (maxNumber - minNumber + 1)) +
      minNumber
    );
  }, [minNumber, maxNumber]);

  const generateOtherNumber = useCallback((target: number) => {
    const availableCount = maxNumber - minNumber;

    let number =
      Math.floor(Math.random() * availableCount) + minNumber;

    if (number >= target) {
      number += 1;
    }

    return number;
  }, [minNumber, maxNumber]);

  const chooseColor = useCallback((isTarget: boolean) => {
    let colorIndex = Math.floor(
      Math.random() * balloonColors.length
    );

    if (isTarget && lastTargetColor.current !== null) {
      while (colorIndex === lastTargetColor.current) {
        colorIndex = Math.floor(
          Math.random() * balloonColors.length
        );
      }
    }

    if (isTarget) {
      lastTargetColor.current = colorIndex;
    }

    return colorIndex;
  }, []);

  const choosePosition = useCallback((isTarget: boolean) => {
    const existingPositions = balloonsRef.current.map(
      (balloon) => balloon.left
    );

    let bestPosition = 50;
    let bestScore = -1;

    for (let attempt = 0; attempt < 100; attempt++) {
      const candidate = Math.random() * 84 + 8;

      const distances = existingPositions.map(
        (position) => Math.abs(position - candidate)
      );

      const nearestBalloon =
        distances.length > 0 ? Math.min(...distances) : 100;

      const targetDistance =
        isTarget && lastTargetPosition.current !== null
          ? Math.abs(candidate - lastTargetPosition.current)
          : 100;

      const positionScore = Math.min(
        nearestBalloon,
        targetDistance
      );

      if (positionScore > bestScore) {
        bestScore = positionScore;
        bestPosition = candidate;
      }

      if (
        nearestBalloon >= 10 &&
        (!isTarget || targetDistance >= 12)
      ) {
        bestPosition = candidate;
        break;
      }
    }

    if (isTarget) {
      lastTargetPosition.current = bestPosition;
    }

    return bestPosition;
  }, []);

  const createBalloon = useCallback((
    number: number,
    isTarget: boolean
  ): Balloon => {
    const balloon: Balloon = {
      id: nextBalloonId.current,
      number,
      left: choosePosition(isTarget),
      duration:
       Math.random() * 4 +
      (difficulty === "easy" ? 10 : difficulty === "medium" ? 9.5 : 9),
      colorIndex: chooseColor(isTarget),
        isTarget,
    };

    nextBalloonId.current += 1;

    return balloon;
  }, [choosePosition, chooseColor, difficulty]);

  const updateBalloons = useCallback((nextBalloons: Balloon[]) => {
    balloonsRef.current = nextBalloons;
    setBalloons(nextBalloons);
  }, []);

  const clearPopTimers = useCallback(() => {
    for (const timer of popTimers.current) window.clearTimeout(timer);
    popTimers.current.clear();
  }, []);

  const startGame = useCallback(() => {
    clearPopTimers();
    handledMissesRef.current.clear();
    const newTarget = generateRandomNumber();

    nextBalloonId.current = 0;

    groupNumber.current = 0;
    groupPosition.current = 0;
    targetPosition.current = Math.floor(Math.random() * 6);

    lastTargetPosition.current = null;
    lastTargetColor.current = null;

    updateBalloons([]);
    setExplodingBalloons([]);
    setConfettiBalloons([]);
    setTargetNumber(newTarget);
    setScore(0);
    setMistakes(0);
    setGameOver(false);
    setGameStarted(true);
  }, [clearPopTimers, generateRandomNumber, updateBalloons]);

  // Cache Components preserve hidden pages. Invalidate the old round before
  // a cached play route is shown again (including browser Back/Forward).
  useLayoutEffect(() => {
    return () => {
      clearPopTimers();
      setGameStarted(false);
    };
  }, [clearPopTimers]);

  // Random targets are generated on the client after hydration and on each
  // activation, rather than while rendering server HTML.
  useEffect(() => {
    const timer = window.setTimeout(startGame, 0);
    return () => window.clearTimeout(timer);
  }, [startGame]);

  // Automatically speak the target number in Hard mode.
useEffect(() => {
  if (
    !gameStarted ||
    gameOver ||
    difficulty !== "hard"
  ) {
    return;
  }

  const speechTimer = window.setTimeout(() => {
    speakNumber(targetNumber);
  }, 500);

  return () => {
    window.clearTimeout(speechTimer);

    pronunciation.stop();
  };
}, [gameStarted, gameOver, difficulty, targetNumber, pronunciation, speakNumber]);

  useEffect(() => {
    if (!gameStarted || gameOver) return;

    const timer = setInterval(() => {
      const currentBalloons = balloonsRef.current;

      if (currentBalloons.length >= 12) return;

      const currentGroup = groupNumber.current;
      const currentPosition = groupPosition.current;

      const includeTarget =
        currentGroup % 2 === 0 &&
        currentPosition === targetPosition.current;

      const number = includeTarget
        ? targetNumber
        : generateOtherNumber(targetNumber);

      const newBalloon = createBalloon(number, includeTarget);

      updateBalloons([...currentBalloons, newBalloon]);

      groupPosition.current += 1;

      if (groupPosition.current >= 6) {
        groupPosition.current = 0;
        groupNumber.current += 1;

        if (groupNumber.current % 2 === 0) {
          targetPosition.current = Math.floor(
            Math.random() * 6
          );
        }
      }
    }, 2000);

    return () => clearInterval(timer);
  }, [gameStarted, gameOver, targetNumber, generateOtherNumber, createBalloon, updateBalloons]);

  function removeBalloon(id: number) {
    const nextBalloons = balloonsRef.current.filter(
      (balloon) => balloon.id !== id
    );

    updateBalloons(nextBalloons);
  }


function handleBalloonMiss(balloon: Balloon) {
  if (
    gameOver ||
    handledMissesRef.current.has(balloon.id)
  ) {
    return;
  }

  handledMissesRef.current.add(balloon.id);

  if (
    balloon.isTarget &&
    balloon.number === targetNumber
  ) {
    const nextMistakes = mistakes + 1;

    setMistakes(nextMistakes);

    if (nextMistakes >= 3) {
      setGameOver(true);
    }
  }

  removeBalloon(balloon.id);
}


  function finishBalloonPop(id: number) {
    if (confettiBalloons.includes(id)) {
      const timer = window.setTimeout(() => {
        popTimers.current.delete(timer);
        setConfettiBalloons((previous) =>
          previous.filter((balloonId) => balloonId !== id)
        );

        setExplodingBalloons((previous) =>
          previous.filter((balloonId) => balloonId !== id)
        );

        removeBalloon(id);
      }, 900);
      popTimers.current.add(timer);
    } else {
      setExplodingBalloons((previous) =>
        previous.filter((balloonId) => balloonId !== id)
      );

      removeBalloon(id);
    }
  }

  function handleBalloonClick(balloon: Balloon) {
    if (
      gameOver ||
      explodingBalloons.includes(balloon.id)
    ) {
      return;
    }

    setExplodingBalloons((previous) => [
      ...previous,
      balloon.id,
    ]);

    if (balloon.number === targetNumber) {
      const newTarget = generateRandomNumber();

      setScore(
        (previousScore) =>
          previousScore + difficultyPoints[difficulty]
      );

      setTargetNumber(newTarget);

      setConfettiBalloons((previous) => [
        ...previous,
        balloon.id,
      ]);

      lastTargetPosition.current = null;
      lastTargetColor.current = null;

      const targetBalloon = createBalloon(newTarget, true);

      updateBalloons([
        ...balloonsRef.current,
        targetBalloon,
      ]);

      groupNumber.current = 0;
      groupPosition.current = 0;
      targetPosition.current = Math.floor(Math.random() * 6);
    } else {
      const nextMistakes = mistakes + 1;
      setMistakes(nextMistakes);

      if (nextMistakes >= 3) {
        setGameOver(true);
      }
    }
  }

  const targetPrompt =
    difficulty === "easy"
      ? `${targetNumber}`
      : difficulty === "medium"
        ? `${numberToWords(targetNumber)}`
        : "Click Here";

  if (!gameStarted) {
    return <p role="status" className="py-8 text-center">Loading game...</p>;
  }

  return (
    <GamePage
      difficulty={difficulty}
      score={score}
      mistakes={mistakes}
      gameOver={gameOver}
      targetNumber={targetNumber}
      balloons={balloons}
      explodingBalloons={explodingBalloons}
      confettiBalloons={confettiBalloons}
      targetPrompt={targetPrompt}
      audioUnavailable={difficulty === "hard" && audioUnavailableFor === targetNumber}
      speakTarget={() => speakNumber(targetNumber)}
      startGame={startGame}
      onBack={onBack}
      removeBalloon={removeBalloon}
      handleBalloonMiss={handleBalloonMiss}
      finishBalloonPop={finishBalloonPop}
      handleBalloonClick={handleBalloonClick}
    />
  );
}
