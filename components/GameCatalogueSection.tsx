import { headers } from 'next/headers';
import { connection } from 'next/server';
import GameCatalog from '@/components/GameCatalog';
import type { CatalogGame } from '@/lib/game-categories';
import { localPreviewCoverSource } from '@/lib/game-image-sources';
import { supabase } from '@/lib/supabase';

const localMemoryQuest: CatalogGame = {
  id: 'memory-quest',
  slug: 'memory-quest',
  title: 'Memory Quest',
  description: "Match English words with pictures and unlock the library's treasures.",
  categories: ['Vocabulary'],
  topics: ['General English'],
  game_types: ['Memory'],
  color: '#efe3f6',
  image_url: '/englishquest/memory-quest/cover.webp',
  icon: null,
  href: '/games/memory-quest',
  coming_soon: false,
};

export default async function GamesSection() {
  await connection();
  const { data: games, error } = await supabase
    .from("games")
    .select("id, slug, title, description, categories, topics, game_types, color, image_url, icon, href, coming_soon")
    .eq("is_active", true)
    .neq("slug", "the-escape")
    .neq("slug", "the-escape-2")
    .order("sort_order", { ascending: true });
  if (error) console.error("Games fetch error:", error.message);
  const localPreview = process.env.NODE_ENV === 'development'
    && /^127\.0\.0\.1(?::\d+)?$/.test((await headers()).get('host') ?? '');
  const catalog = ((games ?? []) as CatalogGame[]).map(game => localPreview && game.image_url
    ? { ...game, image_url: localPreviewCoverSource(game.image_url, process.env.NEXT_PUBLIC_SUPABASE_URL) }
    : game);
  const includeMemoryQuest = localPreview && !catalog.some(game => game.slug === localMemoryQuest.slug);
  return error && !includeMemoryQuest ? (
    <p role="alert" className="eqh-notice">Games could not be loaded. Please refresh the page to try again.</p>
  ) : <>
      {error && <p role="alert" className="eqh-notice">The full game catalogue could not be loaded.</p>}
      <GameCatalog games={includeMemoryQuest ? [...catalog, localMemoryQuest] : catalog} />
    </>;
}
