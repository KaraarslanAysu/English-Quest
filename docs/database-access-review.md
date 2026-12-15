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

### Owner-verified production inventory

The owner ran checks 1–10 in the production SQL Editor and supplied metadata summaries. Check 11 was skipped. This snapshot supersedes the earlier assumptions about structure. It does not establish row contents or runtime authorisation. No production data was exported.

The five public tables contain 53 columns. Within each group, a default follows the equals sign. The owner subsequently confirmed the previously masked values. Both identity columns are generated always.

| Table | NOT NULL | Nullable |
| --- | --- | --- |
| games | id uuid = gen_random_uuid(), title, description, category, href and slug text | icon text = 🎮, color text = #F0EDFA, coming_soon boolean = false, is_active boolean = true, sort_order integer = 0, created_at timestamptz = now(), image_url text, categories, topics and game_types text[] = empty arrays |
| game_items | id uuid = gen_random_uuid(), game_slug, name and room text | image_url text, sort_order integer = 0, is_active boolean = true, created_at timestamptz = now() |
| words | id bigint identity, word, difficulty, definition and example text, source text = manual, created_at timestamptz = now() | category and pronunciation text |
| who_is_it_characters | id uuid = gen_random_uuid(), name, image_path, hair_color, eye_color and gender text, has_glasses and has_hat boolean = false, is_active boolean = true, sort_order integer = 0, created_at timestamptz = now() | hair_type, skin_tone and hair_length varchar(20), has_beard and has_mustache boolean = false |
| player_word_history | id bigint identity, player_id uuid, word_id bigint, seen_at timestamptz = now() | None |

All ten constraints were validated. The five primary keys are `games_pkey`, `game_items_pkey`, `words_pkey`, `who_is_it_characters_pkey` and `player_word_history_pkey`, each on id. Unique constraints are `games_slug_key` on slug and `player_word_history_player_id_word_id_key` on (player_id, word_id). These seven names also identify the only seven reported indexes, all valid B-trees without predicates, expression keys or included columns.

The sole foreign key, `player_word_history_word_id_fkey`, references words.id from player_word_history.word_id with DELETE CASCADE, UPDATE NO ACTION and no deferral. The validated `words_difficulty_check` accepts easy, medium and hard. The validated `words_source_check` accepts manual and ai. Both use equality against ANY of a text array. Neither game_items.game_slug nor player_word_history.player_id has a foreign key. Preserve these absences. Evaluate relationship changes and performance indexes in separate reviews only.

### Access and platform boundaries

RLS is on and FORCE RLS is off across all five tables and both managed Storage relations. The owner confirmed the access matrix above. Both client roles have SELECT only on the four content tables, no history access and no extra column rights. Direct and effective checks agreed. No direct PUBLIC table grant was reported. postgres and service_role have broad privileges.

All five policies are permissive SELECT policies. The first four target anon and authenticated. No history policy or write policy was reported.

| Relation | Policy | Scope |
| --- | --- | --- |
| games | Anyone can view active games | Active rows |
| game_items | Anyone can view active game items | Active rows |
| who_is_it_characters | Public can read active characters | Active rows |
| words | Anyone can read words | All rows |
| storage.objects | Public can view Who Is It images | PUBLIC, who-is-it bucket |

The owner confirmed one public bucket each for game-assets, game-covers and who-is-it. All three use STANDARD storage with AVIF autodetection off and versioning disabled. game-assets and game-covers allow JPEG, PNG, WebP and GIF up to 5,242,880 bytes. who-is-it has null bucket-specific size and MIME settings. A future limit and image allowlist require an asset audit and separate approval. Supabase manages storage.buckets (14 columns) and storage.objects (15 columns). Do not recreate them or copy production files.

All 18 reported triggers were enabled for normal operations. Nine belong to storage.buckets, two to storage.objects and none to non-internal public table triggers. The seven database triggers are ensure_rls, issue_graphql_placeholder, issue_pg_cron_access, issue_pg_graphql_access, issue_pg_net_access, pgrst_ddl_watch and pgrst_drop_watch. At ddl_command_end, ensure_rls invokes public.rls_auto_enable(), a SECURITY DEFINER event_trigger function with EXECUTE for both client roles. This grant alone does not demonstrate a callable client endpoint. The owner confirmed postgres ownership, PL/pgSQL, search_path pg_catalog and tags CREATE TABLE, CREATE TABLE AS and SELECT INTO. The body and platform provenance remain unknown. Neither the function nor trigger was present on the inspected local stack. The bootstrap explicitly enables RLS and never recreates or modifies this automation.

### Production defaults and local hardening

