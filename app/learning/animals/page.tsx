import GameSessionBoundary from '@/components/game/GameSessionBoundary';
import VocabularyTopic from '@/learning/vocabulary-topics/VocabularyTopic';

export default function AnimalsPage() {
  return <GameSessionBoundary><VocabularyTopic topic="animals" /></GameSessionBoundary>;
}
