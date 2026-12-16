import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import type { NextRequest } from 'next/server';
import { numbers } from '@/learning/numbers/content';

export async function GET(request: NextRequest, context: RouteContext<'/learning/numbers/audio/[accent]/[kind]/[file]'>) {
  if (process.env.NODE_ENV !== 'development' || request.headers.get('host')?.split(':')[0] !== '127.0.0.1') {
    return new Response(null, { status: 404 });
  }

  const { accent, kind, file } = await context.params;
  if ((accent !== 'en-GB' && accent !== 'en-US') ||
      (kind !== 'words' && kind !== 'phrases') ||
      !numbers.some(item => file === `${item.id}.mp3`)) {
    return new Response(null, { status: 404 });
  }

  const path = join(process.cwd(), '.eq-local/azure-speech/generated/numbers', accent, kind, file);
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
