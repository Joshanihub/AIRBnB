-- Enhanced Schema for Multi-Currency and Sustainability Features
-- This file contains additional tables and modifications to support the new features

-- Multi-Currency Support
-- ======================

-- Exchange Rate History Table
CREATE TABLE IF NOT EXISTS exchange_rate_history (
    id SERIAL PRIMARY KEY,
    base_currency VARCHAR(3) NOT NULL,
    target_currency VARCHAR(3) NOT NULL,
    rate DECIMAL(15, 8) NOT NULL,
    source VARCHAR(50) DEFAULT 'exchangerate.host',
    recorded_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(base_currency, target_currency, recorded_at)
);

-- User Currency Preferences Table
CREATE TABLE IF NOT EXISTS user_currency_preferences (
    id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    preferred_currency VARCHAR(3) NOT NULL DEFAULT 'USD',
    auto_convert BOOLEAN NOT NULL DEFAULT true,
    show_original BOOLEAN NOT NULL DEFAULT true,
    format VARCHAR(20) NOT NULL DEFAULT 'full',
    locale VARCHAR(10) NOT NULL DEFAULT 'en-US',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(user_id)
);

-- Multi-Currency Pricing Table
CREATE TABLE IF NOT EXISTS multi_currency_pricing (
    id SERIAL PRIMARY KEY,
    entity_type VARCHAR(50) NOT NULL, -- 'room', 'service', 'experience'
    entity_id INTEGER NOT NULL,
    base_currency VARCHAR(3) NOT NULL DEFAULT 'USD',
    base_amount DECIMAL(12, 2) NOT NULL,
    currency_data JSONB NOT NULL, -- Stores all currency conversions
    last_updated TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(entity_type, entity_id)
);

-- Translation Cache Table
CREATE TABLE IF NOT EXISTS translation_cache (
    id SERIAL PRIMARY KEY,
    source_text_hash VARCHAR(64) NOT NULL,
    source_text TEXT NOT NULL,
    source_language VARCHAR(10),
    target_language VARCHAR(10) NOT NULL,
    translated_text TEXT NOT NULL,
    confidence DECIMAL(3, 2),
    api_source VARCHAR(50) DEFAULT 'translateapi.ai',
    cache_hits INTEGER DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    expires_at TIMESTAMP WITH TIME ZONE DEFAULT (NOW() + INTERVAL '24 hours'),
    UNIQUE(source_text_hash, target_language)
);

-- Protected Terms Table
CREATE TABLE IF NOT EXISTS protected_terms (
    id SERIAL PRIMARY KEY,
    term VARCHAR(255) NOT NULL,
    term_type VARCHAR(20) NOT NULL CHECK (term_type IN ('exact', 'partial', 'regex')),
    category VARCHAR(20) NOT NULL CHECK (category IN ('brand', 'system', 'content', 'pricing', 'ui')),
    case_sensitive BOOLEAN NOT NULL DEFAULT false,
    is_active BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(term, term_type, category)
);

-- Sustainability Features
-- ======================

