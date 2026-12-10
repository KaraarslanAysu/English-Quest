import type { Difficulty } from "./types";

export type GameSettings = {
  difficulty: Difficulty;
  minNumber: number;
  maxNumber: number;
};

export const setupPath = "/games/number-balloons";
export const playPath = `${setupPath}/play`;

export const defaultSettings: GameSettings = {
  difficulty: "easy",
  minNumber: 1,
  maxNumber: 100,
};

export function isValidRange(min: number, max: number) {
  return Number.isSafeInteger(min) && Number.isSafeInteger(max) && min >= 0 && min < max;
}

export function readSettings(params: Pick<URLSearchParams, "get">): GameSettings {
  const selected = params.get("difficulty");
  const difficulty = selected === "medium" || selected === "hard" ? selected : "easy";
  const min = params.get("min");
  const max = params.get("max");
  const minNumber = min === null || min.trim() === "" ? defaultSettings.minNumber : Number(min);
  const maxNumber = max === null || max.trim() === "" ? defaultSettings.maxNumber : Number(max);

  return isValidRange(minNumber, maxNumber)
    ? { difficulty, minNumber, maxNumber }
    : { ...defaultSettings, difficulty };
}

export function settingsHref(path: typeof setupPath | typeof playPath, settings: GameSettings, session?: string) {
  const params = new URLSearchParams({
    difficulty: settings.difficulty,
    min: String(settings.minNumber),
    max: String(settings.maxNumber),
  });
  if (path === playPath && session) params.set("session", session);
  return `${path}?${params.toString()}`;
}

// A fresh session identifies launches made in this tab, so Back can use the
// existing history entry instead of pushing a duplicate setup page.
let lastLaunch: string | null = null;

export function registerLaunch(session: string) {
  lastLaunch = session;
}

export function wasLaunchedFromSetup(session: string | null) {
  return session !== null && session === lastLaunch;
}
