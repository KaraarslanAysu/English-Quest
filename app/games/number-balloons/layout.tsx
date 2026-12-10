import type { ReactNode } from "react";
import "@/games/number-balloons/number-balloons.css";

export default function NumberBalloonsLayout({ children }: { children: ReactNode }) {
  // Setup owns its padding; gameplay needs the full dynamic viewport height.
  return (
    <main className="relative min-h-dvh overflow-hidden bg-[radial-gradient(ellipse_at_15%_15%,rgba(190,184,218,0.65),transparent_42%),radial-gradient(ellipse_at_85%_25%,rgba(177,207,226,0.65),transparent_45%),radial-gradient(ellipse_at_50%_100%,rgba(213,196,222,0.55),transparent_50%),linear-gradient(135deg,#E5E4ED_0%,#DCE5ED_50%,#E9E1EB_100%)] text-[#303347]">
      {children}
    </main>
  );
}
