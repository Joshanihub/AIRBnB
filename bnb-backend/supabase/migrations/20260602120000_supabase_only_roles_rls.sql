SET search_path = public;

ALTER TYPE "Role" ADD VALUE IF NOT EXISTS 'GATEKEEPER';
ALTER TYPE "Role" ADD VALUE IF NOT EXISTS 'ADMIN';
ALTER TYPE "Role" ADD VALUE IF NOT EXISTS 'STAFF';

CREATE INDEX IF NOT EXISTS users_supabase_auth_id_idx ON public.users (supabase_auth_id);
CREATE INDEX IF NOT EXISTS users_role_idx ON public.users (role);
CREATE INDEX IF NOT EXISTS user_roles_user_id_idx ON public.user_roles (user_id);
CREATE INDEX IF NOT EXISTS user_roles_role_id_idx ON public.user_roles (role_id);
CREATE INDEX IF NOT EXISTS role_definitions_name_idx ON public.role_definitions (name);
CREATE INDEX IF NOT EXISTS role_permissions_role_id_idx ON public.role_permissions (role_id);
CREATE INDEX IF NOT EXISTS role_permissions_permission_id_idx ON public.role_permissions (permission_id);
CREATE INDEX IF NOT EXISTS permission_definitions_name_idx ON public.permission_definitions (name);

CREATE OR REPLACE FUNCTION public.current_app_user_id()
RETURNS integer
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT id
  FROM public.users
  WHERE supabase_auth_id = auth.uid()::text
  LIMIT 1
$$;

CREATE OR REPLACE FUNCTION public.current_app_role()
RETURNS "Role"
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT role
  FROM public.users
  WHERE supabase_auth_id = auth.uid()::text
  LIMIT 1
$$;

CREATE OR REPLACE FUNCTION public.has_app_role(role_name text)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.users u
    WHERE u.supabase_auth_id = auth.uid()::text
      AND u.role::text = upper(role_name)
  )
  OR EXISTS (
    SELECT 1
    FROM public.users u
    JOIN public.user_roles ur ON ur.user_id = u.id
    JOIN public.role_definitions rd ON rd.id = ur.role_id
    WHERE u.supabase_auth_id = auth.uid()::text
      AND rd.name::text = upper(role_name)
  )
$$;

CREATE OR REPLACE FUNCTION public.app_user_roles(target_user_id integer)
RETURNS TABLE(role_name text)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT u.role::text
  FROM public.users u
  WHERE u.id = target_user_id
  UNION
  SELECT rd.name::text
  FROM public.user_roles ur
  JOIN public.role_definitions rd ON rd.id = ur.role_id
  WHERE ur.user_id = target_user_id
$$;

CREATE OR REPLACE FUNCTION public.app_user_permissions(target_user_id integer)
RETURNS TABLE(permission_name text)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT DISTINCT pd.name::text
  FROM public.user_roles ur
  JOIN public.role_permissions rp ON rp.role_id = ur.role_id
  JOIN public.permission_definitions pd ON pd.id = rp.permission_id
  WHERE ur.user_id = target_user_id
$$;

CREATE OR REPLACE FUNCTION public.handle_new_auth_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  requested_role text := upper(coalesce(new.raw_user_meta_data->>'requested_role', 'CLIENT'));
  safe_role "Role" := 'CLIENT';
BEGIN
  IF requested_role IN ('CLIENT', 'HOST') THEN
    safe_role := requested_role::"Role";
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
    safe_role,
    CASE
      WHEN new.phone IS NOT NULL AND new.email IS NULL THEN 'PHONE'::"AuthProvider"
      WHEN coalesce(new.raw_app_meta_data->>'provider', '') = 'google' THEN 'GOOGLE'::"AuthProvider"
      ELSE 'EMAIL'::"AuthProvider"
    END,
    coalesce(new.email_confirmed_at, new.phone_confirmed_at) IS NOT NULL,
    now()
  )
  ON CONFLICT (supabase_auth_id) DO UPDATE SET
    email = coalesce(excluded.email, public.users.email),
    phone = coalesce(excluded.phone, public.users.phone),
    updated_at = now();

  RETURN new;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT OR UPDATE OF email, phone, raw_user_meta_data, raw_app_meta_data, email_confirmed_at, phone_confirmed_at
  ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_auth_user();

ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."Room" ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."RoomImage" ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."Booking" ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."SavedRoom" ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."Notification" ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."Message" ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS users_self_read ON public.users;
CREATE POLICY users_self_read ON public.users
  FOR SELECT
  USING (
    supabase_auth_id = auth.uid()::text
    OR public.has_app_role('ADMIN')
    OR public.has_app_role('SUPER_ADMIN')
    OR public.has_app_role('STAFF')
    OR public.has_app_role('GATEKEEPER')
  );