The owner verified schema owners pg_database_owner (public) and supabase_admin (storage). Both client roles have USAGE without CREATE on each. Both bigint identity sequences (words_id_seq and player_word_history_id_seq) start at 1, increment by 1, minimum 1, maximum 9223372036854775807, cache 1 and no cycle. Production clients have SELECT, UPDATE and USAGE on both despite read-only table access.

For objects created by postgres in public and storage, both clients inherit default SELECT, INSERT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER and MAINTAIN on tables, SELECT, UPDATE and USAGE on sequences and EXECUTE on functions. postgres and service_role also have broad rights. For functions created by supabase_admin in public, the four roles have default EXECUTE. These are creation defaults, separate from the current object ACLs.

[Local hardening](../supabase/local/harden.sql) removes client and PUBLIC privileges on both application sequences and adjusts postgres defaults in public only. Use SET LOCAL ROLE eq_app_owner inside a transaction for future application DDL, especially functions. A schema-level revoke cannot cancel PostgreSQL's global PUBLIC function EXECUTE default. The dedicated NOLOGIN creator revokes that global default for its own routines only and grants service_role administrative rights. Explicitly enable RLS before exposing new tables and grant only intended client permissions. Functions created as postgres can still inherit global PUBLIC EXECUTE. No defaults change for platform creators in storage or auth.

### Future application migrations

For approved profiles, multiplayer and classroom objects, check that the target explicitly provisions the NOLOGIN creator and authorises the migration role to assume it. Use SET LOCAL ROLE eq_app_owner inside the migration transaction, then reset the role before unrelated operations. A missing role must abort the migration. Keep Supabase-managed Auth and Storage objects outside this ownership model.

Enable RLS on every application table in the creation transaction. Start with no client access, then declare operation-specific grants, policies and WITH CHECK conditions for each intended caller. Check ownership isolation, room membership and teacher controls separately. Review sequence rights independently. Explicitly revoke function EXECUTE from PUBLIC and unintended roles before granting selected signatures. Verify the effective ACL as both client roles and the required service role. Default grants do not repair existing ACLs or transfer between object creators.

### Migration evidence

The owner confirmed PostgreSQL 17.12 and no production migration schema, migration history table or seed history table. Check 11 was skipped. No prior execution method can be inferred.

- [20261210000000](../supabase/migrations/20261210000000_game_catalog_facets.sql) matches the observed facet types and defaults. The five-row backfill was not verified.
- [20261210010000](../supabase/migrations/20261210010000_restrict_public_game_data_access.sql) matches the observed client table privileges. This does not establish how those grants were set or recreate RLS.

## Foundation plan

