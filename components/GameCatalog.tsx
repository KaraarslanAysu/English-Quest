"use client";

import Link from "next/link";
import { useState } from "react";
import NumberBalloonsPreview from "@/components/NumberBalloonsPreview";
import { filterGames, getFacetCounts, getGameCategories, getGameLabels, type CatalogGame, type FacetOption, type GameFilters } from "@/lib/game-categories";

const PAGE_SIZE = 12;

const cardDescriptions: Partial<Record<string, string>> = {
  hangman: 'Guess hidden words to practise spelling in Solo or Teacher Mode.',
  'house-parts': 'Explore the rooms of a house and name everyday objects.',
  'sentence-scramble': 'Build sentences from shuffled words in Solo or Teacher Mode.',
  'who-is-it': 'Practise describing people as you ask questions and rule out suspects.',
};

function GameCard({ game }: { game: CatalogGame }) {
  const topics = getGameLabels(game, "topics");
  const types = getGameLabels(game, "game_types");
  const cardClass = `eq-card eqh-gameCard ${game.coming_soon ? "eqh-coming" : "eq-card--interactive"}`;
  const content = (
    <>
      <div className="eqh-cover" style={{ backgroundColor: game.color ?? "#F3F0F8" }}>
        {game.image_url ? (
          // Existing Supabase-managed covers may use external image hosts.
          // eslint-disable-next-line @next/next/no-img-element
          <img src={game.image_url} alt="" loading="lazy" />
        ) : game.slug === "number-balloons" ? (
          <NumberBalloonsPreview />
        ) : (
          <span className="eqh-fallbackIcon" aria-hidden="true">{game.icon ?? "🎮"}</span>
        )}
      </div>
      <div className="eqh-gameInfo">
        <div className="eqh-tags">{getGameCategories(game).map(category => <span key={category} className="eq-tag eqh-tag">{category}</span>)}</div>
        <h3>{game.title}</h3>
        <p>{cardDescriptions[game.slug] ?? game.description}</p>
        {(topics.length > 0 || types.length > 0) && <div className="eqh-meta">{[...topics, ...types].join(" · ")}</div>}
        <span className={`eq-btn eq-btn--block ${game.coming_soon ? "eq-feedback--unavailable" : "eq-btn--secondary"} eqh-play`}>{game.coming_soon ? "Coming soon" : <><span aria-hidden="true">▶</span> Play</>}</span>
      </div>
    </>
  );
  return game.coming_soon ? <article className={cardClass}>{content}</article> : <Link href={game.href} className={cardClass}>{content}</Link>;
}

function FacetSelect({ label, allLabel, options, value, onChange }: {
  label: string;
  allLabel: string;
  options: FacetOption[];
  value: string | null;
  onChange: (value: string | null) => void;
}) {
  return (
    <label className="eq-field eqh-facet">
      {label}
      <select className="eq-control" value={value ?? ""} onChange={(event) => onChange(event.target.value || null)}>
        <option value="">{allLabel}</option>
        {options.map(option => <option key={option.key} value={option.key}>{option.label}</option>)}
      </select>
    </label>
  );
}

export default function GameCatalog({ games }: { games: CatalogGame[] }) {
  const [filters, setFilters] = useState<GameFilters>({});
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const categories = getFacetCounts(games, "categories");
  const topics = getFacetCounts(games, "topics");
  const types = getFacetCounts(games, "game_types");
  const activeCategory = categories.some(option => option.key === filters.categories) ? filters.categories! : null;
  const activeTopic = topics.some(option => option.key === filters.topics) ? filters.topics! : null;
  const activeType = types.some(option => option.key === filters.game_types) ? filters.game_types! : null;
  const filtered = filterGames(games, { categories: activeCategory, topics: activeTopic, game_types: activeType });
  const shown = filtered.slice(0, visibleCount);
  const hasFilters = Boolean(activeCategory || activeTopic || activeType);
  const options = [{ key: null, label: "All Games", count: games.length }, ...categories];

  function selectFacet(facet: keyof GameFilters, value: string | null) {
    setFilters(previous => ({ ...previous, [facet]: value }));
    setVisibleCount(PAGE_SIZE);
  }
  function resetFilters() {
    setFilters({});
    setVisibleCount(PAGE_SIZE);
  }

  return (
    <div>
      {games.length > 0 && (
        <>
          <div className="eqh-filterPanel">
            <div role="group" aria-label="Filter games by category" className="eqh-categoryRow">
              {options.map(option => <button key={option.key ?? "all"} type="button" aria-pressed={activeCategory === option.key} onClick={() => selectFacet("categories", option.key)} className="eq-chip eqh-chip">{option.label}<span className="eqh-count">{option.count}</span></button>)}
            </div>
            <div className="eqh-facetRow">
              {topics.length > 0 && <FacetSelect label="Topic" allLabel="All Topics" options={topics} value={activeTopic} onChange={value => selectFacet("topics", value)} />}
              {types.length > 0 && <FacetSelect label="Game Type" allLabel="All Types" options={types} value={activeType} onChange={value => selectFacet("game_types", value)} />}
              <button type="button" disabled={!hasFilters} onClick={resetFilters} className="eq-btn eq-btn--outline eqh-reset">Reset filters</button>
            </div>
          </div>
          <p role="status" className="eqh-resultCount">{filtered.length} {filtered.length === 1 ? "game" : "games"} found{shown.length < filtered.length ? ` · Showing ${shown.length}` : ""}</p>
        </>
      )}
      <div className="eqh-gameGrid">{shown.map(game => <GameCard key={game.id} game={game} />)}</div>
      {games.length === 0 && <p className="eqh-empty">No games available yet.</p>}
      {games.length > 0 && filtered.length === 0 && <div className="eqh-empty"><h3>No games found.</h3><p>Try another combination of filters.</p><button type="button" onClick={resetFilters} className="eq-btn eq-btn--outline eqh-more">Reset filters</button></div>}
      {shown.length < filtered.length && <button type="button" onClick={() => setVisibleCount(count => count + PAGE_SIZE)} className="eq-btn eq-btn--outline eqh-more">Show more games ({filtered.length - shown.length} remaining)</button>}
    </div>
  );
}
