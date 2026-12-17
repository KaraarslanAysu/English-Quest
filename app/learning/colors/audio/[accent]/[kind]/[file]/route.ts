import { colors } from '@/learning/colors/content';
import { serveLocalPracticeAudio } from '@/learning/shared/local-practice-audio';

export function GET(request: Request, context: RouteContext<'/learning/colors/audio/[accent]/[kind]/[file]'>) {
  return serveLocalPracticeAudio(request, context.params, 'colors', colors);
}
