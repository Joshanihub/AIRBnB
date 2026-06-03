-- Remove legacy application-managed authentication artifacts.
-- Supabase Auth is now the only session and credential authority.

drop table if exists "RefreshToken" cascade;

alter table "users"
  drop column if exists "password_hash",
  drop column if exists "google_id",
  drop column if exists "biometric_token",
  drop column if exists "security_answer_hash";
