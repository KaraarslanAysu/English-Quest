export function localAuthOrigin() {
  const origin = process.env.EQ_LOCAL_AUTH_ORIGIN;
  if (process.env.NODE_ENV !== 'development' || !origin ||
      !/^http:\/\/127\.0\.0\.1:(56331|56431|56631|56731)$/.test(origin)) return null;

  const port = Number(new URL(origin).port) - 10;
  return process.env.NEXT_PUBLIC_SUPABASE_URL === `http://127.0.0.1:${port}` ? origin : null;
}

export function localAuthCookie(origin: string, name: string) {
  return `eq-${new URL(origin).port}-${name}`;
}
