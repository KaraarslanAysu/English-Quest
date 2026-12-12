
"use client";

import { createGameSessionId } from "@/lib/game-session-id";

import { useState } from "react";
import { useRouter } from "next/navigation";
import PaperGameStart from "@/components/game/PaperGameStart";
import { launchHref, soloPath, teacherPath } from "./navigation";

type Difficulty = "easy" | "medium" | "hard";

export default function SentenceScrambleStartPage() {
  const router = useRouter();

  const [selectedDifficulty, setSelectedDifficulty] =
    useState<Difficulty>("easy");

  const startSoloMode = () => {
    router.push(
      launchHref(soloPath, createGameSessionId(), selectedDifficulty)
    );
  };

  const openTeacherMode = () => {
    router.push(launchHref(teacherPath, createGameSessionId()));
  };

  return (
    <PaperGameStart
      title="Sentence Scramble!"
      subtitle="Put the words in the right order!"
      teacherDescription="Create a game with your own sentence."
      footerMessage="Every sentence makes you smarter!"
      footerIllustration={<div className="text-6xl">🧩</div>}
      selectedDifficulty={selectedDifficulty}
      setSelectedDifficulty={setSelectedDifficulty}
      startSoloMode={startSoloMode}
      openTeacherMode={openTeacherMode}
    />
  );
}
