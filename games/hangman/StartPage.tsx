
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import PaperGameStart from "@/components/game/PaperGameStart";
import HangmanDrawing from "./HangmanDrawing";
import { launchHref, soloPath, teacherPath } from "./navigation";

type Difficulty = "easy" | "medium" | "hard";

export default function StartPage() {
  const router = useRouter();

  const [selectedDifficulty, setSelectedDifficulty] =
    useState<Difficulty>("easy");

  const startSoloMode = () => {
    router.push(launchHref(soloPath, crypto.randomUUID(), selectedDifficulty));
  };

  const openTeacherMode = () => {
    router.push(launchHref(teacherPath, crypto.randomUUID()));
  };

  return (
    <PaperGameStart
      title="Hangman!"
      subtitle="Learn English, one word at a time!"
      teacherDescription="Create a game with your own word."
      footerMessage="Every game is a new chance to learn!"
      footerIllustration={<div className="h-24 w-20 opacity-90"><HangmanDrawing wrongGuesses={0} /></div>}
      selectedDifficulty={selectedDifficulty}
      setSelectedDifficulty={setSelectedDifficulty}
      startSoloMode={startSoloMode}
      openTeacherMode={openTeacherMode}
    />
  );
}
