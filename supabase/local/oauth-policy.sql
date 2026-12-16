BEGIN;
CREATE SCHEMA IF NOT EXISTS eq_oauth;
REVOKE ALL ON SCHEMA eq_oauth FROM PUBLIC, anon, authenticated;
CREATE TABLE IF NOT EXISTS eq_oauth.testers (
  email text PRIMARY KEY CHECK (email = lower(btrim(email)))
);
REVOKE ALL ON eq_oauth.testers FROM PUBLIC, anon, authenticated;
GRANT USAGE ON SCHEMA eq_oauth TO supabase_auth_admin;

CREATE OR REPLACE FUNCTION eq_oauth.before_user_created(event jsonb)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
BEGIN
  IF event #>> '{user,app_metadata,provider}' = 'google'
     AND EXISTS (SELECT FROM eq_oauth.testers WHERE email = lower(event #>> '{user,email}')) THEN
    RETURN '{}'::jsonb;
  END IF;
  RETURN '{"error":{"http_code":403,"message":"This account is not approved for local OAuth testing."}}'::jsonb;
END;
$$;

CREATE OR REPLACE FUNCTION eq_oauth.custom_access_token(event jsonb)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
BEGIN
  IF EXISTS (
    SELECT FROM auth.users AS u
    JOIN eq_oauth.testers AS tester ON tester.email = lower(u.email)
    WHERE u.id = (event ->> 'user_id')::uuid AND u.email_confirmed_at IS NOT NULL
      AND u.raw_app_meta_data ->> 'provider' = 'google'
  ) THEN
    RETURN jsonb_build_object('claims', event -> 'claims');
  END IF;
  RETURN '{"error":{"http_code":403,"message":"This account is not approved for local OAuth testing."}}'::jsonb;
END;
$$;
REVOKE ALL ON FUNCTION eq_oauth.before_user_created(jsonb), eq_oauth.custom_access_token(jsonb)
  FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION eq_oauth.before_user_created(jsonb), eq_oauth.custom_access_token(jsonb)
  TO supabase_auth_admin;
COMMIT;
