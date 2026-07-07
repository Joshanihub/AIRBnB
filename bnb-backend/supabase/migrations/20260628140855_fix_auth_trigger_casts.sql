CREATE OR REPLACE FUNCTION public.handle_new_auth_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  requested_role text := upper(coalesce(new.raw_user_meta_data->>'requested_role', 'CLIENT'));
  safe_role text := 'CLIENT';
BEGIN
  -- Allow all custom roles needed by the app
  IF requested_role IN ('CLIENT', 'HOST', 'ADMIN', 'SUPER_ADMIN', 'GATEKEEPER', 'STAFF') THEN
    safe_role := requested_role;
  END IF;

  INSERT INTO public.users (
    supabase_auth_id,
    email,
    phone,
    name,
    role,
    auth_provider,
    is_verified,
    updated_at
  )
  VALUES (
    new.id::text,
    new.email,
    new.phone,
    coalesce(new.raw_user_meta_data->>'name', new.raw_user_meta_data->>'full_name', new.email, new.phone, 'Guest'),
    safe_role::"Role",
    (CASE
      WHEN new.phone IS NOT NULL AND new.email IS NULL THEN 'PHONE'
      WHEN coalesce(new.raw_app_meta_data->>'provider', '') = 'google' THEN 'GOOGLE'
      ELSE 'EMAIL'
    END)::"AuthProvider",
    coalesce(new.email_confirmed_at, new.phone_confirmed_at) IS NOT NULL,
    now()
  )
  ON CONFLICT (supabase_auth_id) DO UPDATE SET
    email = coalesce(excluded.email, public.users.email),
    phone = coalesce(excluded.phone, public.users.phone),
    role = coalesce(excluded.role::text, public.users.role::text)::"Role",
    updated_at = now();

  RETURN new;
END;
$$;
