export const setupPath = "/games/sentence-scramble";
export const soloPath = `${setupPath}/solo`;
export const teacherPath = `${setupPath}/teacher`;

// Track launches in this tab so direct links always have a safe Back destination.
let lastLaunch: string | null = null;

export function launchHref(path: typeof soloPath | typeof teacherPath, session: string, difficulty?: string) {
  lastLaunch = session;
  const params = new URLSearchParams();
  if (path === soloPath && difficulty) params.set("difficulty", difficulty);
  params.set("session", session);
  return `${path}?${params.toString()}`;
}

export function wasLaunchedFromSetup(session: string | null) {
  return session !== null && session === lastLaunch;
}

export function teacherHref(session: string | null, play?: string) {
  const params = new URLSearchParams();
  if (session) params.set("session", session);
  if (play) params.set("play", play);
  return params.size ? `${teacherPath}?${params.toString()}` : teacherPath;
}
