-- Create ai_interactions table
CREATE TABLE ai_interactions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES profiles(id) ON DELETE SET NULL,
    feature TEXT NOT NULL, -- e.g., 'SEARCH', 'PRICING_SUGGESTION', 'CHATBOT'
    prompt TEXT,
    response TEXT,
    model TEXT DEFAULT 'claude-sonnet-4-6',
    latency_ms INTEGER,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Create recommendation_cache
CREATE TABLE recommendation_cache (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    recommended_room_ids UUID[] NOT NULL,
    score_details JSONB,
    expires_at TIMESTAMPTZ NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
