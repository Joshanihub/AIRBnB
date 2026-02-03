-- sql-dialect: postgres
-- PostgreSQL Migration Script - Role Updates  
-- This script uses PostgreSQL-specific syntax including ENUM types, DO blocks, and type casting
-- Update Role enum to support three-tier marketplace (PostgreSQL compatible)
-- Step 1: Create new enum types
CREATE TYPE "Role_new" AS ENUM ('client', 'host', 'super_admin');
CREATE TYPE "PlanType_new" AS ENUM ('host', 'super_admin');

-- Step 2: Update existing data to use new values
-- Convert existing admin users to super_admin
UPDATE "User" SET role = 'super_admin'::"Role_new" WHERE role = 'admin'::"Role";

-- Convert existing client plans to host
UPDATE "Plan" SET type = 'host'::"PlanType_new" WHERE type = 'client'::"PlanType";

-- Step 3: Drop foreign key constraints that reference the enum
ALTER TABLE "User" DROP CONSTRAINT IF EXISTS "fk_host_approved_by";

-- Step 4: Update columns to use new enum types
ALTER TABLE "User" ALTER COLUMN "role" TYPE "Role_new" USING role::text::"Role_new";
ALTER TABLE "Plan" ALTER COLUMN "type" TYPE "PlanType_new" USING type::text::"PlanType_new";

-- Step 5: Add new host-specific fields if they don't exist
DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'User' AND column_name = 'host_approved') THEN
        ALTER TABLE "User" ADD COLUMN "host_approved" BOOLEAN DEFAULT false;
        ALTER TABLE "User" ADD COLUMN "host_approved_at" TIMESTAMP;
        ALTER TABLE "User" ADD COLUMN "host_approved_by" INTEGER;
    END IF;
END $$;

-- Step 6: Re-add foreign key constraint
ALTER TABLE "User" ADD CONSTRAINT "fk_host_approved_by" 
FOREIGN KEY ("host_approved_by") REFERENCES "User"("id") ON DELETE SET NULL;

-- Step 7: Drop old enum types
DROP TYPE "Role";
DROP TYPE "PlanType";

-- Step 8: Rename new types to original names
ALTER TYPE "Role_new" RENAME TO "Role";
ALTER TYPE "PlanType_new" RENAME TO "PlanType";

-- Step 9: Set default values
ALTER TABLE "User" ALTER COLUMN "role" SET DEFAULT 'client';
ALTER TABLE "Plan" ALTER COLUMN "type" SET DEFAULT 'host';
