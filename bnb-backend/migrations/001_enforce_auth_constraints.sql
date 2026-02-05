-- Migration: Enforce Authentication Constraints
-- Purpose: Implement single source of truth for authentication
-- Date: 2026-02-05
-- WARNING: This will delete test/duplicate users

-- Step 1: Backup existing users (optional - comment out if not needed)
-- CREATE TABLE users_backup_20260205 AS SELECT * FROM users;

-- Step 2: Add unique constraints (check if they exist first)
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'users_email_unique') THEN
    ALTER TABLE users ADD CONSTRAINT users_email_unique UNIQUE (email);
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'users_phone_unique') THEN
    ALTER TABLE users ADD CONSTRAINT users_phone_unique UNIQUE (phone);
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'users_google_id_unique') THEN
    ALTER TABLE users ADD CONSTRAINT users_google_id_unique UNIQUE (google_id);
  END IF;
END $$;

-- Step 3: Ensure role column has proper constraint
ALTER TABLE users 
DROP CONSTRAINT IF EXISTS users_role_check;

ALTER TABLE users 
ADD CONSTRAINT users_role_check 
CHECK (role IN ('CLIENT', 'HOST', 'SUPER_ADMIN'));

-- Step 4: Ensure auth_provider column exists and has proper constraint
DO $$ 
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'users' AND column_name = 'auth_provider'
  ) THEN
    ALTER TABLE users ADD COLUMN auth_provider VARCHAR(10);
  END IF;
END $$;

ALTER TABLE users 
DROP CONSTRAINT IF EXISTS users_auth_provider_check;

ALTER TABLE users 
ADD CONSTRAINT users_auth_provider_check 
CHECK (auth_provider IN ('EMAIL', 'PHONE', 'GOOGLE'));

-- Step 5: Ensure NOT NULL constraints on critical fields
ALTER TABLE users 
ALTER COLUMN role SET NOT NULL;

ALTER TABLE users 
ALTER COLUMN auth_provider SET NOT NULL;

-- Step 6: Add is_active and is_verified if not exists
DO $$ 
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'users' AND column_name = 'is_active'
  ) THEN
    ALTER TABLE users ADD COLUMN is_active BOOLEAN DEFAULT TRUE;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'users' AND column_name = 'is_verified'
  ) THEN
    ALTER TABLE users ADD COLUMN is_verified BOOLEAN DEFAULT FALSE;
  END IF;
END $$;

-- Step 7: Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
CREATE INDEX IF NOT EXISTS idx_users_phone ON users(phone);
CREATE INDEX IF NOT EXISTS idx_users_google_id ON users(google_id);
CREATE INDEX IF NOT EXISTS idx_users_role ON users(role);
CREATE INDEX IF NOT EXISTS idx_users_auth_provider ON users(auth_provider);
CREATE INDEX IF NOT EXISTS idx_users_is_active ON users(is_active);

-- Step 8: Create updated_at trigger
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS update_users_updated_at ON users;

CREATE TRIGGER update_users_updated_at
BEFORE UPDATE ON users
FOR EACH ROW
EXECUTE FUNCTION update_updated_at_column();

-- Step 9: Delete duplicate/test users (BE CAREFUL!)
-- This keeps only the first occurrence of each email/phone
DELETE FROM users a
USING users b
WHERE a.id > b.id
AND (
  (a.email = b.email AND a.email IS NOT NULL) OR
  (a.phone = b.phone AND a.phone IS NOT NULL)
);

-- Step 10: Delete obvious test users (customize patterns as needed)
DELETE FROM users 
WHERE 
  email LIKE '%test%' OR
  email LIKE '%demo%' OR
  email LIKE '%example%' OR
  phone LIKE '%0000%' OR
  phone LIKE '%1111%' OR
  phone LIKE '%9999%';

-- Step 11: Verify no admin users exist (they should be manually provisioned)
-- Comment this out if you want to keep existing admins
-- DELETE FROM users WHERE role = 'SUPER_ADMIN';

COMMENT ON TABLE users IS 'Single source of truth for all user authentication';
COMMENT ON COLUMN users.role IS 'User role - assigned explicitly, never inferred';
COMMENT ON COLUMN users.auth_provider IS 'Primary authentication provider - one per user';
COMMENT ON COLUMN users.email IS 'Unique email address';
COMMENT ON COLUMN users.phone IS 'Unique phone number';
