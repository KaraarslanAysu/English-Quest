import GameSessionBoundary from '@/components/game/GameSessionBoundary';
import VocabularyTopic from '@/learning/vocabulary-topics/VocabularyTopic';

export default function DaysPage() {
  return <GameSessionBoundary><VocabularyTopic topic="days" /></GameSessionBoundary>;
}
