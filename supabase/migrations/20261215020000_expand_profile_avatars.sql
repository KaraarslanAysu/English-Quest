BEGIN;
SET LOCAL ROLE eq_app_owner;

ALTER TABLE public.profiles
  DROP CONSTRAINT profiles_avatar_id_check,
  ADD CONSTRAINT profiles_avatar_id_check CHECK (avatar_id IN (
    'default', 'comet', 'spark', 'bloom', 'atlas', 'sage',
    'river', 'fern', 'sunny', 'nova', 'pearl', 'cedar'
  ));

RESET ROLE;
COMMIT;