DROP POLICY IF EXISTS users_self_insert ON public.users;
CREATE POLICY users_self_insert ON public.users
  FOR INSERT
  WITH CHECK (
    supabase_auth_id = auth.uid()::text
    AND role IN ('CLIENT', 'HOST')
  );

DROP POLICY IF EXISTS users_self_update ON public.users;
CREATE POLICY users_self_update ON public.users
  FOR UPDATE
  USING (supabase_auth_id = auth.uid()::text)
  WITH CHECK (supabase_auth_id = auth.uid()::text);

DROP POLICY IF EXISTS rooms_public_read ON public."Room";
CREATE POLICY rooms_public_read ON public."Room"
  FOR SELECT
  USING (is_active = true AND is_published = true);

DROP POLICY IF EXISTS rooms_host_manage ON public."Room";
CREATE POLICY rooms_host_manage ON public."Room"
  FOR ALL
  USING (
    owner_id = public.current_app_user_id()
    OR public.has_app_role('ADMIN')
    OR public.has_app_role('SUPER_ADMIN')
  )
  WITH CHECK (
    owner_id = public.current_app_user_id()
    OR public.has_app_role('ADMIN')
    OR public.has_app_role('SUPER_ADMIN')
  );

DROP POLICY IF EXISTS room_images_public_read ON public."RoomImage";
CREATE POLICY room_images_public_read ON public."RoomImage"
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public."Room" r
      WHERE r.id = room_id AND r.is_active = true AND r.is_published = true
    )
  );

DROP POLICY IF EXISTS bookings_participant_access ON public."Booking";
CREATE POLICY bookings_participant_access ON public."Booking"
  FOR ALL
  USING (
    user_id = public.current_app_user_id()
    OR EXISTS (
      SELECT 1 FROM public."Room" r
      WHERE r.id = room_id AND r.owner_id = public.current_app_user_id()
    )
    OR public.has_app_role('ADMIN')
    OR public.has_app_role('SUPER_ADMIN')
    OR public.has_app_role('STAFF')
  )
  WITH CHECK (
    user_id = public.current_app_user_id()
    OR public.has_app_role('ADMIN')
    OR public.has_app_role('SUPER_ADMIN')
  );

DROP POLICY IF EXISTS saved_rooms_self_access ON public."SavedRoom";
CREATE POLICY saved_rooms_self_access ON public."SavedRoom"
  FOR ALL
  USING (user_id = public.current_app_user_id())
  WITH CHECK (user_id = public.current_app_user_id());

DROP POLICY IF EXISTS notifications_self_read ON public."Notification";
CREATE POLICY notifications_self_read ON public."Notification"
  FOR ALL
  USING (user_id = public.current_app_user_id())
  WITH CHECK (user_id = public.current_app_user_id());

DROP POLICY IF EXISTS messages_participant_access ON public."Message";
CREATE POLICY messages_participant_access ON public."Message"
  FOR ALL
  USING (
    sender_id = public.current_app_user_id()
    OR receiver_id = public.current_app_user_id()
    OR public.has_app_role('ADMIN')
    OR public.has_app_role('SUPER_ADMIN')
    OR public.has_app_role('GATEKEEPER')
  )
  WITH CHECK (
    sender_id = public.current_app_user_id()
    OR public.has_app_role('ADMIN')
    OR public.has_app_role('SUPER_ADMIN')
  );

GRANT EXECUTE ON FUNCTION public.current_app_user_id() TO authenticated;
GRANT EXECUTE ON FUNCTION public.current_app_role() TO authenticated;
GRANT EXECUTE ON FUNCTION public.has_app_role(text) TO authenticated;
GRANT EXECUTE ON FUNCTION public.app_user_roles(integer) TO service_role;
GRANT EXECUTE ON FUNCTION public.app_user_permissions(integer) TO service_role;
