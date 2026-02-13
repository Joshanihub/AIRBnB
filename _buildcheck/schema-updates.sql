-- PRODUCTION-READY SCHEMA UPDATES FOR BNB PLATFORM
-- Run these migrations to ensure production stability

-- 1. Add average rating to rooms table (for performance)
ALTER TABLE rooms ADD COLUMN IF NOT EXISTS avg_rating DECIMAL(3,2) DEFAULT 0;
ALTER TABLE rooms ADD COLUMN IF NOT EXISTS review_count INTEGER DEFAULT 0;

-- 2. Add room_id to reviews table (direct relationship for performance)
ALTER TABLE reviews ADD COLUMN IF NOT EXISTS room_id INTEGER REFERENCES rooms(id);

-- 3. Create helpful votes table
CREATE TABLE IF NOT EXISTS helpful_votes (
  id SERIAL PRIMARY KEY,
  review_id INTEGER REFERENCES reviews(id) ON DELETE CASCADE,
  user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(review_id, user_id) -- Prevent duplicate votes
);

-- 4. Create host replies table
CREATE TABLE IF NOT EXISTS host_replies (
  id SERIAL PRIMARY KEY,
  review_id INTEGER REFERENCES reviews(id) ON DELETE CASCADE,
  host_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
  content TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 5. Add additional room metadata for better search/filtering
ALTER TABLE rooms ADD COLUMN IF NOT EXISTS bedrooms INTEGER DEFAULT 1;
ALTER TABLE rooms ADD COLUMN IF NOT EXISTS beds INTEGER DEFAULT 1;
ALTER TABLE rooms ADD COLUMN IF NOT EXISTS baths INTEGER DEFAULT 1;
ALTER TABLE rooms ADD COLUMN IF NOT EXISTS about_space TEXT;
ALTER TABLE rooms ADD COLUMN IF NOT EXISTS self_check_in BOOLEAN DEFAULT FALSE;
ALTER TABLE rooms ADD COLUMN IF NOT EXISTS house_rules JSONB DEFAULT '{}'::jsonb;
ALTER TABLE rooms ADD COLUMN IF NOT EXISTS cancellation_policy TEXT;
ALTER TABLE rooms ADD COLUMN IF NOT EXISTS is_published BOOLEAN DEFAULT FALSE;
ALTER TABLE rooms ADD COLUMN IF NOT EXISTS is_superhost BOOLEAN DEFAULT FALSE;

-- 6. Add saved rooms table with categories
CREATE TABLE IF NOT EXISTS saved_rooms (
  id SERIAL PRIMARY KEY,
  user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
  room_id INTEGER REFERENCES rooms(id) ON DELETE CASCADE,
  category VARCHAR(50) DEFAULT 'favorite',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(user_id, room_id)
);

-- 7. Add share tracking tables
CREATE TABLE IF NOT EXISTS shares (
  id VARCHAR(255) PRIMARY KEY, -- UUID
  user_id INTEGER REFERENCES users(id),
  type VARCHAR(50) NOT NULL, -- 'room', 'experience', 'itinerary'
  entity_id INTEGER NOT NULL,
  custom_message TEXT,
  clicks INTEGER DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS share_clicks (
  id SERIAL PRIMARY KEY,
  share_id VARCHAR(255) REFERENCES shares(id),
  ip_address INET,
  user_agent TEXT,
  clicked_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 8. Add referral system improvements
ALTER TABLE users ADD COLUMN IF NOT EXISTS referral_credits INTEGER DEFAULT 0;
ALTER TABLE referrals ADD COLUMN IF NOT EXISTS referrer_id INTEGER REFERENCES users(id);
ALTER TABLE referrals ADD COLUMN IF NOT EXISTS reward_amount INTEGER DEFAULT 10;
ALTER TABLE referrals ADD COLUMN IF NOT EXISTS expires_at TIMESTAMP;

CREATE TABLE IF NOT EXISTS referral_claims (
  id SERIAL PRIMARY KEY,
  referral_id INTEGER REFERENCES referrals(id),
  referred_user_id INTEGER REFERENCES users(id),
  claimed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(referral_id, referred_user_id)
);

-- 9. Add audit log table for compliance
CREATE TABLE IF NOT EXISTS audit_logs (
  id SERIAL PRIMARY KEY,
  user_id INTEGER REFERENCES users(id),
  action VARCHAR(100) NOT NULL,
  entity VARCHAR(50) NOT NULL,
  entity_id INTEGER,
  old_values JSONB,
  new_values JSONB,
  ip_address INET,
  user_agent TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 10. Add indexes for production performance
CREATE INDEX IF NOT EXISTS idx_rooms_avg_rating ON rooms(avg_rating DESC);
CREATE INDEX IF NOT EXISTS idx_rooms_location ON rooms(latitude, longitude);
CREATE INDEX IF NOT EXISTS idx_reviews_room_id ON reviews(room_id);
CREATE INDEX IF NOT EXISTS idx_reviews_rating ON reviews(rating);
CREATE INDEX IF NOT EXISTS idx_saved_rooms_user ON saved_rooms(user_id);
CREATE INDEX IF NOT EXISTS idx_bookings_dates ON bookings(check_in, check_out);
CREATE INDEX IF NOT EXISTS idx_audit_logs_user ON audit_logs(user_id);
CREATE INDEX IF NOT EXISTS idx_audit_logs_created ON audit_logs(created_at);

-- 11. Add constraints for data integrity
ALTER TABLE rooms ADD CONSTRAINT chk_rating CHECK (avg_rating >= 0 AND avg_rating <= 5);
ALTER TABLE rooms ADD CONSTRAINT chk_capacity CHECK (capacity > 0);
ALTER TABLE reviews ADD CONSTRAINT chk_review_rating CHECK (rating >= 1 AND rating <= 5);

-- 12. Update existing reviews to have room_id (one-time migration)
UPDATE reviews SET room_id = (
  SELECT room_id FROM bookings WHERE bookings.id = reviews.booking_id
) WHERE room_id IS NULL;

-- 13. Calculate initial room ratings
UPDATE rooms SET 
  avg_rating = COALESCE(
    (SELECT AVG(rating) FROM reviews WHERE room_id = rooms.id AND is_visible = true), 
    0
  ),
  review_count = COALESCE(
    (SELECT COUNT(*) FROM reviews WHERE room_id = rooms.id AND is_visible = true), 
    0
  );
