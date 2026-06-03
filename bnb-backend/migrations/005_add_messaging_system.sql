-- Migration: Add messaging system tables
-- Date: 2026-06-03
-- Description: Creates tables for messaging and blocking users

-- Create messages table
CREATE TABLE IF NOT EXISTS messages (
  id BIGSERIAL PRIMARY KEY,
  sender_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  recipient_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  conversation_id TEXT NOT NULL,
  content TEXT NOT NULL,
  is_read BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),

  -- Indexes for query performance
  CONSTRAINT no_self_message CHECK (sender_id != recipient_id)
);

CREATE INDEX IF NOT EXISTS idx_messages_conversation_id ON messages(conversation_id);
CREATE INDEX IF NOT EXISTS idx_messages_sender_id ON messages(sender_id);
CREATE INDEX IF NOT EXISTS idx_messages_recipient_id ON messages(recipient_id);
CREATE INDEX IF NOT EXISTS idx_messages_is_read ON messages(is_read);
CREATE INDEX IF NOT EXISTS idx_messages_created_at ON messages(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_messages_conversation_user ON messages(conversation_id, recipient_id, is_read);

-- Create blocked users table
CREATE TABLE IF NOT EXISTS blocked_users (
  id BIGSERIAL PRIMARY KEY,
  user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  blocked_user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),

  -- Ensure unique blocking per user pair
  UNIQUE(user_id, blocked_user_id),

  -- Prevent self-blocking
  CONSTRAINT no_self_block CHECK (user_id != blocked_user_id)
);

CREATE INDEX IF NOT EXISTS idx_blocked_users_user_id ON blocked_users(user_id);
CREATE INDEX IF NOT EXISTS idx_blocked_users_blocked_user_id ON blocked_users(blocked_user_id);

-- Update messages table
ALTER TABLE messages ADD COLUMN IF NOT EXISTS deleted_at TIMESTAMP WITH TIME ZONE;

-- Create conversation materialized view for better performance
-- This shows the last message in each conversation
CREATE MATERIALIZED VIEW IF NOT EXISTS conversations_view AS
SELECT
  m.conversation_id,
  CASE
    WHEN CAST(SPLIT_PART(m.conversation_id, '-', 1) AS BIGINT) < CAST(SPLIT_PART(m.conversation_id, '-', 2) AS BIGINT)
    THEN CAST(SPLIT_PART(m.conversation_id, '-', 1) AS BIGINT)
    ELSE CAST(SPLIT_PART(m.conversation_id, '-', 2) AS BIGINT)
  END AS user_1_id,
  CASE
    WHEN CAST(SPLIT_PART(m.conversation_id, '-', 1) AS BIGINT) > CAST(SPLIT_PART(m.conversation_id, '-', 2) AS BIGINT)
    THEN CAST(SPLIT_PART(m.conversation_id, '-', 1) AS BIGINT)
    ELSE CAST(SPLIT_PART(m.conversation_id, '-', 2) AS BIGINT)
  END AS user_2_id,
  m.id as last_message_id,
  m.content as last_message,
  m.created_at as last_message_at,
  m.sender_id
FROM messages m
WHERE m.id = (
  SELECT MAX(id)
  FROM messages m2
  WHERE m2.conversation_id = m.conversation_id
  AND m2.deleted_at IS NULL
)
AND m.deleted_at IS NULL;

CREATE INDEX IF NOT EXISTS idx_conversations_view_user_1 ON conversations_view(user_1_id);
CREATE INDEX IF NOT EXISTS idx_conversations_view_user_2 ON conversations_view(user_2_id);

-- Enable realtime for messages (optional, for live chat)
ALTER PUBLICATION supabase_realtime ADD TABLE messages;
ALTER PUBLICATION supabase_realtime ADD TABLE blocked_users;
