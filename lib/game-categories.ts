/** Display order only. Every game's labels come from Supabase, never its slug. */
export const GAME_CATEGORIES = [
  "Vocabulary", "Grammar", "Listening", "Speaking", "Reading", "Writing & Spelling",
] as const;

export type GameFacet = "categories" | "topics" | "game_types";
export type GameCategorySource = {
  slug: string;
  category?: string | null; // Legacy column; deliberately ignored by filters.
  categories?: string[] | null;
  topics?: string[] | null;
  game_types?: string[] | null;
};
export type CatalogGame = GameCategorySource & {
  id: string | number;
  title: string;
  description: string | null;
  color: string | null;
  image_url: string | null;
  icon: string | null;
  href: string;
  coming_soon: boolean | null;
};
export type GameFilters = Partial<Record<GameFacet, string | null>>;
export type FacetOption = { key: string; label: string; count: number };
const keyOf = (value: string) => value.trim().replace(/\s+/g, " ").toLowerCase();
const categoryOrder = new Map<string, number>(GAME_CATEGORIES.map((label, index) => [keyOf(label), index]));
const categoryNames = new Map<string, string>(GAME_CATEGORIES.map(label => [keyOf(label), label]));

/** Each array element is one label; do not infer labels from old data. */
export function getGameLabels(game: GameCategorySource, facet: GameFacet): string[] {
  const values = game[facet];
  if (!Array.isArray(values)) return [];
  const labels = new Map<string, string>();
  for (const value of values) {
    if (typeof value !== "string") continue;
    const clean = value.trim().replace(/\s+/g, " ");
    const key = keyOf(clean);
    if (!key || key === "all games" || key === "all topics" || key === "all types") continue;
    if (!labels.has(key)) labels.set(key, facet === "categories" ? categoryNames.get(key) ?? clean : clean);
  }
  return [...labels.values()];
}
export function getGameCategories(game: GameCategorySource): string[] {
  return getGameLabels(game, "categories");
}
export function getFacetCounts(games: readonly GameCategorySource[], facet: GameFacet): FacetOption[] {
  const counts = new Map<string, FacetOption>();
  for (const game of games) {
    for (const label of getGameLabels(game, facet)) {
      const key = keyOf(label);
      const existing = counts.get(key);
      if (existing) existing.count += 1;
      else counts.set(key, { key, label, count: 1 });
    }
  }
  return [...counts.values()].sort((a, b) => {
    const order = facet === "categories" ? (categoryOrder.get(a.key) ?? 100) - (categoryOrder.get(b.key) ?? 100) : 0;
    return order || a.label.localeCompare(b.label, "en");
  });
}
export function filterGames<T extends GameCategorySource>(games: readonly T[], filters: GameFilters = {}): T[] {
  const facets: GameFacet[] = ["categories", "topics", "game_types"];
  return games.filter(game => facets.every(facet => {
    const selected = filters[facet];
    return !selected || getGameLabels(game, facet).some(label => keyOf(label) === keyOf(selected));
  }));
}
