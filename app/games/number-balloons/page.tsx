"use client";

import { createGameSessionId } from "@/lib/game-session-id";

import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import GameSessionBoundary from "@/components/game/GameSessionBoundary";
import StartPage from "@/games/number-balloons/StartPage";
import {
  isValidRange,
  playPath,
  readSettings,
  registerLaunch,
  settingsHref,
  setupPath,
  type GameSettings,
} from "@/games/number-balloons/navigation";

function Setup({ initial }: { initial: GameSettings }) {
  const router = useRouter();
  const [settings, setSettings] = useState(initial);

  function startGame() {
    if (!isValidRange(settings.minNumber, settings.maxNumber)) return;

    const session = createGameSessionId();
    registerLaunch(session);
    // Save the chosen settings in the existing history entry for browser Back.
    window.history.replaceState(null, "", settingsHref(setupPath, settings));
    router.push(settingsHref(playPath, settings, session));
  }

  return (
    <StartPage
      {...settings}
      setDifficulty={(difficulty) => setSettings((current) => ({ ...current, difficulty }))}
      setMinNumber={(minNumber) => setSettings((current) => ({ ...current, minNumber }))}
      setMaxNumber={(maxNumber) => setSettings((current) => ({ ...current, maxNumber }))}
      startGame={startGame}
    />
  );
}

function SetupContent() {
  const params = useSearchParams();
  const settings = readSettings(params);
  return (
    <GameSessionBoundary preserveOnBack>
      <Setup key={settingsHref(setupPath, settings)} initial={settings} />
    </GameSessionBoundary>
  );
}

export default function NumberBalloonsPage() {
  return (
    <div>
      <Suspense fallback={<p role="status" className="py-8 text-center">Loading game...</p>}>
        <SetupContent />
      </Suspense>
    </div>
  );
}
