-- Fix sessions.last_used_at schema drift
-- Migration changes last_used_at from nullable to NOT NULL with DEFAULT CURRENT_TIMESTAMP
-- This aligns the database schema with the Prisma schema definition

-- Step 1: Update existing NULL values to created_at (backfill)
UPDATE sessions SET last_used_at = created_at WHERE last_used_at IS NULL;

-- Step 2: Set DEFAULT value for the column
ALTER TABLE sessions ALTER COLUMN last_used_at SET DEFAULT CURRENT_TIMESTAMP;

-- Step 3: Set NOT NULL constraint
ALTER TABLE sessions ALTER COLUMN last_used_at SET NOT NULL;
