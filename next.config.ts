import type { NextConfig } from "next";
import { getPublicStorageImagePatterns } from "./lib/game-image-sources";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: getPublicStorageImagePatterns(process.env.NEXT_PUBLIC_SUPABASE_URL),
  },
  experimental: {
    agentFeedback: true,
  },
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
