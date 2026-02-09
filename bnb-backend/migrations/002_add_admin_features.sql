-- Add missing tables for Super Admin functionality and promotions engine
-- Run this migration after the base schema is deployed

-- Enable pgcrypto extension for secure password hashing
CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- Promotions table for flexible discount management
CREATE TABLE IF NOT EXISTS promotions (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    type VARCHAR(50) NOT NULL CHECK (type IN ('percentage', 'fixed', 'free_nights')),
    target VARCHAR(50) NOT NULL CHECK (target IN ('global', 'host', 'user', 'property')),
    criteria JSONB DEFAULT '{}',
    discount_value DECIMAL(10,2) NOT NULL,
    start_at TIMESTAMP WITH TIME ZONE NOT NULL,
    end_at TIMESTAMP WITH TIME ZONE,
    code VARCHAR(100) UNIQUE,
    usage_limit INTEGER DEFAULT NULL,
    used_count INTEGER DEFAULT 0,
    is_active BOOLEAN DEFAULT true,
    created_by_admin INTEGER REFERENCES users(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Promotion assignments table for targeted promotions
CREATE TABLE IF NOT EXISTS promotion_assignments (
    id SERIAL PRIMARY KEY,
    promotion_id INTEGER NOT NULL REFERENCES promotions(id) ON DELETE CASCADE,
    assignee_type VARCHAR(50) NOT NULL CHECK (assignee_type IN ('user', 'host', 'property')),
    assignee_id INTEGER NOT NULL,
    assigned_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    expires_at TIMESTAMP WITH TIME ZONE,
    used_count INTEGER DEFAULT 0,
    UNIQUE(promotion_id, assignee_type, assignee_id)
);

-- Admin login attempts for security auditing
CREATE TABLE IF NOT EXISTS admin_login_attempts (
    id SERIAL PRIMARY KEY,
    email VARCHAR(255) NOT NULL,
    ip_address INET NOT NULL,
    user_agent TEXT,
    success BOOLEAN NOT NULL,
    failure_reason VARCHAR(255),
    attempted_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Two-factor authentication secrets for admins
CREATE TABLE IF NOT EXISTS user_2fa_secrets (
    id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
    secret VARCHAR(255) NOT NULL,
    backup_codes TEXT[],
    is_enabled BOOLEAN DEFAULT false,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Featured listings schedule for rotation algorithm
CREATE TABLE IF NOT EXISTS featured_listings (
    id SERIAL PRIMARY KEY,
    room_id INTEGER NOT NULL REFERENCES rooms(id) ON DELETE CASCADE,
    featured_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
    featured_by_admin INTEGER REFERENCES users(id),
    rotation_score DECIMAL(5,2) DEFAULT 1.0,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Media table for image uploads and moderation
CREATE TABLE IF NOT EXISTS media (
    id SERIAL PRIMARY KEY,
    owner_id INTEGER NOT NULL,
    owner_type VARCHAR(50) NOT NULL CHECK (owner_type IN ('host', 'property', 'user')),
    url VARCHAR(1000) NOT NULL,
    thumb_url VARCHAR(1000),
    file_name VARCHAR(255),
    mime_type VARCHAR(100),
    file_size BIGINT,
    moderation_status VARCHAR(50) DEFAULT 'pending' CHECK (moderation_status IN ('pending', 'approved', 'rejected', 'flagged')),
    moderation_note TEXT,
    moderated_by_admin INTEGER REFERENCES users(id),
    moderated_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Add indexes for performance
CREATE INDEX IF NOT EXISTS idx_promotions_active ON promotions(is_active, start_at, end_at);
CREATE INDEX IF NOT EXISTS idx_promotions_code ON promotions(code) WHERE code IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_promotion_assignments_assignee ON promotion_assignments(assignee_type, assignee_id);
CREATE INDEX IF NOT EXISTS idx_admin_login_attempts_ip ON admin_login_attempts(ip_address, attempted_at);
CREATE INDEX IF NOT EXISTS idx_featured_listings_active ON featured_listings(is_active, expires_at);
CREATE INDEX IF NOT EXISTS idx_media_owner ON media(owner_type, owner_id);
CREATE INDEX IF NOT EXISTS idx_media_moderation ON media(moderation_status);

-- Add trial_days field to plans table if it doesn't exist
ALTER TABLE plans ADD COLUMN IF NOT EXISTS trial_days INTEGER DEFAULT 0;

-- Add indexes for existing tables that need them
CREATE INDEX IF NOT EXISTS idx_rooms_status ON rooms(is_published, is_active);
CREATE INDEX IF NOT EXISTS idx_rooms_host ON rooms(owner_id);
CREATE INDEX IF NOT EXISTS idx_bookings_dates ON bookings(property_id, check_in, check_out);
CREATE INDEX IF NOT EXISTS idx_payments_transaction ON payments(mpesa_transaction_id) WHERE mpesa_transaction_id IS NOT NULL;

-- Create a function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Create triggers for updated_at
CREATE TRIGGER update_promotions_updated_at BEFORE UPDATE ON promotions
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_user_2fa_secrets_updated_at BEFORE UPDATE ON user_2fa_secrets
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Insert default plans if they don't exist
INSERT INTO plans (name, type, price, currency, interval, description, trial_days, is_active) VALUES
('Free', 'HOST', 0, 'USD', 'monthly', 'Basic hosting plan for new hosts', 30, true),
('Starter', 'HOST', 2900, 'USD', 'monthly', 'Perfect for hosts with up to 5 properties', 14, true),
('Professional', 'HOST', 9900, 'USD', 'monthly', 'Advanced features for professional hosts', 14, true),
('Enterprise', 'HOST', 29900, 'USD', 'monthly', 'Unlimited properties and premium features', 30, true)
ON CONFLICT (name) DO NOTHING;

-- Grant necessary permissions (adjust as needed for your setup)
-- GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA public TO bnb_app;
-- GRANT ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA public TO bnb_app;
