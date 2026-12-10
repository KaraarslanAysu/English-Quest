-- Add game catalog facets to an existing EnglishQuest database.
-- Existing rows, descriptions, URLs, RLS policies and legacy category are preserved.
BEGIN;
ALTER TABLE public.games
  ADD COLUMN IF NOT EXISTS categories text[] DEFAULT ARRAY[]::text[],
  ADD COLUMN IF NOT EXISTS topics text[] DEFAULT ARRAY[]::text[],
  ADD COLUMN IF NOT EXISTS game_types text[] DEFAULT ARRAY[]::text[];

-- Seed only missing/empty values; existing non-empty assignments are preserved.
UPDATE public.games AS g
SET categories = CASE WHEN COALESCE(cardinality(g.categories), 0) = 0 THEN seed.categories ELSE g.categories END,
    topics = CASE WHEN COALESCE(cardinality(g.topics), 0) = 0 THEN seed.topics ELSE g.topics END,
    game_types = CASE WHEN COALESCE(cardinality(g.game_types), 0) = 0 THEN seed.game_types ELSE g.game_types END
FROM (VALUES
  ('number-balloons', ARRAY['Listening','Vocabulary'], ARRAY['Numbers'], ARRAY['Arcade']),
  ('hangman', ARRAY['Vocabulary','Writing & Spelling'], ARRAY['General English'], ARRAY['Guessing']),
  ('house-parts', ARRAY['Vocabulary'], ARRAY['House & Rooms'], ARRAY['Exploration']),
  ('sentence-scramble', ARRAY['Grammar'], ARRAY['Sentence Structure'], ARRAY['Puzzle']),
  ('who-is-it', ARRAY['Vocabulary','Reading'], ARRAY['People'], ARRAY['Guessing'])
) AS seed(slug, categories, topics, game_types)
WHERE g.slug = seed.slug
  AND (COALESCE(cardinality(g.categories), 0) = 0 OR COALESCE(cardinality(g.topics), 0) = 0 OR COALESCE(cardinality(g.game_types), 0) = 0);
-- The Escape / The Escape2 remain unchanged (empty facet arrays for new columns).
COMMIT;

SELECT title, slug, categories, topics, game_types, coming_soon, is_active
FROM public.games ORDER BY sort_order;
