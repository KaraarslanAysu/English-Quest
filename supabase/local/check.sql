-- All probes run in a savepoint. Never consume a production identity.
SET LOCAL plpgsql.check_asserts = on;
DO $$
DECLARE
  v bigint;
  names text[] := ARRAY['games','game_items','words','who_is_it_characters','player_word_history'];
BEGIN
  ASSERT (SELECT count(*)=5 AND bool_and(relrowsecurity AND NOT relforcerowsecurity)
    FROM pg_class WHERE relnamespace='public'::regnamespace AND relname=ANY(names));
  ASSERT (SELECT count(*)=53 FROM information_schema.columns WHERE table_schema='public' AND table_name=ANY(names));
  ASSERT (SELECT count(*)=10 AND bool_and(convalidated) FROM pg_constraint
    WHERE connamespace='public'::regnamespace AND conrelid IN (
      SELECT oid FROM pg_class WHERE relnamespace='public'::regnamespace AND relname=ANY(names)
    ) AND contype IN ('p','f','u','c'));
  ASSERT (SELECT count(*)=7 AND bool_and(am.amname='btree' AND i.indisvalid AND i.indisunique
      AND i.indpred IS NULL AND i.indexprs IS NULL AND i.indnkeyatts=i.indnatts)
    FROM pg_index i JOIN pg_class c ON c.oid=i.indexrelid JOIN pg_am am ON am.oid=c.relam
    JOIN pg_class t ON t.oid=i.indrelid
    WHERE t.relnamespace='public'::regnamespace AND t.relname=ANY(names));
  ASSERT (SELECT count(*)=2 AND bool_and(seqstart=1 AND seqincrement=1 AND seqmin=1
    AND seqmax=9223372036854775807 AND seqcache=1 AND NOT seqcycle AND seqtypid='bigint'::regtype)
    FROM pg_sequence WHERE seqrelid IN ('words_id_seq'::regclass,'player_word_history_id_seq'::regclass));
  ASSERT (SELECT count(*)=2 FROM information_schema.columns WHERE table_schema='public'
    AND table_name IN ('words','player_word_history') AND column_name='id' AND identity_generation='ALWAYS');
  ASSERT (SELECT count(*)=5 FROM games WHERE is_active AND cardinality(categories)>0
    AND cardinality(topics)>0 AND cardinality(game_types)>0);
  ASSERT (SELECT count(*)=1 FROM games WHERE NOT is_active);
  ASSERT (SELECT count(*)=1 FROM game_items WHERE NOT is_active);
  ASSERT (SELECT count(*)=1 FROM who_is_it_characters WHERE NOT is_active);
  BEGIN
    UPDATE games SET id=(SELECT id FROM games WHERE slug='hangman') WHERE slug='inactive';
    RAISE EXCEPTION 'Duplicate primary key accepted';
  EXCEPTION WHEN unique_violation THEN NULL; END;
  BEGIN
    UPDATE games SET slug='hangman' WHERE slug='inactive';
    RAISE EXCEPTION 'Duplicate slug accepted';
  EXCEPTION WHEN unique_violation THEN NULL; END;
  BEGIN
    UPDATE words SET difficulty='invalid';
    RAISE EXCEPTION 'Invalid difficulty accepted';
  EXCEPTION WHEN check_violation THEN NULL; END;
  BEGIN
    UPDATE words SET source='invalid';
    RAISE EXCEPTION 'Invalid source accepted';
  EXCEPTION WHEN check_violation THEN NULL; END;
  BEGIN
    INSERT INTO player_word_history(id,player_id,word_id) OVERRIDING SYSTEM VALUE VALUES(-1,gen_random_uuid(),-1);
    RAISE EXCEPTION 'Invalid foreign key accepted';
  EXCEPTION WHEN foreign_key_violation THEN NULL; END;
  SELECT id INTO STRICT v FROM words WHERE word='sun';
  INSERT INTO player_word_history(id,player_id,word_id) OVERRIDING SYSTEM VALUE VALUES(-2,gen_random_uuid(),v);
  BEGIN
    INSERT INTO player_word_history(id,player_id,word_id) OVERRIDING SYSTEM VALUE SELECT -3,player_id,word_id FROM player_word_history;
    RAISE EXCEPTION 'Duplicate history accepted';
  EXCEPTION WHEN unique_violation THEN NULL; END;
  DELETE FROM words WHERE id=v;
  ASSERT NOT EXISTS (SELECT FROM player_word_history WHERE word_id=v);
END $$;

CREATE TABLE public.eq_postgres_probe(id integer);
CREATE SEQUENCE public.eq_postgres_seq;
SET LOCAL ROLE eq_app_owner;
CREATE TABLE public.eq_table_probe(id integer);
CREATE SEQUENCE public.eq_seq_probe;
CREATE FUNCTION public.eq_function_probe() RETURNS int LANGUAGE sql AS 'SELECT 1';
RESET ROLE;
DO $$
DECLARE
  client text;
  obj text;
BEGIN
  FOREACH client IN ARRAY ARRAY['anon','authenticated'] LOOP
    FOREACH obj IN ARRAY ARRAY['eq_table_probe','eq_postgres_probe'] LOOP
      ASSERT NOT has_table_privilege(client,obj,'SELECT,INSERT,UPDATE,DELETE,TRUNCATE,REFERENCES,TRIGGER,MAINTAIN');
    END LOOP;
    FOREACH obj IN ARRAY ARRAY['eq_seq_probe','eq_postgres_seq','words_id_seq','player_word_history_id_seq'] LOOP
      ASSERT NOT has_sequence_privilege(client,obj,'USAGE,SELECT,UPDATE');
    END LOOP;
    ASSERT NOT has_function_privilege(client,'public.eq_function_probe()','EXECUTE');
    ASSERT NOT has_schema_privilege(client,'public','CREATE');
    ASSERT NOT has_table_privilege(client,'player_word_history','SELECT');
    FOREACH obj IN ARRAY ARRAY['games','game_items','words','who_is_it_characters','player_word_history'] LOOP
      ASSERT NOT has_table_privilege(client,obj,'INSERT,UPDATE,DELETE,TRUNCATE,REFERENCES,TRIGGER,MAINTAIN');
      ASSERT NOT has_any_column_privilege(client,obj,'INSERT,UPDATE,REFERENCES');
    END LOOP;
  END LOOP;
  ASSERT has_table_privilege('service_role','eq_table_probe','SELECT');
  ASSERT has_function_privilege('service_role','public.eq_function_probe()','EXECUTE');
END $$;
DO $$
BEGIN
  ASSERT (SELECT count(*)=4 FROM pg_policies WHERE schemaname='public' AND cmd='SELECT'
    AND permissive='PERMISSIVE' AND roles @> ARRAY['anon','authenticated']::name[]);
  ASSERT NOT EXISTS (SELECT FROM pg_policies WHERE schemaname='public' AND tablename IN ('games','game_items','words','who_is_it_characters','player_word_history') AND cmd<>'SELECT');
  ASSERT (SELECT count(*)=1 FROM pg_policies WHERE schemaname='storage' AND tablename='objects'
    AND cmd='SELECT' AND roles=ARRAY['public']::name[]);
  ASSERT (SELECT count(*)=2 AND bool_and(relrowsecurity) FROM pg_class
    WHERE oid IN ('storage.buckets'::regclass,'storage.objects'::regclass));
  ASSERT (SELECT bool_and(icon='🎮' AND color='#F0EDFA' AND coming_soon=false) FROM games);
END $$;
