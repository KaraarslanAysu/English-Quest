BEGIN;

-- Create application objects under the approved non-login owner.
SET LOCAL ROLE eq_app_owner;

CREATE TABLE public.profiles (
  user_id uuid PRIMARY KEY,
  display_name text NOT NULL CHECK (display_name = btrim(display_name) AND char_length(display_name) BETWEEN 1 AND 40),
  avatar_id text NOT NULL DEFAULT 'default' CHECK (avatar_id = 'default'),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.teacher_profiles (
  user_id uuid PRIMARY KEY REFERENCES public.profiles(user_id) ON DELETE CASCADE,
  organisation_name text CHECK (
    organisation_name = btrim(organisation_name) AND char_length(organisation_name) BETWEEN 1 AND 100
  ),
  activated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.teacher_profiles ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.profiles, public.teacher_profiles FROM PUBLIC, anon, authenticated;
GRANT SELECT ON public.profiles, public.teacher_profiles TO authenticated;
-- The migration role already has REFERENCES on auth.users and can assume
-- the application owner. Keep grants on the managed Auth schema unchanged.
RESET ROLE;
ALTER TABLE public.profiles ADD CONSTRAINT profiles_auth_user_fk
  FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;
CREATE POLICY own_profile ON public.profiles FOR SELECT TO authenticated USING (user_id = auth.uid());
CREATE POLICY own_teacher_profile ON public.teacher_profiles FOR SELECT TO authenticated USING (user_id = auth.uid());

-- Provisioning remains server-controlled until eligibility and profile onboarding are approved.
COMMIT;
