import GameSessionBoundary from "@/components/game/GameSessionBoundary";
import HousePartsGame from "@/games/house-parts/HousePartGame";

export default function HousePartsPage() {
  return (
    <GameSessionBoundary>
      <HousePartsGame />
    </GameSessionBoundary>
  );
}
