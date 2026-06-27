-- Performance Indexes
CREATE INDEX idx_rooms_location ON rooms USING GIN (to_tsvector('english', location));
CREATE INDEX idx_rooms_status ON rooms(status);
CREATE INDEX idx_rooms_host_id ON rooms(host_id);
CREATE INDEX idx_rooms_category ON rooms(category);

CREATE INDEX idx_bookings_room_id ON bookings(room_id);
CREATE INDEX idx_bookings_guest_id ON bookings(guest_id);
CREATE INDEX idx_bookings_dates ON bookings(check_in, check_out);

CREATE INDEX idx_availability_room_dates ON availability_cache(room_id, start_date, end_date);
CREATE INDEX idx_booking_dates_room ON booking_dates(room_id, blocked_date);

CREATE INDEX idx_messages_conversation_id ON messages(conversation_id);
CREATE INDEX idx_conversations_participants ON conversations(participant_one_id, participant_two_id);

CREATE INDEX idx_payments_booking_id ON payments(booking_id);
CREATE INDEX idx_payments_user_id ON payments(user_id);
