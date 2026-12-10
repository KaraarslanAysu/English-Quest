-- Restrict client roles to the read-only access required by the game platform.
-- Existing row-level security policies remain unchanged.
BEGIN;

REVOKE ALL PRIVILEGES ON TABLE
    public.games,
    public.game_items,
    public.words,
    public.who_is_it_characters,
    public.player_word_history
FROM PUBLIC, anon, authenticated;

GRANT SELECT ON TABLE
    public.games,
    public.game_items,
    public.words,
    public.who_is_it_characters
TO anon, authenticated;

COMMIT;
