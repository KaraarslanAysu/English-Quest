import { connection } from 'next/server';
import GameCatalog from '@/components/GameCatalog';
import type { CatalogGame } from '@/lib/game-categories';
import { supabase } from '@/lib/supabase';

export default async function GamesSection() {
  await connection();
  const { data: games, error } = await supabase
    .from("games")
    .select("id, slug, title, description, categories, topics, game_types, color, image_url, icon, href, coming_soon")
    .eq("is_active", true)
    .order("sort_order", { ascending: true });
  if (error) console.error("Games fetch error:", error.message);
  return error ? (
    <p role="alert" className="eqh-notice">Games could not be loaded. Please refresh the page to try again.</p>
  ) : <GameCatalog games={(games ?? []) as CatalogGame[]} />;
}
