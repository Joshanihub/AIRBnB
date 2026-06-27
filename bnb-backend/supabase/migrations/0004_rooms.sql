-- Create enum for room status
CREATE TYPE room_status AS ENUM ('DRAFT', 'PUBLISHED', 'BANNED');

-- Create rooms table
CREATE TABLE rooms (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    host_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    category property_category NOT NULL DEFAULT 'APARTMENT',
    title TEXT NOT NULL,
    description TEXT NOT NULL,
    price_per_night NUMERIC(12, 2) NOT NULL,
    currency TEXT DEFAULT 'KES',
    location TEXT NOT NULL,
    latitude NUMERIC(10, 7),
    longitude NUMERIC(10, 7),
    max_guests INTEGER NOT NULL DEFAULT 1,
    beds INTEGER NOT NULL DEFAULT 1,
    baths INTEGER NOT NULL DEFAULT 1,
    bedrooms INTEGER NOT NULL DEFAULT 1,
    status room_status NOT NULL DEFAULT 'DRAFT',
    instant_book BOOLEAN DEFAULT false,
    minimum_nights INTEGER DEFAULT 1,
    weekend_rate NUMERIC(12, 2),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Create room_images table
CREATE TABLE room_images (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    room_id UUID NOT NULL REFERENCES rooms(id) ON DELETE CASCADE,
    url TEXT NOT NULL,
    is_primary BOOLEAN DEFAULT false,
    display_order INTEGER DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Create amenities table
CREATE TABLE amenities (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    room_id UUID NOT NULL REFERENCES rooms(id) ON DELETE CASCADE,
    has_wifi BOOLEAN DEFAULT false,
    has_pool BOOLEAN DEFAULT false,
    has_parking BOOLEAN DEFAULT false,
    has_ac BOOLEAN DEFAULT false,
    has_kitchen BOOLEAN DEFAULT false,
    has_tv BOOLEAN DEFAULT false,
    has_workspace BOOLEAN DEFAULT false,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
