import { getLocalPreviewCoverUrl } from '@/lib/game-image-sources';

const imageTypes = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/gif']);

export async function GET(request: Request, context: RouteContext<'/api/preview-game-cover/[file]'>) {
  if (process.env.NODE_ENV !== 'development' || !/^127\.0\.0\.1(?::\d+)?$/.test(request.headers.get('host') ?? '')) {
    return new Response(null, { status: 404 });
  }

  const { file } = await context.params;
  const source = getLocalPreviewCoverUrl(file, process.env.NEXT_PUBLIC_SUPABASE_URL);
  if (!source) return new Response(null, { status: 404 });

  const upstream = await fetch(source, { redirect: 'error', signal: AbortSignal.timeout(5000) }).catch(() => undefined);
  if (!upstream) return new Response(null, { status: 502 });
  const type = upstream.headers.get('Content-Type');
  if (!upstream.ok || !type || !imageTypes.has(type)) {
    await upstream.body?.cancel();
    return new Response(null, { status: upstream.status === 404 ? 404 : 502 });
  }

  return new Response(upstream.body, {
    headers: {
      'Content-Type': type,
      'Cache-Control': 'private, max-age=300',
      'X-Content-Type-Options': 'nosniff',
    },
  });
}
