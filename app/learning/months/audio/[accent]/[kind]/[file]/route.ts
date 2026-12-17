import { serveLocalPracticeAudio } from '@/learning/shared/local-practice-audio';
import { topicItems } from '@/learning/vocabulary-topics/content';

export function GET(request: Request, context: RouteContext<'/learning/months/audio/[accent]/[kind]/[file]'>) {
  return serveLocalPracticeAudio(request, context.params, 'months', topicItems.months);
}
