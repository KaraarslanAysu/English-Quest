import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { alphabet } from '@/learning/alphabet/content';
import { colors, label } from '@/learning/colors/content';
import { foodItems } from '@/learning/food-and-drinks/content';
import { numbers } from '@/learning/numbers/content';
import { topicItems, type TopicItem } from '@/learning/vocabulary-topics/content';
import alphabetRecordings from '@/lib/alphabet-pronunciation-manifest.json';
import { pronunciationKey } from '@/lib/pronunciation';

const paths = new Map<string, string[]>();

for (const accent of ['en-GB', 'en-US'] as const) {
  function add(text: string, path: string, kind: 'text' | 'letter' = 'text') {
    const key = pronunciationKey(text, accent, kind);
    if (key) paths.set(key, [...(paths.get(key) ?? []), path]);
  }

  const alphabetDir = `azure-speech/generated/alphabet/${accent}`;
  const { directory, extension } = alphabetRecordings[accent];
  for (const [letter, , word] of alphabet) {
    const id = letter.toLowerCase();
    add(letter, `${directory}/${id}.${extension}`, 'letter');
    add(letter, `${alphabetDir}/words/${id}.mp3`, 'letter');
    add(word, `${alphabetDir}/phrases/${id}.mp3`);
  }

  function addVocabulary(topic: string, id: string, word: string, phrase: string) {
    const prefix = `azure-speech/generated/${topic}/${accent}`;
    add(word, `${prefix}/words/${id}.mp3`);
    add(phrase, `${prefix}/phrases/${id}.mp3`);
  }

  for (const item of colors) addVocabulary('colors', item.id, label(item, accent), label(item, accent, 'example'));
  for (const item of numbers) addVocabulary('numbers', item.id, item.name, item.example);
  for (const item of foodItems) addVocabulary('food-and-drinks', item.id, item.name, item.example);
  for (const [topic, items] of Object.entries(topicItems)) {
    for (const item of items as TopicItem[]) {
      addVocabulary(topic, item.id, item[accent]?.word ?? item.word, item[accent]?.phrase ?? item.phrase);
    }
  }
}

export async function GET(request: Request, context: RouteContext<'/api/pronunciation/v1/[accent]/[kind]/[file]'>) {
  if (process.env.NODE_ENV !== 'development' || !/^127\.0\.0\.1(?::\d+)?$/.test(request.headers.get('host') ?? '')) {
    return new Response(null, { status: 404 });
  }

  const { accent, kind, file } = await context.params;
  for (const path of paths.get(`v1/${accent}/${kind}/${file}`) ?? []) {
    const bytes = await readFile(join(process.cwd(), '.eq-local', path)).catch(() => undefined);
    if (bytes) {
      return new Response(Uint8Array.from(bytes), {
        headers: {
          'Content-Type': path.endsWith('.wav') ? 'audio/wav' : 'audio/mpeg',
          'Cache-Control': 'private, max-age=300',
        },
      });
    }
  }
  return new Response(null, { status: 404 });
}
