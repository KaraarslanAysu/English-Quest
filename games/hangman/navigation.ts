import type { Difficulty } from "./types";

export const setupPath = "/games/hangman";
export const soloPath = `${setupPath}/solo`;
export const teacherPath = `${setupPath}/teacher`;

// A launch belongs to this tab, not to an arbitrary or bookmarked game URL.
let lastLaunch: { path: string; session: string } | null = null;

export function launchHref(path: typeof soloPath | typeof teacherPath, session: string, difficulty?: Difficulty) {
  lastLaunch = { path, session };
  const params = new URLSearchParams();
  if (path === soloPath && difficulty) params.set("difficulty", difficulty);
  params.set("session", session);
  return `${path}?${params.toString()}`;
}

export function returnToSetup(
  router: { back: () => void; replace: (href: string) => void },
  path: typeof soloPath | typeof teacherPath,
  session: string | null,
) {
  if (session && lastLaunch?.session === session && lastLaunch.path === path) {
    router.back();
  } else {
    // Direct links or reloads may not have a setup entry in their history.
    router.replace(setupPath);
  }
}
