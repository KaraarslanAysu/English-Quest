# Database-driven game catalogue

## Existing database requirements

The catalogue reads active `public.games` records ordered by `sort_order`. The existing table must already contain the game identifiers, display metadata, status and route fields. With explicit owner approval, apply `supabase/migrations/20261210000000_game_catalog_facets.sql` to an existing EnglishQuest database if the facet columns have not been added. This is an incremental migration, not an initial schema. It adds arrays and fills empty values for five known games; it does not change non-empty assignments, existing routes, legacy `category`, or RLS policies. Review before rerunning because intentionally empty arrays can be seeded again.

| Field | Type | Meaning |
| --- | --- | --- |
| `categories` | `text[]` | English skills |
| `topics` | `text[]` | Content themes |
| `game_types` | `text[]` | Gameplay mechanics |

For example, Number Balloons has `['Listening', 'Vocabulary']`, `['Numbers']` and `['Arcade']`. A new record with a new facet label introduces that filter automatically. The legacy `category` field is not used for filtering.

## Rendering and filtering

`app/page.tsx` retrieves the catalogue on request inside a Suspense boundary using `connection()`. `components/GameCatalog.tsx` manages selected filters and renders cards. `lib/game-categories.ts` normalises labels, computes counts and combines selections using AND. Categories are ordered by the preferred skill sequence; additional labels are derived from records. Counts describe the complete active catalogue, not the current filtered subset. Uncategorized upcoming games remain visible in All Games. Cards use database cover URLs, except the animated Number Balloons preview. The initial result limit is 12; additional results can be revealed without altering filter semantics.

The shared catalogue query excludes the two unimplemented Escape records before calculating facets. In isolated loopback development, database cover references for imported preview objects are served through the app origin so browsers can load them without a cross-origin request to the Storage port. The development route reads only content-addressed public cover images from the configured loopback Storage origin. Production uses the database URLs directly.

## Data access and security

The public client reads `games`, `words`, `game_items` and `who_is_it_characters`; Who Is It also uses public Storage URLs. Configure RLS and storage policies to expose only intended public content and deny anonymous writes unless explicitly required. Do not rely on client-side filters as an authorization boundary. Live table grants, selected RLS and Storage policies, and anonymous API reads were reviewed on 12 December 2026; see [database access review](database-access-review.md). The full schema and live write paths were not audited. Maintain a schema/seed migration set before claiming that a new database can be provisioned from the repository alone.

## Verification

Run `npm test`. In a configured browser, verify combined filters, reset, empty results, new facet labels, game routes, and coming-soon cards.