The local implementation uses a private working directory and verified Docker project. See the [runbook](../README.md#local-database-checks). Production adoption remains blocked pending separate approval.

### Query inventory

| Consumer | Required columns and behaviour |
| --- | --- |
| `app/page.tsx` | `games` reads id, slug, title, description, categories, topics, game_types, color, image_url, icon, href and coming_soon. Filter by is_active and order by sort_order. The facet migration specifies three text arrays with empty array defaults. The observed types and defaults match. |
| `games/hangman/SoloGame.tsx` | `words` reads word and definition filtered by difficulty. Supply easy, medium and hard fixtures. All words were readable at the last review. |
| `games/house-parts/HousePartGame.tsx` | `game_items` reads id, name, image_url, room and sort_order for active rows with game_slug equal to house-parts. Test bedroom, bathroom, living and kitchen values, nullable images and ordering. |
| `lib/who-is-it.ts` | `who_is_it_characters` reads id, name, image_path, hair_color, eye_color, gender, has_glasses, has_hat, hair_type, hair_length, has_beard, has_mustache, skin_tone, is_active and sort_order. Test active ordered results, boolean traits and image paths in the who-is-it bucket. |
| Other flows | No direct history query or additional game-specific table read was found for Number Balloons, Sentence Scramble, either Teacher Mode or Alphabet Practice. Preserve guest entry to all activities. |

The queried columns exist. Test nullable flags, character traits and ordering fields locally. Synthetic fixtures must also satisfy required fields omitted from SELECT lists, including games.category and words.example. Preserve the inaccessible history table without introducing profile or tracking features.

### Local order and future production adoption

1. On a fresh local platform, [the runner](../supabase/local/run.mjs) checks the project and starts an outer transaction. [Baseline SQL](../supabase/local/baseline.sql) creates the five prerequisite tables, four content policies and the Storage listing policy. No additional application keys or indexes are introduced.
2. [Synthetic fixtures](../supabase/local/seed.sql) deliberately precede the catalogue migration so its backfill is exercised. Run both existing SQL bodies in version order, replacing only their outer transaction boundaries in memory. Apply local hardening and run assertions. Roll back the rehearsal, repeat and commit locally. The private eq_local.applied table records the two input versions and project for local checks only. It is independent of the Supabase production migration ledger and cannot establish production history. Storage API setup follows separately. A Storage error does not roll back SQL. Inspect partial state and stop before any cleanup.
3. For production, first capture a fresh schema-only comparison including effective privileges, managed objects and policy definitions. Compare the verified state with a disposable equivalent without assumed history. Preserve original migration files and record their hashes. Rehearse adoption and forward-only deltas on that equivalent. Never replay the old backfill or blanket grants just to populate history.
4. Verify a restorable backup and rehearse recovery including separate Storage object recovery. Agree explicitly on which versions can be reconciled, document the evidence and unknowns, and require separate owner approval for history initialisation and each release. No automated production reconciliation exists here.
5. Apply only approved forward changes, verify guest and service access and stop on drift. Transaction rollback cannot undo committed writes or external Storage actions. Plan a corrective forward migration or coordinated restore and account for post-backup writes.

### Environment separation plan

- **Development** — Use a dedicated local Supabase stack, synthetic records and local Storage. Docker Desktop supplies the container runtime and CLI. Supabase CLI manages the stack. A standalone psql client is optional for scripted diagnostics.
- **Testing** — Use a separate disposable stack per run with distinct project identity, ports, network and volumes. Rebuild only from reviewed migrations and fixtures. Give CI a dedicated job without production secrets. Restrict its network to test services after dependencies are available. Keep previews on isolated data.
- **Production** — Keep database connections, Storage, API configuration and future authentication redirects specific to production. Restrict migrations to an approved release job with backup and recovery checks. Never copy production records or credentials into local or test environments.

The runner checks each project bridge by name and ID, verifies its exact container membership after startup and requires the expected database and Storage volume names and mount points. Existing macOS CLI bridges must also carry the matching project label and have IPv6 networking disabled. Host IPv6 loopback publication is independent of bridge IPv6 support. A blank requested host address can inherit a Docker default. Live Docker mappings must identify the approved loopback addresses explicitly and match the OS listener set for both the database and API. Any wildcard, duplicate, missing or additional published mapping fails verification. Startup can briefly expose a port before the live check, so configure localhost defaults first.

The runner pins the reviewed config template digest. Recheck all settings before updating that digest. The local and CI checks use [Docker bridge defaults](https://docs.docker.com/engine/network/port-publishing/) and the Supabase CLI network selection flag. Require an explicit environment and validate the resolved database, API and Storage endpoints against an exact local host and port allowlist. Reject missing settings, remote Docker contexts, tunnels, linked cloud projects and inherited production connection overrides. Check the expected container identity and a local-only environment marker before destructive tests. A loopback address alone cannot identify a database. Fail closed on any mismatch without logging values. Require separate approval for resets and permit them only on disposable targets.

Keep public client settings separate per environment. Never expose privileged connection settings to browser bundles. Validate the effective client URL before building because local files or CI settings may override defaults. Use separate redirect allowlists when authentication is authorised.

## Metadata checks

The owner completed checks 1–10. Do not repeat them for the current review. Check 11 remains conditional. For future inventories, run each numbered block separately in the intended Supabase SQL Editor with a read-only role where available. Each block contains a single SELECT statement, sometimes with a WITH clause. No application rows, object listings, function bodies, policy literals, trigger arguments, credentials or migration statements are requested. Only bucket configuration and version metadata are read outside PostgreSQL catalogues. Review object identifiers locally before sharing. Explicitly masked expressions need local review. Missing visibility or permission errors are inconclusive.

### 1. Tables and columns

Compare the five expected tables and the query inventory above. All three catalogue facets should be text arrays with empty array defaults. An existing column can have a different default even if the migration ran.

```sql
SELECT c.relname AS relation, c.relkind, c.relrowsecurity AS rls,
       c.relforcerowsecurity AS forced_rls, a.attnum, a.attname AS column_name,
       pg_catalog.format_type(a.atttypid, a.atttypmod) AS data_type,
       a.attnotnull AS required, a.attidentity, a.attgenerated,
       CASE WHEN d.oid IS NULL THEN 'none'
            WHEN pg_catalog.pg_get_expr(d.adbin,d.adrelid) IN
                 ('ARRAY[]::text[]', '''{}''::text[]') THEN 'empty text array'
            WHEN pg_catalog.pg_get_expr(d.adbin,d.adrelid) IN
                 ('true','false','now()','gen_random_uuid()','0')
            THEN pg_catalog.pg_get_expr(d.adbin,d.adrelid)
            ELSE 'expression withheld' END AS default_or_generated
FROM pg_catalog.pg_class c
LEFT JOIN pg_catalog.pg_attribute a ON a.attrelid=c.oid AND a.attnum>0 AND NOT a.attisdropped
LEFT JOIN pg_catalog.pg_attrdef d ON d.adrelid=c.oid AND d.adnum=a.attnum
WHERE c.relkind IN ('r','p','f') AND
      (c.relnamespace='public'::regnamespace OR
       (c.relnamespace='storage'::regnamespace AND c.relname IN ('objects','buckets')))
ORDER BY c.relnamespace,c.relname,a.attnum;
```

### 2. Constraints and relationships

Types p, f, u and c indicate primary key, foreign key, unique and check. Inspect check expressions privately. Foreign key action codes a, r, c, n and d mean no action, restrict, cascade, set null and set default.

```sql
SELECT k.conrelid::regclass AS relation, k.conname, k.contype, k.convalidated,
       ARRAY(SELECT a.attname FROM unnest(k.conkey) WITH ORDINALITY AS x(num,pos)
             JOIN pg_catalog.pg_attribute a ON a.attrelid=k.conrelid AND a.attnum=x.num
             ORDER BY x.pos) AS columns,
       NULLIF(k.confrelid,0)::regclass AS referenced_table,
       ARRAY(SELECT a.attname FROM unnest(k.confkey) WITH ORDINALITY AS x(num,pos)
             JOIN pg_catalog.pg_attribute a ON a.attrelid=k.confrelid AND a.attnum=x.num
             ORDER BY x.pos) AS referenced_columns,
       k.confupdtype, k.confdeltype, k.condeferrable, k.condeferred
FROM pg_catalog.pg_constraint k
WHERE k.connamespace='public'::regnamespace AND k.conrelid<>0
ORDER BY 1,2;
```

### 3. Indexes

Expression keys and partial predicates are flagged without printing SQL.

```sql
SELECT i.indrelid::regclass AS relation, idx.relname AS index_name, am.amname,
       i.indisunique, i.indisprimary, i.indisvalid, i.indpred IS NOT NULL AS partial,
       x.pos, x.pos>i.indnkeyatts AS included, x.num=0 AS expression_key, a.attname
FROM pg_catalog.pg_index i
JOIN pg_catalog.pg_class idx ON idx.oid=i.indexrelid
JOIN pg_catalog.pg_am am ON am.oid=idx.relam
CROSS JOIN LATERAL unnest(i.indkey) WITH ORDINALITY AS x(num,pos)
LEFT JOIN pg_catalog.pg_attribute a ON a.attrelid=i.indrelid AND a.attnum=x.num
WHERE idx.relnamespace='public'::regnamespace
ORDER BY 1,2,x.pos;
```

### 4. Row policies including Storage

Compare against the historical review. Unknown predicates require private inspection. A permissive policy alone does not establish effective access.

```sql
SELECT schemaname,tablename,policyname,permissive,cmd,
       ARRAY(SELECT CASE WHEN r::text IN ('public','anon','authenticated','service_role')
                         THEN r::text ELSE 'other role' END FROM unnest(roles) AS t(r)) AS scope,
       CASE WHEN qual IS NULL THEN 'absent'
            WHEN qual='true' THEN 'all rows'
            WHEN qual IN ('is_active','(is_active = true)') THEN 'active only'
            WHEN qual='(bucket_id = ''who-is-it''::text)' THEN 'who-is-it bucket'
            ELSE 'predicate withheld' END AS using_rule,
       with_check IS NOT NULL AS has_check
FROM pg_catalog.pg_policies
WHERE schemaname IN ('public','storage')
ORDER BY 1,2,3;
```

### 5. Direct and effective privileges

Direct grants include PUBLIC. Empty output means no matching explicit grants were visible. The second query includes inherited and table-derived privileges for the two client roles. Compare SELECT on four content tables, no history access and no client writes. RLS and schema access remain separate checks.

```sql
WITH targets AS (
  SELECT oid,relname,relacl FROM pg_catalog.pg_class
  WHERE relnamespace='public'::regnamespace AND relkind IN ('r','p','f','v','m')
), permissions AS (
  SELECT relname,NULL::name AS col,relacl AS acl FROM targets
  UNION ALL
  SELECT t.relname,a.attname,a.attacl FROM targets t
  JOIN pg_catalog.pg_attribute a ON a.attrelid=t.oid AND a.attnum>0 AND NOT a.attisdropped
)
SELECT p.relname,p.col,CASE WHEN g.grantee=0 THEN 'PUBLIC'
       WHEN r.rolname IN ('anon','authenticated','service_role','postgres') THEN r.rolname::text
       ELSE 'other role' END AS grantee,g.privilege_type,g.is_grantable
FROM permissions p CROSS JOIN LATERAL pg_catalog.aclexplode(p.acl) g
LEFT JOIN pg_catalog.pg_roles r ON r.oid=g.grantee
ORDER BY 1,2,3,4;
```

```sql
SELECT c.relname,r.rolname,has_schema_privilege(r.oid,c.relnamespace,'USAGE') AS schema_usage,
       ARRAY(SELECT priv FROM unnest(ARRAY['SELECT','INSERT','UPDATE','DELETE','TRUNCATE','REFERENCES','TRIGGER']) t(priv)
             WHERE has_table_privilege(r.oid,c.oid,priv)) AS table_rights,
       ARRAY(SELECT a.attname::text || ':' || priv
             FROM pg_catalog.pg_attribute a
             CROSS JOIN unnest(ARRAY['SELECT','INSERT','UPDATE','REFERENCES']) t(priv)
             WHERE a.attrelid=c.oid AND a.attnum>0 AND NOT a.attisdropped
               AND has_column_privilege(r.oid,c.oid,a.attnum,priv)
               AND NOT has_table_privilege(r.oid,c.oid,priv)) AS extra_column_rights
FROM pg_catalog.pg_class c CROSS JOIN pg_catalog.pg_roles r
WHERE c.relnamespace='public'::regnamespace AND c.relkind IN ('r','p','f','v','m')
  AND r.rolname IN ('anon','authenticated')
ORDER BY 1,2;
```

### 6. Routines and triggers

The second query covers non-internal table triggers and database event triggers. Enabled codes O, D, R and A represent origin, disabled, replica and always.

```sql
SELECT p.oid,p.proname,p.prokind,oidvectortypes(p.proargtypes) AS argument_types,
       p.prorettype::regtype AS result_type,p.prosecdef AS security_definer,
       has_function_privilege('anon',p.oid,'EXECUTE') AS anon_execute,
       has_function_privilege('authenticated',p.oid,'EXECUTE') AS authenticated_execute
FROM pg_catalog.pg_proc p
WHERE p.pronamespace='public'::regnamespace
ORDER BY 2,1;
```

```sql
SELECT t.tgrelid::regclass::text AS target,t.tgname AS trigger_name,
       t.tgenabled AS enabled,t.tgfoid::regprocedure AS routine,t.tgtype::text AS event_code
FROM pg_catalog.pg_trigger t JOIN pg_catalog.pg_class c ON c.oid=t.tgrelid
WHERE NOT t.tgisinternal AND c.relnamespace IN ('public'::regnamespace,'storage'::regnamespace)
UNION ALL
SELECT 'database',evtname,evtenabled,evtfoid::regprocedure,evtevent::text
FROM pg_catalog.pg_event_trigger
ORDER BY 1,2;
```

### 7. Storage configuration and ledger visibility

Only known bucket identifiers are shown. Do not query stored objects. Run section 8 only if the ledger is visible and readable. An unavailable ledger does not prove that migrations are missing.

```sql
SELECT CASE WHEN id IN ('game-assets','game-covers','who-is-it') THEN id
            ELSE 'other bucket' END AS bucket_group, public AS public_read, count(*) AS buckets
FROM storage.buckets GROUP BY 1,2 ORDER BY 1,2;
```

```sql
SELECT to_regclass('supabase_migrations.schema_migrations') IS NOT NULL AS ledger_visible,
       has_table_privilege(to_regclass('supabase_migrations.schema_migrations'),'SELECT') AS readable;
```

### 8. Version comparison

Compare version identifiers only. No migration names, authors or SQL text are returned. Investigate missing records, additional versions and schema drift independently. Matching versions cannot establish identical SQL or verify the historical facet backfill. Do not run repair commands.

```sql
WITH expected(version) AS (
  VALUES ('20261210000000'),('20261210010000')
), applied AS (
  SELECT version::text AS version FROM supabase_migrations.schema_migrations
)
SELECT CASE WHEN coalesce(e.version,a.version) ~ '^[0-9]{14}$'
            THEN coalesce(e.version,a.version) ELSE 'nonstandard version' END AS version_id,
       CASE WHEN a.version IS NULL THEN 'repository only'
            WHEN e.version IS NULL THEN 'ledger only'
            ELSE 'version matched' END AS comparison
FROM expected e FULL JOIN applied a ON a.version=e.version
ORDER BY 1;
```
