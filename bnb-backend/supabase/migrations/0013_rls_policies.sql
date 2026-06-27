-- Enable RLS on all tables
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE studio_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE rooms ENABLE ROW LEVEL SECURITY;
ALTER TABLE room_images ENABLE ROW LEVEL SECURITY;
ALTER TABLE amenities ENABLE ROW LEVEL SECURITY;
ALTER TABLE booking_dates ENABLE ROW LEVEL SECURITY;
ALTER TABLE availability_cache ENABLE ROW LEVEL SECURITY;
ALTER TABLE bookings ENABLE ROW LEVEL SECURITY;
ALTER TABLE payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE payment_methods ENABLE ROW LEVEL SECURITY;
ALTER TABLE invoices ENABLE ROW LEVEL SECURITY;
ALTER TABLE reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE room_ratings ENABLE ROW LEVEL SECURITY;
ALTER TABLE conversations ENABLE ROW LEVEL SECURITY;
ALTER TABLE messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE blocked_users ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE notification_preferences ENABLE ROW LEVEL SECURITY;
ALTER TABLE admin_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE moderation_queue ENABLE ROW LEVEL SECURITY;
ALTER TABLE platform_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE ai_interactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE recommendation_cache ENABLE ROW LEVEL SECURITY;

-- Helper function to check roles (using JWT claims or direct table lookup)
-- Usually JWT claims are better, but we'll stick to a direct lookup for simplicity if JWT claims aren't fully injected yet
CREATE OR REPLACE FUNCTION public.user_role()
RETURNS text
LANGUAGE sql SECURITY DEFINER
AS $$
  SELECT role::text FROM public.profiles WHERE id = auth.uid();
$$;

-- PROFILES
CREATE POLICY "Public profiles are viewable by everyone" ON profiles FOR SELECT USING (true);
CREATE POLICY "Users can insert their own profile" ON profiles FOR INSERT WITH CHECK (auth.uid() = id);
CREATE POLICY "Users can update own profile" ON profiles FOR UPDATE USING (auth.uid() = id);

-- STUDIO CATEGORIES
CREATE POLICY "Categories are viewable by everyone" ON studio_categories FOR SELECT USING (is_active = true);
CREATE POLICY "Only admins can modify categories" ON studio_categories USING (public.user_role() IN ('ADMIN', 'SUPER_ADMIN'));

-- ROOMS
CREATE POLICY "Rooms are viewable by everyone if published" ON rooms FOR SELECT USING (status = 'PUBLISHED' OR auth.uid() = host_id OR public.user_role() IN ('ADMIN', 'SUPER_ADMIN'));
CREATE POLICY "Hosts can insert rooms" ON rooms FOR INSERT WITH CHECK (auth.uid() = host_id AND public.user_role() IN ('HOST', 'ADMIN', 'SUPER_ADMIN'));
CREATE POLICY "Hosts can update own rooms" ON rooms FOR UPDATE USING (auth.uid() = host_id OR public.user_role() IN ('ADMIN', 'SUPER_ADMIN'));
CREATE POLICY "Hosts can delete own rooms" ON rooms FOR DELETE USING (auth.uid() = host_id OR public.user_role() IN ('ADMIN', 'SUPER_ADMIN'));

-- ROOM IMAGES & AMENITIES
CREATE POLICY "Public read access" ON room_images FOR SELECT USING (true);
CREATE POLICY "Public read access for amenities" ON amenities FOR SELECT USING (true);

-- Allow host to manage images and amenities based on room ownership
CREATE POLICY "Host manage images" ON room_images USING (
  EXISTS (SELECT 1 FROM rooms WHERE rooms.id = room_images.room_id AND rooms.host_id = auth.uid())
);
CREATE POLICY "Host manage amenities" ON amenities USING (
  EXISTS (SELECT 1 FROM rooms WHERE rooms.id = amenities.room_id AND rooms.host_id = auth.uid())
);

-- BOOKINGS
CREATE POLICY "Users can view own bookings" ON bookings FOR SELECT USING (auth.uid() = guest_id OR EXISTS (SELECT 1 FROM rooms WHERE rooms.id = bookings.room_id AND rooms.host_id = auth.uid()) OR public.user_role() IN ('ADMIN', 'SUPER_ADMIN'));
CREATE POLICY "Users can insert own bookings" ON bookings FOR INSERT WITH CHECK (auth.uid() = guest_id);
CREATE POLICY "Users can update own bookings" ON bookings FOR UPDATE USING (auth.uid() = guest_id OR EXISTS (SELECT 1 FROM rooms WHERE rooms.id = bookings.room_id AND rooms.host_id = auth.uid()) OR public.user_role() IN ('ADMIN', 'SUPER_ADMIN'));

-- PAYMENTS
CREATE POLICY "Users can view own payments" ON payments FOR SELECT USING (auth.uid() = user_id OR public.user_role() IN ('ADMIN', 'SUPER_ADMIN'));
CREATE POLICY "Users can insert own payments" ON payments FOR INSERT WITH CHECK (auth.uid() = user_id);

-- REVIEWS
CREATE POLICY "Reviews are viewable by everyone" ON reviews FOR SELECT USING (is_hidden = false OR auth.uid() = reviewer_id OR public.user_role() IN ('ADMIN', 'SUPER_ADMIN'));
CREATE POLICY "Users can insert own reviews" ON reviews FOR INSERT WITH CHECK (auth.uid() = reviewer_id);
CREATE POLICY "Users can update own reviews" ON reviews FOR UPDATE USING (auth.uid() = reviewer_id);

-- MESSAGING
CREATE POLICY "Users can view own conversations" ON conversations FOR SELECT USING (auth.uid() = participant_one_id OR auth.uid() = participant_two_id);
CREATE POLICY "Users can view own messages" ON messages FOR SELECT USING (
  EXISTS (SELECT 1 FROM conversations c WHERE c.id = messages.conversation_id AND (c.participant_one_id = auth.uid() OR c.participant_two_id = auth.uid()))
);
CREATE POLICY "Users can insert own messages" ON messages FOR INSERT WITH CHECK (auth.uid() = sender_id);

-- NOTIFICATIONS
CREATE POLICY "Users can view own notifications" ON notifications FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can update own notifications" ON notifications FOR UPDATE USING (auth.uid() = user_id);

-- ADMIN & LOGS (Strictly Super Admin / Admin)
CREATE POLICY "Admins can view logs" ON admin_logs FOR SELECT USING (public.user_role() IN ('ADMIN', 'SUPER_ADMIN'));
CREATE POLICY "Admins can view moderation queue" ON moderation_queue FOR SELECT USING (public.user_role() IN ('ADMIN', 'SUPER_ADMIN'));
