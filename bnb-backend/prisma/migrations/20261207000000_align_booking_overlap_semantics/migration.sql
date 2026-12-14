-- Align the exclusion constraint with checkout-exclusive availability checks.
-- PENDING and CONFIRMED bookings block availability in bookings.service.ts.
BEGIN;

DROP INDEX IF EXISTS bookings_room_dates_idx;
ALTER TABLE "bookings" DROP CONSTRAINT IF EXISTS bookings_no_overlap;

CREATE EXTENSION IF NOT EXISTS btree_gist;

ALTER TABLE "bookings"
ADD CONSTRAINT bookings_no_overlap
EXCLUDE USING gist (
  room_id WITH =,
  tsrange(check_in, check_out, '[)') WITH &&
)
WHERE (status IN ('PENDING', 'CONFIRMED'));

CREATE INDEX bookings_room_dates_idx
ON "bookings" (room_id, check_in, check_out)
WHERE status IN ('PENDING', 'CONFIRMED');

COMMIT;
