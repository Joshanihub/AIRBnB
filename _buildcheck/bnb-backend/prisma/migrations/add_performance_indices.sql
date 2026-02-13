-- Performance indices for search and subscription features

-- Search indices
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_room_search ON "Room" USING GIN (
  to_tsvector('english',
    coalesce(name, '') || ' ' ||
    coalesce(description, '') || ' ' ||
    coalesce(address, '')
  )
);

CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_room_location ON "Room" (latitude, longitude) WHERE latitude IS NOT NULL AND longitude IS NOT NULL;
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_room_price ON "Room" (price_per_night);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_room_category ON "Room" (category);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_room_published_active ON "Room" (is_published, is_active, created_at DESC);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_room_rating ON "Room" (avg_rating DESC) WHERE avg_rating IS NOT NULL;

-- Subscription indices
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_subscription_user_status ON "Subscription" (user_id, status);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_subscription_grace_period ON "Subscription" (grace_period_end) WHERE grace_period_end IS NOT NULL;
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_subscription_period_end ON "Subscription" (current_period_end);

-- Audit log indices
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_audit_log_entity ON "AuditLog" (entity, entity_id, created_at DESC);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_audit_log_user ON "AuditLog" (user_id, created_at DESC);

-- Usage record indices
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_usage_record_user_feature ON "UsageRecord" (user_id, feature_id, period_start);

-- Booking availability indices
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_booking_dates ON "Booking" (room_id, check_in, check_out) WHERE status IN ('confirmed', 'checked_in');

-- PostGIS indices (if PostGIS is enabled)
-- CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_room_location_gist ON "Room" USING GIST (ST_Point(longitude, latitude)) WHERE location IS NOT NULL;
