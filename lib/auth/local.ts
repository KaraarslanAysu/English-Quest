export function localAuthOrigin() {
  const origin = process.env.EQ_LOCAL_AUTH_ORIGIN;
  if (process.env.NODE_ENV !== 'development' || !origin ||
      !/^http:\/\/127\.0\.0\.1:(56331|56431)$/.test(origin)) return null;

  const port = origin.endsWith(':56331') ? 56321 : 56421;
  return process.env.NEXT_PUBLIC_SUPABASE_URL === `http://127.0.0.1:${port}` ? origin : null;
}
