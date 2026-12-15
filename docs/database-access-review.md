# Database access review

**Review date:** 12 December 2026.

## Scope

This review records database metadata and read-only API checks performed against the configured EnglishQuest Supabase project. It is an access-configuration review, not a penetration test or a general security guarantee. No live data was modified by these checks.

## Application tables

RLS was reported enabled on all five public application tables. The same access rules apply to the `anon` and `authenticated` roles:

| Table | Direct SELECT privilege | RLS read condition | INSERT / UPDATE / DELETE / TRUNCATE |
| --- | --- | --- | --- |
| `games` | Yes | `is_active = true` | None |
| `game_items` | Yes | `is_active = true` | None |
| `who_is_it_characters` | Yes | `is_active = true` | None |
| `words` | Yes | `true` | None |
| `player_word_history` | No | No policy | None |

The reviewed policies grant SELECT only. Table and column privilege checks returned false for INSERT and UPDATE, and table checks returned false for DELETE and TRUNCATE, for both roles on all five tables. The vocabulary policy intentionally exposes all rows; public tables must contain only intended public content.

The [read-only privileges migration](../supabase/migrations/20261210010000_restrict_public_game_data_access.sql) records the table privilege restrictions. RLS and grants are complementary controls; client-side filtering is not authorization.

## Live anonymous API reads

A new Supabase client using public credentials with session persistence and token refresh disabled returned the following results from read-only queries:

| Table | HTTP status | Rows returned (limit 1) | PostgreSQL error |
| --- | --- | --- | --- |
| `games` | 200 | 1 | — |
| `game_items` | 200 | 1 | — |
| `who_is_it_characters` | 200 | 1 | — |
| `words` | 200 | 1 | — |
| `player_word_history` | 401 | 0 | `42501` |

Queries filtering `is_active = false` returned zero rows for `games`, `game_items` and `who_is_it_characters`. This matches the reviewed policies. The existence of inactive records was not independently established, so this check alone does not demonstrate filtering of existing inactive data.

## Storage

`game-assets`, `game-covers` and `who-is-it` are public buckets intended for game artwork. RLS was reported enabled on `storage.objects` and `storage.buckets`. The only returned Storage policy was a SELECT policy on `storage.objects` limited to `bucket_id = 'who-is-it'`, granted to PUBLIC. No upload, update or delete policy was returned. Public object URLs are intentionally readable; the SELECT policy also permits listing the Who Is It objects. No Storage policy changes were made.

## Event trigger

The public routine inventory returned `public.rls_auto_enable()` only. It returns `event_trigger` and is bound to the enabled `ensure_rls` trigger on `ddl_command_end`. The function runs as its owner (`postgres`), fixes `search_path` to `pg_catalog`, limits its table processing to the public schema and quotes identifiers with `format('%I', ...)`.

Both client roles have EXECUTE privilege, but this PL/pgSQL event-trigger function is not a normal callable RPC. Its purpose is to enable RLS when new tables are created. It is retained unchanged. It logs exceptions rather than aborting table creation on every failure, so RLS must still be verified when adding tables.

## Limitations and future changes

- No live write requests were sent and no authenticated API session or Storage upload/delete request was exercised.
- This review does not cover every schema, extension, deployment configuration or potential attack surface. It does not certify asset licensing or the absence of all vulnerabilities.
- Keep private data out of public tables and buckets, and never expose service-role credentials in browser code.
- Before adding user accounts, profiles or administration, design role-specific policies and test positive and negative authorization cases with actual sessions.
- The repository contains incremental migrations, not a complete schema and seed dataset. Recheck grants, RLS and API behaviour after schema or policy changes.

## Reproducibility assessment

On 15 December 2026, the two migrations at `212b813` were reviewed without executing SQL or querying live metadata. The gaps below describe missing repository definitions. Production may already have these objects.

| Area | Missing evidence or prerequisite |
| --- | --- |
| Schema | The [facet migration](../supabase/migrations/20261210000000_game_catalog_facets.sql) alters an existing catalogue. The privileges migration requires all five tables above. Neither creates them or defines their original column types, defaults, indexes or keys. |
| Integrity | Confirm primary keys, required fields, unique game slugs, valid difficulty and room values, and whether `game_items.game_slug` references `games.slug`. Check orphaned rows and deletion rules before proposing constraints. The purpose and relationships of the inaccessible history table need review. Keep it inaccessible and outside profile scope. |
| Access | Table grants are versioned. RLS enablement, read policies, schema and default privileges, independent column grants, Storage configuration and the reviewed event trigger are not reproduced by these migrations. Verify effective access separately for each role. |
| Fixtures | Facet updates only affect matching rows. Provide deterministic catalogue rows, vocabulary for each difficulty, room items, character attributes and matching licensed test assets. Include inactive records to test visibility. Document bucket setup and object paths. |

Before accounts, review a sanitised schema export against both migrations. Establish an ordered baseline and test fresh creation and upgrades separately. Keep profile fields out of public content and buckets. Define identity ownership, username uniqueness, account deletion and server-controlled roles before approving schema changes. Test guest access, owner access, cross-account denial and prohibited role changes. The historical anonymous checks cannot establish these outcomes.

### Proposed environment separation

- **Development** — Use a local Supabase stack or isolated development project with synthetic fixtures and local assets.
- **Testing** — Use a disposable database for each CI run or a dedicated isolated test project. Rebuild from versioned migrations, load fixtures and run permission and gameplay tests. Keep previews on non-production data.
- **Production** — Isolate credentials, Storage, authentication redirects and access permissions. Require explicit approval, backup and recovery planning before applying reviewed migrations. Verify grants and policies after release.

Never copy production user records or secrets into development, fixtures or CI. Restrict destructive resets to explicitly approved disposable targets. No environments were provisioned in this assessment.
