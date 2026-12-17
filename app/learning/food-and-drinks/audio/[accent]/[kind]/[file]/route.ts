import { foodItems } from '@/learning/food-and-drinks/content';
import { serveLocalPracticeAudio } from '@/learning/shared/local-practice-audio';

export function GET(request: Request, context: RouteContext<'/learning/food-and-drinks/audio/[accent]/[kind]/[file]'>) {
  return serveLocalPracticeAudio(request, context.params, 'food-and-drinks', foodItems);
}
