import GameSessionBoundary from '@/components/game/GameSessionBoundary';
import MemoryQuest from '@/games/memory-quest/MemoryQuest';

export const metadata = { title: 'Memory Quest' };

export default function MemoryQuestPage() {
  return <GameSessionBoundary><MemoryQuest /></GameSessionBoundary>;
}
