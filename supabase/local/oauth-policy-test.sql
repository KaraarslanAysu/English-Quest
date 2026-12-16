BEGIN;
INSERT INTO eq_oauth.testers VALUES ('oauth-policy-fixture@example.test') ON CONFLICT DO NOTHING;
INSERT INTO auth.users (id, email, email_confirmed_at, raw_app_meta_data) VALUES
  ('babbad00-0000-4000-8000-000000000001', 'oauth-policy-fixture@example.test', now(), '{"provider":"google"}'),
  ('babbad00-0000-4000-8000-000000000002', 'oauth-policy-denied@example.test', now(), '{"provider":"google"}');
DO $$
BEGIN
  ASSERT has_function_privilege('supabase_auth_admin', 'eq_oauth.before_user_created(jsonb)', 'EXECUTE');
  ASSERT has_function_privilege('supabase_auth_admin', 'eq_oauth.custom_access_token(jsonb)', 'EXECUTE');
  ASSERT NOT has_function_privilege('authenticated', 'eq_oauth.custom_access_token(jsonb)', 'EXECUTE');
  ASSERT eq_oauth.before_user_created('{"user":{"email":"oauth-policy-fixture@example.test","app_metadata":{"provider":"google"}}}') = '{}';
  ASSERT (eq_oauth.before_user_created('{"user":{"email":"oauth-policy-denied@example.test","app_metadata":{"provider":"google"}}}') #>> '{error,http_code}') = '403';
  ASSERT (eq_oauth.before_user_created('{"user":{"email":"oauth-policy-fixture@example.test","app_metadata":{"provider":"email"}}}') #>> '{error,http_code}') = '403';
  ASSERT eq_oauth.custom_access_token('{"user_id":"babbad00-0000-4000-8000-000000000001","claims":{"role":"authenticated"}}') = '{"claims":{"role":"authenticated"}}';
  ASSERT (eq_oauth.custom_access_token('{"user_id":"babbad00-0000-4000-8000-000000000002","claims":{"role":"authenticated"}}') #>> '{error,http_code}') = '403';
END;
$$;
ROLLBACK;
