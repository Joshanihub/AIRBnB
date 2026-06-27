-- Create enum for review sentiment (for AI feature)
CREATE TYPE review_sentiment AS ENUM ('POSITIVE', 'NEUTRAL', 'NEGATIVE');

-- Create reviews table
CREATE TABLE reviews (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    booking_id UUID NOT NULL REFERENCES bookings(id) ON DELETE CASCADE,
    room_id UUID NOT NULL REFERENCES rooms(id) ON DELETE CASCADE,
    reviewer_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
    comment TEXT,
    sentiment review_sentiment,
    is_hidden BOOLEAN DEFAULT false,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE(booking_id, reviewer_id)
);

-- Create room_ratings table (aggregated ratings)
CREATE TABLE room_ratings (
    room_id UUID PRIMARY KEY REFERENCES rooms(id) ON DELETE CASCADE,
    average_rating NUMERIC(3, 2) NOT NULL DEFAULT 0.0,
    total_reviews INTEGER NOT NULL DEFAULT 0,
    cleanliness_rating NUMERIC(3, 2),
    accuracy_rating NUMERIC(3, 2),
    communication_rating NUMERIC(3, 2),
    location_rating NUMERIC(3, 2),
    value_rating NUMERIC(3, 2),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
