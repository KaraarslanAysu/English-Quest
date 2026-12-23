const publicStoragePrefix = "/storage/v1/object/public/";
const previewCoverPrefix = `${publicStoragePrefix}game-covers/preview/`;

export function getLocalPreviewCoverUrl(file: string, origin: string | undefined) {
  if (!origin || !/^http:\/\/127\.0\.0\.1:(56621|56721)\/?$/.test(origin)) return;
  if (!/^[a-f0-9]{64}\.(jpg|png|webp|gif)$/.test(file)) return;
  return new URL(previewCoverPrefix + file, origin).href;
}

export function localPreviewCoverSource(src: string, origin: string | undefined) {
  const file = src.slice(src.lastIndexOf('/') + 1);
  return getLocalPreviewCoverUrl(file, origin) === src ? '/api/preview-game-cover/' + file : src;
}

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
