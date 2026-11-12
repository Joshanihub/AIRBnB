-- Complete Schema Migration
-- Brings database from init state to full application schema
-- Includes: sessions, blocked_users, conversations, experiences, reset_token columns
-- Safe for existing database: uses IF NOT EXISTS and conditional DDL

-- Add reset_token columns to users (for password reset functionality)
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'users' AND column_name = 'reset_token'
    ) THEN
        ALTER TABLE "users" ADD COLUMN "reset_token" TEXT;
    END IF;
    
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'users' AND column_name = 'reset_token_expiry'
    ) THEN
        ALTER TABLE "users" ADD COLUMN "reset_token_expiry" TIMESTAMP(3);
    END IF;
END $$;

-- Create unique index on reset_token
DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_indexes WHERE indexname = 'users_reset_token_key') THEN
        CREATE UNIQUE INDEX "users_reset_token_key" ON "users"("reset_token") WHERE "reset_token" IS NOT NULL;
    END IF;
END $$;

-- CreateTable: sessions (for refresh token management with hashed storage)
CREATE TABLE IF NOT EXISTS "sessions" (
    "id" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "refresh_token" TEXT NOT NULL,
    "user_agent" TEXT,
    "ip_address" TEXT,
    "expires_at" TIMESTAMP(3) NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "last_used_at" TIMESTAMP(3),

    CONSTRAINT "sessions_pkey" PRIMARY KEY ("id")
);

-- CreateIndex for sessions
DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_indexes WHERE indexname = 'sessions_user_id_idx') THEN
        CREATE INDEX "sessions_user_id_idx" ON "sessions"("user_id");
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_indexes WHERE indexname = 'sessions_refresh_token_key') THEN
        CREATE UNIQUE INDEX "sessions_refresh_token_key" ON "sessions"("refresh_token");
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_indexes WHERE indexname = 'sessions_expires_at_idx') THEN
        CREATE INDEX "sessions_expires_at_idx" ON "sessions"("expires_at");
    END IF;
END $$;

-- AddForeignKey for sessions
DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'sessions_user_id_fkey') THEN
        ALTER TABLE "sessions" ADD CONSTRAINT "sessions_user_id_fkey" 
        FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
    END IF;
END $$;

-- CreateTable: blocked_users
CREATE TABLE IF NOT EXISTS "blocked_users" (
    "id" TEXT NOT NULL,
    "blocker_id" TEXT NOT NULL,
    "blocked_id" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "blocked_users_pkey" PRIMARY KEY ("id")
);

-- CreateIndex for blocked_users
DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_indexes WHERE indexname = 'blocked_users_blocker_id_idx') THEN
        CREATE INDEX "blocked_users_blocker_id_idx" ON "blocked_users"("blocker_id");
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_indexes WHERE indexname = 'blocked_users_blocked_id_idx') THEN
        CREATE INDEX "blocked_users_blocked_id_idx" ON "blocked_users"("blocked_id");
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_indexes WHERE indexname = 'blocked_users_blocker_id_blocked_id_key') THEN
        CREATE UNIQUE INDEX "blocked_users_blocker_id_blocked_id_key" ON "blocked_users"("blocker_id", "blocked_id");
    END IF;
END $$;

-- AddForeignKey for blocked_users
DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'blocked_users_blocker_id_fkey') THEN
        ALTER TABLE "blocked_users" ADD CONSTRAINT "blocked_users_blocker_id_fkey" 
        FOREIGN KEY ("blocker_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'blocked_users_blocked_id_fkey') THEN
        ALTER TABLE "blocked_users" ADD CONSTRAINT "blocked_users_blocked_id_fkey" 
        FOREIGN KEY ("blocked_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
    END IF;
END $$;

-- CreateTable: conversations
CREATE TABLE IF NOT EXISTS "conversations" (
    "id" TEXT NOT NULL,
    "participant_one_id" TEXT NOT NULL,
    "participant_two_id" TEXT NOT NULL,
    "last_message_at" TIMESTAMP(3),
    "booking_id" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "conversations_pkey" PRIMARY KEY ("id")
);

-- CreateIndex for conversations
DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_indexes WHERE indexname = 'conversations_participant_one_id_idx') THEN
        CREATE INDEX "conversations_participant_one_id_idx" ON "conversations"("participant_one_id");
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_indexes WHERE indexname = 'conversations_participant_two_id_idx') THEN
        CREATE INDEX "conversations_participant_two_id_idx" ON "conversations"("participant_two_id");
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_indexes WHERE indexname = 'conversations_participant_one_id_participant_two_id_key') THEN
        CREATE UNIQUE INDEX "conversations_participant_one_id_participant_two_id_key" ON "conversations"("participant_one_id", "participant_two_id");
    END IF;
END $$;

-- AddForeignKey for conversations
DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'conversations_participant_one_id_fkey') THEN
        ALTER TABLE "conversations" ADD CONSTRAINT "conversations_participant_one_id_fkey" 
        FOREIGN KEY ("participant_one_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'conversations_participant_two_id_fkey') THEN
        ALTER TABLE "conversations" ADD CONSTRAINT "conversations_participant_two_id_fkey" 
        FOREIGN KEY ("participant_two_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
    END IF;
END $$;

-- CreateTable: experiences
CREATE TABLE IF NOT EXISTS "experiences" (
    "id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT,
    "location" TEXT,
    "city" TEXT,
    "country" TEXT NOT NULL DEFAULT 'Kenya',
    "price" DECIMAL(10,2) NOT NULL,
    "currency" TEXT NOT NULL DEFAULT 'KES',
    "duration" INTEGER,
    "category" TEXT,
    "images" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "is_featured" BOOLEAN NOT NULL DEFAULT false,
    "max_guests" INTEGER NOT NULL DEFAULT 1,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "experiences_pkey" PRIMARY KEY ("id")
);

-- CreateIndex for experiences
DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_indexes WHERE indexname = 'experiences_is_active_idx') THEN
        CREATE INDEX "experiences_is_active_idx" ON "experiences"("is_active");
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_indexes WHERE indexname = 'experiences_is_featured_idx') THEN
        CREATE INDEX "experiences_is_featured_idx" ON "experiences"("is_featured");
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_indexes WHERE indexname = 'experiences_city_idx') THEN
        CREATE INDEX "experiences_city_idx" ON "experiences"("city");
    END IF;
END $$;

-- Add foreign key for messages.conversation_id if it doesn't exist
DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'messages_conversation_id_fkey') THEN
        ALTER TABLE "messages" ADD CONSTRAINT "messages_conversation_id_fkey" 
        FOREIGN KEY ("conversation_id") REFERENCES "conversations"("id") ON DELETE CASCADE ON UPDATE CASCADE;
    END IF;
END $$;
