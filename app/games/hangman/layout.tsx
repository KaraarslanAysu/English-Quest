import type { ReactNode } from "react";
import { Charm } from "next/font/google";

// Preload the mobile fallback on entry to Hangman, before gameplay starts.
const letterFont = Charm({
  subsets: ["latin"],
  weight: "700",
  variable: "--hg-letter-font",
  display: "block",
  preload: true,
  adjustFontFallback: false,
});

export default function HangmanLayout({ children }: { children: ReactNode }) {
  // Inherit the font variable without adding a visual layout box.
  return <div className={`${letterFont.variable} contents`}>{children}</div>;
}
