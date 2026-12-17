import { readFile } from 'node:fs/promises';
import { join } from 'node:path';

export async function serveLocalPracticeAudio(
  request: Request,
  params: Promise<{ accent: string; kind: string; file: string }>,
  topic: string,
  items: readonly { id: string }[],
) {
  if (process.env.NODE_ENV !== 'development' || request.headers.get('host')?.split(':')[0] !== '127.0.0.1') {
    return new Response(null, { status: 404 });
  }

  const { accent, kind, file } = await params;
  if ((accent !== 'en-GB' && accent !== 'en-US') ||
      (kind !== 'words' && kind !== 'phrases') ||
      !items.some(item => file === `${item.id}.mp3`)) {
    return new Response(null, { status: 404 });
  }

  const path = join(process.cwd(), '.eq-local/azure-speech/generated', topic, accent, kind, file);
  const bytes = await readFile(path).catch(() => undefined);
  if (!bytes) return new Response(null, { status: 404 });

  return new Response(Uint8Array.from(bytes), {
    headers: {
      'Content-Type': 'audio/mpeg',
      'Content-Length': String(bytes.length),
      'Cache-Control': 'private, no-store',
    },
  });
}