-- Eco-Score Categories
CREATE TABLE IF NOT EXISTS eco_score_categories (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL UNIQUE,
    description TEXT,
    icon VARCHAR(50),
    weight DECIMAL(3, 2) NOT NULL DEFAULT 1.0,
    max_points INTEGER NOT NULL DEFAULT 10,
    is_active BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Insert default eco-score categories
INSERT INTO eco_score_categories (name, description, icon, weight, max_points) VALUES
('Energy Efficiency', 'Measures energy conservation and renewable energy usage', 'zap', 0.25, 25),
('Water Conservation', 'Evaluates water usage and conservation methods', 'droplet', 0.20, 20),
('Waste Reduction', 'Assesses waste management and recycling practices', 'recycle', 0.20, 20),
('Sustainable Materials', 'Checks for eco-friendly and sustainable materials', 'leaf', 0.15, 15),
('Local Impact', 'Measures positive impact on local community and environment', 'heart', 0.10, 10),
('Carbon Footprint', 'Calculates and offsets carbon emissions', 'cloud', 0.10, 10)
ON CONFLICT (name) DO NOTHING;

-- Property Eco-Scores
CREATE TABLE IF NOT EXISTS property_eco_scores (
    id SERIAL PRIMARY KEY,
    room_id INTEGER NOT NULL REFERENCES rooms(id) ON DELETE CASCADE,
    overall_score DECIMAL(5, 2) NOT NULL CHECK (overall_score >= 0 AND overall_score <= 100),
    is_verified BOOLEAN NOT NULL DEFAULT false,
    verified_by INTEGER REFERENCES users(id),
    verified_at TIMESTAMP WITH TIME ZONE,
    last_calculated TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(room_id)
);

-- Eco-Score Details
CREATE TABLE IF NOT EXISTS eco_score_details (
    id SERIAL PRIMARY KEY,
    property_eco_score_id INTEGER NOT NULL REFERENCES property_eco_scores(id) ON DELETE CASCADE,
    category_id INTEGER NOT NULL REFERENCES eco_score_categories(id),
    score DECIMAL(5, 2) NOT NULL CHECK (score >= 0 AND score <= 25),
    evidence JSONB, -- Stores evidence and documentation
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(property_eco_score_id, category_id)
);

-- Sustainability Tags
CREATE TABLE IF NOT EXISTS sustainability_tags (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL UNIQUE,
    display_name VARCHAR(100) NOT NULL,
    description TEXT,
    icon VARCHAR(50),
    category VARCHAR(50) NOT NULL, -- 'energy', 'water', 'waste', 'materials', 'community'
    is_translatable BOOLEAN NOT NULL DEFAULT true,
    is_active BOOLEAN NOT NULL DEFAULT true,
    sort_order INTEGER DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Insert default sustainability tags
INSERT INTO sustainability_tags (name, display_name, description, icon, category) VALUES
('solar_powered', 'Solar Powered', 'Property uses solar panels for energy generation', 'sun', 'energy'),
('water_neutral', 'Water Neutral', 'Property maintains water neutrality through conservation and recycling', 'droplet', 'water'),
('natural_air', 'Natural Air', 'Property uses natural ventilation and air purification systems', 'wind', 'energy'),
('locally_sourced', 'Locally Sourced', 'Materials and supplies are sourced from local providers', 'map-pin', 'materials'),
('zero_waste', 'Zero Waste', 'Property implements zero-waste practices', 'recycle', 'waste'),
('organic_garden', 'Organic Garden', 'Property maintains organic garden for food production', 'sprout', 'community'),
('bike_friendly', 'Bike Friendly', 'Property provides bike facilities and promotes cycling', 'bike', 'community'),
('public_transport', 'Public Transport Access', 'Property has easy access to public transportation', 'train', 'community')
ON CONFLICT (name) DO NOTHING;

-- Property Sustainability Tags
CREATE TABLE IF NOT EXISTS property_sustainability_tags (
    id SERIAL PRIMARY KEY,
    room_id INTEGER NOT NULL REFERENCES rooms(id) ON DELETE CASCADE,
    sustainability_tag_id INTEGER NOT NULL REFERENCES sustainability_tags(id),
    verified BOOLEAN NOT NULL DEFAULT false,
    verified_at TIMESTAMP WITH TIME ZONE,
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(room_id, sustainability_tag_id)
);

-- AI Translation Features
-- =====================

-- Host Translation Preferences
CREATE TABLE IF NOT EXISTS host_translation_preferences (
    id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    auto_translate_descriptions BOOLEAN NOT NULL DEFAULT true,
    auto_translate_responses BOOLEAN NOT NULL DEFAULT false,
    preferred_languages TEXT[] DEFAULT ARRAY['en', 'es', 'fr'],
    translation_quality_threshold DECIMAL(3, 2) DEFAULT 0.8,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(user_id)
);

-- Translation Quality Metrics
CREATE TABLE IF NOT EXISTS translation_quality_metrics (
    id SERIAL PRIMARY KEY,
    translation_cache_id INTEGER REFERENCES translation_cache(id) ON DELETE CASCADE,
    user_id INTEGER REFERENCES users(id),
    rating INTEGER CHECK (rating >= 1 AND rating <= 5),
    feedback TEXT,
    is_correct BOOLEAN,
    corrected_translation TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- AI Translation Suggestions
CREATE TABLE IF NOT EXISTS ai_translation_suggestions (
    id SERIAL PRIMARY KEY,
    original_text TEXT NOT NULL,
    source_language VARCHAR(10),
    target_language VARCHAR(10) NOT NULL,
    suggested_translation TEXT NOT NULL,
    confidence_score DECIMAL(3, 2),
    model_version VARCHAR(50),
    context_type VARCHAR(50), -- 'listing', 'message', 'ui'
    status VARCHAR(20) DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected', 'modified')),
    reviewed_by INTEGER REFERENCES users(id),
    reviewed_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Indexes for Performance
-- =======================

-- Exchange rate history indexes
CREATE INDEX IF NOT EXISTS idx_exchange_rate_history_base_target ON exchange_rate_history(base_currency, target_currency);
CREATE INDEX IF NOT EXISTS idx_exchange_rate_history_recorded_at ON exchange_rate_history(recorded_at);

-- Translation cache indexes
CREATE INDEX IF NOT EXISTS idx_translation_cache_hash_target ON translation_cache(source_text_hash, target_language);
CREATE INDEX IF NOT EXISTS idx_translation_cache_expires_at ON translation_cache(expires_at);

-- Multi-currency pricing indexes
CREATE INDEX IF NOT EXISTS idx_multi_currency_pricing_entity ON multi_currency_pricing(entity_type, entity_id);

-- Eco-score indexes
CREATE INDEX IF NOT EXISTS idx_property_eco_scores_room_id ON property_eco_scores(room_id);
CREATE INDEX IF NOT EXISTS idx_property_eco_scores_overall ON property_eco_scores(overall_score);
CREATE INDEX IF NOT EXISTS idx_eco_score_details_property_category ON eco_score_details(property_eco_score_id, category_id);

-- Sustainability tags indexes
CREATE INDEX IF NOT EXISTS idx_property_sustainability_tags_room_id ON property_sustainability_tags(room_id);
CREATE INDEX IF NOT EXISTS idx_property_sustainability_tags_tag_id ON property_sustainability_tags(sustainability_tag_id);

-- Translation quality indexes
CREATE INDEX IF NOT EXISTS idx_translation_quality_metrics_cache_id ON translation_quality_metrics(translation_cache_id);
CREATE INDEX IF NOT EXISTS idx_translation_quality_metrics_user_id ON translation_quality_metrics(user_id);

-- AI suggestions indexes
CREATE INDEX IF NOT EXISTS idx_ai_translation_suggestions_status ON ai_translation_suggestions(status);
CREATE INDEX IF NOT EXISTS idx_ai_translation_suggestions_context ON ai_translation_suggestions(context_type);

-- Triggers and Functions
-- ======================

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Apply updated_at trigger to relevant tables
CREATE TRIGGER update_user_currency_preferences_updated_at 
    BEFORE UPDATE ON user_currency_preferences 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_protected_terms_updated_at 
    BEFORE UPDATE ON protected_terms 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_host_translation_preferences_updated_at 
    BEFORE UPDATE ON host_translation_preferences 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Function to automatically calculate eco-score
CREATE OR REPLACE FUNCTION calculate_property_eco_score()
RETURNS TRIGGER AS $$
BEGIN
    -- This function would calculate the overall eco-score based on category scores
    -- Implementation would depend on specific scoring algorithm
    
    -- For now, just update the last_calculated timestamp
    NEW.last_calculated = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER calculate_property_eco_score_trigger
    BEFORE INSERT OR UPDATE ON property_eco_scores
    FOR EACH ROW EXECUTE FUNCTION calculate_property_eco_score();

-- Views for Common Queries
-- =======================

-- View for properties with eco-scores and sustainability tags
CREATE OR REPLACE VIEW property_sustainability_view AS
SELECT 
    r.id as room_id,
    r.name as room_name,
    r.category,
    pes.overall_score as eco_score,
    pes.is_verified as eco_verified,
    array_agg(DISTINCT st.display_name) FILTER (WHERE st.display_name IS NOT NULL) as sustainability_tags
FROM rooms r
LEFT JOIN property_eco_scores pes ON r.id = pes.room_id
LEFT JOIN property_sustainability_tags pst ON r.id = pst.room_id
LEFT JOIN sustainability_tags st ON pst.sustainability_tag_id = st.id AND st.is_active = true
WHERE r.is_active = true
GROUP BY r.id, r.name, r.category, pes.overall_score, pes.is_verified;

-- View for user currency preferences with user details
CREATE OR REPLACE VIEW user_currency_preferences_view AS
SELECT 
    u.id as user_id,
    u.email,
    u.name as user_name,
    ucp.preferred_currency,
    ucp.auto_convert,
    ucp.show_original,
    ucp.format,
    ucp.locale
FROM users u
LEFT JOIN user_currency_preferences ucp ON u.id = ucp.user_id;

-- View for translation statistics
CREATE OR REPLACE VIEW translation_stats_view AS
SELECT 
    DATE(created_at) as translation_date,
    target_language,
    COUNT(*) as total_translations,
    AVG(confidence) as avg_confidence,
    SUM(cache_hits) as total_cache_hits
FROM translation_cache
WHERE created_at >= CURRENT_DATE - INTERVAL '30 days'
GROUP BY DATE(created_at), target_language
ORDER BY translation_date DESC, target_language;

-- Row Level Security (RLS) for multi-tenant data
-- ===============================================

-- Enable RLS on user preferences
ALTER TABLE user_currency_preferences ENABLE ROW LEVEL SECURITY;
ALTER TABLE host_translation_preferences ENABLE ROW LEVEL SECURITY;

-- Create policies for user preferences
CREATE POLICY user_currency_preferences_policy ON user_currency_preferences
    FOR ALL TO authenticated_user
    USING (user_id = current_user_id());

CREATE POLICY host_translation_preferences_policy ON host_translation_preferences
    FOR ALL TO authenticated_user
    USING (user_id = current_user_id());

-- Note: This schema assumes the existence of an 'authenticated_user' role and current_user_id() function
-- These would need to be implemented based on your authentication system
