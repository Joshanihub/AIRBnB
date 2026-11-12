-- Booking Overlap Protection
-- Prevents double-booking of the same room for overlapping dates
-- Uses PostgreSQL exclusion constraint with daterange and gist index

-- Enable btree_gist extension (required for exclusion constraints on daterange)
CREATE EXTENSION IF NOT EXISTS btree_gist;

-- Add exclusion constraint to prevent overlapping bookings
-- Note: check_in and check_out are TIMESTAMP, so we cast to DATE for daterange
-- Allows the same room_id ONLY if date ranges do NOT overlap
-- Excludes CANCELLED bookings from the check (they don't block availability)
ALTER TABLE "bookings" 
ADD CONSTRAINT bookings_no_overlap 
EXCLUDE USING gist (
  room_id WITH =,
  daterange(check_in::date, check_out::date, '[]') WITH &&
)
WHERE (status != 'CANCELLED');

-- Create index to improve overlap query performance
CREATE INDEX IF NOT EXISTS bookings_room_dates_idx ON bookings(room_id, check_in, check_out) 
WHERE status != 'CANCELLED';
