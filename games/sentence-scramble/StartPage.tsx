
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import PaperGameStart from "@/components/game/PaperGameStart";

type Difficulty = "easy" | "medium" | "hard";

export default function SentenceScrambleStartPage() {
  const router = useRouter();

  const [selectedDifficulty, setSelectedDifficulty] =
    useState<Difficulty>("easy");

  const startSoloMode = () => {
    router.push(
      `/games/sentence-scramble/solo?difficulty=${selectedDifficulty}`
    );
  };

  const openTeacherMode = () => {
    router.push("/games/sentence-scramble/teacher");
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
