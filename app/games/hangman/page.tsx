import GameSessionBoundary from "@/components/game/GameSessionBoundary";
import Hangman from "@/games/hangman/StartPage";

export default function HangmanPage() {
  return (
    <GameSessionBoundary preserveOnBack>
      <Hangman />
    </GameSessionBoundary>
  );
}
