"use client";

import { Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import NumberBalloons from "@/games/number-balloons/NumberBalloons";
import {
  playPath,
  readSettings,
  settingsHref,
  setupPath,
  wasLaunchedFromSetup,
} from "@/games/number-balloons/navigation";

function PlayContent() {
  const router = useRouter();
  const params = useSearchParams();
  const settings = readSettings(params);
  const session = params.get("session");

  function backToSetup() {
    if (wasLaunchedFromSetup(session)) {
      router.back();
    } else {
      // Direct links and reloads must also have a safe return destination.
      router.replace(settingsHref(setupPath, settings));
    }
  }

  return (
    <NumberBalloons
      key={settingsHref(playPath, settings, session ?? undefined)}
      {...settings}
      onBack={backToSetup}
    />
  );
}

export default function NumberBalloonsPlayPage() {
  return (
    <Suspense fallback={<p role="status" className="py-8 text-center">Loading game...</p>}>
      <PlayContent />
    </Suspense>
  );
}
