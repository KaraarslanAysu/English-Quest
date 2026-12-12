const publicStoragePrefix = "/storage/v1/object/public/";

function getStorageOrigin(supabaseUrl: string | undefined): URL | null {
  if (!supabaseUrl) return null;

  try {
    const url = new URL(supabaseUrl);
    // Only the configured HTTPS project may use the server-side image optimizer.
    if (url.protocol !== "https:" || url.username || url.password) return null;
    return url;
  } catch {
    return null;
  }
}

export function getPublicStorageImagePatterns(supabaseUrl: string | undefined) {
  const origin = getStorageOrigin(supabaseUrl);
  if (!origin) return [];

  return [{
    protocol: "https" as const,
    hostname: origin.hostname,
    port: origin.port,
    pathname: `${publicStoragePrefix}**`,
    search: "",
  }];
}

export function canOptimizeGameImage(src: string, supabaseUrl: string | undefined): boolean {
  if (src.startsWith("/") && !src.startsWith("//")) return true;

  const origin = getStorageOrigin(supabaseUrl);
  if (!origin) return false;

  try {
    const url = new URL(src);
    return url.origin === origin.origin &&
      !url.username && !url.password &&
      url.pathname.startsWith(publicStoragePrefix) &&
      url.pathname.length > publicStoragePrefix.length &&
      !url.search && !url.hash;
  } catch {
    return false;
  }
}
