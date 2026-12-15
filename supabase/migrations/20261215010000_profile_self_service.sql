BEGIN;
SET LOCAL ROLE eq_app_owner;
ALTER TABLE public.profiles DROP CONSTRAINT profiles_avatar_id_check;
ALTER TABLE public.profiles ADD CONSTRAINT profiles_avatar_id_check CHECK (avatar_id IN ('default', 'comet', 'spark', 'bloom'));
GRANT INSERT (user_id, display_name, avatar_id), UPDATE (display_name, avatar_id) ON public.profiles TO authenticated;
GRANT INSERT (user_id, organisation_name), UPDATE (organisation_name) ON public.teacher_profiles TO authenticated;
RESET ROLE;
CREATE POLICY create_own_profile ON public.profiles FOR INSERT TO authenticated WITH CHECK (user_id = (SELECT auth.uid()));
CREATE POLICY update_own_profile ON public.profiles FOR UPDATE TO authenticated
 USING (user_id = (SELECT auth.uid())) WITH CHECK (user_id = (SELECT auth.uid()));
CREATE POLICY activate_own_teacher_profile ON public.teacher_profiles FOR INSERT TO authenticated WITH CHECK (user_id = (SELECT auth.uid()));
CREATE POLICY update_own_teacher_profile ON public.teacher_profiles FOR UPDATE TO authenticated
 USING (user_id = (SELECT auth.uid())) WITH CHECK (user_id = (SELECT auth.uid()));
COMMIT;
