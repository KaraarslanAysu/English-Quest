"use client";

import Image, { type ImageProps } from "next/image";
import { useState } from "react";
import { canOptimizeGameImage } from "@/lib/game-image-sources";

type GameImageProps = Omit<ImageProps, "src" | "unoptimized" | "onError"> & {
  src: string;
};

export default function GameImage({ src, alt, ...props }: GameImageProps) {
  const [failedSource, setFailedSource] = useState<string | null>(null);
  const unoptimized = failedSource === src ||
    !canOptimizeGameImage(src, process.env.NEXT_PUBLIC_SUPABASE_URL);

  // Existing content URLs outside the allowlist remain directly loadable.
  // Retry the original asset if the optimizer fails, without a retry loop.
  return (
    <Image
      {...props}
      src={src}
      alt={alt}
      unoptimized={unoptimized}
      onError={unoptimized ? undefined : () => setFailedSource(src)}
    />
  );
}
