-- Migration: Add RLS (Row-Level Security) Policies
-- Date: 2026-06-03
-- Description: Implements database-level security with Supabase RLS
-- NOTE: Run this AFTER enabling RLS on each table in Supabase dashboard

-- USERS TABLE RLS
-- Users can only see their own profile and public profiles
CREATE POLICY "Users can see own profile"
  ON users
  FOR SELECT
  USING (auth.uid()::text::bigint = id);

CREATE POLICY "Anyone can see public profiles"
  ON users
  FOR SELECT
  USING (is_active = true);

-- Users can only update their own profile
CREATE POLICY "Users can update own profile"
  ON users
  FOR UPDATE
  USING (auth.uid()::text::bigint = id)
  WITH CHECK (auth.uid()::text::bigint = id);

-- ROOMS TABLE RLS
-- Anyone can view published rooms
CREATE POLICY "Anyone can view published rooms"
  ON rooms
  FOR SELECT
  USING (is_published = true AND is_banned = false);

-- Hosts can view their own rooms (published or not)
CREATE POLICY "Hosts can view own rooms"
  ON rooms
  FOR SELECT
  USING (host_id = auth.uid()::text::bigint);

-- Hosts can create rooms
CREATE POLICY "Hosts can create rooms"
  ON rooms
  FOR INSERT
  WITH CHECK (host_id = auth.uid()::text::bigint);

-- Hosts can update their own rooms
CREATE POLICY "Hosts can update own rooms"
  ON rooms
  FOR UPDATE
  USING (host_id = auth.uid()::text::bigint)
  WITH CHECK (host_id = auth.uid()::text::bigint);

-- Hosts can delete their own rooms
CREATE POLICY "Hosts can delete own rooms"
  ON rooms
  FOR DELETE
  USING (host_id = auth.uid()::text::bigint);

-- BOOKINGS TABLE RLS
-- Guests can see their own bookings
CREATE POLICY "Guests can view own bookings"
  ON bookings
  FOR SELECT
  USING (user_id = auth.uid()::text::bigint);

-- Hosts can see bookings for their rooms
CREATE POLICY "Hosts can view bookings for their rooms"
  ON bookings
  FOR SELECT
  USING (
    room_id IN (
      SELECT id FROM rooms WHERE host_id = auth.uid()::text::bigint
    )
  );

-- Guests can create bookings
CREATE POLICY "Guests can create bookings"
  ON bookings
  FOR INSERT
  WITH CHECK (user_id = auth.uid()::text::bigint);

-- Guests can update their own bookings
CREATE POLICY "Guests can update own bookings"
  ON bookings
  FOR UPDATE
  USING (user_id = auth.uid()::text::bigint)
  WITH CHECK (user_id = auth.uid()::text::bigint);

-- PAYMENTS TABLE RLS
-- Users can only see their own payments
CREATE POLICY "Users can view own payments"
  ON payments
  FOR SELECT
  USING (user_id = auth.uid()::text::bigint);

-- Users can create their own payments
CREATE POLICY "Users can create own payments"
  ON payments
  FOR INSERT
  WITH CHECK (user_id = auth.uid()::text::bigint);

-- MESSAGES TABLE RLS
-- Users can see messages they sent or received
CREATE POLICY "Users can view own messages"
  ON messages
  FOR SELECT
  USING (
    sender_id = auth.uid()::text::bigint OR
    recipient_id = auth.uid()::text::bigint
  );

-- Users can only send messages themselves
CREATE POLICY "Users can send messages"
  ON messages
  FOR INSERT
  WITH CHECK (sender_id = auth.uid()::text::bigint);

-- Users can delete their own messages
CREATE POLICY "Users can delete own messages"
  ON messages
  FOR UPDATE
  USING (sender_id = auth.uid()::text::bigint)
  WITH CHECK (sender_id = auth.uid()::text::bigint);

-- REVIEWS TABLE RLS
-- Anyone can view approved reviews
CREATE POLICY "Anyone can view approved reviews"
  ON reviews
  FOR SELECT
  USING (is_hidden = false);

-- Admins can view all reviews
CREATE POLICY "Admins can view all reviews"
  ON reviews
  FOR SELECT
  USING (EXISTS (
    SELECT 1 FROM users
    WHERE id = auth.uid()::text::bigint AND role = 'SUPER_ADMIN'
  ));

-- Users can create reviews
CREATE POLICY "Users can create reviews"
  ON reviews
  FOR INSERT
  WITH CHECK (reviewer_id = auth.uid()::text::bigint);

-- Users can update their own reviews
CREATE POLICY "Users can update own reviews"
  ON reviews
  FOR UPDATE
  USING (reviewer_id = auth.uid()::text::bigint)
  WITH CHECK (reviewer_id = auth.uid()::text::bigint);

-- Users can delete their own reviews
CREATE POLICY "Users can delete own reviews"
  ON reviews
  FOR DELETE
  USING (reviewer_id = auth.uid()::text::bigint);

-- BLOCKED_USERS TABLE RLS
-- Users can only see their own blocks
CREATE POLICY "Users can view own blocks"
  ON blocked_users
  FOR SELECT
  USING (user_id = auth.uid()::text::bigint);

-- Users can block other users
CREATE POLICY "Users can block users"
  ON blocked_users
  FOR INSERT
  WITH CHECK (user_id = auth.uid()::text::bigint);

-- Users can unblock users
CREATE POLICY "Users can unblock users"
  ON blocked_users
  FOR DELETE
  USING (user_id = auth.uid()::text::bigint);

-- NOTIFICATIONS TABLE RLS
-- Users can only see their own notifications
CREATE POLICY "Users can view own notifications"
  ON notifications
  FOR SELECT
  USING (user_id = auth.uid()::text::bigint);

-- Update own notifications (mark read, etc.)
CREATE POLICY "Users can update own notifications"
  ON notifications
  FOR UPDATE
  USING (user_id = auth.uid()::text::bigint)
  WITH CHECK (user_id = auth.uid()::text::bigint);

-- Delete own notifications
CREATE POLICY "Users can delete own notifications"
  ON notifications
  FOR DELETE
  USING (user_id = auth.uid()::text::bigint);

-- ADMIN AUDIT LOG RLS (if you add one)
-- Only admins can view audit logs
-- CREATE POLICY "Admins can view audit logs"
--   ON audit_logs
--   FOR SELECT
--   USING (EXISTS (
--     SELECT 1 FROM users
--     WHERE id = auth.uid()::text::bigint AND role = 'SUPER_ADMIN'
--   ));

-- ENABLE RLS ON ALL TABLES
-- Run these in Supabase SQL Editor after creating the policies:
-- ALTER TABLE users ENABLE ROW LEVEL SECURITY;
-- ALTER TABLE rooms ENABLE ROW LEVEL SECURITY;
-- ALTER TABLE bookings ENABLE ROW LEVEL SECURITY;
-- ALTER TABLE payments ENABLE ROW LEVEL SECURITY;
-- ALTER TABLE messages ENABLE ROW LEVEL SECURITY;
-- ALTER TABLE reviews ENABLE ROW LEVEL SECURITY;
-- ALTER TABLE blocked_users ENABLE ROW LEVEL SECURITY;
-- ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;
