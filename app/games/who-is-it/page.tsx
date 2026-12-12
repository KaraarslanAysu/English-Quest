import GameSessionBoundary from "@/components/game/GameSessionBoundary";
import WhoIsItGame from "@/games/who-is-it/WhoIsItGame";

export default function WhoIsItPage() {
  return (
    <GameSessionBoundary>
      <WhoIsItGame />
    </GameSessionBoundary>
  );
}
