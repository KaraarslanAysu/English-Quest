"use client";

import { Fragment, useLayoutEffect, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";

interface GameSessionBoundaryProps {
  children: ReactNode;
  preserveOnBack?: boolean;
}

/** Keeps transient game state out of a previously hidden route. */
export default function GameSessionBoundary({
  children,
  preserveOnBack = false,
}: GameSessionBoundaryProps) {
  const { bfcacheId } = useRouter();
  const [generation, setGeneration] = useState(0);

  // Cache Components keep inactive pages mounted via React Activity.
  // Reset the entire round, including child state and refs, on route exit.
  // Setup screens retain their selections on Back, but fresh navigation
  // receives a new route identity from the router.
  useLayoutEffect(() => {
    if (preserveOnBack) return;
    return () => setGeneration((current) => current + 1);
  }, [preserveOnBack]);

  return <Fragment key={`${bfcacheId}:${generation}`}>{children}</Fragment>;
}
