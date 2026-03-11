-- Platform Features Migration
-- Smart Pricing, Protection, Emergency, Anti-Discrimination, GDPR, Achievements

-- ==================== PROTECTION CLAIMS ====================

CREATE TABLE IF NOT EXISTS protection_claims (
  id SERIAL PRIMARY KEY,
  booking_id INT REFERENCES bookings(id),
  claimant_id INT REFERENCES users(id),
  type VARCHAR(50) NOT NULL, -- property_damage, liability, cancellation, trip_interruption, income_protection
  amount INT NOT NULL,
  currency VARCHAR(3) DEFAULT 'USD',
  status VARCHAR(50) DEFAULT 'submitted', -- submitted, under_review, approved, rejected, paid
  description TEXT,
  evidence_urls TEXT[],
  resolution_notes TEXT,
  resolved_at TIMESTAMP,
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_protection_claims_booking ON protection_claims(booking_id);
CREATE INDEX idx_protection_claims_claimant ON protection_claims(claimant_id);
CREATE INDEX idx_protection_claims_status ON protection_claims(status);

-- ==================== ACHIEVEMENTS ====================

CREATE TABLE IF NOT EXISTS achievements (
  id SERIAL PRIMARY KEY,
  code VARCHAR(100) UNIQUE NOT NULL,
  name VARCHAR(255) NOT NULL,
  description TEXT,
  icon VARCHAR(50),
  category VARCHAR(50), -- hosting, reviews, reliability, hospitality, business
  criteria JSONB,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS user_achievements (
  user_id INT REFERENCES users(id) ON DELETE CASCADE,
  achievement_id INT REFERENCES achievements(id) ON DELETE CASCADE,
  earned_at TIMESTAMP DEFAULT NOW(),
  PRIMARY KEY (user_id, achievement_id)
);

CREATE INDEX idx_user_achievements_user ON user_achievements(user_id);

-- ==================== EMERGENCY SYSTEM ====================

CREATE TABLE IF NOT EXISTS emergency_contacts (
  id SERIAL PRIMARY KEY,
  user_id INT REFERENCES users(id) ON DELETE CASCADE,
  name VARCHAR(255) NOT NULL,
  phone VARCHAR(50) NOT NULL,
  relationship VARCHAR(100),
  is_primary BOOLEAN DEFAULT false,
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_emergency_contacts_user ON emergency_contacts(user_id);

CREATE TABLE IF NOT EXISTS emergency_reports (
  id SERIAL PRIMARY KEY,
  user_id INT REFERENCES users(id),
  type VARCHAR(50) NOT NULL, -- safety, medical, security, property, other
  urgency VARCHAR(20) NOT NULL, -- low, medium, high, critical
  location VARCHAR(255),
  coordinates JSONB,
  description TEXT NOT NULL,
  booking_id INT REFERENCES bookings(id),
  status VARCHAR(50) DEFAULT 'open', -- open, responding, resolved, closed
  assigned_to INT REFERENCES users(id),
  response_notes TEXT,
  resolved_at TIMESTAMP,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_emergency_reports_user ON emergency_reports(user_id);
CREATE INDEX idx_emergency_reports_status ON emergency_reports(status);
CREATE INDEX idx_emergency_reports_urgency ON emergency_reports(urgency);

CREATE TABLE IF NOT EXISTS safety_alerts (
  id SERIAL PRIMARY KEY,
  type VARCHAR(100) NOT NULL,
  location VARCHAR(255),
  description TEXT,
  affected_radius INT DEFAULT 10, -- in km
  expires_at TIMESTAMP NOT NULL,
  created_by INT REFERENCES users(id),
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_safety_alerts_location ON safety_alerts(location);
CREATE INDEX idx_safety_alerts_expires ON safety_alerts(expires_at);

CREATE TABLE IF NOT EXISTS location_shares (
  id SERIAL PRIMARY KEY,
  user_id INT REFERENCES users(id),
  coordinates JSONB NOT NULL,
  expires_at TIMESTAMP NOT NULL,
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_location_shares_user ON location_shares(user_id);

-- ==================== ANTI-DISCRIMINATION ====================

CREATE TABLE IF NOT EXISTS discrimination_reports (
  id SERIAL PRIMARY KEY,
  reporter_id INT REFERENCES users(id),
  reported_user_id INT REFERENCES users(id),
  booking_id INT REFERENCES bookings(id),
  type VARCHAR(50) NOT NULL, -- denial, cancellation, message, review, other
  description TEXT NOT NULL,
  evidence TEXT[],
  status VARCHAR(50) DEFAULT 'pending', -- pending, investigating, resolved, dismissed
  resolution_notes TEXT,
  resolved_by INT REFERENCES users(id),
  resolved_at TIMESTAMP,
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_discrimination_reporter ON discrimination_reports(reporter_id);
CREATE INDEX idx_discrimination_reported ON discrimination_reports(reported_user_id);
CREATE INDEX idx_discrimination_status ON discrimination_reports(status);

-- ==================== GDPR COMPLIANCE ====================

CREATE TABLE IF NOT EXISTS consent_records (
  id SERIAL PRIMARY KEY,
  user_id INT REFERENCES users(id),
  consent_type VARCHAR(100) NOT NULL, -- terms, privacy, marketing, cookies, data_processing
  granted BOOLEAN NOT NULL,
  granted_at TIMESTAMP NOT NULL,
  revoked_at TIMESTAMP,
  ip_address VARCHAR(50),
  user_agent TEXT
);

CREATE INDEX idx_consent_user ON consent_records(user_id);
CREATE INDEX idx_consent_type ON consent_records(consent_type);

CREATE TABLE IF NOT EXISTS data_export_requests (
  id SERIAL PRIMARY KEY,
  user_id INT REFERENCES users(id),
  status VARCHAR(50) DEFAULT 'pending', -- pending, processing, completed, failed
  download_url VARCHAR(500),
  expires_at TIMESTAMP,
  requested_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_data_export_user ON data_export_requests(user_id);

CREATE TABLE IF NOT EXISTS deletion_requests (
  id SERIAL PRIMARY KEY,
  user_id INT REFERENCES users(id),
  status VARCHAR(50) DEFAULT 'pending', -- pending, processing, completed, cancelled
  reason TEXT,
  requested_at TIMESTAMP DEFAULT NOW(),
  completed_at TIMESTAMP
);

CREATE INDEX idx_deletion_user ON deletion_requests(user_id);

-- ==================== SMART PRICING ====================

CREATE TABLE IF NOT EXISTS pricing_events (
  id SERIAL PRIMARY KEY,
  location VARCHAR(255),
  event_name VARCHAR(255) NOT NULL,
  start_date TIMESTAMP NOT NULL,
  end_date TIMESTAMP NOT NULL,
  demand_multiplier DECIMAL(3,2) DEFAULT 1.0,
  event_type VARCHAR(100), -- concert, conference, sports, holiday, etc.
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_pricing_events_location ON pricing_events(location);
CREATE INDEX idx_pricing_events_dates ON pricing_events(start_date, end_date);

-- ==================== INSERT DEFAULT ACHIEVEMENTS ====================

INSERT INTO achievements (code, name, description, icon, category, criteria) VALUES
-- Hosting Milestones
('first_booking', 'First Steps', 'Welcome your first guest', '🎉', 'hosting', '{"type": "bookings", "threshold": 1}'),
('10_bookings', 'Getting Started', 'Host 10 guests', '🏠', 'hosting', '{"type": "bookings", "threshold": 10}'),
('50_bookings', 'Experienced Host', 'Host 50 guests', '🌟', 'hosting', '{"type": "bookings", "threshold": 50}'),
('100_bookings', 'Super Host', 'Host 100 guests', '🏆', 'hosting', '{"type": "bookings", "threshold": 100}'),
('500_bookings', 'Host Legend', 'Host 500 guests', '👑', 'hosting', '{"type": "bookings", "threshold": 500}'),

-- Reviews
('first_review', 'First Impression', 'Receive your first review', '⭐', 'reviews', '{"type": "reviews", "threshold": 1}'),
('10_reviews', 'Well Reviewed', 'Receive 10 reviews', '📝', 'reviews', '{"type": "reviews", "threshold": 10}'),
('50_reviews', 'Trusted Voice', 'Receive 50 reviews', '🏅', 'reviews', '{"type": "reviews", "threshold": 50}'),
('5_star_streak', 'Perfect Record', 'Maintain 5-star rating for 10 consecutive reviews', '✨', 'reviews', '{"type": "five_star_streak", "threshold": 10}'),

-- Reliability
('no_cancellations', 'Reliable', 'Never cancel a confirmed booking', '🤝', 'reliability', '{"type": "no_cancellations", "threshold": 0}'),
('fast_response', 'Quick Responder', 'Respond to 90% of inquiries within 1 hour', '⚡', 'reliability', '{"type": "response_rate", "threshold": 90}'),
('on_time_checkin', 'Punctual Host', '95% on-time check-ins', '⏰', 'reliability', '{"type": "on_time_checkin", "threshold": 95}'),

-- Hospitality
('superhost', 'Superhost', 'Achieve Superhost status', '🏅', 'hospitality', '{"type": "superhost", "threshold": 1}'),
('guest_favorite', 'Guest Favorite', 'Have a listing marked as Guest Favorite', '❤️', 'hospitality', '{"type": "guest_favorite", "threshold": 1}'),
('above_beyond', 'Above & Beyond', 'Received 5 mentions of "above and beyond" in reviews', '🌈', 'hospitality', '{"type": "above_beyond_mentions", "threshold": 5}'),

-- Business
('anniversary_1', '1 Year Hosting', 'Host for 1 year', '🎂', 'business', '{"type": "years_hosting", "threshold": 1}'),
('anniversary_2', '2 Year Veteran', 'Host for 2 years', '🎊', 'business', '{"type": "years_hosting", "threshold": 2}'),
('anniversary_5', '5 Year Legend', 'Host for 5 years', '💎', 'business', '{"type": "years_hosting", "threshold": 5}'),
('multiple_listings', 'Property Manager', 'Manage 5 or more active listings', '🏢', 'business', '{"type": "listings", "threshold": 5}')
ON CONFLICT (code) DO NOTHING;

-- ==================== ADD MISSING COLUMNS TO EXISTING TABLES ====================

-- Add self_check_in column to rooms if not exists (for instant book)
DO $$ 
BEGIN
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'rooms' AND column_name = 'self_check_in') THEN
    ALTER TABLE rooms ADD COLUMN self_check_in BOOLEAN DEFAULT false;
  END IF;
END $$;

-- ==================== GRANT PERMISSIONS ====================

-- Grant appropriate permissions (adjust as needed for your setup)
-- GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA public TO your_app_user;
-- GRANT ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA public TO your_app_user;