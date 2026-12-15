-- Local experiment only. Preserve existing administrative access.
REVOKE ALL ON SEQUENCE public.words_id_seq, public.player_word_history_id_seq
  FROM PUBLIC, anon, authenticated;
ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public
  REVOKE ALL ON TABLES FROM PUBLIC, anon, authenticated;
ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public
  REVOKE ALL ON SEQUENCES FROM PUBLIC, anon, authenticated;
ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public
  REVOKE ALL ON FUNCTIONS FROM PUBLIC, anon, authenticated;

-- PUBLIC function execution is a global default. Limit the global change to
-- a dedicated NOLOGIN creator, never to the platform's postgres role.
CREATE ROLE eq_app_owner NOLOGIN;
GRANT eq_app_owner TO postgres;
GRANT CREATE, USAGE ON SCHEMA public TO eq_app_owner;
SET LOCAL ROLE eq_app_owner;
ALTER DEFAULT PRIVILEGES REVOKE EXECUTE ON FUNCTIONS FROM PUBLIC;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON TABLES TO service_role;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON SEQUENCES TO service_role;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT EXECUTE ON FUNCTIONS TO service_role;
RESET ROLE;
