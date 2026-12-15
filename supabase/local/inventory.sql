-- Compare the PostgreSQL 17 catalogue with the owner-reviewed metadata.
-- Each group lists columns sharing the same type, nullability and default.
DO $$
DECLARE
  mismatch text;
BEGIN
  WITH specification(tbl, cols, typ, required, expr) AS (VALUES
    ('games','id','uuid',true,'gen_random_uuid()'),
    ('games','title description category href slug','text',true,NULL),
    ('games','icon','text',false,'''🎮''::text'),
    ('games','color','text',false,'''#F0EDFA''::text'),
    ('games','coming_soon','boolean',false,'false'),
    ('games','is_active','boolean',false,'true'),
    ('games','sort_order','integer',false,'0'),
    ('games','created_at','timestamp with time zone',false,'now()'),
    ('games','image_url','text',false,NULL),
    ('games','categories topics game_types','text[]',false,'ARRAY[]::text[]'),
    ('game_items','id','uuid',true,'gen_random_uuid()'),
    ('game_items','game_slug name room','text',true,NULL),
    ('game_items','image_url','text',false,NULL),
    ('game_items','sort_order','integer',false,'0'),
    ('game_items','is_active','boolean',false,'true'),
    ('game_items','created_at','timestamp with time zone',false,'now()'),
    ('words','id','bigint',true,'ALWAYS'),
    ('words','word difficulty definition example','text',true,NULL),
    ('words','category pronunciation','text',false,NULL),
    ('words','source','text',true,'''manual''::text'),
    ('words','created_at','timestamp with time zone',true,'now()'),
    ('who_is_it_characters','id','uuid',true,'gen_random_uuid()'),
    ('who_is_it_characters','name image_path hair_color eye_color gender','text',true,NULL),
    ('who_is_it_characters','has_glasses has_hat','boolean',true,'false'),
    ('who_is_it_characters','is_active','boolean',true,'true'),
    ('who_is_it_characters','sort_order','integer',true,'0'),
    ('who_is_it_characters','created_at','timestamp with time zone',true,'now()'),
    ('who_is_it_characters','hair_type skin_tone hair_length','character varying(20)',false,NULL),
    ('who_is_it_characters','has_beard has_mustache','boolean',false,'false'),
    ('player_word_history','id','bigint',true,'ALWAYS'),
    ('player_word_history','player_id','uuid',true,NULL),
    ('player_word_history','word_id','bigint',true,NULL),
    ('player_word_history','seen_at','timestamp with time zone',true,'now()')
  ), expected AS (
    SELECT tbl, unnest(string_to_array(cols,' ')) AS col, typ, required, expr FROM specification
  ), actual AS (
    SELECT c.relname::text AS tbl, a.attname::text AS col, format_type(a.atttypid,a.atttypmod) AS typ,
           a.attnotnull AS required,
           CASE a.attidentity WHEN 'a' THEN 'ALWAYS' WHEN 'd' THEN 'BY DEFAULT'
             ELSE pg_get_expr(d.adbin,d.adrelid) END AS expr
    FROM pg_class c JOIN pg_attribute a ON c.oid=a.attrelid
    LEFT JOIN pg_attrdef d ON d.adrelid=c.oid AND d.adnum=a.attnum
    WHERE c.relnamespace='public'::regnamespace AND c.relname IN (SELECT tbl FROM specification)
      AND a.attnum>0 AND NOT a.attisdropped
  )
  SELECT string_agg(tbl||'.'||col,', ') INTO mismatch
  FROM expected e FULL JOIN actual a USING(tbl,col)
  WHERE (e.typ,e.required,e.expr) IS DISTINCT FROM (a.typ,a.required,a.expr);
  IF mismatch IS NOT NULL THEN RAISE EXCEPTION 'Unexpected column metadata: %',mismatch; END IF;

  ASSERT (SELECT count(*)=5 FROM pg_constraint WHERE connamespace='public'::regnamespace
    AND contype='p' AND pg_get_constraintdef(oid)='PRIMARY KEY (id)');
  ASSERT (SELECT count(*)=5 FROM pg_constraint WHERE connamespace='public'::regnamespace
    AND NOT condeferrable AND (conname,pg_get_constraintdef(oid)) IN (
      ('games_slug_key','UNIQUE (slug)'),
      ('player_word_history_player_id_word_id_key','UNIQUE (player_id, word_id)'),
      ('player_word_history_word_id_fkey','FOREIGN KEY (word_id) REFERENCES words(id) ON DELETE CASCADE'),
      ('words_difficulty_check',$check$CHECK ((difficulty = ANY (ARRAY['easy'::text, 'medium'::text, 'hard'::text])))$check$),
      ('words_source_check',$check$CHECK ((source = ANY (ARRAY['manual'::text, 'ai'::text])))$check$)
    )), 'Unexpected constraints';
  ASSERT (SELECT count(*)=5 FROM pg_policies
    WHERE permissive='PERMISSIVE' AND cmd='SELECT' AND with_check IS NULL AND
    ((schemaname='public' AND roles=ARRAY['anon','authenticated']::name[] AND
      ((tablename IN ('games','game_items','who_is_it_characters') AND qual='(is_active = true)')
       OR (tablename='words' AND qual='true')))
    OR (schemaname='storage' AND tablename='objects' AND roles=ARRAY['public']::name[]
       AND qual=$rule$(bucket_id = 'who-is-it'::text)$rule$))), 'Unexpected policies';
END $$;
