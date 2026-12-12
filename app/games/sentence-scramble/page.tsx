import GameSessionBoundary from "@/components/game/GameSessionBoundary";
import SentenceScrambleGame from "@/games/sentence-scramble/StartPage";

export default function SentenceScramblePage() {
  return (
    <GameSessionBoundary preserveOnBack>
      <SentenceScrambleGame />
    </GameSessionBoundary>
  );
}
